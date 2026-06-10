BEGIN;

-- ============================================================================
-- ÉTAPE 0 : VÉRIFICATION DU SCHÉMA ET TABLES NÉCESSAIRES
-- ============================================================================
DO $$ 
DECLARE
  missing_tables TEXT[] := '{}';
  req_tables TEXT[] := ARRAY['orders', 'checkout_groups', 'coupons', 'promo_code_usages', 'products', 'shops'];
  t TEXT;
BEGIN
  FOREACH t IN ARRAY req_tables LOOP
    IF NOT EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = t) THEN
      missing_tables := missing_tables || t;
    END IF;
  END LOOP;
  
  IF array_length(missing_tables, 1) > 0 THEN
    RAISE NOTICE 'ATTENTION : Les tables suivantes sont manquantes : %', missing_tables;
  END IF;
END $$;


-- ============================================================================
-- CORRECTIF A : SÉCURISATION DU TRIGGER DE STOCK (handle_new_order_stock)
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
          IF NOT EXISTS (
            SELECT 1 FROM public.products p
            JOIN public.shops s ON p.shop_id = s.id
            WHERE p.id = clean_id AND s.status = 'active'
          ) THEN
              RAISE EXCEPTION 'Produit invalide ou boutique non autorisée dans le panier.';
          END IF;

          -- Modification anti stock-négatif : l'UPDATE filtrée sur stock >= qty_val
          UPDATE public.products
          SET 
            stock = stock - qty_val,
            sales = COALESCE(sales, 0) + qty_val
          WHERE id = clean_id AND stock >= qty_val;

          IF NOT FOUND THEN
             RAISE EXCEPTION 'Stock insuffisant pour le produit %', clean_id;
          END IF;

          IF var_val IS NOT NULL THEN
              SELECT variants INTO val_variants FROM public.products WHERE id = clean_id;
              IF val_variants IS NOT NULL AND jsonb_typeof(val_variants) = 'array' THEN
                  new_variants := '[]'::jsonb;
                  var_found := false;
                  FOR v_item IN SELECT * FROM jsonb_array_elements(val_variants)
                  LOOP
                      IF v_item->>'id' = var_val THEN
                          var_found := true;
                          IF v_item->'sizes' IS NOT NULL AND jsonb_typeof(v_item->'sizes') = 'array' THEN
                              new_sizes := '[]'::jsonb;
                              size_found := false;
                              FOR s_item IN SELECT * FROM jsonb_array_elements(v_item->'sizes')
                              LOOP
                                  IF s_item->>'id' = size_val OR s_item->>'name' = size_val THEN
                                      size_found := true;
                                      s_item := jsonb_set(s_item, '{stock}', to_jsonb(GREATEST(0, COALESCE((s_item->>'stock')::int, 0) - qty_val)));
                                  END IF;
                                  new_sizes := new_sizes || s_item;
                              END LOOP;
                              v_item := jsonb_set(v_item, '{sizes}', new_sizes);
                          END IF;
                      END IF;
                      new_variants := new_variants || v_item;
                  END LOOP;
                  IF var_found THEN
                      UPDATE public.products SET variants = new_variants WHERE id = clean_id;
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
-- CORRECTIF B : ANALYTICS EVENTS (SÉCURITÉ RENFORCÉE PAR RPC EXCLUSIVE)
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

DO $$ BEGIN
    DROP POLICY IF EXISTS "Public can insert analytics" ON public.analytics_events;
    DROP POLICY IF EXISTS "Authenticated can insert analytics" ON public.analytics_events;
    DROP POLICY IF EXISTS "Vendors can view own analytics" ON public.analytics_events;
EXCEPTION WHEN OTHERS THEN END $$;

CREATE POLICY "Vendors can view own analytics" ON public.analytics_events 
FOR SELECT TO authenticated 
USING (shop_id IN (SELECT id FROM public.shops WHERE owner_id = auth.uid()));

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
BEGIN
  SELECT EXISTS (
    SELECT 1 FROM public.shops 
    WHERE id = p_shop_id AND owner_id = auth.uid()
  ) INTO v_is_owner;

  IF v_is_owner THEN
    RETURN FALSE;
  END IF;

  INSERT INTO public.analytics_events (shop_id, product_id, event_type, visitor_id, metadata)
  VALUES (p_shop_id, p_product_id, p_event_type, p_visitor_id, p_metadata);
  
  RETURN TRUE;
