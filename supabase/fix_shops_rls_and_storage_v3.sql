-- =============================================================================
-- MALIBA MARKETPLACE - CONSOLIDATED PRODUCTION DATABASE REPAIR (PROD-READY ULTRA SECURE)
-- IMPLEMENTS AUTOMATIC ONBOARDING, SOFT-DELETE, EXTENDED RLS CONTROLS & SECURED BUCKETS
-- =============================================================================

BEGIN;

-- ==========================================
-- SCHEMA ROBUSTNESS (PRE-CHECKS)
-- ==========================================

-- Check and ensure setup_complete and soft-delete columns exist on shops
ALTER TABLE public.shops ADD COLUMN IF NOT EXISTS setup_complete BOOLEAN DEFAULT false;
ALTER TABLE public.shops ADD COLUMN IF NOT EXISTS deleted_at TIMESTAMP WITH TIME ZONE NULL;


-- ==========================================
-- CORRECTION 1: CREATE AUTOMATIC SHOP ON SIGN-UP
-- ==========================================
CREATE OR REPLACE FUNCTION public.create_vendor_shop()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
    INSERT INTO public.shops (
        owner_id,
        name,
        status,
        setup_complete,
        created_at,
        updated_at
    )
    VALUES (
        NEW.id,
        'Ma Boutique',
        'pending',
        false,
        NOW(),
        NOW()
    )
    ON CONFLICT (owner_id) DO NOTHING;

    RETURN NEW;
END;
$$;

-- Drop and recreate the trigger to hook into Auth.users signup flow
DROP TRIGGER IF EXISTS create_shop_after_user ON auth.users;
CREATE TRIGGER create_shop_after_user
AFTER INSERT ON auth.users
FOR EACH ROW
EXECUTE FUNCTION public.create_vendor_shop();


-- ==========================================
-- CORRECTION 2: STRICT UNIQUENESS CONSTRAINT
-- ==========================================
ALTER TABLE public.shops
DROP CONSTRAINT IF EXISTS shops_owner_unique;

ALTER TABLE public.shops
ADD CONSTRAINT shops_owner_unique
UNIQUE (owner_id);


-- ==========================================
-- CORRECTION 3 & 4: ADVANCED ROW LEVEL SECURITY FOR SHOPS (SOFT DELETE COMPATIBLE)
-- ==========================================
ALTER TABLE public.shops ENABLE ROW LEVEL SECURITY;

-- 1. SELECT Policy (Enforce soft-delete check: public can only view non-deleted shops; owner can view regardless)
DROP POLICY IF EXISTS shops_public_select ON public.shops;
DROP POLICY IF EXISTS "Public Read Access Shops" ON public.shops;
DROP POLICY IF EXISTS "Enable read access for all users" ON public.shops;

CREATE POLICY shops_public_select
ON public.shops
FOR SELECT
USING (
    deleted_at IS NULL 
    OR owner_id = auth.uid()
);

-- 2. INSERT Policy
DROP POLICY IF EXISTS shops_vendor_insert ON public.shops;
DROP POLICY IF EXISTS "Vendor Insert Own Shop" ON public.shops;

CREATE POLICY shops_vendor_insert
ON public.shops
FOR INSERT
TO authenticated
WITH CHECK (owner_id = auth.uid());

-- 3. UPDATE Policy (Reinforced with USING & WITH CHECK to prevent ownership changes or hacking)
DROP POLICY IF EXISTS shops_vendor_update ON public.shops;
DROP POLICY IF EXISTS "Vendor Update Own Shop" ON public.shops;

CREATE POLICY shops_vendor_update
ON public.shops
FOR UPDATE
TO authenticated
USING (owner_id = auth.uid())
WITH CHECK (owner_id = auth.uid());

-- 4. DELETE Policy (Prevent physical deletions by vendors. Physical deletes are disabled for general users/vendors)
DROP POLICY IF EXISTS shops_vendor_delete ON public.shops;
CREATE POLICY shops_vendor_delete
ON public.shops
FOR DELETE
TO authenticated
USING (false); -- Returns false immediately, blocking physical deletes. Vendors must use soft-delete setting "deleted_at" = NOW() & status = 'deleted'


