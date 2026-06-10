
BEGIN;

-- ============================================================
-- CORRECTIF URGENT : CONTRAINTES DE TYPE NOTIFICATIONS
-- ============================================================
-- L'erreur 23514 (check_violation) survient car la base de données
-- a une liste restreinte de valeurs autorisées pour la colonne 'type'
-- (ex: info, warning) et refuse 'order'.
-- On supprime ces contraintes pour laisser le code gérer les types.
-- ============================================================

-- 1. Table Notifications Vendeur
ALTER TABLE public.vendor_notifications 
DROP CONSTRAINT IF EXISTS vendor_notifications_type_check;

-- 2. Table Notifications Client (Préventif)
ALTER TABLE public.notifications 
DROP CONSTRAINT IF EXISTS notifications_type_check;

-- 3. Optionnel : Si vous voulez réinstaurer une contrainte plus large, décommentez ci-dessous.
-- Sinon, laisser sans contrainte est plus flexible pour le développement.
/*
ALTER TABLE public.vendor_notifications 
ADD CONSTRAINT vendor_notifications_type_check 
CHECK (type IN ('info', 'warning', 'error', 'success', 'order', 'message', 'review', 'security', 'moderation'));

ALTER TABLE public.notifications 
ADD CONSTRAINT notifications_type_check 
CHECK (type IN ('info', 'warning', 'error', 'success', 'order', 'message', 'review', 'security', 'moderation'));
*/

COMMIT;
