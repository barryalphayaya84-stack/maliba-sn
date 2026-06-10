-- Sécurisation du Programme d'Affiliation côté serveur

-- 4A. RPC : Enregistrer une conversion d'affiliation de manière sécurisée (Calculer et valider côté serveur)
CREATE OR REPLACE FUNCTION track_affiliate_conversion(
  p_order_id uuid,
  p_referral_code text
)
RETURNS jsonb AS $$
DECLARE
  v_affiliate_id uuid;
  v_order_amount numeric;
  v_effective_rate numeric := 1.25; -- Standard 1.25% commission rate official to MALIBA
  v_commission_amount numeric;
  v_existing_id uuid;
  v_status text;
BEGIN
  -- 1. Vérifier si un enregistrement de commission existe déjà pour cette commande
  SELECT id INTO v_existing_id
  FROM public.affiliate_commissions
  WHERE order_id = p_order_id;
  
  IF v_existing_id IS NOT NULL THEN
    RETURN jsonb_build_object('success', false, 'message', 'Commission déjà enregistrée pour cette commande.');
  END IF;

  -- 2. Vérifier que l'affilié existe et est actif
  SELECT id, status INTO v_affiliate_id, v_status
  FROM public.affiliates
  WHERE referral_code = p_referral_code;

  IF v_affiliate_id IS NULL THEN
    RETURN jsonb_build_object('success', false, 'message', 'Affilié non trouvé.');
  END IF;

  IF v_status != 'active' THEN
    RETURN jsonb_build_object('success', false, 'message', 'Le compte de cet affilié n''est pas actif.');
  END IF;

  -- 3. Récupérer le vrai montant de la commande depuis la base de données
  SELECT total_amount INTO v_order_amount
  FROM public.orders
  WHERE id = p_order_id;

  IF v_order_amount IS NULL THEN
    RETURN jsonb_build_object('success', false, 'message', 'Commande non trouvée.');
  END IF;

  -- 4. Calculer la commission de manière sûre côté serveur (1.25% du montant de la commande)
  v_commission_amount := ROUND((v_order_amount * v_effective_rate / 100)::numeric, 0);

  -- 5. Insérer la commission de manière officielle
  INSERT INTO public.affiliate_commissions (
    affiliate_id,
    order_id,
    order_amount,
    commission_rate,
    commission_amount,
    status,
    created_at
  ) VALUES (
    v_affiliate_id,
    p_order_id,
    v_order_amount,
    v_effective_rate,
    v_commission_amount,
    'pending',
    now()
  );

  RETURN jsonb_build_object(
    'success', true,
    'order_amount', v_order_amount,
    'commission_rate', v_effective_rate,
    'commission_amount', v_commission_amount,
    'message', 'Commission d''affiliation enregistrée avec succès.'
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;


-- 4B. RLS : Sécuriser la table affiliate_commissions contre les modifications manuelles
ALTER TABLE public.affiliate_commissions ENABLE ROW LEVEL SECURITY;

-- Supprimer les anciennes policies permissives si existantes
DROP POLICY IF EXISTS "Affiliates Select Commissions" ON public.affiliate_commissions;
DROP POLICY IF EXISTS "Insert Commissions" ON public.affiliate_commissions;
DROP POLICY IF EXISTS "Update Commissions" ON public.affiliate_commissions;
DROP POLICY IF EXISTS "Delete Commissions" ON public.affiliate_commissions;

-- Les affiliés peuvent uniquement consulter leurs propres commissions
CREATE POLICY "Affiliates Select Commissions" ON public.affiliate_commissions
  FOR SELECT USING (
    affiliate_id IN (
      SELECT id FROM public.affiliates WHERE user_id = auth.uid()
    )
  );

-- Bloquer tout insert, update ou delete direct par les utilisateurs depuis le front-end
CREATE POLICY "Admin Insert Commissions" ON public.affiliate_commissions
  FOR INSERT WITH CHECK (false);

CREATE POLICY "Admin Update Commissions" ON public.affiliate_commissions
  FOR UPDATE USING (false);

CREATE POLICY "Admin Delete Commissions" ON public.affiliate_commissions
  FOR DELETE USING (false);
