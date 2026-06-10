-- =============================================================================
-- MALIBA - MISE À JOUR BASE DE DONNÉES (SQL COMPLET)
-- Exécutez ce script dans l'éditeur SQL de votre console Supabase
-- =============================================================================

-- 1. CRÉATION DE LA FONCTION SLUGIFY (POUR LES URLS PROS)
CREATE OR REPLACE FUNCTION slugify(title TEXT) RETURNS TEXT AS $$
DECLARE
  slug TEXT;
BEGIN
  -- Convert to lower case
  slug := lower(title);
  -- Replace special characters with spaces
  slug := regexp_replace(slug, '[^a-z0-9]+', ' ', 'g');
  -- Trim spaces from both ends
  slug := trim(slug);
  -- Replace spaces with dashes
  slug := regexp_replace(slug, '\\s+', '-', 'g');
  RETURN slug;
END;
$$ LANGUAGE plpgsql;

-- 2. MISE À JOUR DE LA TABLE PRODUCTS (SLUGS)
ALTER TABLE public.products ADD COLUMN IF NOT EXISTS slug TEXT;

-- Peupler les slugs manquants
UPDATE public.products 
SET slug = slugify(name) 
WHERE slug IS NULL AND name IS NOT NULL;

-- Gérer les doublons avant d'ajouter la contrainte unique
WITH duplicates AS (
  SELECT id, row_number() OVER (PARTITION BY slug ORDER BY created_at) as rn
  FROM public.products
  WHERE slug IS NOT NULL
)
UPDATE public.products p
SET slug = p.slug || '-' || substr(p.id::text, 1, 4)
FROM duplicates d
WHERE p.id = d.id AND d.rn > 1;

-- Ajouter la contrainte unique
ALTER TABLE public.products DROP CONSTRAINT IF EXISTS products_slug_key;
ALTER TABLE public.products ADD CONSTRAINT products_slug_key UNIQUE (slug);

-- Trigger pour auto-slugifier
CREATE OR REPLACE FUNCTION generate_product_slug() RETURNS TRIGGER AS $$
BEGIN
  IF NEW.slug IS NULL OR NEW.slug = '' OR (OLD.name IS NOT NULL AND NEW.name != OLD.name) THEN
    NEW.slug := slugify(NEW.name);
    WHILE EXISTS (SELECT 1 FROM public.products WHERE slug = NEW.slug AND id != NEW.id) LOOP
      NEW.slug := NEW.slug || '-' || floor(random() * 1000)::text;
    END LOOP;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS tr_product_slug ON public.products;
CREATE TRIGGER tr_product_slug
BEFORE INSERT OR UPDATE ON public.products
FOR EACH ROW EXECUTE FUNCTION generate_product_slug();

-- 3. MISE À JOUR DE LA TABLE AFFILIATE_LINKS
ALTER TABLE public.affiliate_links 
ADD COLUMN IF NOT EXISTS product_id UUID REFERENCES public.products(id) ON DELETE SET NULL,
ADD COLUMN IF NOT EXISTS campaign_slug TEXT;

-- Index pour la performance
CREATE INDEX IF NOT EXISTS idx_affiliate_links_product_id ON public.affiliate_links(product_id);
CREATE INDEX IF NOT EXISTS idx_affiliate_links_campaign_slug ON public.affiliate_links(campaign_slug);

-- 4. MISE À JOUR DE LA TABLE AFFILIATES (Compatibilité)
ALTER TABLE public.affiliates ADD COLUMN IF NOT EXISTS user_id UUID REFERENCES public.profiles(id);
ALTER TABLE public.affiliates ADD COLUMN IF NOT EXISTS full_name TEXT;
ALTER TABLE public.affiliates ADD COLUMN IF NOT EXISTS email TEXT;
ALTER TABLE public.affiliates ADD COLUMN IF NOT EXISTS phone TEXT;
ALTER TABLE public.affiliates ADD COLUMN IF NOT EXISTS commission_rate NUMERIC DEFAULT 0.05;

-- Si id est le user_id, on remplit user_id si vide
UPDATE public.affiliates SET user_id = id WHERE user_id IS NULL;

-- 5. FONCTION POUR LES CLICS (Optionnel si non présent)
CREATE OR REPLACE FUNCTION increment_link_clicks(link_uuid UUID)
RETURNS VOID AS $$
BEGIN
  UPDATE public.affiliate_links
  SET clicks = clicks + 1
  WHERE id = link_uuid;
END;
$$ LANGUAGE plpgsql;

-- 5. FONCTION POUR LES CONVERSIONS (Optionnel si non présent)
CREATE OR REPLACE FUNCTION increment_link_conversions(link_uuid UUID)
RETURNS VOID AS $$
BEGIN
  UPDATE public.affiliate_links
  SET conversions = conversions + 1
  WHERE id = link_uuid;
END;
$$ LANGUAGE plpgsql;
