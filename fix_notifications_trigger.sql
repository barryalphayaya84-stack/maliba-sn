
BEGIN;

-- ============================================================
-- CORRECTIF NOTIFICATIONS (SHOPIFY STYLE + NULL SAFETY)
-- ============================================================

-- 1. Nettoyage préventif
DROP TRIGGER IF EXISTS trg_order_created_notifications ON public.orders;
DROP FUNCTION IF EXISTS public.handle_order_created_notifications();

-- 2. Création de la fonction robuste
CREATE OR REPLACE FUNCTION public.handle_order_created_notifications()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER -- Important: permet d'écrire dans les notifs du vendeur même si c'est le client qui déclenche
SET search_path = public
AS $function$
DECLARE
  v_client_id uuid;
  v_vendor_owner_id uuid;
  v_shop_name text;
  v_shop_logo text;

  v_amount_text text;
  v_order_ref text;

  v_client_title text := 'Commande confirmée'; -- Valeur par défaut sûre
  v_client_message text := 'Votre commande a bien été enregistrée.'; -- Valeur par défaut sûre

  v_vendor_title text := 'Nouvelle Vente !'; -- Valeur par défaut sûre
  v_vendor_message text := 'Vous avez reçu une nouvelle commande.'; -- Valeur par défaut sûre

  v_payload_client jsonb;
  v_payload_vendor jsonb;
BEGIN
  -- A. Récupération Client (User connecté ou Client ID)
  v_client_id := COALESCE(NEW.user_id, NEW.client_id);

  -- B. Récupération Vendeur via la table Shops
  -- On utilise COALESCE pour le nom du shop pour éviter tout NULL
  SELECT owner_id, COALESCE(name, 'Votre Boutique'), logo
    INTO v_vendor_owner_id, v_shop_name, v_shop_logo
  FROM public.shops
  WHERE id = NEW.shop_id;

  -- C. Formatage des données communes
  v_amount_text := COALESCE(NEW.total_amount, 0)::text || ' FCFA';
  -- Génère une ref courte type "A1B2C3D4" à partir de l'UUID
  v_order_ref := upper(left(replace(NEW.id::text, '-', ''), 8));

  -- D. Construction Payload CLIENT (Toast Shopify)
  v_payload_client := jsonb_build_object(
    'style', 'shopify_toast',
    'entity', 'order',
    'order_id', NEW.id,
    'order_ref', v_order_ref,
    'status', COALESCE(NEW.status, 'pending'),
    'amount_text', v_amount_text,
    'shop_name', v_shop_name,
    'shop_logo', v_shop_logo, -- Utile pour l'UI
    'cta_label', 'Voir ma commande',
    'cta_url', '/dashboard/client/orders', -- Lien interne
    'meta', 'Réf: ' || v_order_ref || ' • ' || v_amount_text
  );

  -- Insertion Notification CLIENT (si ID valide)
  IF v_client_id IS NOT NULL THEN
    INSERT INTO public.notifications(
      user_id, 
      title, 
      message, 
      type, 
      data, 
      link, -- Colonne souvent présente, on remplit par sécurité
      shop_logo, -- Si colonne présente dans ton schéma
      is_read, 
      created_at
    )
    VALUES (
      v_client_id,
      v_client_title,
      v_client_message, -- GARANTI NON NULL
      'order',
      v_payload_client,
      '/dashboard/client/orders',
      v_shop_logo,
      false,
      now()
    );
  END IF;

  -- E. Construction Payload VENDEUR (Toast Shopify)
  v_payload_vendor := jsonb_build_object(
    'style', 'shopify_toast',
    'entity', 'order',
    'order_id', NEW.id,
    'order_ref', v_order_ref,
    'client_name', COALESCE(NEW.customer_name, 'Client'),
    'amount_text', v_amount_text,
    'cta_label', 'Gérer',
    'cta_url', '/dashboard/vendor/orders',
    'meta', COALESCE(NEW.customer_name, 'Client') || ' • ' || v_amount_text
  );

  -- Insertion Notification VENDEUR (si ID valide)
  IF v_vendor_owner_id IS NOT NULL THEN
    INSERT INTO public.vendor_notifications(
      user_id, 
      title, 
      message, 
      type, 
      data, 
      link,
      is_read, 
      created_at
    )
    VALUES (
      v_vendor_owner_id,
      v_vendor_title,
      v_vendor_message, -- GARANTI NON NULL
      'order',
      v_payload_vendor,
      '/dashboard/vendor/orders',
      false,
      now()
    );
  END IF;

  RETURN NEW;
EXCEPTION WHEN OTHERS THEN
  -- Filet de sécurité : on log l'erreur mais on ne bloque pas la commande
  RAISE WARNING 'Erreur notif commande: %', SQLERRM;
  RETURN NEW;
END;
$function$;

-- 3. Application du Trigger
CREATE TRIGGER trg_order_created_notifications
AFTER INSERT ON public.orders
FOR EACH ROW
EXECUTE FUNCTION public.handle_order_created_notifications();

COMMIT;
