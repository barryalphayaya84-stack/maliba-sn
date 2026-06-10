-- =============================================================================
-- MALIBA - SYSTEME D'AFFILIATION AVANCÉ (VERSION 1)
-- Création des tables, des règles RLS et des triggers
-- =============================================================================

-- =============================================================================
-- 1. TABLE DES NIVEAUX D'AFFILIATION
-- =============================================================================
CREATE TABLE IF NOT EXISTS public.affiliate_levels (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    name TEXT NOT NULL UNIQUE, -- Bronze, Silver, Gold, Platinum
    min_sales INTEGER NOT NULL DEFAULT 0,
    commission_multiplier NUMERIC DEFAULT 1.0, -- Ex: 1.0 = base, 1.2 = +20% bonus
    benefits TEXT[] DEFAULT array[]::TEXT[],
    icon TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
);

-- Insérer les niveaux par défaut (optionnel mais recommandé)
INSERT INTO public.affiliate_levels (name, min_sales, commission_multiplier, benefits, icon)
VALUES 
    ('Bronze', 0, 1.0, ARRAY['Accès de base', 'Support standard'], '🥉'),
    ('Silver', 50, 1.1, ARRAY['+10% Commissions', 'Kit Marketing Avancé'], '🥈'),
    ('Gold', 200, 1.2, ARRAY['+20% Commissions', 'Support Prioritaire', 'Paiements Rapides'], '🥇'),
    ('Platinum', 1000, 1.5, ARRAY['+50% Commissions', 'Manager Dédié', 'Paiements Instantanés', 'Accès Produits Exclusifs'], '💎')
ON CONFLICT (name) DO NOTHING;

-- =============================================================================
-- 2. TABLE DES AFFILIÉS
-- =============================================================================
CREATE TABLE IF NOT EXISTS public.affiliates (
    id UUID REFERENCES public.profiles(id) ON DELETE CASCADE PRIMARY KEY,
    referral_code TEXT UNIQUE NOT NULL,
    status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'active', 'suspended', 'banned')),
    level_id UUID REFERENCES public.affiliate_levels(id),
    total_earnings NUMERIC DEFAULT 0,
    current_balance NUMERIC DEFAULT 0,
    payment_method TEXT, -- Orange Money, Wave, etc.
    payment_details JSONB, -- Ex: {"phone": "+22177...", "name": "..."}
    referred_by UUID REFERENCES public.affiliates(id), -- Pour le parrainage d'affiliés
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
);

-- =============================================================================
-- 3. TABLE DES LIENS D'AFFILIATION
-- =============================================================================
CREATE TABLE IF NOT EXISTS public.affiliate_links (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    affiliate_id UUID REFERENCES public.affiliates(id) ON DELETE CASCADE NOT NULL,
    target_url TEXT NOT NULL, -- URL pointée (maliba.com/store/123)
    short_code TEXT UNIQUE NOT NULL, -- Ex: m.ba/ref123 (pour raccourcisseur)
    campaign_name TEXT,
    qr_code_url TEXT,
    clicks INTEGER DEFAULT 0,
    conversions INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
);

-- =============================================================================
-- 4. TABLE DES CLICS (Analytics avancés)
-- =============================================================================
CREATE TABLE IF NOT EXISTS public.affiliate_clicks (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    affiliate_id UUID REFERENCES public.affiliates(id) ON DELETE CASCADE NOT NULL,
    link_id UUID REFERENCES public.affiliate_links(id) ON DELETE SET NULL,
    visitor_id TEXT, -- Cookie/Fingerprint anonymise
    ip_address TEXT,
    user_agent TEXT,
    device_type TEXT, -- mobile, desktop, tablet
    country TEXT,
    city TEXT,
    referer TEXT, -- Facebook, TikTok, etc.
    is_valid BOOLEAN DEFAULT true, -- Mécanisme anti-fraude élémentaire
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
);

