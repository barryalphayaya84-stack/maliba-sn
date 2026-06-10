-- Fonction trigger et trigger pour l'activation automatique de la boutique à la création du premier produit actif

CREATE OR REPLACE FUNCTION public.auto_activate_shop()
RETURNS TRIGGER AS $$
DECLARE
  v_shop_status text;
  v_setup_complete boolean;
  v_active_product_count integer;
BEGIN
  -- Récupérer le statut et le setup_complete de la boutique
  SELECT status, setup_complete INTO v_shop_status, v_setup_complete
  FROM public.shops
  WHERE id = NEW.shop_id;

  -- Ne procéder que si la boutique est en attente ('pending') et que le setup_complete est vrai
  IF v_shop_status = 'pending' AND v_setup_complete = true THEN
    -- Compter les produits actifs de la boutique
    SELECT COUNT(*) INTO v_active_product_count
    FROM public.products
    WHERE shop_id = NEW.shop_id AND status = 'active';

    IF v_active_product_count > 0 THEN
      -- Mettre à jour automatiquement le statut à active
      UPDATE public.shops
      SET status = 'active'
      WHERE id = NEW.shop_id;
    END IF;
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Enregistrer le trigger
DROP TRIGGER IF EXISTS trg_auto_activate_shop ON public.products;
CREATE TRIGGER trg_auto_activate_shop
AFTER INSERT ON public.products
FOR EACH ROW
EXECUTE FUNCTION public.auto_activate_shop();
