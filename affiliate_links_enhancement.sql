
-- Add product_id to affiliate_links for better tracking
ALTER TABLE public.affiliate_links 
ADD COLUMN IF NOT EXISTS product_id UUID REFERENCES public.products(id) ON DELETE SET NULL,
ADD COLUMN IF NOT EXISTS campaign_slug TEXT;

-- Index for performance
CREATE INDEX IF NOT EXISTS idx_affiliate_links_product_id ON public.affiliate_links(product_id);
CREATE INDEX IF NOT EXISTS idx_affiliate_links_campaign_slug ON public.affiliate_links(campaign_slug);

-- Ensure RLS is still valid
-- The existing policies usually cover all columns unless specifically restricted, but let's be sure.
-- Existing policies in affiliate_system_schema.sql:
-- CREATE POLICY "Affiliates can manage their own links" ON public.affiliate_links... 

-- Logic for slug handling was already added in product_slug_migration.sql
