-- Trigger de validation du profil avant mise à jour
CREATE OR REPLACE FUNCTION validate_profile_update()
RETURNS TRIGGER AS $$
BEGIN
  -- Validation du nom (minimum 2 caractères, max 100)
  IF NEW.full_name IS NOT NULL THEN
    NEW.full_name := TRIM(NEW.full_name);
    IF LENGTH(NEW.full_name) < 2 THEN
      RAISE EXCEPTION 'Le nom doit contenir au moins 2 caractères';
    END IF;
    IF LENGTH(NEW.full_name) > 100 THEN
      RAISE EXCEPTION 'Le nom ne peut pas dépasser 100 caractères';
    END IF;
  END IF;

  -- Validation du téléphone (format sénégalais : 9 chiffres, commence par 7)
  IF NEW.phone IS NOT NULL THEN
    NEW.phone := REGEXP_REPLACE(NEW.phone, '[^0-9]', '', 'g'); -- Supprimer non-chiffres
    IF LENGTH(NEW.phone) != 9 OR NEW.phone NOT SIMILAR TO '7[0-9]{8}' THEN
      RAISE EXCEPTION 'Numéro de téléphone invalide. Format attendu : 7XXXXXXXX (9 chiffres)';
    END IF;
  END IF;

  NEW.updated_at := NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_validate_profile ON public.profiles;
CREATE TRIGGER trg_validate_profile
BEFORE UPDATE ON public.profiles
FOR EACH ROW EXECUTE FUNCTION validate_profile_update();
