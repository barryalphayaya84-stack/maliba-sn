-- Renforcement de la sécurité RLS pour les vendeurs (Correction 6)
-- S'assure de l'existence du rôle 'vendor' dans la table profiles pour toute opération sur 'shops' et 'products'

-- 1. Table public.shops
DROP POLICY IF EXISTS "Vendor Insert Own Shop" ON public.shops;
DROP POLICY IF EXISTS "Vendor Update Own Shop" ON public.shops;

CREATE POLICY "Vendor Insert Own Shop"
ON public.shops
FOR INSERT TO authenticated
WITH CHECK (
  owner_id = auth.uid()
  AND EXISTS (
    SELECT 1 FROM public.profiles 
    WHERE id = auth.uid() AND role = 'vendor'
  )
);

CREATE POLICY "Vendor Update Own Shop"
ON public.shops
FOR UPDATE TO authenticated
USING (
  owner_id = auth.uid()
  AND EXISTS (
    SELECT 1 FROM public.profiles 
    WHERE id = auth.uid() AND role = 'vendor'
  )
)
WITH CHECK (
  owner_id = auth.uid()
  AND EXISTS (
    SELECT 1 FROM public.profiles 
    WHERE id = auth.uid() AND role = 'vendor'
  )
);

-- 2. Table public.products
DROP POLICY IF EXISTS "Vendor Manage Products" ON public.products;

CREATE POLICY "Vendor Manage Products"
ON public.products
FOR ALL TO authenticated
USING (
  (
    vendor_id = auth.uid()
    OR shop_id IN (
      SELECT id FROM public.shops WHERE owner_id = auth.uid()
    )
  )
  AND EXISTS (
    SELECT 1 FROM public.profiles 
    WHERE id = auth.uid() AND role = 'vendor'
  )
)
WITH CHECK (
  (
    vendor_id = auth.uid()
    OR shop_id IN (
      SELECT id FROM public.shops WHERE owner_id = auth.uid()
    )
  )
  AND EXISTS (
    SELECT 1 FROM public.profiles 
    WHERE id = auth.uid() AND role = 'vendor'
  )
);
