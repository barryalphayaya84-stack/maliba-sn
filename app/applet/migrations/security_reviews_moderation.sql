-- CORRECTION 7 — SQL : Avis en attente de modération par défaut
-- Sécurise la visibilité des avis en attente et force la valeur par défaut à 'pending'.

BEGIN;

-- 1. Forcer la valeur par défaut de status à 'pending'
ALTER TABLE public.reviews ALTER COLUMN status SET DEFAULT 'pending';

-- 2. Mettre à jour les avis existants sans statut vers un statut par défaut
UPDATE public.reviews SET status = 'approved' WHERE status IS NULL;

-- 3. Adapter la policy SELECT de lecture des avis : n'exposer au public que les avis approuvés,
-- mais laisser les auteurs et les vendeurs concernés voir l'intégralité de leurs avis (pour modération)
DROP POLICY IF EXISTS "Public Read Reviews" ON public.reviews;
DROP POLICY IF EXISTS "Public Read Reviews" ON reviews;
CREATE POLICY "Public Read Reviews" ON public.reviews
  FOR SELECT USING (
    status = 'approved' 
    OR auth.uid() = user_id 
    OR product_id IN (
      SELECT id FROM public.products 
      WHERE vendor_id = auth.uid() 
      OR shop_id IN (SELECT id FROM public.shops WHERE owner_id = auth.uid())
    )
  );

COMMIT;
