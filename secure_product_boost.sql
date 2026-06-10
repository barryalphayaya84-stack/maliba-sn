
-- =============================================================================
-- MALIBA - SECURE PRODUCT BOOSTING SYSTEM (PRODUCTION GRADE)
-- =============================================================================
-- This script ensures financial integrity for the vendor sponsoring system.
-- It handles: Balance checks, Atomic updates, Ownership verification, 
-- and prevents race conditions using Row Level Locking.

BEGIN;

-- 1. ENSURE TABLES EXIST
-- -----------------------------------------------------------------------------

-- Marketing Campaigns tracking table
CREATE TABLE IF NOT EXISTS public.marketing_campaigns (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    shop_id UUID REFERENCES public.shops(id) ON DELETE CASCADE NOT NULL,
    name TEXT NOT NULL,
    type TEXT NOT NULL DEFAULT 'sponsored_product', -- sponsored_product, banner, etc.
    status TEXT DEFAULT 'active' CHECK (status IN ('active', 'completed', 'cancelled')),
    budget NUMERIC NOT NULL DEFAULT 0,
    spent NUMERIC NOT NULL DEFAULT 0,
    start_date TIMESTAMP WITH TIME ZONE DEFAULT now(),
    end_date TIMESTAMP WITH TIME ZONE NOT NULL,
    details JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Ensure vendors table has the balance and doesn't go below zero
-- Note: 'available_balance' is the source of truth for marketing spending.
ALTER TABLE public.vendors ADD COLUMN IF NOT EXISTS available_balance NUMERIC DEFAULT 0;
ALTER TABLE public.vendors DROP CONSTRAINT IF EXISTS balance_non_negative;
ALTER TABLE public.vendors ADD CONSTRAINT balance_non_negative CHECK (available_balance >= 0);

-- MIGRATION: Ensure all shop owners have a record in the vendors table
INSERT INTO public.vendors (seller_id, available_balance)
SELECT owner_id, 0 
FROM public.shops
ON CONFLICT (seller_id) DO NOTHING;

-- SYNC: Populate available_balance for vendors who have sales but 0 balance in the new system
-- This accounts for historical sales before the marketing budget system was unified.
UPDATE public.vendors v
SET available_balance = sub.calculated_balance
FROM (
    SELECT 
        s.owner_id,
        COALESCE(SUM(o.total_amount), 0) - COALESCE((
            SELECT SUM(COALESCE(w.amount_gross, w.amount, 0))
            FROM public.withdrawal_requests w
            WHERE w.seller_id = s.owner_id
            AND w.status IN ('pending', 'approved')
        ), 0) as calculated_balance
    FROM public.shops s
    LEFT JOIN public.orders o ON o.shop_id = s.id 
    WHERE o.status IN ('paid', 'confirmed', 'processing', 'shipped', 'delivered', 'completed')
    GROUP BY s.owner_id
) sub
WHERE v.seller_id = sub.owner_id 
AND (v.available_balance IS NULL OR v.available_balance = 0);

-- Ensure products table has the new boost columns
ALTER TABLE public.products ADD COLUMN IF NOT EXISTS boost_start_date TIMESTAMPTZ;
ALTER TABLE public.products ADD COLUMN IF NOT EXISTS boost_end_date TIMESTAMPTZ;

-- Migrate existing sponsorship data to new columns (One time migration)
DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='products' AND column_name='sale_end') THEN
        UPDATE public.products 
        SET boost_start_date = sale_start, 
            boost_end_date = sale_end 
        WHERE is_sponsored = true AND boost_end_date IS NULL;
    END IF;
END $$;

-- 2. THE ATOMIC ACTIVATION FUNCTION (RPC)
-- -----------------------------------------------------------------------------

