
BEGIN;

-- Ce script force le statut 'approved' pour tous les tickets qui sont 'pending'.
-- À utiliser si l'interface admin ne fonctionne pas ou si vous voulez tout débloquer d'un coup.

UPDATE public.support_tickets
SET status = 'approved'
WHERE status = 'pending';

COMMIT;
