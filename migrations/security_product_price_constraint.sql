-- Migration: Contrainte CHECK sur la cohérence des prix des produits
-- Conforme à la CORRECTION 2

BEGIN;

-- 1. Nettoyer les prix invalides avant d'ajouter la contrainte (cohérence)
UPDATE public.products 
SET price = 100 
WHERE price IS NULL OR price <= 0;

UPDATE public.products 
SET discount_price = NULL 
WHERE discount_price IS NOT NULL AND (discount_price <= 0 OR discount_price >= price);

-- 2. Supprimer la contrainte existante si présente afin de la remplacer
ALTER TABLE public.products 
DROP CONSTRAINT IF EXISTS chk_price_coherence;

-- 3. Ajouter la nouvelle contrainte restrictive
ALTER TABLE public.products ADD CONSTRAINT chk_price_coherence CHECK (
  price > 0
  AND (discount_price IS NULL OR (discount_price > 0 AND discount_price < price))
);

COMMIT;
