-- 1. Préparation de la structure
ALTER TABLE public.couriers 
ADD COLUMN IF NOT EXISTS status TEXT DEFAULT 'pending' 
CHECK (status IN ('pending', 'active', 'inactive'));

-- 2. Nettoyage des anciennes politiques
DROP POLICY IF EXISTS "Courier Update Shop Orders" ON public.orders;
DROP POLICY IF EXISTS "Courier Update Own Orders" ON public.orders;

-- 3. Nouvelle politique : un livreur peut seulement :
-- (a) s'assigner une commande non encore assignée (courier_id IS NULL)
-- (b) mettre à jour ses propres commandes (courier_id = auth.uid())
-- Condition : il doit être 'active'
CREATE POLICY "Courier Update Own Orders" ON public.orders
FOR UPDATE TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM public.couriers c
    WHERE c.id = auth.uid()
    AND c.shop_id = orders.shop_id
    AND c.status = 'active'
  )
  AND (orders.courier_id IS NULL OR orders.courier_id = auth.uid())
)
WITH CHECK (
  EXISTS (
    SELECT 1 FROM public.couriers c
    WHERE c.id = auth.uid()
    AND c.shop_id = orders.shop_id
    AND c.status = 'active'
  )
  AND (orders.courier_id IS NULL OR orders.courier_id = auth.uid())
);
