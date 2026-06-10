
BEGIN;

-- ============================================================
-- AUTOMATISATION GESTION DES STOCKS (CORRECTIF DÉPENDANCES)
-- ============================================================
-- Ce script nettoie d'abord les anciens triggers (dont 'on_order_created')
-- qui bloquaient la mise à jour de la fonction, puis réinstalle la logique.
-- ============================================================

-- 1. Nettoyage des anciens triggers (y compris celui causant le conflit)
DROP TRIGGER IF EXISTS trg_handle_new_order_stock ON public.orders;
DROP TRIGGER IF EXISTS on_order_created ON public.orders; -- Suppression du trigger conflictuel signalé

-- 2. Suppression de la fonction avec CASCADE pour forcer le nettoyage des liens restants
DROP FUNCTION IF EXISTS public.handle_new_order_stock() CASCADE;

-- 3. Création de la fonction de mise à jour (Version Robustifiée)
CREATE OR REPLACE FUNCTION public.handle_new_order_stock()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER -- IMPORTANT : Permet au client de mettre à jour le stock sans avoir les droits d'écriture directs sur la table products
SET search_path = public
AS $function$
DECLARE
  item jsonb;
  clean_id uuid;
  qty_val int;
BEGIN
  -- Vérification que la commande contient des articles valides
  IF NEW.items IS NOT NULL AND jsonb_typeof(NEW.items) = 'array' THEN
    
    -- Boucle sur chaque article du panier
    FOR item IN SELECT * FROM jsonb_array_elements(NEW.items)
    LOOP
      BEGIN
        -- Extraction et Cast explicite de l'ID produit (string -> uuid)
        -- On utilise NULLIF pour éviter les erreurs de cast sur chaînes vides
        clean_id := (NULLIF(item->>'id', ''))::uuid;
        
        -- Si l'ID est valide, on procède
        IF clean_id IS NOT NULL THEN
            -- Extraction quantité (défaut à 1 si manquant ou invalide)
            qty_val := COALESCE((item->>'qty')::int, 1);

            -- Mise à jour atomique
            UPDATE public.products
            SET 
              -- On empêche le stock de passer en négatif avec GREATEST
              stock = GREATEST(0, stock - qty_val),
              -- On augmente le compteur de ventes pour le classement "Populaire"
              sales = COALESCE(sales, 0) + qty_val
            WHERE id = clean_id;
        END IF;
        
      EXCEPTION WHEN OTHERS THEN
        -- En cas d'erreur sur un produit (ex: ID invalide), on log mais on ne bloque pas la commande
        RAISE WARNING 'Erreur Stock Update pour la commande % : %', NEW.id, SQLERRM;
      END;
    END LOOP;
    
  END IF;

  RETURN NEW;
END;
$function$;

-- 4. Activation du Trigger
-- Se déclenche APRÈS l'insertion d'une commande pour s'assurer qu'elle est bien validée
CREATE TRIGGER trg_handle_new_order_stock
AFTER INSERT ON public.orders
FOR EACH ROW
EXECUTE FUNCTION public.handle_new_order_stock();

COMMIT;
