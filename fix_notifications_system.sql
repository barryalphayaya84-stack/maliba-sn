-- =============================================================================
-- MALIBA - SECURE & SCALABLE NOTIFICATION HUB (PRODUCTION GRADE)
-- =============================================================================
-- This script integrates real-time automation for orders, shipping, and stock.
-- It strictly respects vendor preferences stored in public.shops(settings).

BEGIN;

-- 1. STRUCTURAL INTEGRITY
-- -----------------------------------------------------------------------------
ALTER TABLE public.notifications ADD COLUMN IF NOT EXISTS channel TEXT DEFAULT 'in_app';
ALTER TABLE public.notifications ADD COLUMN IF NOT EXISTS type TEXT DEFAULT 'info';
ALTER TABLE public.notifications ADD COLUMN IF NOT EXISTS data JSONB DEFAULT '{}'::jsonb;
ALTER TABLE public.notifications ADD COLUMN IF NOT EXISTS link TEXT;

ALTER TABLE public.vendor_notifications ADD COLUMN IF NOT EXISTS channel TEXT DEFAULT 'in_app';
ALTER TABLE public.vendor_notifications ADD COLUMN IF NOT EXISTS type TEXT DEFAULT 'info';
ALTER TABLE public.vendor_notifications ADD COLUMN IF NOT EXISTS data JSONB DEFAULT '{}'::jsonb;
ALTER TABLE public.vendor_notifications ADD COLUMN IF NOT EXISTS link TEXT;

-- Drop constraints to allow new types
ALTER TABLE public.notifications DROP CONSTRAINT IF EXISTS notifications_type_check;
ALTER TABLE public.vendor_notifications DROP CONSTRAINT IF EXISTS vendor_notifications_type_check;

