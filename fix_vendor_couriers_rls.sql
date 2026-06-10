BEGIN;

-- Allow shop owner to update courier details (vehicle, online status)
DROP POLICY IF EXISTS "Shop Owner Update Couriers" ON public.couriers;
CREATE POLICY "Shop Owner Update Couriers"
ON public.couriers
FOR UPDATE
TO authenticated
USING (
  shop_id IN (SELECT id FROM public.shops WHERE owner_id = auth.uid())
)
WITH CHECK (
  shop_id IN (SELECT id FROM public.shops WHERE owner_id = auth.uid())
);

-- Allow shop owner to delete courier (remove them from the fleet)
DROP POLICY IF EXISTS "Shop Owner Delete Couriers" ON public.couriers;
CREATE POLICY "Shop Owner Delete Couriers"
ON public.couriers
FOR DELETE
TO authenticated
USING (
  shop_id IN (SELECT id FROM public.shops WHERE owner_id = auth.uid())
);

COMMIT;
