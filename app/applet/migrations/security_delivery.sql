-- Bloc A — Trigger anti-fausse livraison :
CREATE OR REPLACE FUNCTION prevent_fake_delivery()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.status = 'delivered' AND OLD.status != 'delivered' THEN
    IF NEW.courier_id IS NULL THEN
      RAISE EXCEPTION 'Impossible de marquer livré : aucun livreur assigné à cette commande.';
    END IF;
    IF NEW.courier_id != auth.uid() AND NEW.vendor_id = auth.uid() THEN
      RAISE EXCEPTION 'Seul le livreur assigné peut confirmer la livraison.';
    END IF;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS trg_prevent_fake_delivery ON orders;
CREATE TRIGGER trg_prevent_fake_delivery
  BEFORE UPDATE ON orders
  FOR EACH ROW EXECUTE FUNCTION prevent_fake_delivery();

-- Bloc B — Rate limiting sur le code PIN de livraison :
CREATE TABLE IF NOT EXISTS delivery_attempts (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  order_id uuid REFERENCES orders(id) ON DELETE CASCADE,
  attempted_at timestamptz DEFAULT now(),
  success boolean DEFAULT false,
  courier_id uuid REFERENCES auth.users(id)
);

ALTER TABLE delivery_attempts ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Couriers manage attempts" ON delivery_attempts;
CREATE POLICY "Couriers manage attempts" ON delivery_attempts
  FOR ALL USING (courier_id = auth.uid());

CREATE OR REPLACE FUNCTION check_delivery_attempt_limit(p_order_id uuid)
RETURNS void AS $$
DECLARE
  attempt_count int;
BEGIN
  SELECT COUNT(*) INTO attempt_count
  FROM delivery_attempts
  WHERE order_id = p_order_id
    AND success = false
    AND attempted_at > now() - interval '10 minutes';
  IF attempt_count >= 5 THEN
    RAISE EXCEPTION 'Trop de tentatives de validation. Réessayez dans 10 minutes.';
  END IF;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Bloc C — RLS renforcée : le vendeur perd le droit de modifier après expédition :
DROP POLICY IF EXISTS "Vendor Update Shop Orders" ON orders;

CREATE POLICY "Vendor Update Shop Orders" ON orders
  FOR UPDATE
  USING (
    shop_id IN (
      SELECT id FROM shops WHERE owner_id = auth.uid()
    )
    AND status NOT IN ('shipped', 'delivered', 'cancelled')
  )
  WITH CHECK (
    status NOT IN ('delivered')
  );
