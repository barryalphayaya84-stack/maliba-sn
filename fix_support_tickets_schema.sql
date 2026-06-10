
BEGIN;

-- 1. Création de la table si elle n'existe pas (Sécurité)
CREATE TABLE IF NOT EXISTS public.support_tickets (
    id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
    created_at timestamptz DEFAULT now(),
    updated_at timestamptz DEFAULT now()
);

-- 2. Ajout intelligent des colonnes manquantes (dont 'title')
DO $$
BEGIN
    -- Ajout user_id
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'support_tickets' AND column_name = 'user_id') THEN
        ALTER TABLE public.support_tickets ADD COLUMN user_id uuid REFERENCES auth.users(id);
    END IF;

    -- Ajout TITLE (C'est celle qui bloquait)
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'support_tickets' AND column_name = 'title') THEN
        ALTER TABLE public.support_tickets ADD COLUMN title text;
    END IF;

    -- Ajout description
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'support_tickets' AND column_name = 'description') THEN
        ALTER TABLE public.support_tickets ADD COLUMN description text;
    END IF;

    -- Ajout priority
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'support_tickets' AND column_name = 'priority') THEN
        ALTER TABLE public.support_tickets ADD COLUMN priority text DEFAULT 'medium';
    END IF;

    -- Ajout status
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'support_tickets' AND column_name = 'status') THEN
        ALTER TABLE public.support_tickets ADD COLUMN status text DEFAULT 'pending';
    END IF;

    -- Ajout conversation_id (lien vers le chat)
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'support_tickets' AND column_name = 'conversation_id') THEN
        ALTER TABLE public.support_tickets ADD COLUMN conversation_id uuid;
    END IF;
END $$;

-- 3. Activation de la sécurité RLS
ALTER TABLE public.support_tickets ENABLE ROW LEVEL SECURITY;

-- 4. Mise à jour des politiques de sécurité
-- Permettre à l'utilisateur de créer ses propres tickets
DROP POLICY IF EXISTS "Users can insert own tickets" ON public.support_tickets;
CREATE POLICY "Users can insert own tickets" 
ON public.support_tickets 
FOR INSERT TO authenticated 
WITH CHECK (auth.uid() = user_id);

-- Permettre à l'utilisateur de voir ses propres tickets
DROP POLICY IF EXISTS "Users can view own tickets" ON public.support_tickets;
CREATE POLICY "Users can view own tickets" 
ON public.support_tickets 
FOR SELECT TO authenticated 
USING (auth.uid() = user_id);

-- Permettre aux admins de tout voir et modifier (Optionnel si vous avez une politique admin globale, mais utile ici)
-- (Supposant que vous avez une fonction is_admin() ou que vous gérez cela via le dashboard admin Supabase directement)

COMMIT;
