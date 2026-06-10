BEGIN;

-- ============================================================
-- 1. MISE EN PLACE DE LA CONTRAINTE STRICTE (INTERDICTION DU NEGATIF)
-- ============================================================

-- D'abord, on corrige les éventuelles données corrompues existantes (stock négatif mis à 0)
UPDATE public.products SET stock = 0 WHERE stock < 0;

-- Ensuite, on ajoute la contrainte de validation
ALTER TABLE public.products 
DROP CONSTRAINT IF EXISTS stock_non_negative;

ALTER TABLE public.products 
ADD CONSTRAINT stock_non_negative CHECK (stock >= 0);


-- ============================================================
-- 2. MISE A JOUR DE LA FONCTION DE VENTE (SYNCHRONISATION ET FILTRE SECURITE)
-- ============================================================

CREATE OR REPLACE FUNCTION public.handle_new_order_stock()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $function$
DECLARE
  item jsonb;
  clean_id uuid;
  qty_val int;
  var_val text;
  size_val text;
  val_variants jsonb;
  new_variants jsonb;
  v_item jsonb;
  s_item jsonb;
  new_sizes jsonb;
  var_found boolean;
  size_found boolean;
BEGIN
  IF NEW.items IS NOT NULL AND jsonb_typeof(NEW.items) = 'array' THEN
    
    FOR item IN SELECT * FROM jsonb_array_elements(NEW.items)
    LOOP
      BEGIN
        -- Extraction ID et Quantité
        clean_id := (NULLIF(item->>'id', ''))::uuid;
        qty_val := COALESCE((item->>'qty')::int, 1);
        -- Support de plusieurs clés potentielles pour la variante et la taille
        var_val := COALESCE(item->>'variant', item->>'variant_id', item->>'selectedVariant');
        size_val := COALESCE(item->>'size', item->>'selectedSize');

        IF clean_id IS NOT NULL THEN
            -- CORRECTION 1 : Vérifier l'existence du produit et l'activation de la boutique avant modification
            IF NOT EXISTS (
              SELECT 1 FROM public.products p
              JOIN public.shops s ON p.shop_id = s.id
              WHERE p.id = clean_id AND s.status = 'active'
            ) THEN
                RAISE EXCEPTION 'Produit invalide ou boutique non autorisée dans le panier.';
            END IF;

            -- Décrémentation du stock global
            UPDATE public.products
            SET 
              stock = stock - qty_val,
              sales = COALESCE(sales, 0) + qty_val
            WHERE id = clean_id;

            -- CORRECTION 5 : Synchronisation du stock des variantes JSONB
            IF var_val IS NOT NULL THEN
                SELECT variants INTO val_variants FROM public.products WHERE id = clean_id;
                
                IF val_variants IS NOT NULL AND jsonb_typeof(val_variants) = 'array' THEN
                    new_variants := '[]'::jsonb;
                    var_found := false;
                    
                    FOR v_item IN SELECT * FROM jsonb_array_elements(val_variants)
                    LOOP
                        IF v_item->>'id' = var_val THEN
                            var_found := true;
                            -- Si la variante contient des tailles, décrémenter le stock correspondant
                            IF v_item->'sizes' IS NOT NULL AND jsonb_typeof(v_item->'sizes') = 'array' THEN
                                new_sizes := '[]'::jsonb;
                                size_found := false;
                                
                                FOR s_item IN SELECT * FROM jsonb_array_elements(v_item->'sizes')
                                LOOP
                                    IF s_item->>'id' = size_val OR s_item->>'name' = size_val THEN
                                        size_found := true;
                                        -- Soustraction et mise à jour de la variante
                                        s_item := jsonb_set(s_item, '{stock}', to_jsonb(GREATEST(0, COALESCE((s_item->>'stock')::int, 0) - qty_val)));
                                    END IF;
                                    new_sizes := new_sizes || s_item;
                                END LOOP;
                                v_item := jsonb_set(v_item, '{sizes}', new_sizes);
                            END IF;
                        END IF;
                        new_variants := new_variants || v_item;
                    END LOOP;
                    
                    IF var_found THEN
                        UPDATE public.products SET variants = new_variants WHERE id = clean_id;
                    END IF;
                END IF;
            END IF;

        END IF;
        
      EXCEPTION WHEN OTHERS THEN
        -- En cas d'erreur bloquante (ex: stock insuffisant), on laisse l'erreur remonter
        -- pour que l'interface utilisateur sache que la commande a échoué.
        RAISE EXCEPTION 'Stock insuffisant ou erreur produit pour ID % : %', clean_id, SQLERRM;
      END;
    END LOOP;
    
  END IF;

  RETURN NEW;
END;
$function$;

COMMIT;
