-- Fix infinite recursion on products by using SECURITY DEFINER function for RLS checks

-- 1. Redéfinir RLS sur products proprement
DROP POLICY IF EXISTS "Public Read Products" ON public.products;
DROP POLICY IF EXISTS "Vendor Manage Products" ON public.products;

-- Function to check shop owner without recursion
CREATE OR REPLACE FUNCTION public.is_shop_owner(p_shop_id UUID)
RETURNS boolean
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.shops
    WHERE id = p_shop_id
      AND owner_id = auth.uid()
  );
$$;

CREATE POLICY "Public Read Products" 
ON public.products FOR SELECT 
USING (status = 'active');

CREATE POLICY "Vendor Manage Products"
ON public.products
FOR ALL TO authenticated
USING (
  vendor_id = auth.uid()
  OR public.is_shop_owner(shop_id)
);

-- 2. Refaire les triggers avec SECURITY DEFINER pour contourner RLS interne
CREATE OR REPLACE FUNCTION update_product_rating() RETURNS TRIGGER AS $$
BEGIN
    UPDATE public.products
    SET rating = (
            SELECT COALESCE(AVG(product_rating), 0)
            FROM public.reviews
            WHERE product_id = NEW.product_id AND status = 'approved' AND product_rating IS NOT NULL
        ),
        reviews_count = (
            SELECT COUNT(*)
            FROM public.reviews
            WHERE product_id = NEW.product_id AND status = 'approved' AND product_rating IS NOT NULL
        )
    WHERE id = NEW.product_id;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE FUNCTION update_shop_rating() RETURNS TRIGGER AS $$
BEGIN
    UPDATE public.shops
    SET rating = (
            SELECT COALESCE(AVG(vendor_rating), 0)
            FROM public.reviews
            WHERE shop_id = NEW.shop_id AND status = 'approved' AND vendor_rating IS NOT NULL
        ),
        reviews_count = (
            SELECT COUNT(*)
            FROM public.reviews
            WHERE shop_id = NEW.shop_id AND status = 'approved' AND vendor_rating IS NOT NULL
        )
    WHERE id = NEW.shop_id;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 3. Redéfinir la politique des reviews "Avis vendeur" au cas où
DROP POLICY IF EXISTS "Avis vendeur: lecture de ses avis" ON public.reviews;
CREATE POLICY "Avis vendeur: lecture de ses avis" ON public.reviews
    FOR SELECT USING (
        public.is_shop_owner(shop_id)
    );
