-- CORRECTION 6 — SQL : Forcer le filtre status actif au niveau RLS
-- Filtre directement au niveau RLS pour les produits actifs et les boutiques actives/validées.

BEGIN;

DROP POLICY IF EXISTS "Public Read Active Products" ON public.products;
CREATE POLICY "Public Read Active Products" ON public.products
  FOR SELECT USING (status = 'active');

DROP POLICY IF EXISTS "Public Read Active Shops" ON public.shops;
CREATE POLICY "Public Read Active Shops" ON public.shops
  FOR SELECT USING (status IN ('active', 'Validated'));

COMMIT;
