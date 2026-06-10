-- Verification du PIN de livraison et signalement des échecs côté serveur

-- 3A. RPC : Valider la livraison avec le PIN client de manière sécurisée (Calculer et affecter côté serveur, sans exposition)
CREATE OR REPLACE FUNCTION confirm_delivery(
  p_order_id uuid,
  p_delivery_code text
)
RETURNS jsonb AS $$
DECLARE
  v_order_delivery_code text;
  v_courier_id uuid;
  v_status text;
BEGIN
  -- Récupérer le code de livraison, le statut et l'UID du livreur assigné
  SELECT delivery_code, courier_id, status 
  INTO v_order_delivery_code, v_courier_id, v_status
  FROM orders 
  WHERE id = p_order_id;

  IF v_order_delivery_code IS NULL THEN
    RETURN jsonb_build_object('success', false, 'message', 'Commande non trouvée.');
  END IF;

  -- Vérifier la restriction sur le livreur assigné
  IF v_courier_id IS NULL OR v_courier_id != auth.uid() THEN
    RETURN jsonb_build_object('success', false, 'message', 'Seul le livreur assigné à cette commande peut la valider.');
  END IF;

  -- Vérifier le statut de la commande
  IF v_status = 'delivered' THEN
    RETURN jsonb_build_object('success', true, 'message', 'La commande a déjà été marquée comme livrée.');
  END IF;

  -- Vérifier le code
  IF v_order_delivery_code != p_delivery_code THEN
    RETURN jsonb_build_object('success', false, 'message', 'Code de livraison invalide.');
  END IF;

  -- Mettre à jour le statut de la commande
  UPDATE orders 
  SET status = 'delivered', 
      delivery_step = 'delivered',
      delivered_at = now()
  WHERE id = p_order_id;

  RETURN jsonb_build_object('success', true, 'message', 'Livraison confirmée avec succès.');
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 3B. RPC : Signaler un échec de livraison côté serveur
CREATE OR REPLACE FUNCTION report_delivery_failure(
  p_order_id uuid,
  p_reason text
)
RETURNS jsonb AS $$
DECLARE
  v_courier_id uuid;
BEGIN
  -- Récupérer le livreur assigné
  SELECT courier_id INTO v_courier_id FROM orders WHERE id = p_order_id;

  IF v_courier_id IS NULL OR v_courier_id != auth.uid() THEN
    RETURN jsonb_build_object('success', false, 'message', 'Seul le livreur assigné à cette commande peut signaler un échec.');
  END IF;

  -- Mettre à jour le statut de la commande en échec
  UPDATE orders 
  SET status = 'failed', -- ou 'delivery_failed' selon le standard, on met 'failed'
      delivery_step = 'failed',
      notes = COALESCE(notes, '') || E'\n[Livreur] Échec livraison : ' || p_reason
  WHERE id = p_order_id;

  RETURN jsonb_build_object('success', true, 'message', 'Échec de livraison signalé.');
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
