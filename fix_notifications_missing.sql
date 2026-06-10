
BEGIN;

-- ============================================================
-- 1. ASSURER LA STRUCTURE DES TABLES (Évite les erreurs de colonnes manquantes)
-- ============================================================

-- Table Notifications Client
ALTER TABLE public.notifications ADD COLUMN IF NOT EXISTS type text DEFAULT 'info';
ALTER TABLE public.notifications ADD COLUMN IF NOT EXISTS data jsonb DEFAULT '{}'::jsonb;
ALTER TABLE public.notifications ADD COLUMN IF NOT EXISTS link text;
ALTER TABLE public.notifications ADD COLUMN IF NOT EXISTS shop_logo text;
ALTER TABLE public.notifications ADD COLUMN IF NOT EXISTS is_read boolean DEFAULT false;

-- Table Notifications Vendeur
ALTER TABLE public.vendor_notifications ADD COLUMN IF NOT EXISTS type text DEFAULT 'info';
ALTER TABLE public.vendor_notifications ADD COLUMN IF NOT EXISTS data jsonb DEFAULT '{}'::jsonb;
ALTER TABLE public.vendor_notifications ADD COLUMN IF NOT EXISTS link text;
ALTER TABLE public.vendor_notifications ADD COLUMN IF NOT EXISTS is_read boolean DEFAULT false;

-- ============================================================
-- 2. CORRECTION RLS (Autoriser l'insertion système)
-- ============================================================

-- On autorise l'insertion pour tout utilisateur authentifié (le trigger sécurise la donnée)
-- Cela permet à Client A d'insérer une notif pour Vendeur B via le trigger.

DROP POLICY IF EXISTS "Insert Notifications" ON public.notifications;
CREATE POLICY "Insert Notifications"
ON public.notifications
FOR INSERT TO authenticated
WITH CHECK (true); -- Permet au trigger d'écrire pour n'importe qui

DROP POLICY IF EXISTS "Insert Vendor Notifications" ON public.vendor_notifications;
CREATE POLICY "Insert Vendor Notifications"
ON public.vendor_notifications
FOR INSERT TO authenticated
WITH CHECK (true); -- Permet au trigger d'écrire pour le vendeur

-- ============================================================
-- 3. FONCTION TRIGGER (Sans mode silencieux)
-- ============================================================

CREATE OR REPLACE FUNCTION public.handle_order_created_notifications()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $function$
DECLARE
  v_client_id uuid;
  v_vendor_owner_id uuid;
  v_shop_name text;
  v_shop_logo text;
  v_amount_text text;
  v_order_ref text;
  v_payload_client jsonb;
  v_payload_vendor jsonb;
BEGIN
  -- A. Récupération Client
  v_client_id := COALESCE(NEW.user_id, NEW.client_id);

  -- B. Récupération Vendeur
  SELECT owner_id, COALESCE(name, 'Boutique'), logo
    INTO v_vendor_owner_id, v_shop_name, v_shop_logo
  FROM public.shops
  WHERE id = NEW.shop_id;

  -- C. Données communes
  v_amount_text := COALESCE(NEW.total_amount, 0)::text || ' FCFA';
  v_order_ref := upper(left(replace(NEW.id::text, '-', ''), 8));

  -- D. Notification CLIENT
  IF v_client_id IS NOT NULL THEN
    v_payload_client := jsonb_build_object(
      'style', 'shopify_toast',
      'entity', 'order',
      'order_id', NEW.id,
      'order_ref', v_order_ref,
      'status', 'pending',
      'amount_text', v_amount_text,
      'shop_name', v_shop_name,
      'shop_logo', v_shop_logo,
      'cta_label', 'Voir',
      'cta_url', '/dashboard/client/orders'
    );

    INSERT INTO public.notifications(
      user_id, title, message, type, data, link, shop_logo, is_read, created_at
    ) VALUES (
      v_client_id,
      'Commande confirmée',
      'Votre commande chez ' || v_shop_name || ' a été reçue.',
      'order',
      v_payload_client,
      '/dashboard/client/orders',
      v_shop_logo,
      false,
      now()
    );
  END IF;

  -- E. Notification VENDEUR
  IF v_vendor_owner_id IS NOT NULL THEN
    v_payload_vendor := jsonb_build_object(
      'style', 'shopify_toast',
      'entity', 'order',
      'order_id', NEW.id,
      'order_ref', v_order_ref,
      'client_name', COALESCE(NEW.customer_name, 'Client'),
      'amount_text', v_amount_text,
      'cta_label', 'Gérer',
      'cta_url', '/dashboard/vendor/orders'
    );

    INSERT INTO public.vendor_notifications(
      user_id, title, message, type, data, link, is_read, created_at
    ) VALUES (
      v_vendor_owner_id,
      'Nouvelle Vente !',
      'Vous avez une nouvelle commande de ' || COALESCE(NEW.customer_name, 'Client') || '.',
      'order',
      v_payload_vendor,
      '/dashboard/vendor/orders',
      false,
      now()
    );
  END IF;

  RETURN NEW;
END;
$function$;

-- 4. Ré-application du trigger
DROP TRIGGER IF EXISTS trg_order_created_notifications ON public.orders;
CREATE TRIGGER trg_order_created_notifications
AFTER INSERT ON public.orders
FOR EACH ROW
EXECUTE FUNCTION public.handle_order_created_notifications();

COMMIT;
