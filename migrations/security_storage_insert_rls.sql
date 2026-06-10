-- Shops INSERT
DROP POLICY IF EXISTS "Vendor Upload Shop Images" ON storage.objects;
CREATE POLICY "Vendor Upload Shop Images" ON storage.objects FOR INSERT TO authenticated
WITH CHECK (
  bucket_id = 'shops' AND
  auth.uid()::text = (storage.foldername(name))[1]
);

-- Products INSERT
DROP POLICY IF EXISTS "Vendor Upload Products" ON storage.objects;
CREATE POLICY "Vendor Upload Products" ON storage.objects FOR INSERT TO authenticated
WITH CHECK (
  bucket_id = 'products' AND
  auth.uid()::text = (storage.foldername(name))[1]
);

-- Avatars INSERT
DROP POLICY IF EXISTS "User Upload Avatar" ON storage.objects;
CREATE POLICY "User Upload Avatar" ON storage.objects FOR INSERT TO authenticated
WITH CHECK (
  bucket_id = 'avatars' AND
  auth.uid()::text = (storage.foldername(name))[1]
);

-- KYC INSERT
DROP POLICY IF EXISTS "User Upload KYC" ON storage.objects;
CREATE POLICY "User Upload KYC" ON storage.objects FOR INSERT TO authenticated
WITH CHECK (
  bucket_id = 'kyc' AND
  auth.uid()::text = (storage.foldername(name))[1]
);

-- Chat INSERT
DROP POLICY IF EXISTS "User Upload Chat" ON storage.objects;
CREATE POLICY "User Upload Chat" ON storage.objects FOR INSERT TO authenticated
WITH CHECK (
  bucket_id = 'chat' AND
  auth.uid()::text = (storage.foldername(name))[1]
);

-- Chat SELECT : l'utilisateur voit les fichiers dans son propre dossier UID
DROP POLICY IF EXISTS "User Select Own Chat" ON storage.objects;
CREATE POLICY "User Select Own Chat" ON storage.objects FOR SELECT TO authenticated
USING (
  bucket_id = 'chat' AND
  auth.uid()::text = (storage.foldername(name))[1]
);
