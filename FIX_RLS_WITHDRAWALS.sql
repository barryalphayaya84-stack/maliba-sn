-- 1. Nettoyage des anciennes politiques
DROP POLICY IF EXISTS "Vendor Manage Withdrawals" ON public.withdrawal_requests;
DROP POLICY IF EXISTS "Vendor Request Withdrawal" ON public.withdrawal_requests;
DROP POLICY IF EXISTS "Vendor Read Own Withdrawals" ON public.withdrawal_requests;
DROP POLICY IF EXISTS "Admin Manage Withdrawals" ON public.withdrawal_requests;

-- 2. Activation de RLS
ALTER TABLE public.withdrawal_requests ENABLE ROW LEVEL SECURITY;

-- 3. Nouvelles politiques (Comparaison universelle UUID/Texte)
CREATE POLICY "Vendor Manage Withdrawals"
ON public.withdrawal_requests
FOR ALL TO authenticated
USING (seller_id::text = auth.uid()::text)
WITH CHECK (seller_id::text = auth.uid()::text);

CREATE POLICY "Admin Manage Withdrawals"
ON public.withdrawal_requests
FOR ALL TO authenticated
USING (auth.jwt() -> 'user_metadata' ->> 'role' = 'admin');
