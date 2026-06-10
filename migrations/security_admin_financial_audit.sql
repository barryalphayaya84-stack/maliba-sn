
-- =============================================================================
-- MALIBA ADMIN - FINANCIAL INTEGRATION PATCH
-- =============================================================================

BEGIN;

-- 1. ORDERS RLS - Global Audit Read for Admins
DROP POLICY IF EXISTS "Admins can view all orders" ON public.orders;
CREATE POLICY "Admins can view all orders" 
ON public.orders 
FOR SELECT 
TO authenticated
USING (public.is_admin());

-- 2. MARKETING CAMPAIGNS RLS - Global Audit Read for Admins
DROP POLICY IF EXISTS "Admins can view all marketing campaigns" ON public.marketing_campaigns;
CREATE POLICY "Admins can view all marketing campaigns" 
ON public.marketing_campaigns 
FOR SELECT 
TO authenticated
USING (public.is_admin());

-- 3. ENSURE VENDOR FINANCES RLS (Optional but recommended for Admin flow)
DROP POLICY IF EXISTS "Admins can view all vendor records" ON public.vendors;
CREATE POLICY "Admins can view all vendor records" 
ON public.vendors 
FOR SELECT 
TO authenticated
USING (public.is_admin());

COMMIT;