CREATE OR REPLACE FUNCTION public.activate_product_boost(
    p_product_ids uuid[],
    p_duration int
)
RETURNS json
LANGUAGE plpgsql
SECURITY DEFINER -- Bypasses RLS to allow system updates
SET search_path = public
AS $$
DECLARE
    v_seller_id uuid;
    v_total_cost numeric;
    v_available_balance numeric;
    v_start_date timestamp with time zone := now();
    v_end_date timestamp with time zone;
    v_shop_id uuid;
    v_product_count int;
    v_cost_per_day numeric := 100; -- PRODUCTION CONSTANT (aligned with frontend)
BEGIN
    -- Force local session variable to bypass the protection trigger for these specific updates
    PERFORM set_config('app.bypass_product_protection', 'true', true);

    -- A. Authentication Check
    v_seller_id := auth.uid();
    IF v_seller_id IS NULL THEN
        RETURN json_build_object('success', false, 'message', 'Non authentifié. Veuillez vous reconnecter.');
    END IF;

    -- B. Input Validation
    IF p_product_ids IS NULL OR array_length(p_product_ids, 1) = 0 THEN
        RETURN json_build_object('success', false, 'message', 'Aucun produit sélectionné.');
    END IF;
    
    IF p_duration <= 0 OR p_duration > 365 THEN
        RETURN json_build_object('success', false, 'message', 'Durée de campagne invalide (1-365 jours).');
    END IF;

    -- C. Ownership & Shop Verification
    SELECT id INTO v_shop_id FROM public.shops WHERE owner_id = v_seller_id LIMIT 1;
    IF v_shop_id IS NULL THEN
        RETURN json_build_object('success', false, 'message', 'Boutique introuvable ou vous n''êtes pas propriétaire.');
    END IF;

    -- Ensure ALL products belong to this vendor and ARE active
    IF EXISTS (
        SELECT 1 
        FROM unnest(p_product_ids) p_id
        LEFT JOIN public.products p ON p.id = p_id
        WHERE p.shop_id IS DISTINCT FROM v_shop_id 
           OR p.id IS NULL 
           OR p.status != 'active'
    ) THEN
        RETURN json_build_object('success', false, 'message', 'Action non autorisée : Certains produits sont invalides ou ne vous appartiennent pas.');
    END IF;

    -- D. Financial Logic
    v_product_count := array_length(p_product_ids, 1);
    v_total_cost := v_product_count * p_duration * v_cost_per_day;

    -- Transactional Lock: Prevent double spending and race conditions
    -- First, ensure the record exists (just in case)
    INSERT INTO public.vendors (seller_id, available_balance)
    VALUES (v_seller_id, 0)
    ON CONFLICT (seller_id) DO NOTHING;

    SELECT available_balance INTO v_available_balance
    FROM public.vendors
    WHERE seller_id = v_seller_id
    FOR UPDATE; 

    IF v_available_balance IS NULL THEN
        -- Backup check if record was somehow not found even after upsert
        v_available_balance := 0;
    END IF;

    -- Strict Balance Enforcement
    IF v_available_balance < v_total_cost THEN
        RETURN json_build_object(
            'success', false, 
            'message', 'Solde insuffisant. Requis: ' || v_total_cost || ' FCFA. Disponible: ' || v_available_balance || ' FCFA.'
        );
    END IF;

    -- E. Atomic Execution
    v_end_date := v_start_date + (p_duration || ' days')::interval;

    -- 1. Deduct Balance (Trigger/Constraint will fail if it goes negative)
    UPDATE public.vendors
    SET available_balance = available_balance - v_total_cost
    WHERE seller_id = v_seller_id;

    -- 2. Update Products
    -- CRITICAL: Activate security bypass to allow updating protected sponsorship columns
    PERFORM set_config('app.bypass_product_protection', 'true', true);

    UPDATE public.products
    SET 
        is_sponsored = true,
        boost_start_date = v_start_date,
        boost_end_date = v_end_date
    WHERE id = ANY(p_product_ids);

    -- Reset bypass after update
    PERFORM set_config('app.bypass_product_protection', 'false', true);

    -- 3. Record Campaign Tracking
    INSERT INTO public.marketing_campaigns (
        shop_id,
        name,
        type,
        budget,
        spent,
        status,
        start_date,
        end_date,
        details
    ) VALUES (
        v_shop_id,
        'Boost Maliba - ' || v_product_count || ' produits / ' || p_duration || 'j',
        'sponsored_product',
        v_total_cost,
        v_total_cost,
        'active',
        v_start_date,
        v_end_date,
        jsonb_build_object(
            'product_ids', p_product_ids, 
            'duration', p_duration,
            'cost_per_day', v_cost_per_day,
            'activated_by', v_seller_id
        )
    );
    
    RETURN json_build_object(
        'success', true, 
        'message', 'Félicitations ! Vos produits sont maintenant sponsorisés.',
        'new_balance', v_available_balance - v_total_cost,
        'end_date', v_end_date
    );

