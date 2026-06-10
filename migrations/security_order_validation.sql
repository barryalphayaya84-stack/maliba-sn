-- CORRECTION 2 & 4 — SQL : Valider le total commande côté serveur et coupons vendeurs

BEGIN;

-- Création de la table de suivi des usages des codes promos hardcodés si elle n'existe pas
CREATE TABLE IF NOT EXISTS public.promo_code_usages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  code text NOT NULL,
  used_at timestamp with time zone DEFAULT now(),
  CONSTRAINT promo_code_usages_user_code_key UNIQUE (user_id, code)
);

-- Assurer la présence des colonnes indispensables dans public.coupons
ALTER TABLE public.coupons ADD COLUMN IF NOT EXISTS expires_at TIMESTAMP WITH TIME ZONE;
ALTER TABLE public.coupons ADD COLUMN IF NOT EXISTS used_count INT DEFAULT 0;

-- Fonction de validation et création de commande
CREATE OR REPLACE FUNCTION public.validate_and_create_order(
  p_items jsonb,
  p_promo_code text,
  p_delivery_fee numeric,
  p_customer_name text,
  p_customer_email text,
  p_shipping_address text,
  p_payment_method text,
  p_notes text
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_user_id uuid;
  v_checkout_group_id uuid;
  v_total_subtotal numeric := 0;
  v_total_discount numeric := 0;
  v_overall_total numeric := 0;
  
  -- Variables de boucle
  v_item jsonb;
  v_product_id uuid;
  v_qty int;
  v_price numeric;
  v_stock int;
  v_name text;
  v_status text;
  v_shop_id uuid;
  
  -- Variables de boutique
  v_vendor_id uuid;
  v_shop_count int := 1;
  v_shop_subtotal numeric;
  v_shop_items jsonb;
  v_shop_delivery_fee numeric;
  v_shop_discount numeric;
  v_shop_total numeric;
  v_delivery_code text;
  
  -- Variables de coupon
  v_coupon record;
  
  -- Résultats
  v_result jsonb;
BEGIN
  -- 1. Récupérer l'utilisateur connecté
  v_user_id := auth.uid();
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'Utilisateur non authentifié.';
  END IF;

  -- 2. Recalculer le sous-total et valider les stocks / produits
  FOR v_item IN SELECT * FROM jsonb_array_elements(p_items) LOOP
    v_product_id := (v_item->>'id')::uuid;
    v_qty := COALESCE((v_item->>'qty')::int, 1);
    
    -- Récupération du prix réel et des infos produit depuis la base de données
    SELECT price, status, stock, name
    INTO v_price, v_status, v_stock, v_name
    FROM public.products
    WHERE id = v_product_id;
    
    IF v_price IS NULL THEN
      RAISE EXCEPTION 'Produit % introuvable.', v_product_id;
    END IF;
    
    -- Vérification stricte des stocks en base
    IF v_stock IS NOT NULL AND v_stock < v_qty THEN
      RAISE EXCEPTION 'STOCKS_INSUFFICIENTS:% (Max: %)', v_name, v_stock;
    END IF;
    
    -- Accumulation sous-total
    v_total_subtotal := v_total_subtotal + (v_price * v_qty);
  END LOOP;

  -- 3. Gestion et validation des codes promos / coupons vendeurs (priorité coupons vendeurs)
  IF p_promo_code IS NOT NULL AND TRIM(p_promo_code) <> '' THEN
    -- A. Recherche dans la table coupons (codes vendeurs)
    SELECT * INTO v_coupon
    FROM public.coupons
    WHERE UPPER(TRIM(code)) = UPPER(TRIM(p_promo_code))
      AND status = 'active'
      AND (expires_at IS NULL OR expires_at > now())
      AND (usage_limit IS NULL OR COALESCE(used_count, 0) < usage_limit);
      
    IF v_coupon.id IS NOT NULL THEN
      -- Appliquer le coupon vendeur
      IF v_coupon.type = 'percent' OR v_coupon.type = 'percentage' THEN
        v_total_discount := ROUND(v_total_subtotal * (v_coupon.value / 100.0));
      ELSE
        v_total_discount := v_coupon.value;
      END IF;
      
      -- Incrémenter le compteur d'utilisation du coupon
      UPDATE public.coupons
      SET used_count = COALESCE(used_count, 0) + 1
      WHERE id = v_coupon.id;
      
    ELSE
      -- B. Recherche des codes hardcodés MALIBA10 / MALIBA15 / BIENVENUE
      IF UPPER(TRIM(p_promo_code)) IN ('MALIBA10', 'MALIBA15', 'BIENVENUE') THEN
        -- Vérification anti-abus : 1 seule utilisation par user
        IF EXISTS (
          SELECT 1 FROM public.promo_code_usages
          WHERE user_id = v_user_id AND UPPER(code) = UPPER(TRIM(p_promo_code))
        ) THEN
          RAISE EXCEPTION 'Ce code promo a déjà été utilisé par votre compte.';
        END IF;
        
        -- Calcul réduction
        IF UPPER(TRIM(p_promo_code)) = 'MALIBA10' THEN
          v_total_discount := ROUND(v_total_subtotal * 0.10);
        ELSIF UPPER(TRIM(p_promo_code)) = 'MALIBA15' THEN
          v_total_discount := ROUND(v_total_subtotal * 0.15);
        ELSIF UPPER(TRIM(p_promo_code)) = 'BIENVENUE' THEN
          v_total_discount := ROUND(v_total_subtotal * 0.20);
        END IF;
        
        -- Enregistrer l'utilisation du code promo hardcodé
        INSERT INTO public.promo_code_usages (user_id, code)
        VALUES (v_user_id, UPPER(TRIM(p_promo_code)));
      ELSE
        RAISE EXCEPTION 'Code promo invalide, expiré ou limite d''utilisation atteinte.';
      END IF;
    END IF;
  END IF;

  -- Calcul du montant final global
  v_overall_total := GREATEST(0, v_total_subtotal + p_delivery_fee - v_total_discount);

  -- 4. Insérer le checkout_group
  INSERT INTO public.checkout_groups (
    user_id,
    total_amount,
    payment_method,
    status,
    created_at
  ) VALUES (
    v_user_id,
    v_overall_total,
    p_payment_method,
    'pending',
    now()
  )
  RETURNING id INTO v_checkout_group_id;

  -- 5. Calculer le nombre de boutiques distinctes présentes dans le panier
  SELECT COUNT(DISTINCT p.shop_id) INTO v_shop_count
  FROM public.products p
  JOIN jsonb_to_recordset(p_items) AS x(id uuid) ON p.id = x.id;
  
  IF v_shop_count = 0 THEN
    v_shop_count := 1;
  END IF;

  -- 6. Enregistrer une commande séparée pour chaque boutique
  FOR v_shop_id IN 
    SELECT DISTINCT p.shop_id
    FROM public.products p
    JOIN jsonb_to_recordset(p_items) AS x(id uuid) ON p.id = x.id
  LOOP
    -- Récupérer l'owner de la boutique (vendor_id)
    SELECT owner_id INTO v_vendor_id 
    FROM public.shops 
    WHERE id = v_shop_id;
    
    -- Récupérer le sous-total de cette boutique
    SELECT COALESCE(SUM(p.price * x.qty), 0) INTO v_shop_subtotal
    FROM public.products p
    JOIN jsonb_to_recordset(p_items) AS x(id uuid, qty int) ON p.id = x.id
    WHERE p.shop_id = v_shop_id;
    
    -- Construire le tableau de produits 'items' au format attendu pour cette boutique
    SELECT jsonb_agg(
      jsonb_build_object(
        'id', p.id,
        'name', COALESCE(p.name, 'Produit'),
        'qty', x.qty,
        'price', p.price,
        'image', COALESCE(p.image, ''),
        'size', x.selectedSize,
        'variant', x.selectedVariant
      )
    ) INTO v_shop_items
    FROM public.products p
    JOIN jsonb_to_recordset(p_items) AS x(id uuid, qty int, selectedSize text, selectedVariant text) ON p.id = x.id
    WHERE p.shop_id = v_shop_id;
    
    -- Calculer la livraison par boutique (égale répartition de la livraison)
    v_shop_delivery_fee := ROUND(p_delivery_fee / v_shop_count);
    
    -- Calculer la portion de réduction proportionnelle pour cette boutique
    IF v_total_subtotal > 0 THEN
      v_shop_discount := ROUND(v_total_discount * (v_shop_subtotal / v_total_subtotal));
    ELSE
      v_shop_discount := 0;
    END IF;
    
    v_shop_total := GREATEST(0, v_shop_subtotal + v_shop_delivery_fee - v_shop_discount);
    
    -- Générer le code de livraison aléatoire (delivery_code)
    v_delivery_code := (FLOOR(1000 + RANDOM() * 9000))::text;
    
    -- Insertion de la commande correspondante
    INSERT INTO public.orders (
      checkout_group_id,
      shop_id,
      user_id,
      client_id,
      vendor_id,
      customer_name,
      customer_email,
      shipping_address,
      total_amount,
      status,
      payment_method,
      date,
      items,
      delivery_code,
      notes
    ) VALUES (
      v_checkout_group_id,
      v_shop_id,
      v_user_id,
      v_user_id,
      v_vendor_id,
      p_customer_name,
      p_customer_email,
      p_shipping_address,
      v_shop_total,
      'pending',
      p_payment_method,
      now(),
      v_shop_items,
      v_delivery_code,
      p_notes
    );
  END LOOP;

  -- 7. Renvoyer le résultat au format attendu par le frontend
  v_result := jsonb_build_object(
    'success', true,
    'checkout_group_id', v_checkout_group_id,
    'total_amount', v_overall_total
  );

  RETURN v_result;
END;
$$;

COMMIT;
