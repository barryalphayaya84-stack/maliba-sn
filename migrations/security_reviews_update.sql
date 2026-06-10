-- CORRECTION 5 — SQL : Sécuriser l'UPDATE des avis
-- Empêche le client de modifier le product_id ou shop_id d'un avis lors d'une mise à jour.

BEGIN;

DROP POLICY IF EXISTS "Avis client: modification" ON public.reviews;
CREATE POLICY "Avis client: modification" ON public.reviews
  FOR UPDATE TO authenticated
  USING (auth.uid() = user_id AND status = 'approved')
  WITH CHECK (
    auth.uid() = user_id
    AND product_id = (SELECT product_id FROM public.reviews WHERE id = reviews.id)
    AND shop_id = (SELECT shop_id FROM public.reviews WHERE id = reviews.id)
  );

COMMIT;