-- 2. NOTIFICATION OUTBOX (For Email/SMS workers)
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.notification_outbox (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    channel TEXT NOT NULL, -- 'email' or 'sms'
    recipient TEXT NOT NULL, -- email address or phone number
    subject TEXT,
    body TEXT NOT NULL,
    status TEXT DEFAULT 'pending', -- pending, sent, failed
    metadata JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

ALTER TABLE public.notification_outbox ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Admins only access outbox" ON public.notification_outbox;
CREATE POLICY "Admins only access outbox" ON public.notification_outbox 
FOR ALL TO authenticated USING (auth.jwt() ->> 'role' = 'admin');

-- 3. DISPATCHER HELPER (Security Definer)
-- -----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.marketplace_dispatch_alert(
    p_role TEXT,      -- 'client' or 'vendor'
    p_user_id UUID,
    p_shop_id UUID,
    p_pref_key TEXT,
    p_title TEXT,
    p_message TEXT,
    p_type TEXT,
    p_channel TEXT,
    p_metadata JSONB DEFAULT '{}'::jsonb
)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    v_settings JSONB;
    v_pref_active BOOLEAN;
    v_recipient_email TEXT;
    v_recipient_phone TEXT;
BEGIN
    -- A. Fetch Shop Notification Settings & Recipients
    IF p_role = 'vendor' THEN
        SELECT settings->'notification_config', email, phone 
        INTO v_settings, v_recipient_email, v_recipient_phone
        FROM public.shops WHERE id = p_shop_id;
    ELSE
        -- For clients, we check the shop context (for settings) but user profile (for email/phone)
        SELECT settings->'notification_config' INTO v_settings FROM public.shops WHERE id = p_shop_id;
        SELECT email, phone INTO v_recipient_email, v_recipient_phone FROM public.profiles WHERE id = p_user_id;
    END IF;

    -- B. Determine if preference is enabled
    -- Defaults: true for everything except SMS (which has costs)
    v_pref_active := COALESCE((v_settings->>p_pref_key)::boolean, CASE WHEN p_channel = 'sms' THEN false ELSE true END);

    -- C. Logic Execution if enabled
    IF v_pref_active THEN
        -- 1. INTERNAL LOG (Database Notifications)
        IF p_role = 'vendor' THEN
            INSERT INTO public.vendor_notifications (user_id, title, message, type, channel, data, is_read, created_at)
            VALUES (p_user_id, p_title, p_message, p_type, p_channel, p_metadata, false, now());
        ELSE
            INSERT INTO public.notifications (user_id, title, message, type, channel, data, is_read, created_at)
            VALUES (p_user_id, p_title, p_message, p_type, p_channel, p_metadata, false, now());
        END IF;

        -- 2. EXTERNAL OUTBOX (Email/SMS)
        IF p_channel = 'email' AND v_recipient_email IS NOT NULL THEN
            INSERT INTO public.notification_outbox (user_id, channel, recipient, subject, body, metadata)
            VALUES (p_user_id, 'email', v_recipient_email, p_title, p_message, p_metadata);
        ELSIF p_channel = 'sms' AND v_recipient_phone IS NOT NULL THEN
            INSERT INTO public.notification_outbox (user_id, channel, recipient, body, metadata)
            VALUES (p_user_id, 'sms', v_recipient_phone, p_message, p_metadata);
        END IF;
    END IF;
END;
$$;

-- 4. CLEAN UP OLD TRIGGERS
-- -----------------------------------------------------------------------------
DROP TRIGGER IF EXISTS trg_order_created_notifications ON public.orders;
DROP TRIGGER IF EXISTS trg_auto_order_notifications ON public.orders;
DROP TRIGGER IF EXISTS on_order_created_automation ON public.orders;
DROP TRIGGER IF EXISTS on_order_shipping_automation ON public.orders;
DROP TRIGGER IF EXISTS on_stock_update_automation ON public.products;

-- 5. AUTOMATION: ORDER CREATED (Client & Vendor)
-- -----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.trg_auto_order_notifications()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    v_shop_owner_id UUID;
    v_shop_name TEXT;
    v_order_ref TEXT;
    v_client_id UUID;
    v_summary TEXT;
BEGIN
    -- Metadata extraction
    v_order_ref := upper(left(replace(NEW.id::text, '-', ''), 8));
    v_client_id := COALESCE(NEW.user_id, NEW.client_id);
    v_summary := COALESCE(NEW.total_amount, 0)::text || ' FCFA';

    -- Target: Shop Info
    SELECT owner_id, name INTO v_shop_owner_id, v_shop_name FROM public.shops WHERE id = NEW.shop_id;

    -- [CLIENT] Order Confirmation (In-app + Email)
    PERFORM public.marketplace_dispatch_alert(
        'client', v_client_id, NEW.shop_id, 'client_order_confirmation',
        'Commande #' || v_order_ref || ' confirmée',
        'Merci pour votre achat chez ' || COALESCE(v_shop_name, 'Maliba') || ' ! Votre commande est en cours de traitement.',
        'order', 'email', 
        jsonb_build_object(
            'order_id', NEW.id, 
            'amount', v_summary, 
            'order_ref', v_order_ref,
            'shop_name', v_shop_name,
            'shipping_address', NEW.shipping_address,
            'items_count', jsonb_array_length(NEW.items)
        )
    );

    -- [VENDOR] New Order (In-app + Email)
    PERFORM public.marketplace_dispatch_alert(
        'vendor', v_shop_owner_id, NEW.shop_id, 'vendor_new_order_email',
        'Nouvelle Vente #' || v_order_ref,
        'Félicitations ! ' || COALESCE(NEW.customer_name, 'Un client') || ' a passé une commande de ' || v_summary || '.',
        'order', 'email',
        jsonb_build_object(
            'order_id', NEW.id, 
            'client_name', NEW.customer_name,
            'amount', v_summary,
            'order_ref', v_order_ref,
            'shipping_address', NEW.shipping_address,
            'items', NEW.items
        )
    );

    -- [VENDOR] New Order SMS (Only if explicitly enabled)
    PERFORM public.marketplace_dispatch_alert(
        'vendor', v_shop_owner_id, NEW.shop_id, 'vendor_new_order_sms',
        'MALIBA : Vente #' || v_order_ref,
        'Nouv. commande reçue (' || v_summary || '). RDV sur votre tableau de bord.',
        'order', 'sms',
        jsonb_build_object('order_id', NEW.id)
    );

    RETURN NEW;
END;
$$;

CREATE TRIGGER on_order_created_automation
AFTER INSERT ON public.orders
FOR EACH ROW EXECUTE FUNCTION public.trg_auto_order_notifications();


-- 6. AUTOMATION: SHIPPING UPDATES (Client)
-- -----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.trg_auto_shipping_notifications()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    v_order_ref TEXT;
    v_status_label TEXT;
BEGIN
    IF (OLD.status IS DISTINCT FROM NEW.status) THEN
        v_order_ref := upper(left(replace(NEW.id::text, '-', ''), 8));
        
        CASE NEW.status
            WHEN 'processing' THEN v_status_label := 'en préparation';
            WHEN 'shipped' THEN v_status_label := 'expédiée';
            WHEN 'delivered' THEN v_status_label := 'livrée';
            WHEN 'cancelled' THEN v_status_label := 'annulée';
            ELSE v_status_label := null;
        END CASE;

        -- Only notify if it's a significant status change
        IF v_status_label IS NOT NULL THEN
            PERFORM public.marketplace_dispatch_alert(
                'client', NEW.user_id, NEW.shop_id, 'client_shipping_update',
                'Colis #' || v_order_ref || ' ' || v_status_label,
                'Votre commande #' || v_order_ref || ' est maintenant ' || v_status_label || '.',
                'shipping', 'email',
                jsonb_build_object(
                    'order_id', NEW.id, 
                    'status', NEW.status,
                    'order_ref', v_order_ref,
                    'tracking_number', NEW.tracking_number
                )
            );
        END IF;
    END IF;
    RETURN NEW;
END;
$$;

CREATE TRIGGER on_order_shipping_automation
AFTER UPDATE OF status ON public.orders
FOR EACH ROW EXECUTE FUNCTION public.trg_auto_shipping_notifications();


-- 7. AUTOMATION: STOCK ALERTS (Vendor)
-- -----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.trg_auto_stock_alerts()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    v_vendor_id UUID;
BEGIN
    -- Threshold logic: transitions into below 5
    IF (NEW.stock < 5 AND (OLD.stock >= 5 OR OLD.stock IS NULL)) THEN
        SELECT owner_id INTO v_vendor_id FROM public.shops WHERE id = NEW.shop_id;

        PERFORM public.marketplace_dispatch_alert(
            'vendor', v_vendor_id, NEW.shop_id, 'vendor_low_stock',
            '🚨 Alerte Stock Faible',
            'Votre produit "' || NEW.name || '" est presque épuisé (' || NEW.stock || ' restants).',
            'stock_alert', 'in_app',
            jsonb_build_object('product_id', NEW.id, 'stock', NEW.stock)
        );
    END IF;
    RETURN NEW;
END;
$$;

CREATE TRIGGER on_stock_update_automation
AFTER UPDATE OF stock ON public.products
FOR EACH ROW EXECUTE FUNCTION public.trg_auto_stock_alerts();

COMMIT;
