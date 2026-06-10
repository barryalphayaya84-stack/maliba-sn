
BEGIN;

-- ============================================================
-- OPTIMISATION PERFORMANCE (INDEXATION)
-- ============================================================
-- Ce script accélère considérablement le chargement des pages
-- en indexant les colonnes les plus utilisées (IDs, Statuts, Dates).
-- ============================================================

-- 1. OPTIMISATION RECHERCHE PRODUITS
-- Accélère l'affichage par catégorie et par boutique
CREATE INDEX IF NOT EXISTS idx_products_shop_id ON public.products(shop_id);
CREATE INDEX IF NOT EXISTS idx_products_category ON public.products(category);
CREATE INDEX IF NOT EXISTS idx_products_status ON public.products(status);
-- Accélère le tri par prix et date (Nouveautés)
CREATE INDEX IF NOT EXISTS idx_products_price ON public.products(price);
CREATE INDEX IF NOT EXISTS idx_products_created_at ON public.products(created_at DESC);

-- 2. OPTIMISATION TABLEAU DE BORD VENDEUR & CLIENT
-- Accélère l'affichage de "Mes Commandes" et "Commandes reçues"
CREATE INDEX IF NOT EXISTS idx_orders_shop_id ON public.orders(shop_id);
CREATE INDEX IF NOT EXISTS idx_orders_user_id ON public.orders(user_id);
CREATE INDEX IF NOT EXISTS idx_orders_status ON public.orders(status);
CREATE INDEX IF NOT EXISTS idx_orders_date ON public.orders(date DESC);

-- 3. OPTIMISATION MESSAGERIE & NOTIFICATIONS
-- Rend l'affichage des messages instantané
CREATE INDEX IF NOT EXISTS idx_messages_conversation_id ON public.messages(conversation_id);
CREATE INDEX IF NOT EXISTS idx_messages_sender_id ON public.messages(sender_id);
-- Accélère la cloche de notification
CREATE INDEX IF NOT EXISTS idx_notifications_user_id_read ON public.notifications(user_id, read);
CREATE INDEX IF NOT EXISTS idx_vendor_notifications_user_id_read ON public.vendor_notifications(user_id, read);

-- 4. OPTIMISATION RELATIONS
-- Accélère la vérification des abonnements et favoris
CREATE INDEX IF NOT EXISTS idx_shop_followers_shop_user ON public.shop_followers(shop_id, user_id);
CREATE INDEX IF NOT EXISTS idx_favorites_user_product ON public.favorites(user_id, product_id);

COMMIT;
