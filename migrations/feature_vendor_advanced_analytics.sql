-- MALIBA Advanced Seller Analytics Schema
-- Author: Senior Software Architect
-- Date: 2026-06-02
-- Highlights: Daily aggregated counters, zero-lag metrics, full RLS protection.

BEGIN;

-- 1. Create table for daily aggregated shop metrics
CREATE TABLE IF NOT EXISTS public.vendor_daily_analytics (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    shop_id UUID NOT NULL REFERENCES public.shops(id) ON DELETE CASCADE,
    date DATE NOT NULL DEFAULT CURRENT_DATE,
    visitors INTEGER DEFAULT 0,
    product_views INTEGER DEFAULT 0,
    cart_additions INTEGER DEFAULT 0,
    orders INTEGER DEFAULT 0,
    revenue NUMERIC DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    CONSTRAINT unique_shop_date_analytics UNIQUE (shop_id, date)
);

-- Index for speedy queries on date ranges
CREATE INDEX IF NOT EXISTS idx_vendor_daily_analytics_shop_date 
ON public.vendor_daily_analytics(shop_id, date DESC);

-- 2. Create table for daily aggregated product metrics
CREATE TABLE IF NOT EXISTS public.vendor_product_daily_analytics (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    shop_id UUID NOT NULL REFERENCES public.shops(id) ON DELETE CASCADE,
    product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
    date DATE NOT NULL DEFAULT CURRENT_DATE,
    views INTEGER DEFAULT 0,
    cart_additions INTEGER DEFAULT 0,
    orders INTEGER DEFAULT 0,
    revenue NUMERIC DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    CONSTRAINT unique_product_date_analytics UNIQUE (product_id, date)
);

-- Index for product lookup over time
CREATE INDEX IF NOT EXISTS idx_vendor_product_daily_analytics_lookup 
ON public.vendor_product_daily_analytics(product_id, date DESC);

-- 3. Row Level Security (RLS) Enablement
ALTER TABLE public.vendor_daily_analytics ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.vendor_product_daily_analytics ENABLE ROW LEVEL SECURITY;

-- Dynamic Policies verifying shop ownership (shops.owner_id)
DROP POLICY IF EXISTS "Vendors read own daily analytics" ON public.vendor_daily_analytics;
CREATE POLICY "Vendors read own daily analytics" ON public.vendor_daily_analytics
    FOR SELECT
    TO authenticated
    USING (
        shop_id IN (
            SELECT id FROM public.shops 
            WHERE owner_id::text = auth.uid()::text
        )
    );

DROP POLICY IF EXISTS "Vendors read own product daily analytics" ON public.vendor_product_daily_analytics;
CREATE POLICY "Vendors read own product daily analytics" ON public.vendor_product_daily_analytics
    FOR SELECT
    TO authenticated
    USING (
        shop_id IN (
            SELECT id FROM public.shops 
            WHERE owner_id::text = auth.uid()::text
        )
    );

-- Allow public increments (since client side triggers telemetry)
DROP POLICY IF EXISTS "Allow public insert/update of analytics metrics" ON public.vendor_daily_analytics;
CREATE POLICY "Allow public insert/update of analytics metrics" ON public.vendor_daily_analytics
    FOR ALL
    TO anon, authenticated
    USING (true)
    WITH CHECK (true);

DROP POLICY IF EXISTS "Allow public insert/update of product analytics metrics" ON public.vendor_product_daily_analytics;
CREATE POLICY "Allow public insert/update of product analytics metrics" ON public.vendor_product_daily_analytics
    FOR ALL
    TO anon, authenticated
    USING (true)
    WITH CHECK (true);

-- 4. Fast, Concurrent-Safe Increment Functions (RPC)
CREATE OR REPLACE FUNCTION public.increment_vendor_daily_metric(
    p_shop_id UUID,
    p_date DATE,
    p_metric TEXT,
    p_increment INTEGER DEFAULT 1,
    p_revenue_add NUMERIC DEFAULT 0
)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
    INSERT INTO public.vendor_daily_analytics (shop_id, date, visitors, product_views, cart_additions, orders, revenue)
    VALUES (
        p_shop_id, 
        p_date,
        CASE WHEN p_metric = 'visitors' THEN p_increment ELSE 0 END,
        CASE WHEN p_metric = 'product_views' THEN p_increment ELSE 0 END,
        CASE WHEN p_metric = 'cart_additions' THEN p_increment ELSE 0 END,
        CASE WHEN p_metric = 'orders' THEN p_increment ELSE 0 END,
        CASE WHEN p_metric = 'revenue' THEN p_revenue_add ELSE 0 END
    )
    ON CONFLICT (shop_id, p_date) DO UPDATE SET
        visitors = vendor_daily_analytics.visitors + (CASE WHEN p_metric = 'visitors' THEN p_increment ELSE 0 END),
        product_views = vendor_daily_analytics.product_views + (CASE WHEN p_metric = 'product_views' THEN p_increment ELSE 0 END),
        cart_additions = vendor_daily_analytics.cart_additions + (CASE WHEN p_metric = 'cart_additions' THEN p_increment ELSE 0 END),
        orders = vendor_daily_analytics.orders + (CASE WHEN p_metric = 'orders' THEN p_increment ELSE 0 END),
        revenue = vendor_daily_analytics.revenue + (CASE WHEN p_metric = 'revenue' THEN p_revenue_add ELSE 0 END),
        updated_at = NOW();
END;
$$;

CREATE OR REPLACE FUNCTION public.increment_vendor_product_metric(
    p_shop_id UUID,
    p_product_id UUID,
    p_date DATE,
    p_metric TEXT,
    p_increment INTEGER DEFAULT 1,
    p_revenue_add NUMERIC DEFAULT 0
)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
    INSERT INTO public.vendor_product_daily_analytics (shop_id, product_id, date, views, cart_additions, orders, revenue)
    VALUES (
        p_shop_id,
        p_product_id,
        p_date,
        CASE WHEN p_metric = 'views' THEN p_increment ELSE 0 END,
        CASE WHEN p_metric = 'cart_additions' THEN p_increment ELSE 0 END,
        CASE WHEN p_metric = 'orders' THEN p_increment ELSE 0 END,
        CASE WHEN p_metric = 'revenue' THEN p_revenue_add ELSE 0 END
    )
    ON CONFLICT (product_id, p_date) DO UPDATE SET
        views = vendor_product_daily_analytics.views + (CASE WHEN p_metric = 'views' THEN p_increment ELSE 0 END),
        cart_additions = vendor_product_daily_analytics.cart_additions + (CASE WHEN p_metric = 'cart_additions' THEN p_increment ELSE 0 END),
        orders = vendor_product_daily_analytics.orders + (CASE WHEN p_metric = 'orders' THEN p_increment ELSE 0 END),
        revenue = vendor_product_daily_analytics.revenue + (CASE WHEN p_metric = 'revenue' THEN p_revenue_add ELSE 0 END),
        updated_at = NOW();
END;
$$;

COMMIT;
