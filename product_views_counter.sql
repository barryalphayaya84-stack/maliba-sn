-- MALIBA v3.1: Compteur de vues uniques par session
-- Ajoute la colonne views si elle n'existe pas déjà
ALTER TABLE products ADD COLUMN IF NOT EXISTS views INTEGER DEFAULT 0;

-- Crée une fonction RPC sécurisée pour incrémenter le compteur de vues
CREATE OR REPLACE FUNCTION increment_product_views(product_id UUID)
RETURNS void AS $$
  UPDATE products SET views = COALESCE(views, 0) + 1 WHERE id = product_id;
$$ LANGUAGE sql SECURITY DEFINER;
