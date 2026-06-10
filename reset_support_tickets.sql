
BEGIN;

-- 1. SUPPRESSION RADICALE (Attention: efface les tickets existants pour réparer la structure)
DROP TABLE IF EXISTS public.support_tickets CASCADE;

-- 2. RECRÉATION PROPRE DE LA TABLE
CREATE TABLE public.support_tickets (
    id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id uuid REFERENCES auth.users(id) NOT NULL,
    title text NOT NULL,
    description text NOT NULL,
    priority text DEFAULT 'medium',
    status text DEFAULT 'pending',
    conversation_id uuid,
    created_at timestamptz DEFAULT now(),
    updated_at timestamptz DEFAULT now()
);

-- 3. ACTIVATION SÉCURITÉ RLS
ALTER TABLE public.support_tickets ENABLE ROW LEVEL SECURITY;

-- 4. POLITIQUES D'ACCÈS (Simple et Robuste)

-- Les utilisateurs peuvent voir leurs propres tickets
CREATE POLICY "View Own Tickets" 
ON public.support_tickets 
FOR SELECT 
TO authenticated 
USING (auth.uid() = user_id);

-- Les utilisateurs peuvent créer des tickets pour eux-mêmes
CREATE POLICY "Create Own Tickets" 
ON public.support_tickets 
FOR INSERT 
TO authenticated 
WITH CHECK (auth.uid() = user_id);

-- Les utilisateurs peuvent mettre à jour leurs propres tickets (ex: fermer)
CREATE POLICY "Update Own Tickets" 
ON public.support_tickets 
FOR UPDATE 
TO authenticated 
USING (auth.uid() = user_id);

-- 5. FORÇAGE RECHARGEMENT CACHE API
NOTIFY pgrst, 'reload config';

COMMIT;
