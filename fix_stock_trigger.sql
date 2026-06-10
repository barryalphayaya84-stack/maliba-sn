
BEGIN;

-- ============================================================
-- CORRECTIF TRIGGER STOCK (UUID CASTING)
-- ============================================================
-- Remplace la fonction handle_new_order_stock pour typer
-- correctement l'ID extrait du JSONB en UUID avant l'UPDATE.
-- ============================================================

CREATE OR REPLACE FUNCTION public.handle_new_order_stock()
RETURNS trigger
LANGUAGE plpgsql
AS $function$
DECLARE
  item jsonb;
  clean_id uuid;
  qty_val int;
BEGIN
  -- On parcourt le tableau d'objets 'items' de la nouvelle commande
  IF NEW.items IS NOT NULL AND jsonb_typeof(NEW.items) = 'array' THEN
    FOR item IN SELECT * FROM jsonb_array_elements(NEW.items)
    LOOP
      BEGIN
        -- Extraction et Cast explicite en UUID
        -- On suppose que item->>'id' est une chaîne UUID valide.
        clean_id := (item->>'id')::uuid;
        
        -- Extraction quantité
        qty_val := COALESCE((item->>'qty')::int, 0);

        -- Mise à jour avec comparaison UUID = UUID
        UPDATE public.products
        SET 
          stock = stock - qty_val,
          sales = COALESCE(sales, 0) + qty_val
        WHERE id = clean_id;
        
      EXCEPTION WHEN OTHERS THEN
        -- Sécurité: si un ID est malformé, on log et on continue pour ne pas bloquer toute la commande
        RAISE WARNING 'Erreur update stock pour item: %', item;
      END;
    END LOOP;
  END IF;

  RETURN NEW;
END;
$function$;

COMMIT;
