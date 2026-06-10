-- Fix infinite recursion on admin_profiles table

DO $$ 
DECLARE
  pol record;
BEGIN
  -- Drop all existing policies on admin_profiles to avoid conflicts
  FOR pol IN SELECT policyname FROM pg_policies WHERE tablename = 'admin_profiles'
  LOOP
    EXECUTE format('DROP POLICY IF EXISTS %I ON admin_profiles', pol.policyname);
  END LOOP;
END $$;

-- Drop the function if it was created
DROP FUNCTION IF EXISTS public.is_admin();

-- 1. Create a non-recursive SELECT policy.
-- Making SELECT public/authenticated avoids all recursion when other tables check admin_profiles.
CREATE POLICY "Anyone can read admin profiles"
ON admin_profiles FOR SELECT
USING (true);

-- 2. Restrict INSERT/UPDATE/DELETE to authenticated admins.
-- This does not cause recursion because SELECTing from admin_profiles to check permissions 
-- uses the open SELECT policy above.
CREATE POLICY "Admins can modify admin profiles"
ON admin_profiles FOR ALL
USING (auth.uid() IN (SELECT id FROM admin_profiles))
WITH CHECK (auth.uid() IN (SELECT id FROM admin_profiles));


