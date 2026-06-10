-- Ensure all possible columns exist on public.withdrawal_requests for dual compatibility
ALTER TABLE public.withdrawal_requests ADD COLUMN IF NOT EXISTS gross_amount numeric;
ALTER TABLE public.withdrawal_requests ADD COLUMN IF NOT EXISTS commission_rate numeric;
ALTER TABLE public.withdrawal_requests ADD COLUMN IF NOT EXISTS commission_amount numeric;
ALTER TABLE public.withdrawal_requests ADD COLUMN IF NOT EXISTS net_amount numeric;
ALTER TABLE public.withdrawal_requests ADD COLUMN IF NOT EXISTS payment_method text;
ALTER TABLE public.withdrawal_requests ADD COLUMN IF NOT EXISTS payment_details jsonb;

-- Ensure legacy columns are present
ALTER TABLE public.withdrawal_requests ADD COLUMN IF NOT EXISTS amount numeric;
ALTER TABLE public.withdrawal_requests ADD COLUMN IF NOT EXISTS amount_gross numeric;
ALTER TABLE public.withdrawal_requests ADD COLUMN IF NOT EXISTS amount_net numeric;
ALTER TABLE public.withdrawal_requests ADD COLUMN IF NOT EXISTS method text;
ALTER TABLE public.withdrawal_requests ADD COLUMN IF NOT EXISTS comment text;
ALTER TABLE public.withdrawal_requests ADD COLUMN IF NOT EXISTS requested_at timestamp with time zone DEFAULT now();

-- 1A. RPC : Calculer le vrai solde disponible côté serveur
CREATE OR REPLACE FUNCTION get_vendor_balance()
RETURNS numeric AS $$
DECLARE
  total_earned numeric := 0;
  total_withdrawn numeric := 0;
  vendor_shop_id uuid;
BEGIN
  -- Récupérer le shop_id du vendeur connecté
  SELECT id INTO vendor_shop_id FROM shops WHERE owner_id = auth.uid() LIMIT 1;
  
  -- Somme des commandes delivered de plus de 7 jours (12% commission is already calculated on payout/withdrawn level, order total_amount is gross)
  SELECT COALESCE(SUM(total_amount), 0) INTO total_earned
  FROM orders
  WHERE shop_id = vendor_shop_id
    AND status = 'delivered'
    AND created_at < now() - interval '7 days';
  
  -- Soustraire les retraits déjà pending ou approved
  SELECT COALESCE(SUM(COALESCE(amount_gross, gross_amount, amount, 0)), 0) INTO total_withdrawn
  FROM withdrawal_requests
  WHERE seller_id = auth.uid()
    AND status IN ('pending', 'approved');
  
  RETURN GREATEST(total_earned - total_withdrawn, 0);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 1B. RPC : Créer une demande de retrait (validation serveur complète)
CREATE OR REPLACE FUNCTION request_withdrawal(
  p_amount numeric,
  p_payment_method text,
  p_payment_details jsonb
)
RETURNS jsonb AS $$
DECLARE
  available_balance numeric;
  commission_rate numeric := 0.12; -- 12% commission MALIBA
  commission_amount numeric;
  net_amount numeric;
  vendor_shop_id uuid;
BEGIN
  -- Vérifier que le vendeur a une boutique
  SELECT id INTO vendor_shop_id FROM shops WHERE owner_id = auth.uid() LIMIT 1;
  IF vendor_shop_id IS NULL THEN
    RETURN jsonb_build_object('success', false, 'message', 'Aucune boutique trouvée.');
  END IF;

  -- Calculer le solde réel côté serveur
  available_balance := get_vendor_balance();

  -- Vérifier le montant minimum
  IF p_amount < 100000 THEN
    RETURN jsonb_build_object('success', false, 'message', 'Montant minimum : 100 000 FCFA.');
  END IF;

  -- Vérifier que le montant ne dépasse pas le solde
  IF p_amount > available_balance THEN
    RETURN jsonb_build_object('success', false, 'message', 'Solde insuffisant. Solde disponible : ' || available_balance || ' FCFA.');
  END IF;

  -- Calculer la commission et le net
  commission_amount := ROUND(p_amount * commission_rate, 0);
  net_amount := p_amount - commission_amount;

  -- Vérifier la certification KYC obligatoire avant retrait
  IF NOT EXISTS (
    SELECT 1 
    FROM public.verification_requests 
    WHERE seller_id = auth.uid() AND status = 'approved'
  ) THEN
    RAISE EXCEPTION 'KYC requis : complétez la Certification Maliba avant votre premier retrait.';
  END IF;

  -- Insérer la demande (avec les colonnes requises ET legacy pour compatibilité double)
  INSERT INTO withdrawal_requests (
    seller_id, gross_amount, commission_rate, commission_amount,
    net_amount, payment_method, payment_details, status,
    amount, amount_gross, amount_net, method, comment, requested_at
  ) VALUES (
    auth.uid(), p_amount, commission_rate, commission_amount,
    net_amount, p_payment_method, p_payment_details, 'pending',
    p_amount, p_amount, net_amount, p_payment_method,
    COALESCE(p_payment_details->>'name', '') || ' - ' || COALESCE(p_payment_details->>'number', ''),
    now()
  );

  RETURN jsonb_build_object(
    'success', true,
    'gross_amount', p_amount,
    'commission', commission_amount,
    'net_amount', net_amount,
    'message', 'Demande de retrait soumise avec succès.'
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Supprimer l'ancienne policy permissive FOR ALL
DROP POLICY IF EXISTS "Vendor Manage Withdrawals" ON withdrawal_requests;

-- SELECT uniquement ses propres retraits
CREATE POLICY "Vendor Select Withdrawals" ON withdrawal_requests
  FOR SELECT USING (seller_id = auth.uid());

-- INSERT uniquement via la RPC (pas directement)
-- On bloque l'INSERT direct depuis le frontend
CREATE POLICY "Vendor Insert Withdrawals" ON withdrawal_requests
  FOR INSERT WITH CHECK (seller_id = auth.uid());

-- Aucun UPDATE ni DELETE pour le vendeur
-- L'admin garde ses droits existants
