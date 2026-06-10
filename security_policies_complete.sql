
BEGIN;

-- ============================================================
-- CORRECTIF GLOBAL RLS (UUID STRICT + ROLE AUTHENTICATED)
-- ============================================================
-- Ce script remplace toutes les policies utilisant des casts "::text"
-- par des comparaisons natives UUID = UUID.
-- Il sécurise également les accès en remplaçant "TO public" par "TO authenticated".
-- ============================================================

-- 1. COURIERS
DROP POLICY IF EXISTS "Courier Manage Self" ON public.couriers;
DROP POLICY IF EXISTS "Courier Self Register" ON public.couriers;

CREATE POLICY "Courier Manage Self"
ON public.couriers
FOR ALL TO authenticated
USING (id = auth.uid())
WITH CHECK (id = auth.uid());

CREATE POLICY "Courier Self Register"
ON public.couriers
FOR INSERT TO authenticated
WITH CHECK (id = auth.uid());

-- 2. FAVORITES
DROP POLICY IF EXISTS "Client Manage Favorites" ON public.favorites;

CREATE POLICY "Client Manage Favorites"
ON public.favorites
FOR ALL TO authenticated
USING (user_id = auth.uid())
WITH CHECK (user_id = auth.uid());

-- 3. NOTIFICATIONS
DROP POLICY IF EXISTS "User Manage Notifications" ON public.notifications;

CREATE POLICY "User Manage Notifications"
ON public.notifications
FOR ALL TO authenticated
USING (user_id = auth.uid())
WITH CHECK (user_id = auth.uid());

-- 4. PROFILES
DROP POLICY IF EXISTS "Users Insert Own Profile" ON public.profiles;
DROP POLICY IF EXISTS "Users Update Own Profile" ON public.profiles;

CREATE POLICY "Users Insert Own Profile"
ON public.profiles
FOR INSERT TO authenticated
WITH CHECK (id = auth.uid());

CREATE POLICY "Users Update Own Profile"
ON public.profiles
FOR UPDATE TO authenticated
USING (id = auth.uid())
WITH CHECK (id = auth.uid());

-- 5. REVIEWS
DROP POLICY IF EXISTS "Client Create Review" ON public.reviews;

CREATE POLICY "Client Create Review"
ON public.reviews
FOR INSERT TO authenticated
WITH CHECK (user_id = auth.uid());

-- 6. SHOP FOLLOWERS
DROP POLICY IF EXISTS "Client Manage Follow" ON public.shop_followers;

CREATE POLICY "Client Manage Follow"
ON public.shop_followers
FOR ALL TO authenticated
USING (user_id = auth.uid())
WITH CHECK (user_id = auth.uid());

-- 7. SHOPS
DROP POLICY IF EXISTS "Vendor Insert Own Shop" ON public.shops;
DROP POLICY IF EXISTS "Vendor Update Own Shop" ON public.shops;

CREATE POLICY "Vendor Insert Own Shop"
ON public.shops
FOR INSERT TO authenticated
WITH CHECK (
  owner_id = auth.uid()
  AND EXISTS (
    SELECT 1 FROM public.profiles 
    WHERE id = auth.uid() AND role = 'vendor'
  )
);

CREATE POLICY "Vendor Update Own Shop"
ON public.shops
FOR UPDATE TO authenticated
USING (
  owner_id = auth.uid()
  AND EXISTS (
    SELECT 1 FROM public.profiles 
    WHERE id = auth.uid() AND role = 'vendor'
  )
)
WITH CHECK (
  owner_id = auth.uid()
  AND EXISTS (
    SELECT 1 FROM public.profiles 
    WHERE id = auth.uid() AND role = 'vendor'
  )
);

-- 8. SUPPORT TICKETS
DROP POLICY IF EXISTS "User Manage Tickets" ON public.support_tickets;

CREATE POLICY "User Manage Tickets"
ON public.support_tickets
FOR ALL TO authenticated
USING (user_id = auth.uid())
WITH CHECK (user_id = auth.uid());

-- 9. VENDOR NOTIFICATIONS
DROP POLICY IF EXISTS "Vendor Manage Notifications" ON public.vendor_notifications;

CREATE POLICY "Vendor Manage Notifications"
ON public.vendor_notifications
FOR ALL TO authenticated
USING (user_id = auth.uid())
WITH CHECK (user_id = auth.uid());

-- 10. VERIFICATION REQUESTS
DROP POLICY IF EXISTS "Vendor Manage KYC" ON public.verification_requests;

CREATE POLICY "Vendor Manage KYC"
ON public.verification_requests
FOR ALL TO authenticated
USING (seller_id = auth.uid())
WITH CHECK (seller_id = auth.uid());

-- 11. WITHDRAWAL REQUESTS
DROP POLICY IF EXISTS "Vendor Manage Withdrawals" ON public.withdrawal_requests;

CREATE POLICY "Vendor Manage Withdrawals"
ON public.withdrawal_requests
FOR ALL TO authenticated
USING (seller_id = auth.uid())
WITH CHECK (seller_id = auth.uid());

-- 12. PRODUCTS
DROP POLICY IF EXISTS "Vendor Manage Products" ON public.products;

CREATE POLICY "Vendor Manage Products"
ON public.products
FOR ALL TO authenticated
USING (
  (
    vendor_id = auth.uid()
    OR shop_id IN (
      SELECT id FROM public.shops WHERE owner_id = auth.uid()
    )
  )
  AND EXISTS (
    SELECT 1 FROM public.profiles 
    WHERE id = auth.uid() AND role = 'vendor'
  )
)
WITH CHECK (
  (
    vendor_id = auth.uid()
    OR shop_id IN (
      SELECT id FROM public.shops WHERE owner_id = auth.uid()
    )
  )
  AND EXISTS (
    SELECT 1 FROM public.profiles 
    WHERE id = auth.uid() AND role = 'vendor'
  )
);

COMMIT;
