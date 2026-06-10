
-- 1. NETTOYAGE DES POLITIQUES EXISTANTES
-- On supprime les anciennes règles pour éviter l'erreur "Policy already exists"
DROP POLICY IF EXISTS "Public Access Shops" ON storage.objects;
DROP POLICY IF EXISTS "Vendor Upload Shops" ON storage.objects;
DROP POLICY IF EXISTS "Vendor Update Shops" ON storage.objects;
DROP POLICY IF EXISTS "Vendor Delete Shops" ON storage.objects;

DROP POLICY IF EXISTS "Public Access Avatars" ON storage.objects;
DROP POLICY IF EXISTS "User Upload Avatars" ON storage.objects;
DROP POLICY IF EXISTS "User Update Avatars" ON storage.objects;

DROP POLICY IF EXISTS "Public Access Products" ON storage.objects;
DROP POLICY IF EXISTS "Vendor Upload Products" ON storage.objects;
DROP POLICY IF EXISTS "Vendor Update Products" ON storage.objects;
DROP POLICY IF EXISTS "Vendor Delete Products" ON storage.objects;

DROP POLICY IF EXISTS "User Upload KYC" ON storage.objects;
DROP POLICY IF EXISTS "User Select Own KYC" ON storage.objects;

DROP POLICY IF EXISTS "User Upload Chat" ON storage.objects;
DROP POLICY IF EXISTS "User Select Own Chat" ON storage.objects;


-- 2. CRÉATION DES BUCKETS (Dossiers)
-- (La clause ON CONFLICT permet de ne pas planter si le bucket existe déjà)
INSERT INTO storage.buckets (id, name, public) VALUES ('shops', 'shops', true) ON CONFLICT (id) DO NOTHING;
INSERT INTO storage.buckets (id, name, public) VALUES ('avatars', 'avatars', true) ON CONFLICT (id) DO NOTHING;
INSERT INTO storage.buckets (id, name, public) VALUES ('products', 'products', true) ON CONFLICT (id) DO NOTHING;
INSERT INTO storage.buckets (id, name, public) VALUES ('kyc', 'kyc', false) ON CONFLICT (id) DO NOTHING;
INSERT INTO storage.buckets (id, name, public) VALUES ('chat', 'chat', false) ON CONFLICT (id) DO NOTHING;


-- 3. CRÉATION DES NOUVELLES POLITIQUES DE SÉCURITÉ (RLS)

-- BUCKET SHOPS (Logos, Bannières) -> Public en lecture
CREATE POLICY "Public Access Shops" ON storage.objects FOR SELECT USING (bucket_id = 'shops');
CREATE POLICY "Vendor Upload Shops" ON storage.objects FOR INSERT WITH CHECK (bucket_id = 'shops' AND auth.role() = 'authenticated');
CREATE POLICY "Vendor Update Shops" ON storage.objects FOR UPDATE USING (bucket_id = 'shops' AND auth.uid()::text = (storage.foldername(name))[1]);
CREATE POLICY "Vendor Delete Shops" ON storage.objects FOR DELETE USING (bucket_id = 'shops' AND auth.uid()::text = (storage.foldername(name))[1]);

-- BUCKET PRODUCTS (Images Produits) -> Public en lecture
CREATE POLICY "Public Access Products" ON storage.objects FOR SELECT USING (bucket_id = 'products');
CREATE POLICY "Vendor Upload Products" ON storage.objects FOR INSERT WITH CHECK (bucket_id = 'products' AND auth.role() = 'authenticated');
CREATE POLICY "Vendor Update Products" ON storage.objects FOR UPDATE USING (bucket_id = 'products' AND auth.uid()::text = (storage.foldername(name))[1]);
CREATE POLICY "Vendor Delete Products" ON storage.objects FOR DELETE USING (bucket_id = 'products' AND auth.uid()::text = (storage.foldername(name))[1]);

-- BUCKET AVATARS (Profils) -> Public en lecture
CREATE POLICY "Public Access Avatars" ON storage.objects FOR SELECT USING (bucket_id = 'avatars');
CREATE POLICY "User Upload Avatars" ON storage.objects FOR INSERT WITH CHECK (bucket_id = 'avatars' AND auth.role() = 'authenticated');
CREATE POLICY "User Update Avatars" ON storage.objects FOR UPDATE USING (bucket_id = 'avatars' AND auth.uid()::text = (storage.foldername(name))[1]);

-- BUCKET KYC (Documents Identité) -> STRICTEMENT PRIVÉ
-- L'utilisateur peut uploader, mais ne peut voir QUE ses propres fichiers (via le chemin du dossier = son ID)
CREATE POLICY "User Upload KYC" ON storage.objects FOR INSERT WITH CHECK (bucket_id = 'kyc' AND auth.role() = 'authenticated');
CREATE POLICY "User Select Own KYC" ON storage.objects FOR SELECT USING (bucket_id = 'kyc' AND auth.uid()::text = (storage.foldername(name))[1]);

-- BUCKET CHAT (Messagerie) -> PRIVÉ
CREATE POLICY "User Upload Chat" ON storage.objects FOR INSERT WITH CHECK (bucket_id = 'chat' AND auth.role() = 'authenticated');
CREATE POLICY "User Select Own Chat" ON storage.objects FOR SELECT USING (bucket_id = 'chat' AND auth.uid()::text = (storage.foldername(name))[1]);
