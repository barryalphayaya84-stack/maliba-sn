
-- Trigger function to debit vendor automatically on refund
CREATE OR REPLACE FUNCTION public.handle_vendor_refund_debit()
RETURNS TRIGGER AS $$
DECLARE
    v_vendor_id UUID;
    v_debit_amount NUMERIC;
BEGIN
    -- Check if status changed to 'refunded'
    IF (OLD.status != 'refunded' AND NEW.status = 'refunded') THEN
        -- Get the owner (vendor) of the shop associated with the order
        SELECT owner_id INTO v_vendor_id 
        FROM public.shops 
        WHERE id = NEW.shop_id;

        -- Calculate the amount to debit (total_amount * 0.88, as 12% is commission)
        v_debit_amount := NEW.total_amount * 0.88;

        -- Update the vendor balance
        UPDATE public.vendors
        SET available_balance = available_balance - v_debit_amount
        WHERE seller_id = v_vendor_id;
        
        -- Optionally log this transaction if a transactions table exists
    END IF;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Add the trigger
DROP TRIGGER IF EXISTS trg_vendor_refund_debit ON public.orders;
CREATE TRIGGER trg_vendor_refund_debit
AFTER UPDATE ON public.orders
FOR EACH ROW
WHEN (OLD.status IS DISTINCT FROM NEW.status AND NEW.status = 'refunded')
EXECUTE FUNCTION public.handle_vendor_refund_debit();