EXCEPTION WHEN OTHERS THEN
    -- Transaction auto-rolls back
    RETURN json_build_object('success', false, 'message', 'Erreur critique: ' || SQLERRM);
END;
$$;

-- 3. HARDENED RLS POLICIES
-- -----------------------------------------------------------------------------

-- VENDORS: No manual balance updates for Anyone
ALTER TABLE public.vendors ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Vendors_Read_Own" ON public.vendors;
DROP POLICY IF EXISTS "Vendors_Update_Self" ON public.vendors;

CREATE POLICY "Vendors_Read_Own" ON public.vendors FOR SELECT TO authenticated USING (seller_id = auth.uid());
-- No UPDATE policy allowing manual balance changes. System RPC (Security Definer) will bypass this.

-- PRODUCTS: Allow vendors to update their products normally
-- Note: We moved the protection logic to a trigger because RLS doesn't support OLD/NEW references.
DROP POLICY IF EXISTS "Vendor_Update_Own_Products" ON public.products;
CREATE POLICY "Vendor_Update_Own_Products"
ON public.products
FOR UPDATE TO authenticated
USING (
  shop_id IN (SELECT id FROM public.shops WHERE owner_id = auth.uid())
)
WITH CHECK (
  shop_id IN (SELECT id FROM public.shops WHERE owner_id = auth.uid())
);

-- PROTECT SPONSORSHIP COLUMNS (Trigger logic)
-- This ensures vendors can't manually set 'is_sponsored' true without paying.
CREATE OR REPLACE FUNCTION public.protect_product_sponsoring_fields()
RETURNS TRIGGER 
LANGUAGE plpgsql
AS $$
BEGIN
    -- Check if the sensitive fields are being changed
    IF (OLD.is_sponsored IS DISTINCT FROM NEW.is_sponsored OR
        OLD.boost_start_date IS DISTINCT FROM NEW.boost_start_date OR
        OLD.boost_end_date IS DISTINCT FROM NEW.boost_end_date) 
    THEN
        -- If it's a regular user update (not from our SECURITY DEFINER RPC bypass or admin)
        -- In most cases, we can check if a special local variable is set
        IF current_setting('app.bypass_product_protection', true) IS DISTINCT FROM 'true' THEN
            -- Revert the changes to these specific fields if they are unauthorized
            NEW.is_sponsored := OLD.is_sponsored;
            NEW.boost_start_date := OLD.boost_start_date;
            NEW.boost_end_date := OLD.boost_end_date;
        END IF;
    END IF;
    RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_protect_product_sponsoring ON public.products;
CREATE TRIGGER trg_protect_product_sponsoring
BEFORE UPDATE ON public.products
FOR EACH ROW EXECUTE FUNCTION public.protect_product_sponsoring_fields();

-- Update the RPC to bypass this protection
-- We add 'SET LOCAL app.bypass_product_protection = 'true'' inside the function.

-- CAMPAIGNS: View history
ALTER TABLE public.marketing_campaigns ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Marketing_History_Own" ON public.marketing_campaigns;
CREATE POLICY "Marketing_History_Own"
ON public.marketing_campaigns FOR SELECT TO authenticated
USING (shop_id IN (SELECT id FROM public.shops WHERE owner_id = auth.uid()));

COMMIT;
