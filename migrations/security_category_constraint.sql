-- Migration: Restreindre les catégories de produits et de boutiques
-- Conforme à la CORRECTION 3

BEGIN;

-- 1. Nettoyer les catégories existantes non conformes pour éviter l'échec de la contrainte
UPDATE public.products
SET category = 'Autres'
WHERE category NOT IN (
  'Mode & Vêtements', 'Téléphones & Tablettes', 'Informatique & Bureau',
  'Electroménager', 'Maison & Déco', 'Beauté & Santé', 'Alimentation & Boissons',
  'Bébé & Jouets', 'Sports & Loisirs', 'Auto & Moto', 'Bricolage & Jardin',
  'Montres & Bijoux', 'Livres & Papeterie', 'Autres'
) OR category IS NULL;

UPDATE public.shops
SET category = 'Autres'
WHERE category NOT IN (
  'Mode & Vêtements', 'Téléphones & Tablettes', 'Informatique & Bureau',
  'Electroménager', 'Maison & Déco', 'Beauté & Santé', 'Alimentation & Boissons',
  'Bébé & Jouets', 'Sports & Loisirs', 'Auto & Moto', 'Bricolage & Jardin',
  'Montres & Bijoux', 'Livres & Papeterie', 'Autres'
) OR category IS NULL;

-- 2. Supprimer les contraintes si elles existent déjà
ALTER TABLE public.products DROP CONSTRAINT IF EXISTS chk_product_category;
ALTER TABLE public.shops DROP CONSTRAINT IF EXISTS chk_shop_category;

-- 3. Ajouter les nouvelles contraintes CHECK
ALTER TABLE public.products ADD CONSTRAINT chk_product_category CHECK (
  category IN (
    'Mode & Vêtements', 'Téléphones & Tablettes', 'Informatique & Bureau',
    'Electroménager', 'Maison & Déco', 'Beauté & Santé', 'Alimentation & Boissons',
    'Bébé & Jouets', 'Sports & Loisirs', 'Auto & Moto', 'Bricolage & Jardin',
    'Montres & Bijoux', 'Livres & Papeterie', 'Autres'
  )
);

ALTER TABLE public.shops ADD CONSTRAINT chk_shop_category CHECK (
  category IN (
    'Mode & Vêtements', 'Téléphones & Tablettes', 'Informatique & Bureau',
    'Electroménager', 'Maison & Déco', 'Beauté & Santé', 'Alimentation & Boissons',
    'Bébé & Jouets', 'Sports & Loisirs', 'Auto & Moto', 'Bricolage & Jardin',
    'Montres & Bijoux', 'Livres & Papeterie', 'Autres'
  )
);

COMMIT;
