
BEGIN;

-- ============================================================
-- MISE À JOUR TEXTES NOTIFICATIONS (FORMAT SPÉCIFIQUE)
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

  v_amount_val text;
  v_order_ref text;
  v_customer_name text;

  v_client_title text;
  v_client_message text;

  v_vendor_title text;
  v_vendor_message text;

  v_payload_client jsonb;
  v_payload_vendor jsonb;
BEGIN
  -- A. Récupération Client
  v_client_id := COALESCE(NEW.user_id, NEW.client_id);

  -- B. Récupération Vendeur
  SELECT owner_id, COALESCE(name, 'Boutique Partenaire'), logo
    INTO v_vendor_owner_id, v_shop_name, v_shop_logo
  FROM public.shops
  WHERE id = NEW.shop_id;

  -- C. Préparation des variables
  v_amount_val := COALESCE(NEW.total_amount, 0)::text;
  v_order_ref := upper(left(replace(NEW.id::text, '-', ''), 8));
  v_customer_name := COALESCE(NEW.customer_name, 'Client');

  -- D. Construction des Messages (Format Exact Demandé)
  
  -- 1. Client
  -- "Merci. Votre commande #{ORDER_REF} a bien été enregistrée chez {MALIBA et le nom de la boutique}. Montant : {AMOUNT} FCFA. Suivez son statut depuis “Mes commandes”"
  v_client_title := 'Commande confirmée';
  v_client_message := 'Merci. Votre commande #' || v_order_ref || ' a bien été enregistrée chez MALIBA et ' || v_shop_name || '. Montant : ' || v_amount_val || ' FCFA. Suivez son statut depuis “Mes commandes”';

  -- 2. Vendeur
  -- "Vous avez une nouvelle commande #{ORDER_REF} de {CUSTOMER_NAME}. Montant : {AMOUNT} FCFA. Ouvrez-la pour préparer l’expédition."
  v_vendor_title := 'Nouvelle commande reçue';
  v_vendor_message := 'Vous avez une nouvelle commande #' || v_order_ref || ' de ' || v_customer_name || '. Montant : ' || v_amount_val || ' FCFA. Ouvrez-la pour préparer l''expédition.';

  -- E. Insertion Notification CLIENT
  IF v_client_id IS NOT NULL THEN
    v_payload_client := jsonb_build_object(
      'style', 'shopify_toast',
      'entity', 'order',
      'order_id', NEW.id,
      'order_ref', v_order_ref,
      'amount_text', v_amount_val || ' FCFA',
      'shop_name', v_shop_name,
      'shop_logo', v_shop_logo,
      'cta_label', 'Voir ma commande',
      'cta_url', '/dashboard/client/orders'
    );

    INSERT INTO public.notifications(
      user_id, title, message, type, data, link, shop_logo, is_read, created_at
    ) VALUES (
      v_client_id,
      v_client_title,
      v_client_message,
      'order',
      v_payload_client,
      '/dashboard/client/orders',
      v_shop_logo,
      false,
      now()
    );
  END IF;

  -- F. Insertion Notification VENDEUR
  IF v_vendor_owner_id IS NOT NULL THEN
    v_payload_vendor := jsonb_build_object(
      'style', 'shopify_toast',
      'entity', 'order',
      'order_id', NEW.id,
      'order_ref', v_order_ref,
      'client_name', v_customer_name,
      'amount_text', v_amount_val || ' FCFA',
      'cta_label', 'Gérer',
      'cta_url', '/dashboard/vendor/orders'
    );

    INSERT INTO public.vendor_notifications(
      user_id, title, message, type, data, link, is_read, created_at
    ) VALUES (
      v_vendor_owner_id,
      v_vendor_title,
      v_vendor_message,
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

COMMIT;
