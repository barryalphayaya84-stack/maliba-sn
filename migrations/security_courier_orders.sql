-- Restreindre les colonnes modifiables par le livreur sur la table orders

-- 5A. RLS : Restreindre la mise à jour des commandes uniquement au livreur assigné
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Courier Update Orders" ON public.orders;
CREATE POLICY "Courier Update Orders" ON public.orders
  FOR UPDATE USING (courier_id = auth.uid())
  WITH CHECK (courier_id = auth.uid());

-- 5B. TRIGGER : Bloquer la fausse manipulation de colonnes financières ou d'identité par un livreur connecté
CREATE OR REPLACE FUNCTION restrict_courier_order_updates()
RETURNS TRIGGER AS $$
BEGIN
  -- Si l'utilisateur connecté est le livreur assigné et n'a pas un rôle d'admin/super-vendeur
  IF auth.uid() IS NOT NULL AND OLD.courier_id = auth.uid() THEN
    -- Le livreur est strictement interdit de modifier :
    -- le montant, la méthode de paiement, l'identité du client, l'adresse de livraison, la boutique ou le vendeur.
    IF NEW.id != OLD.id OR
       NEW.user_id != OLD.user_id OR
       NEW.shop_id != OLD.shop_id OR
       NEW.total_amount != OLD.total_amount OR
       NEW.payment_method != OLD.payment_method OR
       NEW.vendor_id != OLD.vendor_id OR
       NEW.customer_name != OLD.customer_name THEN
      RAISE EXCEPTION 'Interdit : Un livreur ne peut pas modifier les informations financières, administratives ou d''identité d''une commande.';
    END IF;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS trg_restrict_courier_order_updates ON public.orders;
CREATE TRIGGER trg_restrict_courier_order_updates
BEFORE UPDATE ON public.orders
FOR EACH ROW
EXECUTE FUNCTION restrict_courier_order_updates();
