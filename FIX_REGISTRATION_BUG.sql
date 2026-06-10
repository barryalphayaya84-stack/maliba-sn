-- =============================================================================
-- MALIBA MARKETPLACE - REPAIR USER & VENDOR REGISTRATION SCHEMAS (BUG FIX)
-- Ce script résout l'erreur "Database error saving new user" lors de l'inscription.
-- Exécutez ce script dans l'éditeur SQL de votre Dashboard Supabase.
-- =============================================================================

BEGIN;

-- 1. S'assurer que les tables de base existent avec la bonne structure
CREATE TABLE IF NOT EXISTS public.profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    full_name TEXT,
    email TEXT,
    phone TEXT,
    avatar_url TEXT,
    role TEXT DEFAULT 'client',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
);

CREATE TABLE IF NOT EXISTS public.shops (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    owner_id UUID UNIQUE REFERENCES public.profiles(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    category TEXT,
    region TEXT,
    status TEXT DEFAULT 'active',
    is_verified BOOLEAN DEFAULT false,
    setup_complete BOOLEAN DEFAULT false,
    deleted_at TIMESTAMP WITH TIME ZONE NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
);

CREATE TABLE IF NOT EXISTS public.vendors (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    seller_id UUID UNIQUE REFERENCES public.profiles(id) ON DELETE CASCADE,
    available_balance NUMERIC DEFAULT 0,
    total_balance NUMERIC DEFAULT 0,
    pending_balance NUMERIC DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
);

-- 2. Recréation de la fonction de trigger pour automatiser la création de profil et boutique proprement
CREATE OR REPLACE FUNCTION public.create_vendor_shop()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    user_role TEXT;
BEGIN
    -- 1. Récupération du rôle depuis les métadonnées de l'utilisateur
    user_role := COALESCE(NEW.raw_user_meta_data->>'role', 'client');

    -- 2. Création automatique du profil d'abord pour satisfaire la clé étrangère des tables shops et vendors
    INSERT INTO public.profiles (id, full_name, email, phone, role)
    VALUES (
        NEW.id,
        COALESCE(NEW.raw_user_meta_data->>'full_name', ''),
        COALESCE(NEW.email, ''),
        COALESCE(NEW.raw_user_meta_data->>'phone', ''),
        user_role
    )
    ON CONFLICT (id) DO UPDATE SET
        full_name = EXCLUDED.full_name,
        email = EXCLUDED.email,
        phone = EXCLUDED.phone,
        role = EXCLUDED.role,
        updated_at = NOW();

    -- 3. Si l'utilisateur est un vendeur, on crée sa boutique avec les données du formulaire d'inscription
    IF user_role = 'vendor' THEN
        INSERT INTO public.shops (
            owner_id,
            name,
            category,
            region,
            status,
            setup_complete,
            created_at,
            updated_at
        )
        VALUES (
            NEW.id,
            COALESCE(NEW.raw_user_meta_data->>'shop_name', 'Ma Boutique'),
            COALESCE(NEW.raw_user_meta_data->>'category', 'Général'),
            COALESCE(NEW.raw_user_meta_data->>'region', 'Dakar'),
            'pending',
            false,
            NOW(),
            NOW()
        )
        ON CONFLICT (owner_id) DO UPDATE SET
            name = EXCLUDED.name,
            category = EXCLUDED.category,
            region = EXCLUDED.region,
            updated_at = NOW();

        -- 4. Initialisation du compte vendeur financier
        INSERT INTO public.vendors (seller_id, available_balance, total_balance, pending_balance)
        VALUES (NEW.id, 0, 0, 0)
        ON CONFLICT (seller_id) DO NOTHING;
    END IF;

    RETURN NEW;
END;
$$;

-- 3. Recréation propre du trigger lié à auth.users
DROP TRIGGER IF EXISTS create_shop_after_user ON auth.users;

CREATE TRIGGER create_shop_after_user
AFTER INSERT ON auth.users
FOR EACH ROW
EXECUTE FUNCTION public.create_vendor_shop();

COMMIT;

-- Notification de rechargement du schéma d'API Supabase
NOTIFY pgrst, 'reload config';