-- =============================================================================
-- 5. TABLE DES CONVERSIONS ET COMMISSIONS
-- =============================================================================
CREATE TABLE IF NOT EXISTS public.affiliate_commissions (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    affiliate_id UUID REFERENCES public.affiliates(id) ON DELETE CASCADE NOT NULL,
    order_id UUID REFERENCES public.orders(id) ON DELETE SET NULL,
    product_id UUID REFERENCES public.products(id) ON DELETE SET NULL,
    click_id UUID REFERENCES public.affiliate_clicks(id) ON DELETE SET NULL,
    order_amount NUMERIC NOT NULL,
    commission_rate NUMERIC NOT NULL,
    commission_amount NUMERIC NOT NULL,
    status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'paid', 'cancelled', 'rejected')),
    cancellation_reason TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()),
    approved_at TIMESTAMP WITH TIME ZONE,
    paid_at TIMESTAMP WITH TIME ZONE
);

-- =============================================================================
-- 6. TABLE DES RETRAITS D'AFFILIATION (African Payments)
-- =============================================================================
CREATE TABLE IF NOT EXISTS public.affiliate_withdrawals (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    affiliate_id UUID REFERENCES public.affiliates(id) ON DELETE CASCADE NOT NULL,
    amount NUMERIC NOT NULL CHECK (amount > 0),
    payment_method TEXT NOT NULL, -- Orange Money, Wave, Free Money...
    payment_details JSONB NOT NULL,
    status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'processing', 'completed', 'rejected')),
    transaction_id TEXT, -- ID de l'opérateur (si paiement validé)
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()),
    processed_at TIMESTAMP WITH TIME ZONE
);

-- =============================================================================
-- 7. TABLE DU KIT MARKETING
-- =============================================================================
CREATE TABLE IF NOT EXISTS public.affiliate_marketing_assets (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    title TEXT NOT NULL,
    type TEXT NOT NULL CHECK (type IN ('image', 'video', 'banner', 'text', 'script_tiktok', 'hook')),
    category TEXT,
    file_url TEXT,
    content TEXT, -- Contenu texte pour les scripts TiktTok/UGC
    thumbnail_url TEXT,
    downloads INTEGER DEFAULT 0,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
);

-- =============================================================================
-- 8. CONFIGURATION DES COMMISSIONS (Règles dynamiques)
-- =============================================================================
CREATE TABLE IF NOT EXISTS public.affiliate_commission_rules (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    rule_type TEXT NOT NULL CHECK (rule_type IN ('global', 'category', 'product', 'vendor', 'tier')),
    target_id UUID, -- NULL si global, ou ID produit/catégorie
    commission_type TEXT DEFAULT 'percentage' CHECK (commission_type IN ('percentage', 'fixed')),
    commission_value NUMERIC NOT NULL,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
);

-- Insertion règle globale
INSERT INTO public.affiliate_commission_rules (rule_type, commission_type, commission_value)
VALUES ('global', 'percentage', 5.0) ON CONFLICT DO NOTHING;

-- =============================================================================
-- SÉCURITÉ RLS
-- =============================================================================

ALTER TABLE public.affiliate_levels ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.affiliates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.affiliate_links ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.affiliate_clicks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.affiliate_commissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.affiliate_withdrawals ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.affiliate_marketing_assets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.affiliate_commission_rules ENABLE ROW LEVEL SECURITY;

-- Levels
CREATE POLICY "Public Read Affiliate Levels" ON public.affiliate_levels FOR SELECT USING (true);

-- Affiliates
CREATE POLICY "Affiliates Read Self" ON public.affiliates FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Affiliates Update Self" ON public.affiliates FOR UPDATE USING (auth.uid() = id);
CREATE POLICY "Affiliates Insert Self" ON public.affiliates FOR INSERT WITH CHECK (auth.uid() = id);

-- Links
CREATE POLICY "Affiliates Manage Links" ON public.affiliate_links FOR ALL USING (auth.uid() = affiliate_id);

-- Clicks
CREATE POLICY "Public Insert Clicks" ON public.affiliate_clicks FOR INSERT WITH CHECK (true);
CREATE POLICY "Affiliates Read Clicks" ON public.affiliate_clicks FOR SELECT USING (auth.uid() = affiliate_id);

