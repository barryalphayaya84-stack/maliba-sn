-- CORRECTION 3 — SQL : Corriger le trigger avis sur DELETE
-- Sur un DELETE, NEW est NULL, donc on doit utiliser OLD.product_id / OLD.shop_id.

BEGIN;

-- 1. Fonction de mise à jour des notes de produit robuste
CREATE OR REPLACE FUNCTION public.update_product_rating() 
RETURNS TRIGGER 
LANGUAGE plpgsql 
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_product_id uuid;
BEGIN
  IF TG_OP = 'DELETE' THEN
    v_product_id := OLD.product_id;
  ELSE
    v_product_id := NEW.product_id;
  END IF;

  IF v_product_id IS NOT NULL THEN
    UPDATE public.products
    SET rating = (
            SELECT COALESCE(AVG(product_rating), 0)
            FROM public.reviews
            WHERE product_id = v_product_id AND status = 'approved' AND product_rating IS NOT NULL
        ),
        reviews_count = (
            SELECT COUNT(*)
            FROM public.reviews
            WHERE product_id = v_product_id AND status = 'approved' AND product_rating IS NOT NULL
        )
    WHERE id = v_product_id;
  END IF;

  RETURN COALESCE(NEW, OLD);
END;
$$;

-- 2. Fonction de mise à jour des notes de boutique robuste
CREATE OR REPLACE FUNCTION public.update_shop_rating() 
RETURNS TRIGGER 
LANGUAGE plpgsql 
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_shop_id uuid;
BEGIN
  IF TG_OP = 'DELETE' THEN
    v_shop_id := OLD.shop_id;
  ELSE
    v_shop_id := NEW.shop_id;
  END IF;

  IF v_shop_id IS NOT NULL THEN
    UPDATE public.shops
    SET rating = (
            SELECT COALESCE(AVG(vendor_rating), 0)
            FROM public.reviews
            WHERE shop_id = v_shop_id AND status = 'approved' AND vendor_rating IS NOT NULL
        ),
        reviews_count = (
            SELECT COUNT(*)
            FROM public.reviews
            WHERE shop_id = v_shop_id AND status = 'approved' AND vendor_rating IS NOT NULL
        )
    WHERE id = v_shop_id;
  END IF;

  RETURN COALESCE(NEW, OLD);
END;
$$;

COMMIT;
