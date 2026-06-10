-- 1. Create slugify function if not exists
CREATE OR REPLACE FUNCTION slugify(title TEXT) RETURNS TEXT AS $$
DECLARE
  slug TEXT;
BEGIN
  slug := lower(title);
  slug := regexp_replace(slug, '[^a-z0-9]+', ' ', 'g');
  slug := trim(slug);
  slug := regexp_replace(slug, '\\s+', '-', 'g');
  RETURN slug;
END;
$$ LANGUAGE plpgsql;

-- 2. Add slug column WITHOUT unique constraint first
ALTER TABLE public.products ADD COLUMN IF NOT EXISTS slug TEXT;

-- 3. Populate existing products with slugs
-- We use COALESCE and handle NULL names just in case
UPDATE public.products 
SET slug = slugify(name) 
WHERE slug IS NULL AND name IS NOT NULL;

-- 4. Handle duplicates by appending a short part of ID to ensure uniqueness
-- This ensures no two products have the same slug
WITH duplicates AS (
  SELECT id, row_number() OVER (PARTITION BY slug ORDER BY created_at) as rn
  FROM public.products
  WHERE slug IS NOT NULL
)
UPDATE public.products p
SET slug = p.slug || '-' || substr(p.id::text, 1, 4)
FROM duplicates d
WHERE p.id = d.id AND d.rn > 1;

-- 5. Now add the UNIQUE constraint safely
-- Drop it first to be clean
ALTER TABLE public.products DROP CONSTRAINT IF EXISTS products_slug_key;
ALTER TABLE public.products ADD CONSTRAINT products_slug_key UNIQUE (slug);

-- 6. Create trigger to auto-slugify products on insert or update
CREATE OR REPLACE FUNCTION generate_product_slug() RETURNS TRIGGER AS $$
BEGIN
  -- Re-generate slug ONLY if name changed or slug is empty
  IF NEW.slug IS NULL OR NEW.slug = '' OR (OLD.name IS NOT NULL AND NEW.name != OLD.name) THEN
    NEW.slug := slugify(NEW.name);
    
    -- Check for uniqueness and append suffix if needed (Recursive loop protection)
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
