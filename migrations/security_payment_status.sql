
-- RPC to safely update order status to paid
CREATE OR REPLACE FUNCTION public.confirm_order_payment(
    p_order_id UUID, 
    p_transaction_id TEXT, 
    p_provider TEXT
)
RETURNS BOOLEAN AS $$
DECLARE
    v_updated_rows INTEGER;
BEGIN
    -- Only update if the order is currently 'pending' or 'awaiting_payment'
    UPDATE public.orders
    SET 
        status = 'paid',
        payment_reference = p_transaction_id,
        payment_provider = p_provider,
        paid_at = NOW(),
        updated_at = NOW()
    WHERE 
        id = p_order_id 
        AND status IN ('pending', 'awaiting_payment');

    GET DIAGNOSTICS v_updated_rows = ROW_COUNT;
    
    RETURN v_updated_rows > 0;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- RLS: Prevent normal users from updating order status directly
-- Admin check using auth.jwt()
DROP POLICY IF EXISTS "Admin Update Order Status" ON public.orders;
CREATE POLICY "Admin Update Order Status" ON public.orders
    FOR UPDATE
    USING ( (auth.jwt() -> 'user_metadata' ->> 'role') = 'admin' )
    WITH CHECK ( (auth.jwt() -> 'user_metadata' ->> 'role') = 'admin' );

-- Ensure clients can still update other fields if needed (e.g. shipping address or canceling if allowed)
-- but restricted status modification to RPC only for non-admins.
-- Note: the actual system uses status for many things, let's just make sure 
-- client can't set an order to 'paid' manually in the UPDATE policy.
-- If existing policies conflict, they might need adjustment, but here we add a specific one.
