-- Sécurisation du statut de la boutique : les vendeurs ne peuvent pas changer le statut de leur boutique directement

CREATE OR REPLACE FUNCTION public.restrict_status_modification_for_vendors()
RETURNS TRIGGER AS $$
DECLARE
  v_user_role text;
BEGIN
  -- Si le statut de la boutique a changé
  IF NEW.status IS DISTINCT FROM OLD.status THEN
    -- Récupérer le rôle de l'utilisateur authentifié
    SELECT role INTO v_user_role FROM public.profiles WHERE id = auth.uid();
    
    -- Si l'appelant est le propriétaire de la boutique et a le rôle 'vendor'
    IF auth.uid() = OLD.owner_id AND v_user_role = 'vendor' THEN
      RAISE EXCEPTION 'Interdit : vous ne pouvez pas modifier le statut de votre boutique directement.';
    END IF;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Enregistrer le trigger
DROP TRIGGER IF EXISTS trg_restrict_status_modification_for_vendors ON public.shops;
CREATE TRIGGER trg_restrict_status_modification_for_vendors
BEFORE UPDATE ON public.shops
FOR EACH ROW
EXECUTE FUNCTION public.restrict_status_modification_for_vendors();
