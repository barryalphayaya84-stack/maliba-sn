
-- P7-3 : Désactiver boost si stock épuisé
CREATE OR REPLACE FUNCTION disable_boost_on_stockout()
RETURNS TRIGGER AS $$
BEGIN
    IF NEW.stock_quantity = 0 AND NEW.is_sponsored = true THEN
        UPDATE products 
        SET is_sponsored = false, 
            sale_end = NULL 
        WHERE id = NEW.id;
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_disable_boost_on_stockout ON products;
CREATE TRIGGER trg_disable_boost_on_stockout
AFTER UPDATE ON products
FOR EACH ROW
EXECUTE FUNCTION disable_boost_on_stockout();
