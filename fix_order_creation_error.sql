
BEGIN;

-- ============================================================
-- NETTOYAGE RADICAL DES POLITIQUES (ORDERS / CHECKOUT_GROUPS)
-- ============================================================
-- Suppression de toutes les politiques existantes pour éviter les conflits
-- et les résidus de comparaisons UUID::text.
-- ============================================================

DO $$
DECLARE
    pol record;
BEGIN
    FOR pol IN 
        SELECT policyname, tablename 
        FROM pg_policies 
        WHERE schemaname = 'public' 
        AND tablename IN ('orders', 'order_items', 'checkout_groups') 
    LOOP
        EXECUTE format('DROP POLICY IF EXISTS %I ON public.%I', pol.policyname, pol.tablename);
    END LOOP;
END $$;

-- ============================================================
-- RECREATION DES POLITIQUES (STRICT UUID)
-- ============================================================

-- 1. CHECKOUT_GROUPS
ALTER TABLE public.checkout_groups ENABLE ROW LEVEL SECURITY;

CREATE POLICY "CG_Insert_Auth"
ON public.checkout_groups FOR INSERT TO authenticated
WITH CHECK (user_id = auth.uid());

CREATE POLICY "CG_Select_Own"
ON public.checkout_groups FOR SELECT TO authenticated
USING (user_id = auth.uid());

CREATE POLICY "CG_Update_Own"
ON public.checkout_groups FOR UPDATE TO authenticated
USING (user_id = auth.uid());

-- 2. ORDERS
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;

-- Insertion : L'utilisateur doit être le propriétaire (user_id ou client_id)
CREATE POLICY "Order_Insert_Own"
ON public.orders FOR INSERT TO authenticated
WITH CHECK (
    user_id = auth.uid() 
    OR client_id = auth.uid()
);

-- Lecture : L'utilisateur (client) OU le vendeur (shop owner)
CREATE POLICY "Order_Select_Own_Or_Vendor"
ON public.orders FOR SELECT TO authenticated
USING (
    user_id = auth.uid() 
    OR client_id = auth.uid()
    OR shop_id IN (
        SELECT id FROM public.shops WHERE owner_id = auth.uid()
    )
);

-- Mise à jour : L'utilisateur (client) OU le vendeur (shop owner)
CREATE POLICY "Order_Update_Own_Or_Vendor"
ON public.orders FOR UPDATE TO authenticated
USING (
    user_id = auth.uid() 
    OR client_id = auth.uid()
    OR shop_id IN (
        SELECT id FROM public.shops WHERE owner_id = auth.uid()
    )
)
WITH CHECK (
    user_id = auth.uid() 
    OR client_id = auth.uid()
    OR shop_id IN (
        SELECT id FROM public.shops WHERE owner_id = auth.uid()
    )
);

-- 3. ORDER_ITEMS
ALTER TABLE public.order_items ENABLE ROW LEVEL SECURITY;

-- Insertion : Lié à une commande que l'utilisateur peut gérer
CREATE POLICY "OrderItem_Insert_Linked"
ON public.order_items FOR INSERT TO authenticated
WITH CHECK (
    EXISTS (
        SELECT 1 FROM public.orders 
        WHERE orders.id = order_items.order_id 
        AND (orders.user_id = auth.uid() OR orders.client_id = auth.uid())
    )
);

-- Lecture : Lié à une commande visible (Client ou Vendeur)
CREATE POLICY "OrderItem_Select_Linked"
ON public.order_items FOR SELECT TO authenticated
USING (
    EXISTS (
        SELECT 1 FROM public.orders 
        LEFT JOIN public.shops ON orders.shop_id = shops.id
        WHERE orders.id = order_items.order_id 
        AND (
            orders.user_id = auth.uid() 
            OR orders.client_id = auth.uid()
            OR shops.owner_id = auth.uid()
        )
    )
);

-- ============================================================
-- VERIFICATION TRIGGER VENDOR (UUID STRICT)
-- ============================================================

CREATE OR REPLACE FUNCTION public.sync_vendor_finances()
RETURNS trigger
LANGUAGE plpgsql
AS $function$
BEGIN
  IF NEW.status = 'paid' THEN
    -- On s'assure que seller_id (UUID) est comparé à NEW.vendor_id (UUID)
    UPDATE public.vendor_balances
    SET
      total_revenue     = COALESCE(total_revenue, 0) + NEW.total_amount,
      available_balance = COALESCE(available_balance, 0) + NEW.total_amount
    WHERE seller_id = NEW.vendor_id;
  END IF;
  RETURN NEW;
END;
$function$;

COMMIT;
