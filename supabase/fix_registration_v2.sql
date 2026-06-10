
-- =============================================================================
-- MALIBA - CORRECTIF RÉPARATION INSCRIPTION (ERREUR 23503)
-- Ce script corrige le problème de contrainte de clé étrangère lors de la création de compte.
-- =============================================================================

BEGIN;

-- 1. S'assurer que le type de rôle existe (optionnel mais recommandé pour la clarté)
-- Si vous utilisez TEXT, ce n'est pas grave, mais nous allons standardiser ici.
-- DO $$ BEGIN
--     CREATE TYPE public.user_role AS ENUM ('client', 'vendor', 'admin', 'courier');
-- EXCEPTION
--     WHEN duplicate_object THEN null;
-- END $$;

-- 2. Réparation de la table PROFILES
-- On s'assure que la table existe et que sa clé étrangère pointe correctement vers auth.users
CREATE TABLE IF NOT EXISTS public.profiles (
    id UUID PRIMARY KEY,
    full_name TEXT,
    email TEXT,
    phone TEXT,
    avatar_url TEXT,
    role TEXT DEFAULT 'client',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
);

-- Suppression et recréation de la contrainte pour pointer vers le bon schéma (auth.users)
ALTER TABLE public.profiles DROP CONSTRAINT IF EXISTS profiles_id_fkey;
ALTER TABLE public.profiles ADD CONSTRAINT profiles_id_fkey 
    FOREIGN KEY (id) REFERENCES auth.users(id) ON DELETE CASCADE;

-- 3. Réparation de la table SHOPS (pour les vendeurs)
CREATE TABLE IF NOT EXISTS public.shops (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    owner_id UUID UNIQUE REFERENCES public.profiles(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    category TEXT,
    region TEXT,
    status TEXT DEFAULT 'active',
    is_verified BOOLEAN DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
);

-- 4. CRÉATION / RÉPARATION DE LA FONCTION RPC register_user_complete
-- Cette fonction est appelée par le frontend juste après le signUp de Supabase.
CREATE OR REPLACE FUNCTION public.register_user_complete(
    p_user_id UUID,
    p_full_name TEXT,
    p_email TEXT,
    p_phone TEXT,
    p_role TEXT,
    p_shop_name TEXT DEFAULT NULL,
    p_category TEXT DEFAULT NULL,
    p_region TEXT DEFAULT NULL
) RETURNS VOID AS $$
BEGIN
    -- Vérification 1 : l'appelant ne peut créer que son propre compte
    IF auth.uid() IS NULL OR auth.uid() != p_user_id THEN
      RAISE EXCEPTION 'Non autorisé : vous ne pouvez créer que votre propre compte.';
    END IF;

    -- Vérification 2 : bloquer l'auto-promotion admin
    IF p_role NOT IN ('client', 'vendor', 'courier') THEN
      RAISE EXCEPTION 'Rôle non autorisé à l inscription.';
    END IF;

    -- Insertion ou mise à jour du profil
    -- On utilise ON CONFLICT pour éviter les erreurs si un trigger a déjà créé le profil
    INSERT INTO public.profiles (id, full_name, email, phone, role)
    VALUES (p_user_id, p_full_name, p_email, p_phone, p_role)
    ON CONFLICT (id) DO UPDATE SET
        full_name = EXCLUDED.full_name,
        email = EXCLUDED.email,
        phone = EXCLUDED.phone,
        role = EXCLUDED.role,
        updated_at = now();

    -- Si c'est un vendeur, on crée sa boutique
    IF p_role = 'vendor' AND p_shop_name IS NOT NULL THEN
        INSERT INTO public.shops (owner_id, name, category, region, status)
        VALUES (p_user_id, p_shop_name, p_category, p_region, 'pending')
        ON CONFLICT (owner_id) DO UPDATE SET
            name = EXCLUDED.name,
            category = EXCLUDED.category,
            region = EXCLUDED.region,
            updated_at = now();
            
        -- Assurer l'existence de l'entrée dans la table vendors pour le suivi financier
        INSERT INTO public.vendors (seller_id)
        VALUES (p_user_id)
        ON CONFLICT (seller_id) DO NOTHING;
    END IF;

    -- Note: Vous pouvez ajouter ici d'autres initialisations (portefeuille, etc.)
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 5. Réparation de la table VENDORS (Si elle n'existe pas ou manque de colonnes)
CREATE TABLE IF NOT EXISTS public.vendors (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    seller_id UUID UNIQUE REFERENCES public.profiles(id) ON DELETE CASCADE,
    available_balance NUMERIC DEFAULT 0,
    total_balance NUMERIC DEFAULT 0,
    pending_balance NUMERIC DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
);

-- 6. S'assurer que les permissions RLS permettent l'insertion (si l'utilisateur est authentifié)
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Enable insert for authenticated users only" ON public.profiles;
CREATE POLICY "Enable insert for authenticated users only" ON public.profiles
    FOR INSERT TO authenticated WITH CHECK (auth.uid() = id);

DROP POLICY IF EXISTS "Enable update for users based on id" ON public.profiles;
CREATE POLICY "Enable update for users based on id" ON public.profiles
    FOR UPDATE TO authenticated USING (auth.uid() = id);

DROP POLICY IF EXISTS "Enable read access for all users" ON public.profiles;
CREATE POLICY "Enable read access for all users" ON public.profiles
    FOR SELECT USING (true);

COMMIT;

-- Notification pour recharger le schéma PostgREST
NOTIFY pgrst, 'reload config';
