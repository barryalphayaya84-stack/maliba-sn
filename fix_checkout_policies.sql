
BEGIN;

-- 1. CORRECTION FONCTION ADMIN (Strict UUID)
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS boolean
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.profiles
    WHERE id = auth.uid()
      AND role = 'admin'
  );
$$;

-- 2. RÉACTIVATION SÉCURITÉ
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.checkout_groups ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_items ENABLE ROW LEVEL SECURITY;

-- 3. NETTOYAGE ANCIENNES POLITIQUES
-- Checkout Groups
DROP POLICY IF EXISTS "CG admin all" ON public.checkout_groups;
DROP POLICY IF EXISTS "CG client select own" ON public.checkout_groups;
DROP POLICY IF EXISTS "CG client insert own" ON public.checkout_groups;
DROP POLICY IF EXISTS "CG client update own" ON public.checkout_groups;

-- Orders
DROP POLICY IF EXISTS "ORD admin all" ON public.orders;
DROP POLICY IF EXISTS "ORD client select own" ON public.orders;
DROP POLICY IF EXISTS "ORD client insert own" ON public.orders;
DROP POLICY IF EXISTS "ORD client update own" ON public.orders;
DROP POLICY IF EXISTS "ORD vendor select shop" ON public.orders;
DROP POLICY IF EXISTS "ORD vendor update shop" ON public.orders;

-- Order Items
DROP POLICY IF EXISTS "OI admin all" ON public.order_items;
DROP POLICY IF EXISTS "OI client select by parent" ON public.order_items;
DROP POLICY IF EXISTS "OI client insert by parent" ON public.order_items;
DROP POLICY IF EXISTS "OI vendor select by shop" ON public.order_items;

-- 4. CRÉATION DES POLITIQUES

-- === Checkout Groups ===
CREATE POLICY "CG admin all"
ON public.checkout_groups FOR ALL TO authenticated
USING (public.is_admin())
WITH CHECK (public.is_admin());

CREATE POLICY "CG client select own"
ON public.checkout_groups FOR SELECT TO authenticated
USING (user_id = auth.uid());

CREATE POLICY "CG client insert own"
ON public.checkout_groups FOR INSERT TO authenticated
WITH CHECK (user_id = auth.uid());

CREATE POLICY "CG client update own"
ON public.checkout_groups FOR UPDATE TO authenticated
USING (user_id = auth.uid())
WITH CHECK (user_id = auth.uid());

-- === Orders ===
CREATE POLICY "ORD admin all"
ON public.orders FOR ALL TO authenticated
USING (public.is_admin())
WITH CHECK (public.is_admin());

CREATE POLICY "ORD client select own"
ON public.orders FOR SELECT TO authenticated
USING (user_id = auth.uid() OR client_id = auth.uid());

-- Patch: Supporte user_id OU client_id OU insertion anonyme initiale
CREATE POLICY "ORD client insert own"
ON public.orders FOR INSERT TO authenticated
WITH CHECK (
  (user_id = auth.uid())
  OR (client_id = auth.uid())
  OR (user_id IS NULL AND client_id IS NULL)
);

-- Patch: Supporte user_id OU client_id
CREATE POLICY "ORD client update own"
ON public.orders FOR UPDATE TO authenticated
USING (
  (user_id = auth.uid()) OR (client_id = auth.uid())
)
WITH CHECK (
  (user_id = auth.uid()) OR (client_id = auth.uid())
);

-- Politiques Vendeurs (Crucial pour le dashboard)
CREATE POLICY "ORD vendor select shop"
ON public.orders FOR SELECT TO authenticated
USING (
  shop_id IN (
    SELECT id FROM public.shops WHERE owner_id = auth.uid()
  )
);

CREATE POLICY "ORD vendor update shop"
ON public.orders FOR UPDATE TO authenticated
USING (
  shop_id IN (
    SELECT id FROM public.shops WHERE owner_id = auth.uid()
  )
)
WITH CHECK (
  shop_id IN (
    SELECT id FROM public.shops WHERE owner_id = auth.uid()
  )
);

-- === Order Items ===
CREATE POLICY "OI admin all"
ON public.order_items FOR ALL TO authenticated
USING (public.is_admin())
WITH CHECK (public.is_admin());

-- Patch: Vérifie user_id OU client_id sur le parent
CREATE POLICY "OI client select by parent"
ON public.order_items FOR SELECT TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM public.orders o
    WHERE o.id = order_items.order_id
      AND (o.user_id = auth.uid() OR o.client_id = auth.uid())
  )
);

-- Patch: Vérifie user_id OU client_id sur le parent
CREATE POLICY "OI client insert by parent"
ON public.order_items FOR INSERT TO authenticated
WITH CHECK (
  EXISTS (
    SELECT 1 FROM public.orders o
    WHERE o.id = order_items.order_id
      AND (o.user_id = auth.uid() OR o.client_id = auth.uid())
  )
);

CREATE POLICY "OI vendor select by shop"
ON public.order_items FOR SELECT TO authenticated
USING (
  EXISTS (
    SELECT 1
    FROM public.orders o
    JOIN public.shops s ON s.id = o.shop_id
    WHERE o.id = order_items.order_id
      AND s.owner_id = auth.uid()
  )
);

COMMIT;