END;
$$;


-- ============================================================================
-- CORRECTIF C : ANTI-OVERSELLING & VÉRIFICATION DU CHECKOUT + RACE CONDITION
-- ============================================================================
DO $$ BEGIN
    ALTER TABLE public.products DROP CONSTRAINT IF EXISTS chk_product_price;
    ALTER TABLE public.products DROP CONSTRAINT IF EXISTS chk_product_stock;
    ALTER TABLE public.products DROP CONSTRAINT IF EXISTS chk_product_weight;
EXCEPTION WHEN OTHERS THEN END $$;

ALTER TABLE public.products
  ADD CONSTRAINT chk_product_price CHECK (price > 0),
  ADD CONSTRAINT chk_product_stock CHECK (stock >= 0);

DO $$ 
BEGIN
  IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='products' AND column_name='weight') THEN
    ALTER TABLE public.products ADD CONSTRAINT chk_product_weight CHECK (weight >= 0);
  END IF;
END $$;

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

  FOR v_item IN 
    SELECT value FROM jsonb_array_elements(p_items) ORDER BY (value->>'id')::uuid
  LOOP
    v_product_id := (v_item->>'id')::uuid;
    v_qty := COALESCE((v_item->>'qty')::int, 1);
    
    IF v_qty <= 0 THEN
      RAISE EXCEPTION 'Quantité invalide pour le produit %', v_product_id;
    END IF;

    SELECT price, stock, name
    INTO v_price, v_stock, v_name
    FROM public.products
    WHERE id = v_product_id 
    FOR UPDATE;
    
    IF v_price IS NULL THEN
      RAISE EXCEPTION 'Produit % introuvable.', v_product_id;
    END IF;
    
    IF v_stock IS NOT NULL AND v_stock < v_qty THEN
      RAISE EXCEPTION 'STOCKS_INSUFFICIENTS:% (Max: %)', COALESCE(v_name, v_product_id::text), v_stock;
    END IF;
    
    v_total_subtotal := v_total_subtotal + (v_price * v_qty);
  END LOOP;

  IF p_promo_code IS NOT NULL AND TRIM(p_promo_code) <> '' THEN
    -- Mofidication Race condition sur Coupon : Ajout FOR UPDATE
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
        IF EXISTS (SELECT 1 FROM public.promo_code_usages WHERE user_id = v_user_id AND UPPER(code) = UPPER(TRIM(p_promo_code))) THEN
          RAISE EXCEPTION 'Ce code promo a déjà été utilisé par votre compte.';
        END IF;
        IF UPPER(TRIM(p_promo_code)) = 'MALIBA10' THEN v_total_discount := ROUND(v_total_subtotal * 0.10);
        ELSIF UPPER(TRIM(p_promo_code)) = 'MALIBA15' THEN v_total_discount := ROUND(v_total_subtotal * 0.15);
        ELSIF UPPER(TRIM(p_promo_code)) = 'BIENVENUE' THEN v_total_discount := ROUND(v_total_subtotal * 0.20);
        END IF;
        INSERT INTO public.promo_code_usages (user_id, code) VALUES (v_user_id, UPPER(TRIM(p_promo_code)));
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
  FROM public.products p
  JOIN jsonb_to_recordset(p_items) AS x(id uuid) ON p.id = x.id;
  
  IF v_shop_count = 0 THEN v_shop_count := 1; END IF;

  FOR v_shop_id IN 
    SELECT DISTINCT p.shop_id FROM public.products p JOIN jsonb_to_recordset(p_items) AS x(id uuid) ON p.id = x.id
  LOOP
    SELECT owner_id INTO v_vendor_id FROM public.shops WHERE id = v_shop_id;
    
    SELECT COALESCE(SUM(p.price * x.qty), 0) INTO v_shop_subtotal
    FROM public.products p JOIN jsonb_to_recordset(p_items) AS x(id uuid, qty int) ON p.id = x.id WHERE p.shop_id = v_shop_id;
    
    SELECT jsonb_agg(jsonb_build_object('id', p.id, 'name', COALESCE(p.name, 'Produit'), 'qty', x.qty, 'price', p.price, 'image', COALESCE(p.image, ''), 'size', x.selectedSize, 'variant', x.selectedVariant))
    INTO v_shop_items
    FROM public.products p JOIN jsonb_to_recordset(p_items) AS x(id uuid, qty int, selectedSize text, selectedVariant text) ON p.id = x.id WHERE p.shop_id = v_shop_id;
    
    v_shop_delivery_fee := ROUND(p_delivery_fee / v_shop_count);
    
    IF v_total_subtotal > 0 THEN 
      v_shop_discount := ROUND(v_total_discount * (v_shop_subtotal / v_total_subtotal));
    ELSE 
      v_shop_discount := 0; 
    END IF;
    
    v_shop_total := GREATEST(0, v_shop_subtotal + v_shop_delivery_fee - v_shop_discount);
    v_delivery_code := (FLOOR(1000 + RANDOM() * 9000))::text;
    
    INSERT INTO public.orders (checkout_group_id, shop_id, user_id, client_id, vendor_id, customer_name, customer_email, shipping_address, total_amount, status, payment_method, date, items, delivery_code, notes)
    VALUES (v_checkout_group_id, v_shop_id, v_user_id, v_user_id, v_vendor_id, p_customer_name, p_customer_email, p_shipping_address, v_shop_total, 'pending', p_payment_method, now(), v_shop_items, v_delivery_code, p_notes);
  END LOOP;

  v_result := jsonb_build_object('success', true, 'checkout_group_id', v_checkout_group_id, 'total_amount', v_overall_total);
  RETURN v_result;
