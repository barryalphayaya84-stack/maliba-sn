BEGIN;

-- ============================================================
-- CORRECTIF TRIGGER VENDOR FINANCES
-- ============================================================
-- Objectif : Corriger l'erreur de nom de colonne et de type dans le trigger.
-- La table 'vendor_balances' utilise 'seller_id' (UUID), pas 'vendor_id'.
-- Ce script remplace la fonction défectueuse.
-- ============================================================

CREATE OR REPLACE FUNCTION public.sync_vendor_finances()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
AS $function$
BEGIN
  -- Si la commande passe en statut 'paid', on met à jour le solde du vendeur
  IF NEW.status = 'paid' THEN
    -- Mise à jour de la table principale 'vendors' (utilisée pour le sponsoring)
    UPDATE public.vendors
    SET 
        available_balance = COALESCE(available_balance, 0) + NEW.total_amount
    WHERE seller_id = NEW.vendor_id;

    -- Optionnel: Mise à jour de 'vendor_balances' si elle existe pour l'historique/comptabilité
    UPDATE public.vendor_balances
    SET
      total_revenue     = COALESCE(total_revenue, 0) + NEW.total_amount,
      available_balance = COALESCE(available_balance, 0) + NEW.total_amount
    WHERE seller_id = NEW.vendor_id;
  END IF;

  RETURN NEW;
END;
$function$;

COMMIT;