-- Migration des catégories de constants.tsx vers la table categories
-- Ce script insère les catégories existantes pour qu'elles soient gérables via l'interface admin

-- 1. On s'assure d'abord qu'une contrainte d'unicité existe sur le nom pour permettre le ON CONFLICT
DO $$ 
BEGIN 
    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint 
        WHERE conname = 'categories_name_key' 
        OR conname = 'categories_name_unique'
    ) THEN
        ALTER TABLE public.categories ADD CONSTRAINT categories_name_unique UNIQUE (name);
    END IF;
END $$;

-- 2. Insertion des catégories avec gestion des doublons
INSERT INTO public.categories (name, icon, status) VALUES 
('Mode & Vêtements', 'Shirt', 'Active'),
('Téléphones & Tablettes', 'Smartphone', 'Active'),
('Informatique & Bureau', 'Laptop', 'Active'),
('Électroménager', 'Tv', 'Active'),
('Maison & Déco', 'Armchair', 'Active'),
('Beauté & Santé', 'Gift', 'Active'),
('Alimentation & Boissons', 'ShoppingBasket', 'Active'),
('Bébé & Jouets', 'Baby', 'Active'),
('Sports & Loisirs', 'Dumbbell', 'Active'),
('Auto & Moto', 'Car', 'Active'),
('Bricolage & Jardin', 'Hammer', 'Active'),
('Montres & Bijoux', 'Watch', 'Active'),
('Livres & Papeterie', 'BookOpen', 'Active'),
('Photo & Vidéo', 'Camera', 'Active'),
('Animaux', 'Dog', 'Active'),
('Art & Artisanat', 'Palette', 'Active')
ON CONFLICT (name) DO UPDATE SET 
  icon = EXCLUDED.icon,
  status = 'Active';