END;
$$;


-- ============================================================================
-- CORRECTIF D : SHOPS PUBLIC SELECT & SHOP AUDIT LOGS
-- ============================================================================
DO $$ BEGIN
    DROP POLICY IF EXISTS "shops_public_select" ON public.shops;
    DROP POLICY IF EXISTS "Public Read Active Shops" ON public.shops;
EXCEPTION WHEN OTHERS THEN END $$;

DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='shops' AND column_name='deleted_at') THEN
        EXECUTE 'CREATE POLICY "shops_public_select" ON public.shops FOR SELECT USING ((deleted_at IS NULL AND lower(status) IN (''active'', ''validated'', ''approuvé'')) OR owner_id = auth.uid())';
    ELSE
        EXECUTE 'CREATE POLICY "shops_public_select" ON public.shops FOR SELECT USING (lower(status) IN (''active'', ''validated'', ''approuvé'') OR owner_id = auth.uid())';
    END IF;
END $$;

CREATE TABLE IF NOT EXISTS public.shop_audit_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    shop_id UUID NOT NULL,
    table_name TEXT NOT NULL,
    action TEXT NOT NULL,
    old_data JSONB,
    new_data JSONB,
    performed_by UUID,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.shop_audit_logs ENABLE ROW LEVEL SECURITY;

DO $$ BEGIN
    DROP POLICY IF EXISTS "Vendors can view audit logs" ON public.shop_audit_logs;
EXCEPTION WHEN OTHERS THEN END $$;

CREATE POLICY "Vendors can view audit logs" ON public.shop_audit_logs 
FOR SELECT TO authenticated 
USING (shop_id IN (SELECT id FROM public.shops WHERE owner_id = auth.uid()));

CREATE OR REPLACE FUNCTION audit_shop_changes()
RETURNS TRIGGER 
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    v_shop_id UUID;
    v_user_id UUID;
