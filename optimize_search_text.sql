
BEGIN;

-- ============================================================
-- OPTIMISATION AVANCÉE : RECHERCHE TEXTUELLE (GIN INDEX)
-- ============================================================

-- 1. Activation de l'extension pour la recherche floue (Trigrams)
-- Cela permet de trouver "iPhone" même si on tape "ipone"
CREATE EXTENSION IF NOT EXISTS pg_trgm;

-- 2. Indexation haute performance pour le NOM des produits
-- Remplace le scan séquentiel par une recherche vectorielle
CREATE INDEX IF NOT EXISTS idx_products_name_gin 
ON public.products 
USING gin (name gin_trgm_ops);

-- 3. Indexation pour la DESCRIPTION (souvent long à chercher)
CREATE INDEX IF NOT EXISTS idx_products_description_gin 
ON public.products 
USING gin (description gin_trgm_ops);

-- 4. Indexation pour les NOMS DE BOUTIQUES
CREATE INDEX IF NOT EXISTS idx_shops_name_gin 
ON public.shops 
USING gin (name gin_trgm_ops);

-- 5. Indexation pour les NOMS DES CLIENTS (Pour le dashboard vendeur)
CREATE INDEX IF NOT EXISTS idx_orders_customer_name_gin 
ON public.orders 
USING gin (customer_name gin_trgm_ops);

-- 6. Maintenance immédiate pour prendre en compte ces changements
ANALYZE public.products;
ANALYZE public.shops;
ANALYZE public.orders;

COMMIT;
