
BEGIN;

-- ============================================================
-- CORRECTIF RLS : ACCÈS LIVREURS (COURIERS)
-- ============================================================
-- Ce script ajoute les politiques manquantes pour permettre aux livreurs
-- de voir et d'interagir avec les commandes de leur boutique assignée.
-- ============================================================

-- 1. Nettoyage des anciennes politiques potentielles pour éviter les conflits
DROP POLICY IF EXISTS "Courier View Shop Orders" ON public.orders;
DROP POLICY IF EXISTS "Courier Update Shop Orders" ON public.orders;

-- 2. Politique de LECTURE (SELECT)
-- Permet au livreur de voir TOUTES les commandes de la boutique à laquelle il est rattaché.
-- Cela inclut les commandes "en préparation" (disponibles) et celles qui lui sont assignées.
CREATE POLICY "Courier View Shop Orders"
ON public.orders
FOR SELECT
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM public.couriers c
    WHERE c.id = auth.uid()        -- L'utilisateur connecté est bien un livreur
    AND c.shop_id = orders.shop_id -- La commande appartient à sa boutique
  )
);

-- 3. Politique de MODIFICATION (UPDATE)
-- Permet au livreur de prendre une commande (update courier_id) 
-- ou de changer son statut (update status/delivery_step).
CREATE POLICY "Courier Update Shop Orders"
ON public.orders
FOR UPDATE
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM public.couriers c
    WHERE c.id = auth.uid()
    AND c.shop_id = orders.shop_id
  )
)
WITH CHECK (
  EXISTS (
    SELECT 1 FROM public.couriers c
    WHERE c.id = auth.uid()
    AND c.shop_id = orders.shop_id
  )
);

COMMIT;