BEGIN
    v_user_id := auth.uid();
    
    IF TG_TABLE_NAME = 'shops' THEN
        v_shop_id := COALESCE(NEW.id, OLD.id);
    ELSIF TG_TABLE_NAME IN ('products', 'orders', 'couriers') THEN
        v_shop_id := COALESCE(NEW.shop_id, OLD.shop_id);
    END IF;

    IF v_shop_id IS NOT NULL THEN
        INSERT INTO public.shop_audit_logs (shop_id, table_name, action, old_data, new_data, performed_by)
        VALUES (
            v_shop_id, 
            TG_TABLE_NAME, 
            TG_OP, 
            CASE WHEN TG_OP IN ('UPDATE', 'DELETE') THEN to_jsonb(OLD) ELSE NULL END, 
            CASE WHEN TG_OP IN ('INSERT', 'UPDATE') THEN to_jsonb(NEW) ELSE NULL END, 
            v_user_id
        );
    END IF;
    
    IF TG_OP = 'DELETE' THEN 
        RETURN OLD; 
    ELSE 
        RETURN NEW; 
    END IF;
END;
$$;

DO $$ BEGIN
    DROP TRIGGER IF EXISTS audit_shops_trigger ON public.shops;
    DROP TRIGGER IF EXISTS audit_products_trigger ON public.products;
    DROP TRIGGER IF EXISTS audit_orders_trigger ON public.orders;
    DROP TRIGGER IF EXISTS audit_couriers_trigger ON public.couriers;
EXCEPTION WHEN OTHERS THEN END $$;

CREATE TRIGGER audit_shops_trigger AFTER INSERT OR UPDATE OR DELETE ON public.shops FOR EACH ROW EXECUTE FUNCTION audit_shop_changes();
CREATE TRIGGER audit_products_trigger AFTER INSERT OR UPDATE OR DELETE ON public.products FOR EACH ROW EXECUTE FUNCTION audit_shop_changes();
CREATE TRIGGER audit_orders_trigger AFTER INSERT OR UPDATE OR DELETE ON public.orders FOR EACH ROW EXECUTE FUNCTION audit_shop_changes();
CREATE TRIGGER audit_couriers_trigger AFTER INSERT OR UPDATE OR DELETE ON public.couriers FOR EACH ROW EXECUTE FUNCTION audit_shop_changes();


-- ============================================================================
-- CORRECTIF E : PROTECTIONS SECURITY DEFINER (HARDENING)
-- ============================================================================
REVOKE ALL ON FUNCTION public.validate_and_create_order(jsonb, text, numeric, text, text, text, text, text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.validate_and_create_order(jsonb, text, numeric, text, text, text, text, text) TO authenticated;

REVOKE ALL ON FUNCTION public.log_analytics_event(UUID, UUID, TEXT, TEXT, JSONB) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.log_analytics_event(UUID, UUID, TEXT, TEXT, JSONB) TO authenticated;

REVOKE ALL ON FUNCTION public.audit_shop_changes() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.audit_shop_changes() TO authenticated;

REVOKE ALL ON FUNCTION public.handle_new_order_stock() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.handle_new_order_stock() TO authenticated;


-- ============================================================================
-- CORRECTIF F : KYC STORAGE UPDATE
-- ============================================================================
DO $$ BEGIN
    DROP POLICY IF EXISTS "Sellers can view own KYC" ON storage.objects;
    DROP POLICY IF EXISTS "Sellers can upload own KYC" ON storage.objects;
    DROP POLICY IF EXISTS "Sellers can update own KYC" ON storage.objects;
    DROP POLICY IF EXISTS "Sellers can delete own KYC" ON storage.objects;
EXCEPTION WHEN OTHERS THEN END $$;

CREATE POLICY "Sellers can view own KYC" ON storage.objects FOR SELECT TO authenticated USING (bucket_id = 'vendor-kyc' AND auth.uid()::text = (string_to_array(name, '/'))[1]);
CREATE POLICY "Sellers can upload own KYC" ON storage.objects FOR INSERT TO authenticated WITH CHECK (bucket_id = 'vendor-kyc' AND auth.uid()::text = (string_to_array(name, '/'))[1]);
CREATE POLICY "Sellers can update own KYC" ON storage.objects FOR UPDATE TO authenticated USING (bucket_id = 'vendor-kyc' AND auth.uid()::text = (string_to_array(name, '/'))[1]);
CREATE POLICY "Sellers can delete own KYC" ON storage.objects FOR DELETE TO authenticated USING (bucket_id = 'vendor-kyc' AND auth.uid()::text = (string_to_array(name, '/'))[1]);

COMMIT;
