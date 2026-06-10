-- Migration: Historique automatique des modifications de prix
-- Conforme à la CORRECTION 4

BEGIN;

-- 1. Créer la table product_price_history
CREATE TABLE IF NOT EXISTS public.product_price_history (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
    old_price NUMERIC,
    new_price NUMERIC,
    old_discount_price NUMERIC,
    new_discount_price NUMERIC,
    changed_by UUID DEFAULT auth.uid(),
    changed_at TIMESTAMPTZ DEFAULT now()
);

-- 2. Activer la sécurité RLS sur cette nouvelle table
ALTER TABLE public.product_price_history ENABLE ROW LEVEL SECURITY;

-- Supprimer l'ancienne politique si elle existait
DROP POLICY IF EXISTS "Price history readable by everyone" ON public.product_price_history;

-- 3. Politique de lecture de l'historique des prix (accessible à tout le monde pour des raisons de transparence)
CREATE POLICY "Price history readable by everyone" 
ON public.product_price_history FOR SELECT 
USING (true);

-- 4. Fonction trigger pour enregistrer les changements
CREATE OR REPLACE FUNCTION public.handle_product_price_history()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
    INSERT INTO public.product_price_history (
        product_id,
        old_price,
        new_price,
        old_discount_price,
        new_discount_price,
        changed_by,
        changed_at
    ) VALUES (
        NEW.id,
        OLD.price,
        NEW.price,
        OLD.discount_price,
        NEW.discount_price,
        auth.uid(),
        now()
    );
    RETURN NEW;
END;
$$;

-- 5. Lier la fonction à la table products par un trigger d'évaluation filtre
DROP TRIGGER IF EXISTS trg_product_price_history ON public.products;

CREATE TRIGGER trg_product_price_history
AFTER UPDATE ON public.products
FOR EACH ROW
WHEN (
    NEW.price != OLD.price 
    OR NEW.discount_price IS DISTINCT FROM OLD.discount_price
)
EXECUTE FUNCTION public.handle_product_price_history();

COMMIT;
