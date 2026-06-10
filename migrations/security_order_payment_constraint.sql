-- Mise à jour de la contrainte CHECK pour orders.payment_method
-- Seules ces 4 méthodes sont désormais autorisées : 'wave', 'orange_money', 'free_money', 'card'

-- 1. Supprimer l'ancienne contrainte de paiement de livraison cod
ALTER TABLE public.orders DROP CONSTRAINT IF EXISTS orders_payment_method_check;

-- 2. Mettre à jour les anciennes commandes ayant 'cod' ou d'autres valeurs invalides vers 'wave' pour ne pas échouer sur la contrainte
UPDATE public.orders 
SET payment_method = 'wave' 
WHERE payment_method NOT IN ('wave', 'orange_money', 'free_money', 'card') OR payment_method IS NULL;

-- 3. Ajouter la nouvelle contrainte restrictive
ALTER TABLE public.orders ADD CONSTRAINT orders_payment_method_check 
    CHECK (payment_method IN ('wave', 'orange_money', 'free_money', 'card'));
