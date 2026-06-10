
-- P7-2 : Quota wishlist
CREATE OR REPLACE FUNCTION check_wishlist_quota()
RETURNS TRIGGER AS $$
DECLARE
    fav_count INTEGER;
BEGIN
    SELECT COUNT(*) INTO fav_count 
    FROM favorites 
    WHERE user_id = NEW.user_id;

    IF fav_count >= 500 THEN
        RAISE EXCEPTION 'Limite de favoris atteinte (500 maximum).';
    END IF;

    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_check_wishlist_quota ON favorites;
CREATE TRIGGER trg_check_wishlist_quota
BEFORE INSERT ON favorites
FOR EACH ROW
EXECUTE FUNCTION check_wishlist_quota();
