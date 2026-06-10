
-- P7-1 : Rate-limiting messages
CREATE OR REPLACE FUNCTION check_message_rate_limit()
RETURNS TRIGGER AS $$
DECLARE
    msg_count INTEGER;
BEGIN
    SELECT COUNT(*) INTO msg_count 
    FROM messages 
    WHERE sender_id = NEW.sender_id 
    AND created_at > NOW() - INTERVAL '1 minute';

    IF msg_count >= 20 THEN
        RAISE EXCEPTION 'Trop de messages envoyés. Veuillez patienter.';
    END IF;

    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_check_message_rate_limit ON messages;
CREATE TRIGGER trg_check_message_rate_limit
BEFORE INSERT ON messages
FOR EACH ROW
EXECUTE FUNCTION check_message_rate_limit();
