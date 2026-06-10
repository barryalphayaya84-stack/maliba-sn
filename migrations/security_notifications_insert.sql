-- CORRECTION 1 — SQL : Sécuriser l'INSERT des notifications
-- Un utilisateur ne peut insérer une notification que pour lui-même.
-- Les notifications croisées (vendeur->client, système->vendeur) passent par des triggers SECURITY DEFINER.

BEGIN;

DROP POLICY IF EXISTS "Insert Notifications" ON public.notifications;
CREATE POLICY "Insert Notifications" ON public.notifications
  FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Insert Vendor Notifications" ON public.vendor_notifications;
CREATE POLICY "Insert Vendor Notifications" ON public.vendor_notifications
  FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id);

COMMIT;
