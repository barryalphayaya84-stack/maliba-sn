-- Table des tentatives de livraison
CREATE TABLE IF NOT EXISTS public.delivery_attempts (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  order_id UUID NOT NULL REFERENCES public.orders(id),
  courier_id UUID NOT NULL REFERENCES auth.users(id),
  attempted_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  success BOOLEAN NOT NULL DEFAULT false
);

-- RLS sur delivery_attempts : Seul le système (SECURITY DEFINER) écrit
ALTER TABLE public.delivery_attempts ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "No direct access" ON public.delivery_attempts;
CREATE POLICY "No direct access" ON public.delivery_attempts FOR ALL USING (false);

-- Fonction confirm_delivery avec protection brute-force
CREATE OR REPLACE FUNCTION public.confirm_delivery(p_order_id UUID, p_delivery_code TEXT)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_order public.orders%ROWTYPE;
  v_attempts INT;
  v_window_start TIMESTAMPTZ := NOW() - INTERVAL '10 minutes';
BEGIN
  -- Vérifier que l'appelant est bien le livreur assigné
  SELECT * INTO v_order FROM public.orders WHERE id = p_order_id FOR UPDATE;
  
  IF NOT FOUND THEN
    RETURN jsonb_build_object('success', false, 'error', 'Commande introuvable');
  END IF;

  IF v_order.courier_id IS NULL OR v_order.courier_id != auth.uid() THEN
    RETURN jsonb_build_object('success', false, 'error', 'Non autorisé : vous n''êtes pas le livreur assigné');
  END IF;

  -- Compter les tentatives échouées dans les 10 dernières minutes
  SELECT COUNT(*) INTO v_attempts
  FROM public.delivery_attempts
  WHERE order_id = p_order_id
    AND attempted_at > v_window_start
    AND success = false;

  IF v_attempts >= 5 THEN
    RETURN jsonb_build_object('success', false, 'error', 'Trop de tentatives. Réessayez dans 10 minutes.');
  END IF;

  -- Vérifier le code PIN
  IF v_order.delivery_code != p_delivery_code THEN
    -- Enregistrer l'échec
    INSERT INTO public.delivery_attempts (order_id, courier_id, attempted_at, success)
    VALUES (p_order_id, auth.uid(), NOW(), false);
    RETURN jsonb_build_object('success', false, 'error', 'Code PIN incorrect');
  END IF;

  -- Code correct : marquer la livraison et enregistrer le succès
  UPDATE public.orders 
  SET 
    status = 'delivered', 
    delivered_at = NOW(),
    delivery_step = 'completed'
  WHERE id = p_order_id;

  INSERT INTO public.delivery_attempts (order_id, courier_id, attempted_at, success)
  VALUES (p_order_id, auth.uid(), NOW(), true);

  RETURN jsonb_build_object('success', true);
END;
$$;
