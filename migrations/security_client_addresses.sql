-- Table dédiée pour les adresses de livraison
CREATE TABLE IF NOT EXISTS public.client_addresses (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  label TEXT NOT NULL DEFAULT 'Domicile', -- ex: Domicile, Bureau, Autre
  full_name TEXT NOT NULL,
  phone TEXT NOT NULL,
  address_line TEXT NOT NULL,
  city TEXT NOT NULL,
  region TEXT,
  is_default BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE client_addresses ENABLE ROW LEVEL SECURITY;

-- Lecture : uniquement ses propres adresses
CREATE POLICY "Client Read Own Addresses" ON client_addresses
FOR SELECT USING (user_id = auth.uid());

-- Insertion : uniquement pour soi-même
CREATE POLICY "Client Insert Own Addresses" ON client_addresses
FOR INSERT WITH CHECK (user_id = auth.uid());

-- Modification : uniquement ses propres adresses
CREATE POLICY "Client Update Own Addresses" ON client_addresses
FOR UPDATE USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());

-- Suppression : uniquement ses propres adresses
CREATE POLICY "Client Delete Own Addresses" ON client_addresses
FOR DELETE USING (user_id = auth.uid());

-- Trigger : une seule adresse par défaut
CREATE OR REPLACE FUNCTION enforce_single_default_address()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.is_default = true THEN
    UPDATE client_addresses
    SET is_default = false
    WHERE user_id = NEW.user_id AND id != NEW.id;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER trg_single_default_address
BEFORE INSERT OR UPDATE ON client_addresses
FOR EACH ROW EXECUTE FUNCTION enforce_single_default_address();
