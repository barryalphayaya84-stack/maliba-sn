-- Système d'avis clients après livraison

CREATE TABLE IF NOT EXISTS public.reviews (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
    shop_id UUID REFERENCES public.shops(id) ON DELETE CASCADE,
    product_id UUID REFERENCES public.products(id) ON DELETE CASCADE,
    rating INTEGER CHECK (rating >= 1 AND rating <= 5), -- Pour compatibilité
    comment TEXT,
    images TEXT[] DEFAULT array[]::TEXT[],
    status TEXT DEFAULT 'approved',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
);

ALTER TABLE public.reviews ADD COLUMN IF NOT EXISTS order_id UUID REFERENCES public.orders(id) ON DELETE CASCADE;
ALTER TABLE public.reviews ADD COLUMN IF NOT EXISTS shop_id UUID REFERENCES public.shops(id) ON DELETE CASCADE;
ALTER TABLE public.reviews ADD COLUMN IF NOT EXISTS product_rating INTEGER CHECK (product_rating >= 1 AND product_rating <= 5);
ALTER TABLE public.reviews ADD COLUMN IF NOT EXISTS vendor_rating INTEGER CHECK (vendor_rating >= 1 AND vendor_rating <= 5);
ALTER TABLE public.reviews ADD COLUMN IF NOT EXISTS user_name TEXT;
ALTER TABLE public.reviews ADD COLUMN IF NOT EXISTS user_avatar TEXT;

DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'unique_review_per_order_product') THEN
        ALTER TABLE public.reviews ADD CONSTRAINT unique_review_per_order_product UNIQUE(user_id, order_id, product_id);
    END IF;
END $$;

-- RLS
ALTER TABLE public.reviews ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Avis visiteur: lecture publique" ON public.reviews;
CREATE POLICY "Avis visiteur: lecture publique" ON public.reviews
    FOR SELECT USING (status = 'approved');

DROP POLICY IF EXISTS "Avis client: ajout" ON public.reviews;
CREATE POLICY "Avis client: ajout" ON public.reviews
    FOR INSERT WITH CHECK (
        auth.uid() = user_id 
        AND EXISTS (
            SELECT 1 FROM public.orders 
            WHERE id = order_id AND status = 'delivered'
        )
    );

DROP POLICY IF EXISTS "Avis client: modification" ON public.reviews;
CREATE POLICY "Avis client: modification" ON public.reviews
    FOR UPDATE USING (auth.uid() = user_id AND status = 'approved');

DROP POLICY IF EXISTS "Avis vendeur: lecture de ses avis" ON public.reviews;
CREATE POLICY "Avis vendeur: lecture de ses avis" ON public.reviews
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM public.shops 
            WHERE public.shops.id = shop_id AND owner_id = auth.uid()
        )
    );

-- Ajouter des colonnes de notes dans les tables products et shops si elles n'existent pas
ALTER TABLE public.products ADD COLUMN IF NOT EXISTS rating NUMERIC DEFAULT 0;
ALTER TABLE public.products ADD COLUMN IF NOT EXISTS reviews_count INTEGER DEFAULT 0;

ALTER TABLE public.shops ADD COLUMN IF NOT EXISTS rating NUMERIC DEFAULT 0;
ALTER TABLE public.shops ADD COLUMN IF NOT EXISTS reviews_count INTEGER DEFAULT 0;

-- Trigger pour la moyenne des produits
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

DROP TRIGGER IF EXISTS trigger_update_product_rating ON public.reviews;
CREATE TRIGGER trigger_update_product_rating
AFTER INSERT OR UPDATE OR DELETE ON public.reviews
FOR EACH ROW EXECUTE FUNCTION update_product_rating();

-- Trigger pour la moyenne des boutiques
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

DROP TRIGGER IF EXISTS trigger_update_shop_rating ON public.reviews;
CREATE TRIGGER trigger_update_shop_rating
AFTER INSERT OR UPDATE OR DELETE ON public.reviews
FOR EACH ROW EXECUTE FUNCTION update_shop_rating();

-- Trigger pour notification lors de la livraison (status = 'delivered')
CREATE OR REPLACE FUNCTION trigger_review_notification_on_delivery() RETURNS TRIGGER AS $$
BEGIN
    IF NEW.status = 'delivered' AND OLD.status != 'delivered' THEN
        -- Insert a notification for the customer
        INSERT INTO public.notifications (user_id, title, message, type, link, created_at)
        VALUES (
            NEW.user_id,
            'Commande Livrée 📦🎉',
            'Votre commande ' || left(NEW.id::text, 8) || ' a été livrée. Cliquez ici pour noter le produit et le vendeur !',
            'review',
            '/dashboard/client/orders/' || NEW.id || '?action=review',
            now()
        );
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS trigger_order_delivery_notification ON public.orders;
CREATE TRIGGER trigger_order_delivery_notification
AFTER UPDATE ON public.orders
FOR EACH ROW EXECUTE FUNCTION trigger_review_notification_on_delivery();