-- ==========================================
-- CORRECTION 6A: SECURED BUCKET "SHOPS" POLICIES
-- ==========================================
-- Ensure shops bucket is public
INSERT INTO storage.buckets (id, name, public) 
VALUES ('shops', 'shops', true) 
ON CONFLICT (id) DO NOTHING;

-- Public read access
DROP POLICY IF EXISTS shops_public_read ON storage.objects;
DROP POLICY IF EXISTS "Public Access Shops" ON storage.objects;
CREATE POLICY shops_public_read
ON storage.objects
FOR SELECT
USING (bucket_id = 'shops');

-- Securing Upload (checks folder name matches user UID)
DROP POLICY IF EXISTS shops_upload_secure ON storage.objects;
DROP POLICY IF EXISTS "Vendor Upload Shops" ON storage.objects;
CREATE POLICY shops_upload_secure
ON storage.objects
FOR INSERT
TO authenticated
WITH CHECK (
    bucket_id = 'shops'
    AND (storage.foldername(name))[1] = auth.uid()::text
);

-- Securing Update (checks folder name matches user UID)
DROP POLICY IF EXISTS shops_update_secure ON storage.objects;
DROP POLICY IF EXISTS "Vendor Update Shops" ON storage.objects;
CREATE POLICY shops_update_secure
ON storage.objects
FOR UPDATE
TO authenticated
USING (
    bucket_id = 'shops'
    AND (storage.foldername(name))[1] = auth.uid()::text
);

-- Securing Delete (checks folder name matches user UID)
DROP POLICY IF EXISTS shops_delete_secure ON storage.objects;
DROP POLICY IF EXISTS "Vendor Delete Shops" ON storage.objects;
CREATE POLICY shops_delete_secure
ON storage.objects
FOR DELETE
TO authenticated
USING (
    bucket_id = 'shops'
    AND (storage.foldername(name))[1] = auth.uid()::text
);


-- ==========================================
-- CORRECTION 6B: SECURED BUCKET "PRODUCTS" POLICIES
-- ==========================================
-- Ensure products bucket is public
INSERT INTO storage.buckets (id, name, public) 
VALUES ('products', 'products', true) 
ON CONFLICT (id) DO NOTHING;

-- Public read access
DROP POLICY IF EXISTS products_public_read ON storage.objects;
DROP POLICY IF EXISTS "Public Access Products" ON storage.objects;
CREATE POLICY products_public_read
ON storage.objects
FOR SELECT
USING (bucket_id = 'products');

-- Securing Upload (checks folder name matches user UID)
DROP POLICY IF EXISTS products_upload_secure ON storage.objects;
DROP POLICY IF EXISTS "Vendor Upload Products" ON storage.objects;
CREATE POLICY products_upload_secure
ON storage.objects
FOR INSERT
TO authenticated
WITH CHECK (
    bucket_id = 'products'
    AND (storage.foldername(name))[1] = auth.uid()::text
);

-- Securing Update (checks folder name matches user UID)
DROP POLICY IF EXISTS products_update_secure ON storage.objects;
DROP POLICY IF EXISTS "Vendor Update Products" ON storage.objects;
CREATE POLICY products_update_secure
ON storage.objects
FOR UPDATE
TO authenticated
USING (
    bucket_id = 'products'
    AND (storage.foldername(name))[1] = auth.uid()::text
);

-- Securing Delete (checks folder name matches user UID)
DROP POLICY IF EXISTS products_delete_secure ON storage.objects;
DROP POLICY IF EXISTS "Vendor Delete Products" ON storage.objects;
CREATE POLICY products_delete_secure
ON storage.objects
FOR DELETE
TO authenticated
USING (
    bucket_id = 'products'
    AND (storage.foldername(name))[1] = auth.uid()::text
);

COMMIT;

-- Reload Supabase config
NOTIFY pgrst, 'reload config';
