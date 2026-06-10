
BEGIN;

-- 1. Création de la table si elle n'existe pas
CREATE TABLE IF NOT EXISTS public.support_tickets (
    id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
    created_at timestamptz DEFAULT now(),
    updated_at timestamptz DEFAULT now()
);

-- 2. Ajout des colonnes si elles manquent
ALTER TABLE public.support_tickets ADD COLUMN IF NOT EXISTS user_id uuid REFERENCES auth.users(id);
ALTER TABLE public.support_tickets ADD COLUMN IF NOT EXISTS title text;
ALTER TABLE public.support_tickets ADD COLUMN IF NOT EXISTS description text;
ALTER TABLE public.support_tickets ADD COLUMN IF NOT EXISTS priority text DEFAULT 'medium';
ALTER TABLE public.support_tickets ADD COLUMN IF NOT EXISTS status text DEFAULT 'pending';
ALTER TABLE public.support_tickets ADD COLUMN IF NOT EXISTS conversation_id uuid;

-- 3. Sécurité (RLS)
ALTER TABLE public.support_tickets ENABLE ROW LEVEL SECURITY;

-- 4. Politiques (Drop pour recréer proprement)
DROP POLICY IF EXISTS "Users can insert own tickets" ON public.support_tickets;
CREATE POLICY "Users can insert own tickets" 
ON public.support_tickets 
FOR INSERT TO authenticated 
WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can view own tickets" ON public.support_tickets;
CREATE POLICY "Users can view own tickets" 
ON public.support_tickets 
FOR SELECT TO authenticated 
USING (auth.uid() = user_id);

-- 5. IMPORTANT : Rafraichir le cache de l'API Supabase
NOTIFY pgrst, 'reload config';

COMMIT;
