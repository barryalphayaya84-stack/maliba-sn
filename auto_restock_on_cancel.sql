
BEGIN;

-- ============================================================
-- AUTOMATISATION RETOUR EN STOCK (ANNULATION)
-- ============================================================
-- Ce script surveille les mises à jour des commandes.
-- Si une commande passe à 'cancelled', il remet les articles en stock.
-- ============================================================

-- 1. Nettoyage
DROP TRIGGER IF EXISTS trg_handle_order_cancellation ON public.orders;
DROP FUNCTION IF EXISTS public.handle_order_cancellation();

-- 2. Fonction de remise en stock
CREATE OR REPLACE FUNCTION public.handle_order_cancellation()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER -- Permet au client d'annuler sa commande et d'impacter le stock (écriture product)
SET search_path = public
AS $function$
DECLARE
  item jsonb;
  clean_id uuid;
  qty_val int;
BEGIN
  -- On vérifie que le statut vient de passer à 'cancelled'
  -- ET que l'ancien statut n'était pas déjà 'cancelled' (pour éviter double crédit)
  IF NEW.status = 'cancelled' AND OLD.status != 'cancelled' THEN
    
    -- Vérification items
    IF NEW.items IS NOT NULL AND jsonb_typeof(NEW.items) = 'array' THEN
      
      FOR item IN SELECT * FROM jsonb_array_elements(NEW.items)
      LOOP
        BEGIN
          clean_id := (NULLIF(item->>'id', ''))::uuid;
          qty_val := COALESCE((item->>'qty')::int, 1);

          IF clean_id IS NOT NULL THEN
              -- On remet le stock (+ qty)
              -- On diminue le compteur de ventes (- qty) pour la pertinence des stats
              UPDATE public.products
              SET 
                stock = stock + qty_val,
                sales = GREATEST(0, COALESCE(sales, 0) - qty_val)
              WHERE id = clean_id;
          END IF;
        EXCEPTION WHEN OTHERS THEN
           RAISE WARNING 'Erreur Restock Annulation pour commande % : %', NEW.id, SQLERRM;
        END;
      END LOOP;

    END IF;
  END IF;

  RETURN NEW;
END;
$function$;

-- 3. Activation du Trigger
-- Se déclenche APRÈS la mise à jour
CREATE TRIGGER trg_handle_order_cancellation
AFTER UPDATE ON public.orders
FOR EACH ROW
EXECUTE FUNCTION public.handle_order_cancellation();

COMMIT;
