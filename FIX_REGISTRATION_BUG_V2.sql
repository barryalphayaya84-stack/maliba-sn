-- =============================================================================
-- MALIBA MARKETPLACE - CONSOLIDATED DATABASE REPAIR & REGISTRATION FIX (V2)
-- Resolves: 
-- 1. ERROR: 42601 syntax error due to empty EXCEPTION blocks (empty EXCEPTION requires 'NULL;')
-- 2. "Database error saving new user" (Fails due to Foreign Key on shops referencing profiles before profile is created)
-- =============================================================================

BEGIN;

-- ============================================================================
-- CORRECTIF 1: FONCTIONS TRIGGER EXPOSÉES
-- ============================================================================
-- Suppression des permissions d'exécution pour les rôles par défaut.
-- Un trigger est appelé par la base elle-même (postgres), jamais via RPC par les clients.
DO $$ 
BEGIN
    IF EXISTS (SELECT 1 FROM pg_proc JOIN pg_namespace ON pg_proc.pronamespace = pg_namespace.oid WHERE pg_proc.proname = 'audit_shop_changes' AND pg_namespace.nspname = 'public') THEN
        EXECUTE 'REVOKE ALL ON FUNCTION public.audit_shop_changes() FROM PUBLIC;';
        EXECUTE 'REVOKE ALL ON FUNCTION public.audit_shop_changes() FROM authenticated;';
        EXECUTE 'REVOKE ALL ON FUNCTION public.audit_shop_changes() FROM anon;';
    END IF;
END $$;


-- ============================================================================
-- ÉTAPE PRÉALABLE : CRÉATION DES TABLES SI NÉCESSAIRE
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.analytics_events (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    shop_id UUID REFERENCES public.shops(id) ON DELETE CASCADE,
    product_id UUID REFERENCES public.products(id) ON DELETE CASCADE,
    event_type TEXT CHECK (event_type IN ('view', 'click', 'cart_add', 'conversion')),
    visitor_id TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    metadata JSONB
);

ALTER TABLE public.analytics_events ENABLE ROW LEVEL SECURITY;

-- CORRIGÉ: Ajout de NULL; dans l'EXCEPTION block pour prévenir l'erreur de syntaxe PostgreSQL
DO $$ BEGIN
    DROP POLICY IF EXISTS "Vendors can view own analytics" ON public.analytics_events;
EXCEPTION WHEN OTHERS THEN 
    NULL; 
END $$;

CREATE POLICY "Vendors can view own analytics" ON public.analytics_events 
FOR SELECT TO authenticated 
USING (shop_id IN (SELECT id FROM public.shops WHERE owner_id = auth.uid()));

