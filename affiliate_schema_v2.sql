-- =============================================================================
-- MALIBA - MISE À JOUR DU SCHÉMA D'AFFILIATION
-- =============================================================================

-- 1. Table des niveaux
CREATE TABLE IF NOT EXISTS public.affiliate_levels (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    name TEXT NOT NULL UNIQUE,
    min_sales INTEGER NOT NULL DEFAULT 0,
    commission_multiplier NUMERIC DEFAULT 1.0,
    benefits TEXT[] DEFAULT array[]::TEXT[],
    icon TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
);

-- Insertion des niveaux par défaut
INSERT INTO public.affiliate_levels (name, min_sales, commission_multiplier, benefits, icon)
VALUES 
    ('Bronze', 0, 1.0, ARRAY['Accès de base', 'Support standard'], '🥉'),
    ('Silver', 50, 1.1, ARRAY['+10% Commissions', 'Kit Marketing Avancé'], '🥈'),
    ('Gold', 200, 1.2, ARRAY['+20% Commissions', 'Support Prioritaire', 'Paiements Rapides'], '🥇'),
    ('Platinum', 1000, 1.5, ARRAY['+50% Commissions', 'Manager Dédié', 'Paiements Instantanés', 'Accès Produits Exclusifs'], '💎')
ON CONFLICT (name) DO NOTHING;

-- 2. Mise à jour de la table affiliates existante
ALTER TABLE public.affiliates ADD COLUMN IF NOT EXISTS user_id UUID REFERENCES public.profiles(id);
ALTER TABLE public.affiliates ADD COLUMN IF NOT EXISTS level_id UUID REFERENCES public.affiliate_levels(id);
ALTER TABLE public.affiliates ADD COLUMN IF NOT EXISTS total_earnings NUMERIC DEFAULT 0;
ALTER TABLE public.affiliates ADD COLUMN IF NOT EXISTS current_balance NUMERIC DEFAULT 0;
ALTER TABLE public.affiliates ADD COLUMN IF NOT EXISTS payment_method TEXT;
ALTER TABLE public.affiliates ADD COLUMN IF NOT EXISTS payment_details JSONB;
ALTER TABLE public.affiliates ADD COLUMN IF NOT EXISTS referred_by UUID; -- Pour le parrainage d'affiliés
ALTER TABLE public.affiliates ADD COLUMN IF NOT EXISTS full_name TEXT;
ALTER TABLE public.affiliates ADD COLUMN IF NOT EXISTS email TEXT;
ALTER TABLE public.affiliates ADD COLUMN IF NOT EXISTS phone TEXT;
ALTER TABLE public.affiliates ADD COLUMN IF NOT EXISTS commission_rate NUMERIC DEFAULT 0.05;

-- 3. Mise à jour des tables annexes existantes (conversions, clics, etc.)
ALTER TABLE public.affiliate_clicks ADD COLUMN IF NOT EXISTS visitor_id TEXT;
ALTER TABLE public.affiliate_clicks ADD COLUMN IF NOT EXISTS ip_address TEXT;
ALTER TABLE public.affiliate_clicks ADD COLUMN IF NOT EXISTS user_agent TEXT;
ALTER TABLE public.affiliate_clicks ADD COLUMN IF NOT EXISTS device_type TEXT;
ALTER TABLE public.affiliate_clicks ADD COLUMN IF NOT EXISTS country TEXT;
ALTER TABLE public.affiliate_clicks ADD COLUMN IF NOT EXISTS city TEXT;
ALTER TABLE public.affiliate_clicks ADD COLUMN IF NOT EXISTS referer TEXT;
ALTER TABLE public.affiliate_clicks ADD COLUMN IF NOT EXISTS is_valid BOOLEAN DEFAULT true;

-- 4. Nouvelles Tables (Liens, Retraits, Assets, Règles)
CREATE TABLE IF NOT EXISTS public.affiliate_links (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    affiliate_id UUID REFERENCES public.affiliates(id) ON DELETE CASCADE NOT NULL,
    target_url TEXT NOT NULL,
    short_code TEXT UNIQUE NOT NULL,
    campaign_name TEXT,
    qr_code_url TEXT,
    clicks INTEGER DEFAULT 0,
    conversions INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
);

CREATE TABLE IF NOT EXISTS public.affiliate_withdrawals (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    affiliate_id UUID REFERENCES public.affiliates(id) ON DELETE CASCADE NOT NULL,
    amount NUMERIC NOT NULL CHECK (amount > 0),
    payment_method TEXT NOT NULL,
    payment_details JSONB NOT NULL,
    status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'processing', 'completed', 'rejected')),
    transaction_id TEXT,
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()),
    processed_at TIMESTAMP WITH TIME ZONE
);

CREATE TABLE IF NOT EXISTS public.affiliate_marketing_assets (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    title TEXT NOT NULL,
    type TEXT NOT NULL CHECK (type IN ('image', 'video', 'banner', 'text', 'script_tiktok', 'hook')),
    category TEXT,
    file_url TEXT,
    content TEXT,
    thumbnail_url TEXT,
    downloads INTEGER DEFAULT 0,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
);

CREATE TABLE IF NOT EXISTS public.affiliate_commission_rules (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    rule_type TEXT NOT NULL CHECK (rule_type IN ('global', 'category', 'product', 'vendor', 'tier')),
    target_id UUID,
    commission_type TEXT DEFAULT 'percentage' CHECK (commission_type IN ('percentage', 'fixed')),
    commission_value NUMERIC NOT NULL,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
);

-- =============================================================================
-- RLS
-- =============================================================================
ALTER TABLE public.affiliate_levels ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.affiliate_links ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.affiliate_withdrawals ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.affiliate_marketing_assets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.affiliate_commission_rules ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public Read Affiliate Levels" ON public.affiliate_levels;
CREATE POLICY "Public Read Affiliate Levels" ON public.affiliate_levels FOR SELECT USING (true);

DROP POLICY IF EXISTS "Affiliates Manage Links" ON public.affiliate_links;
CREATE POLICY "Affiliates Manage Links" ON public.affiliate_links FOR ALL USING (
    affiliate_id IN (SELECT id FROM public.affiliates WHERE user_id = auth.uid())
);

DROP POLICY IF EXISTS "Affiliates Manage Withdrawals" ON public.affiliate_withdrawals;
CREATE POLICY "Affiliates Manage Withdrawals" ON public.affiliate_withdrawals FOR ALL USING (
    affiliate_id IN (SELECT id FROM public.affiliates WHERE user_id = auth.uid())
);

DROP POLICY IF EXISTS "Affiliates Read Marketing" ON public.affiliate_marketing_assets;
CREATE POLICY "Affiliates Read Marketing" ON public.affiliate_marketing_assets FOR SELECT USING (is_active = true);

DROP POLICY IF EXISTS "Public Read Commission Rules" ON public.affiliate_commission_rules;
CREATE POLICY "Public Read Commission Rules" ON public.affiliate_commission_rules FOR SELECT USING (is_active = true);

-- Autoriser les affiliés à modifier ce qui les concerne directement, admin all.
DROP POLICY IF EXISTS "Affiliates Select Self" ON public.affiliates;
CREATE POLICY "Affiliates Select Self" ON public.affiliates FOR SELECT USING (user_id = auth.uid());

DROP POLICY IF EXISTS "Affiliates Update Self" ON public.affiliates;
CREATE POLICY "Affiliates Update Self" ON public.affiliates FOR UPDATE USING (user_id = auth.uid());