-- Commissions
CREATE POLICY "Affiliates Read Commissions" ON public.affiliate_commissions FOR SELECT USING (auth.uid() = affiliate_id);

-- Withdrawals
CREATE POLICY "Affiliates Manage Withdrawals" ON public.affiliate_withdrawals FOR ALL USING (auth.uid() = affiliate_id);

-- Marketing Assets
CREATE POLICY "Affiliates Read Marketing" ON public.affiliate_marketing_assets FOR SELECT USING (is_active = true);

-- Rules
CREATE POLICY "Public Read Commission Rules" ON public.affiliate_commission_rules FOR SELECT USING (is_active = true);

-- Politique permettant à l'ADMIN de tout gérer (assumant que le rôle d'admin est dans le JWT)
-- Cette partie est gérée par les superusers et Service Roles en général dans Supabase,
-- mais par précaution, on permet la lecture à tout le monde sur des tables clés s'ils sont admin (basique) :
CREATE POLICY "Admin All Access_Affiliates" ON public.affiliates FOR ALL USING (auth.jwt() -> 'user_metadata' ->> 'role' = 'admin');
CREATE POLICY "Admin All Access_Commissions" ON public.affiliate_commissions FOR ALL USING (auth.jwt() -> 'user_metadata' ->> 'role' = 'admin');
CREATE POLICY "Admin All Access_Withdrawals" ON public.affiliate_withdrawals FOR ALL USING (auth.jwt() -> 'user_metadata' ->> 'role' = 'admin');


-- =============================================================================
-- TRIGGERS
-- =============================================================================

-- Mise à jour du solde affilié lors de l'approbation d'une commission
CREATE OR REPLACE FUNCTION update_affiliate_balance() RETURNS TRIGGER AS $$
BEGIN
    IF NEW.status = 'approved' AND (OLD.status IS NULL OR OLD.status != 'approved') THEN
        UPDATE public.affiliates
        SET total_earnings = total_earnings + NEW.commission_amount,
            current_balance = current_balance + NEW.commission_amount
        WHERE id = NEW.affiliate_id;
    END IF;
    
    -- Si la commission est annulée/rejetée après approbation (refund par ex)
    IF NEW.status IN ('cancelled', 'rejected') AND OLD.status = 'approved' THEN
        UPDATE public.affiliates
        SET total_earnings = total_earnings - OLD.commission_amount,
            current_balance = current_balance - OLD.commission_amount
        WHERE id = OLD.affiliate_id;
    END IF;

    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS trigger_update_affiliate_balance ON public.affiliate_commissions;
CREATE TRIGGER trigger_update_affiliate_balance
AFTER INSERT OR UPDATE ON public.affiliate_commissions
FOR EACH ROW EXECUTE FUNCTION update_affiliate_balance();

-- Gestion du solde lors d'un retrait
CREATE OR REPLACE FUNCTION process_affiliate_withdrawal() RETURNS TRIGGER AS $$
BEGIN
    IF TG_OP = 'INSERT' THEN
        -- Blocage des fonds à la création du retrait
        IF (SELECT current_balance FROM public.affiliates WHERE id = NEW.affiliate_id) < NEW.amount THEN
            RAISE EXCEPTION 'Solde insuffisant';
        END IF;
        
        UPDATE public.affiliates
        SET current_balance = current_balance - NEW.amount
        WHERE id = NEW.affiliate_id;
    ELSIF TG_OP = 'UPDATE' THEN
        -- Restitution des fonds si rejet
        IF NEW.status = 'rejected' AND OLD.status != 'rejected' THEN
            UPDATE public.affiliates
            SET current_balance = current_balance + NEW.amount
            WHERE id = NEW.affiliate_id;
        END IF;
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS trigger_process_affiliate_withdrawal ON public.affiliate_withdrawals;
CREATE TRIGGER trigger_process_affiliate_withdrawal
BEFORE INSERT OR UPDATE ON public.affiliate_withdrawals
FOR EACH ROW EXECUTE FUNCTION process_affiliate_withdrawal();