CREATE TABLE IF NOT EXISTS public.promo_code_usages (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    code TEXT NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.promo_code_usages ENABLE ROW LEVEL SECURITY;

-- ============================================================================
-- CORRECTIF 2: RACE CONDITION SUR promo_code_usages
-- ============================================================================
-- On garantit l'unicité niveau BDD pour prévenir les attaques concurrentes
CREATE UNIQUE INDEX IF NOT EXISTS idx_unique_promo_code_usage_upper 
ON public.promo_code_usages (user_id, UPPER(TRIM(code)));

-- On crée des index de production utiles pour soulager le CBO
CREATE INDEX IF NOT EXISTS idx_coupons_code_status 
ON public.coupons (UPPER(TRIM(code)), status);

CREATE INDEX IF NOT EXISTS idx_analytics_shop_date 
ON public.analytics_events (shop_id, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_analytics_spam_check 
ON public.analytics_events (visitor_id, product_id, event_type, created_at);


-- ============================================================================
-- CORRECTIF 3: STOCKS DES VARIANTES JSONB (MODIFICATION DU TRIGGER)
-- ============================================================================
CREATE OR REPLACE FUNCTION public.handle_new_order_stock()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $function$
DECLARE
  item jsonb;
  clean_id uuid;
  qty_val int;
  var_val text;
  size_val text;
  val_variants jsonb;
  new_variants jsonb;
  v_item jsonb;
  s_item jsonb;
  new_sizes jsonb;
  var_found boolean;
  size_found boolean;
BEGIN
  IF NEW.items IS NOT NULL AND jsonb_typeof(NEW.items) = 'array' THEN
    FOR item IN SELECT * FROM jsonb_array_elements(NEW.items)
    LOOP
      clean_id := (NULLIF(item->>'id', ''))::uuid;
      qty_val := COALESCE((item->>'qty')::int, 1);
      var_val := COALESCE(item->>'variant', item->>'variant_id', item->>'selectedVariant');
      size_val := COALESCE(item->>'size', item->>'selectedSize');

      IF clean_id IS NOT NULL THEN
          -- Validation du produit et du statut de la boutique
          IF NOT EXISTS (
            SELECT 1 FROM public.products p
            JOIN public.shops s ON p.shop_id = s.id
            WHERE p.id = clean_id AND lower(s.status) IN ('active', 'validated', 'approuvé')
          ) THEN
              RAISE EXCEPTION 'Produit invalide ou boutique non autorisée dans le panier.';
          END IF;

          -- Modification anti stock-négatif : l'UPDATE stricte pour le stock principal
          UPDATE public.products
          SET 
            stock = stock - qty_val,
            sales = COALESCE(sales, 0) + qty_val
          WHERE id = clean_id AND stock >= qty_val;

          IF NOT FOUND THEN
             RAISE EXCEPTION 'Stock global insuffisant pour le produit %', clean_id;
          END IF;

          -- Vérification stricte et précise du stock pour les variantes JSONB
          IF var_val IS NOT NULL THEN
              SELECT variants INTO val_variants FROM public.products WHERE id = clean_id;
              
              IF val_variants IS NOT NULL AND jsonb_typeof(val_variants) = 'array' THEN
                  new_variants := '[]'::jsonb;
                  var_found := false;
                  
                  FOR v_item IN SELECT * FROM jsonb_array_elements(val_variants)
                  LOOP
                      IF v_item->>'id' = var_val OR v_item->>'name' = var_val THEN
                          var_found := true;
                          IF v_item->'sizes' IS NOT NULL AND jsonb_typeof(v_item->'sizes') = 'array' THEN
                              new_sizes := '[]'::jsonb;
                              size_found := false;
                              
                              FOR s_item IN SELECT * FROM jsonb_array_elements(v_item->'sizes')
                              LOOP
                                  IF s_item->>'id' = size_val OR s_item->>'name' = size_val THEN
                                      size_found := true;
                                      
                                      -- EXCEPTION SI STOCK VARIANTE/TAILLE INSUFFISANT
                                      IF COALESCE((s_item->>'stock')::int, 0) < qty_val THEN
                                          RAISE EXCEPTION 'Stock insuffisant pour la variante %', size_val;
                                      END IF;

                                      s_item := jsonb_set(s_item, '{stock}', to_jsonb(COALESCE((s_item->>'stock')::int, 0) - qty_val));
                                  END IF;
                                  new_sizes := new_sizes || s_item;
                              END LOOP;
                              
                              IF NOT size_found AND size_val IS NOT NULL THEN
                                  RAISE EXCEPTION 'Taille de variante "%" introuvable.', size_val;
                              END IF;
                              
                              v_item := jsonb_set(v_item, '{sizes}', new_sizes);
                          ELSE
                              -- S'il n'y a pas de sous-tailles, on vérifie le stock de la variante principale
                              IF v_item ? 'stock' THEN
                                  IF COALESCE((v_item->>'stock')::int, 0) < qty_val THEN
                                      RAISE EXCEPTION 'Stock insuffisant pour la variante %', var_val;
                                  END IF;
                                  v_item := jsonb_set(v_item, '{stock}', to_jsonb(COALESCE((v_item->>'stock')::int, 0) - qty_val));
                              END IF;
                          END IF;
                      END IF;
                      new_variants := new_variants || v_item;
                  END LOOP;
                  
                  IF var_found THEN
                      UPDATE public.products SET variants = new_variants WHERE id = clean_id;
                  ELSE
                      RAISE EXCEPTION 'Modèle de variante "%" introuvable.', var_val;
                  END IF;
              END IF;
          END IF;
      END IF;
    END LOOP;
  END IF;
  RETURN NEW;
END;
$function$;


-- ============================================================================
-- INTÉGRATION DE LA CORRECTON DE LA RACE CONDITION DE COUPONS
-- ============================================================================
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
  v_item jsonb;
  v_product_id uuid;
  v_qty int;
  v_price numeric;
  v_stock int;
  v_name text;
  v_shop_id uuid;
  v_vendor_id uuid;
  v_shop_count int := 1;
  v_shop_subtotal numeric;
  v_shop_items jsonb;
  v_shop_delivery_fee numeric;
  v_shop_discount numeric;
  v_shop_total numeric;
  v_delivery_code text;
  v_coupon record;
  v_result jsonb;
BEGIN
  v_user_id := auth.uid();
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'Utilisateur non authentifié.';
  END IF;

  FOR v_item IN SELECT value FROM jsonb_array_elements(p_items) ORDER BY (value->>'id')::uuid LOOP
    v_product_id := (v_item->>'id')::uuid;
    v_qty := COALESCE((v_item->>'qty')::int, 1);
    
    IF v_qty <= 0 THEN
      RAISE EXCEPTION 'Quantité invalide pour le produit %', v_product_id;
    END IF;

    SELECT price, stock, name INTO v_price, v_stock, v_name
    FROM public.products WHERE id = v_product_id FOR UPDATE;
    
    IF v_price IS NULL THEN RAISE EXCEPTION 'Produit % introuvable.', v_product_id; END IF;
    IF v_stock IS NOT NULL AND v_stock < v_qty THEN
      RAISE EXCEPTION 'STOCKS_INSUFFICIENTS:% (Max: %)', COALESCE(v_name, v_product_id::text), v_stock;
    END IF;
    v_total_subtotal := v_total_subtotal + (v_price * v_qty);
  END LOOP;

  IF p_promo_code IS NOT NULL AND TRIM(p_promo_code) <> '' THEN
    SELECT * INTO v_coupon FROM public.coupons 
    WHERE UPPER(TRIM(code)) = UPPER(TRIM(p_promo_code)) 
      AND status = 'active' 
      AND (expires_at IS NULL OR expires_at > now()) 
      AND (usage_limit IS NULL OR COALESCE(used_count, 0) < usage_limit)
    FOR UPDATE;
      
    IF v_coupon.id IS NOT NULL THEN
      IF v_coupon.type = 'percent' OR v_coupon.type = 'percentage' THEN
        v_total_discount := ROUND(v_total_subtotal * (v_coupon.value / 100.0));
      ELSE
        v_total_discount := v_coupon.value;
      END IF;
      UPDATE public.coupons SET used_count = COALESCE(used_count, 0) + 1 WHERE id = v_coupon.id;
    ELSE
      IF UPPER(TRIM(p_promo_code)) IN ('MALIBA10', 'MALIBA15', 'BIENVENUE') THEN
        BEGIN
            INSERT INTO public.promo_code_usages (user_id, code) 
            VALUES (v_user_id, UPPER(TRIM(p_promo_code)));
        EXCEPTION WHEN unique_violation THEN
            RAISE EXCEPTION 'Ce code promo a déjà été utilisé par votre compte.';
        END;
        
        IF UPPER(TRIM(p_promo_code)) = 'MALIBA10' THEN v_total_discount := ROUND(v_total_subtotal * 0.10);
        ELSIF UPPER(TRIM(p_promo_code)) = 'MALIBA15' THEN v_total_discount := ROUND(v_total_subtotal * 0.15);
        ELSIF UPPER(TRIM(p_promo_code)) = 'BIENVENUE' THEN v_total_discount := ROUND(v_total_subtotal * 0.20);
        END IF;
      ELSE
        RAISE EXCEPTION 'Code promo invalide, expiré ou limite d''utilisation atteinte.';
      END IF;
    END IF;
  END IF;

  v_overall_total := GREATEST(0, v_total_subtotal + p_delivery_fee - v_total_discount);

  INSERT INTO public.checkout_groups (user_id, total_amount, payment_method, status, created_at)
  VALUES (v_user_id, v_overall_total, p_payment_method, 'pending', now())
  RETURNING id INTO v_checkout_group_id;

  SELECT COUNT(DISTINCT p.shop_id) INTO v_shop_count
  FROM public.products p JOIN jsonb_to_recordset(p_items) AS x(id uuid) ON p.id = x.id;
  IF v_shop_count = 0 THEN v_shop_count := 1; END IF;

  FOR v_shop_id IN SELECT DISTINCT p.shop_id FROM public.products p JOIN jsonb_to_recordset(p_items) AS x(id uuid) ON p.id = x.id LOOP
    SELECT owner_id INTO v_vendor_id FROM public.shops WHERE id = v_shop_id;
    
    SELECT COALESCE(SUM(p.price * x.qty), 0) INTO v_shop_subtotal
    FROM public.products p JOIN jsonb_to_recordset(p_items) AS x(id uuid, qty int) ON p.id = x.id WHERE p.shop_id = v_shop_id;
    
    SELECT jsonb_agg(jsonb_build_object('id', p.id, 'name', COALESCE(p.name, 'Produit'), 'qty', x.qty, 'price', p.price, 'image', COALESCE(p.image, ''), 'size', x.selectedSize, 'variant', x.selectedVariant))
    INTO v_shop_items
    FROM public.products p JOIN jsonb_to_recordset(p_items) AS x(id uuid, qty int, selectedSize text, selectedVariant text) ON p.id = x.id WHERE p.shop_id = v_shop_id;
    
    v_shop_delivery_fee := ROUND(p_delivery_fee / v_shop_count);
    IF v_total_subtotal > 0 THEN v_shop_discount := ROUND(v_total_discount * (v_shop_subtotal / v_total_subtotal)); ELSE v_shop_discount := 0; END IF;
    v_shop_total := GREATEST(0, v_shop_subtotal + v_shop_delivery_fee - v_shop_discount);
    v_delivery_code := (FLOOR(1000 + RANDOM() * 9000))::text;
    
    INSERT INTO public.orders (checkout_group_id, shop_id, user_id, client_id, vendor_id, customer_name, customer_email, shipping_address, total_amount, status, payment_method, date, items, delivery_code, notes)
    VALUES (v_checkout_group_id, v_shop_id, v_user_id, v_user_id, v_vendor_id, p_customer_name, p_customer_email, p_shipping_address, v_shop_total, 'pending', p_payment_method, now(), v_shop_items, v_delivery_code, p_notes);
  END LOOP;

  RETURN jsonb_build_object('success', true, 'checkout_group_id', v_checkout_group_id, 'total_amount', v_overall_total);
END;
$$;


-- ============================================================================
-- CORRECTIF 4 : HARDENING DE log_analytics_event (ANTI-SPAM)
-- ============================================================================
CREATE OR REPLACE FUNCTION public.log_analytics_event(
  p_shop_id UUID,
  p_product_id UUID,
  p_event_type TEXT,
  p_visitor_id TEXT DEFAULT NULL,
  p_metadata JSONB DEFAULT '{}'::jsonb
)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_is_owner BOOLEAN;
  v_recent_count INT;
BEGIN
  SELECT EXISTS (
    SELECT 1 FROM public.shops 
    WHERE id = p_shop_id AND owner_id = auth.uid()
  ) INTO v_is_owner;

  IF v_is_owner THEN
    RETURN FALSE;
  END IF;

  -- Anti-Spam: Limite d'un type d'événement par visiteur (ou utilisateur) et par produit par heure.
  SELECT COUNT(*) INTO v_recent_count
  FROM public.analytics_events
  WHERE 
    ((p_visitor_id IS NOT NULL AND visitor_id = p_visitor_id) OR (p_visitor_id IS NULL))
    AND shop_id = p_shop_id
    AND product_id = p_product_id
    AND event_type = p_event_type
    AND created_at > NOW() - INTERVAL '1 hour';

  IF v_recent_count > 0 THEN
      -- On retourne TRUE pour tromper les spammeurs, mais on n'insère rien en base
      RETURN TRUE; 
  END IF;

  INSERT INTO public.analytics_events (shop_id, product_id, event_type, visitor_id, metadata)
  VALUES (p_shop_id, p_product_id, p_event_type, p_visitor_id, p_metadata);
  
  RETURN TRUE;
END;
$$;

-- Révocation pour handle_new_order_stock (placé après sa déclaration)
DO $$ 
BEGIN
    IF EXISTS (SELECT 1 FROM pg_proc JOIN pg_namespace ON pg_proc.pronamespace = pg_namespace.oid WHERE pg_proc.proname = 'handle_new_order_stock' AND pg_namespace.nspname = 'public') THEN
        EXECUTE 'REVOKE ALL ON FUNCTION public.handle_new_order_stock() FROM PUBLIC;';
        EXECUTE 'REVOKE ALL ON FUNCTION public.handle_new_order_stock() FROM authenticated;';
        EXECUTE 'REVOKE ALL ON FUNCTION public.handle_new_order_stock() FROM anon;';
    END IF;
END $$;


-- =============================================================================
-- MALIBA MARKETPLACE - CONSOLIDATED PRODUCTION DATABASE REPAIR (PROD-READY ULTRA SECURE)
-- IMPLEMENTS AUTOMATIC ONBOARDING, SOFT-DELETE, EXTENDED RLS CONTROLS & SECURED BUCKETS
-- =============================================================================

-- Ensure setup_complete and soft-delete columns exist on shops
ALTER TABLE public.shops ADD COLUMN IF NOT EXISTS setup_complete BOOLEAN DEFAULT false;
ALTER TABLE public.shops ADD COLUMN IF NOT EXISTS deleted_at TIMESTAMP WITH TIME ZONE NULL;


-- =============================================================================
-- CORRECTION DE LA CRÉATION DE BOUTIQUE PORTÉE PAR AUTH.USERS (ÉVITE LA FK VIOLATION)
-- =============================================================================
-- Étape indispensable : On crée ou s'assure de l'existence de la table profiles
CREATE TABLE IF NOT EXISTS public.profiles (
    id UUID PRIMARY KEY,
    full_name TEXT,
    email TEXT,
    phone TEXT,
    avatar_url TEXT,
    role TEXT DEFAULT 'client',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
);

-- Fonction de trigger durcie : C'est elle qui crée à la fois le profil public, puis la boutique et enfin le compte vendeur.
-- Cela garantit l'intégrité référentielle en une seule transaction (pas de violation FK).
CREATE OR REPLACE FUNCTION public.create_vendor_shop()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    user_role TEXT;
    user_full_name TEXT;
    user_phone TEXT;
    user_shop_name TEXT;
    user_category TEXT;
    user_region TEXT;
BEGIN
    -- Récupération des données depuis les métadonnées de l'inscription
    user_role := COALESCE(NEW.raw_user_meta_data->>'role', 'client');
    user_full_name := COALESCE(NEW.raw_user_meta_data->>'full_name', '');
    user_phone := COALESCE(NEW.raw_user_meta_data->>'phone', '');
    user_shop_name := COALESCE(NEW.raw_user_meta_data->>'shop_name', 'Ma Boutique');
    user_category := COALESCE(NEW.raw_user_meta_data->>'category', 'Général');
    user_region := COALESCE(NEW.raw_user_meta_data->>'region', 'Dakar');

    -- ÉTAPE CRITIQUE : Insertion du Profil d'abord
    INSERT INTO public.profiles (id, full_name, email, phone, role)
    VALUES (
        NEW.id,
        user_full_name,
        COALESCE(NEW.email, ''),
        user_phone,
        user_role
    )
    ON CONFLICT (id) DO UPDATE SET
        full_name = COALESCE(NULLIF(EXCLUDED.full_name, ''), public.profiles.full_name),
        email = COALESCE(NULLIF(EXCLUDED.email, ''), public.profiles.email),
        phone = COALESCE(NULLIF(EXCLUDED.phone, ''), public.profiles.phone),
        role = COALESCE(NULLIF(EXCLUDED.role, ''), public.profiles.role),
        updated_at = NOW();

    -- Si l'utilisateur s'inscrit en tant que Vendeur ('vendor')
    IF user_role = 'vendor' THEN
        -- Insertion de sa boutique
        INSERT INTO public.shops (
            owner_id,
            name,
            category,
            region,
            status,
            setup_complete,
            created_at,
            updated_at
        )
        VALUES (
            NEW.id,
            user_shop_name,
            user_category,
            user_region,
            'pending',
            false,
            NOW(),
            NOW()
        )
        ON CONFLICT (owner_id) DO UPDATE SET
            name = COALESCE(NULLIF(EXCLUDED.name, ''), public.shops.name),
            category = COALESCE(NULLIF(EXCLUDED.category, ''), public.shops.category),
            region = COALESCE(NULLIF(EXCLUDED.region, ''), public.shops.region),
            updated_at = NOW();

        -- Initialisation du compte de solde vendeur dans public.vendors (FK sur profiles)
        INSERT INTO public.vendors (seller_id, available_balance, total_balance, pending_balance, created_at, updated_at)
        VALUES (NEW.id, 0, 0, 0, NOW(), NOW())
        ON CONFLICT (seller_id) DO NOTHING;
    END IF;

    RETURN NEW;
END;
$$;

-- Recréer proprement le trigger sur auth.users
DROP TRIGGER IF EXISTS create_shop_after_user ON auth.users;
CREATE TRIGGER create_shop_after_user
AFTER INSERT ON auth.users
FOR EACH ROW
EXECUTE FUNCTION public.create_vendor_shop();


-- ==========================================
-- CORRECTION 2: STRICT UNIQUENESS CONSTRAINT
-- ==========================================
ALTER TABLE public.shops
DROP CONSTRAINT IF EXISTS shops_owner_unique;

ALTER TABLE public.shops
ADD CONSTRAINT shops_owner_unique
UNIQUE (owner_id);


-- ==========================================
-- CORRECTION 3 & 4: ADVANCED ROW LEVEL SECURITY FOR SHOPS (SOFT DELETE COMPATIBLE)
-- ==========================================
ALTER TABLE public.shops ENABLE ROW LEVEL SECURITY;

-- 1. SELECT Policy
DROP POLICY IF EXISTS shops_public_select ON public.shops;
DROP POLICY IF EXISTS "Public Read Access Shops" ON public.shops;
DROP POLICY IF EXISTS "Enable read access for all users" ON public.shops;

CREATE POLICY shops_public_select
ON public.shops
FOR SELECT
USING (
    deleted_at IS NULL 
    OR owner_id = auth.uid()
);

-- 2. INSERT Policy
DROP POLICY IF EXISTS shops_vendor_insert ON public.shops;
DROP POLICY IF EXISTS "Vendor Insert Own Shop" ON public.shops;

CREATE POLICY shops_vendor_insert
ON public.shops
FOR INSERT
TO authenticated
WITH CHECK (owner_id = auth.uid());

-- 3. UPDATE Policy (Reinforced with USING & WITH CHECK to prevent ownership changes or hacking)
DROP POLICY IF EXISTS shops_vendor_update ON public.shops;
DROP POLICY IF EXISTS "Vendor Update Own Shop" ON public.shops;

CREATE POLICY shops_vendor_update
ON public.shops
FOR UPDATE
TO authenticated
USING (owner_id = auth.uid())
WITH CHECK (owner_id = auth.uid());

-- 4. DELETE Policy (Prevent physical deletions by vendors. Physical deletes are disabled)
DROP POLICY IF EXISTS shops_vendor_delete ON public.shops;
CREATE POLICY shops_vendor_delete
ON public.shops
FOR DELETE
TO authenticated
USING (false);


-- ==========================================
-- CORRECTION 6A: SECURED BUCKET "SHOPS" POLICIES
-- ==========================================
INSERT INTO storage.buckets (id, name, public) 
VALUES ('shops', 'shops', true) 
ON CONFLICT (id) DO NOTHING;

-- Public read access
DO $$ BEGIN
    DROP POLICY IF EXISTS shops_public_read ON storage.objects;
    DROP POLICY IF EXISTS "Public Access Shops" ON storage.objects;
EXCEPTION WHEN OTHERS THEN NULL; END $$;

CREATE POLICY shops_public_read
ON storage.objects
FOR SELECT
USING (bucket_id = 'shops');

-- Securing Upload (checks folder name matches user UID)
DO $$ BEGIN
    DROP POLICY IF EXISTS shops_upload_secure ON storage.objects;
    DROP POLICY IF EXISTS "Vendor Upload Shops" ON storage.objects;
EXCEPTION WHEN OTHERS THEN NULL; END $$;

CREATE POLICY shops_upload_secure
ON storage.objects
FOR INSERT
TO authenticated
WITH CHECK (
    bucket_id = 'shops'
    AND (storage.foldername(name))[1] = auth.uid()::text
);

-- Securing Update (checks folder name matches user UID)
DO $$ BEGIN
    DROP POLICY IF EXISTS shops_update_secure ON storage.objects;
    DROP POLICY IF EXISTS "Vendor Update Shops" ON storage.objects;
EXCEPTION WHEN OTHERS THEN NULL; END $$;

CREATE POLICY shops_update_secure
ON storage.objects
FOR UPDATE
TO authenticated
USING (
    bucket_id = 'shops'
    AND (storage.foldername(name))[1] = auth.uid()::text
);

-- Securing Delete (checks folder name matches user UID)
DO $$ BEGIN
    DROP POLICY IF EXISTS shops_delete_secure ON storage.objects;
    DROP POLICY IF EXISTS "Vendor Delete Shops" ON storage.objects;
EXCEPTION WHEN OTHERS THEN NULL; END $$;

CREATE POLICY shops_delete_secure
ON storage.objects
FOR DELETE
TO authenticated
USING (
    bucket_id = 'shops'
    AND (storage.foldername(name))[1] = auth.uid()::text
);


-- ==========================================
-- CORRECTION 6B: SECURED BUCKET "PRODUCTS" POLICIES
-- ==========================================
INSERT INTO storage.buckets (id, name, public) 
VALUES ('products', 'products', true) 
ON CONFLICT (id) DO NOTHING;

-- Public read access
DO $$ BEGIN
    DROP POLICY IF EXISTS products_public_read ON storage.objects;
    DROP POLICY IF EXISTS "Public Access Products" ON storage.objects;
EXCEPTION WHEN OTHERS THEN NULL; END $$;

CREATE POLICY products_public_read
ON storage.objects
FOR SELECT
USING (bucket_id = 'products');

-- Securing Upload (checks folder name matches user UID)
DO $$ BEGIN
    DROP POLICY IF EXISTS products_upload_secure ON storage.objects;
    DROP POLICY IF EXISTS "Vendor Upload Products" ON storage.objects;
EXCEPTION WHEN OTHERS THEN NULL; END $$;

CREATE POLICY products_upload_secure
ON storage.objects
FOR INSERT
TO authenticated
WITH CHECK (
    bucket_id = 'products'
    AND (storage.foldername(name))[1] = auth.uid()::text
);

-- Securing Update (checks folder name matches user UID)
DO $$ BEGIN
    DROP POLICY IF EXISTS products_update_secure ON storage.objects;
    DROP POLICY IF EXISTS "Vendor Update Products" ON storage.objects;
EXCEPTION WHEN OTHERS THEN NULL; END $$;

CREATE POLICY products_update_secure
ON storage.objects
FOR UPDATE
TO authenticated
USING (
    bucket_id = 'products'
    AND (storage.foldername(name))[1] = auth.uid()::text
);

-- Securing Delete (checks folder name matches user UID)
DO $$ BEGIN
    DROP POLICY IF EXISTS products_delete_secure ON storage.objects;
    DROP POLICY IF EXISTS "Vendor Delete Products" ON storage.objects;
EXCEPTION WHEN OTHERS THEN NULL; END $$;

CREATE POLICY products_delete_secure
ON storage.objects
FOR DELETE
TO authenticated
USING (
    bucket_id = 'products'
    AND (storage.foldername(name))[1] = auth.uid()::text
);

COMMIT;

-- Reload Supabase config
NOTIFY pgrst, 'reload config';
