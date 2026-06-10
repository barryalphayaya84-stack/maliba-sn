
-- 1. Create loyalty_points table
CREATE TABLE IF NOT EXISTS public.loyalty_points (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id) NOT NULL,
    order_id UUID REFERENCES public.orders(id),
    points INTEGER NOT NULL CHECK (points > 0),
    reason TEXT, -- e.g., 'achat', 'bonus', 'expiration'
    created_at TIMESTAMPTZ DEFAULT NOW(),
    expires_at TIMESTAMPTZ DEFAULT (NOW() + INTERVAL '1 year')
);

-- 2. Enable RLS and add policy
ALTER TABLE public.loyalty_points ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can view own loyalty points" ON public.loyalty_points;
CREATE POLICY "Users can view own loyalty points" ON public.loyalty_points
    FOR SELECT
    USING (auth.uid() = user_id);

-- 3. Trigger to award points on order payment
CREATE OR REPLACE FUNCTION public.handle_order_loyalty_points()
RETURNS TRIGGER AS $$
BEGIN
    -- Award points when order status changes to 'paid'
    IF (OLD.status IS DISTINCT FROM NEW.status AND NEW.status = 'paid') THEN
        INSERT INTO public.loyalty_points (user_id, order_id, points, reason)
        VALUES (
            NEW.user_id, 
            NEW.id, 
            GREATEST(1, FLOOR(NEW.total_amount / 1000)::INTEGER), 
            'achat'
        );
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS trg_order_loyalty_points ON public.orders;
CREATE TRIGGER trg_order_loyalty_points
AFTER UPDATE ON public.orders
FOR EACH ROW
WHEN (OLD.status IS DISTINCT FROM NEW.status AND NEW.status = 'paid')
EXECUTE FUNCTION public.handle_order_loyalty_points();

-- 4. Create loyalty_balance view
CREATE OR REPLACE VIEW public.loyalty_balance AS
SELECT 
    user_id, 
    SUM(points) as total_points
FROM 
    public.loyalty_points
WHERE 
    expires_at > NOW()
GROUP BY 
    user_id;
