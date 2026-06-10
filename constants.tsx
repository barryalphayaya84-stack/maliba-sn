
import React from 'react';
import { 
  Shirt, Smartphone, Armchair, Gift, Palette, ShoppingBasket, Tv, 
  Laptop, Car, Dumbbell, Hammer, Baby, BookOpen, Dog, Watch, Camera
} from 'lucide-react';
import { Product, Shop, Category, Notification, Message, Order, WalletTransaction } from './types';

// UUID FIXE DU COMPTE SUPPORT (Admin)
// Cet ID doit correspondre à l'utilisateur créé via le script SQL de réparation
export const SUPPORT_ADMIN_ID = 'd7b3c2a1-8f4e-4b5d-9c6a-1e2f3a4b5c6d'; 

export const REGIONS_SENEGAL = [
  "Dakar", "Thiès", "Saint-Louis", "Diourbel", "Louga", "Fatick", "Kaolack", 
  "Kolda", "Ziguinchor", "Matam", "Kaffrine", "Kédougou", "Sédhiou", "Tambacounda"
];

export const CATEGORIES: Category[] = [
  { id: '1', name: 'Mode & Vêtements', icon: <Shirt />, color: 'bg-purple-100 text-purple-600' },
  { id: '2', name: 'Téléphones & Tablettes', icon: <Smartphone />, color: 'bg-blue-100 text-blue-600' },
  { id: '3', name: 'Informatique & Bureau', icon: <Laptop />, color: 'bg-indigo-100 text-indigo-600' },
  { id: '4', name: 'Électroménager', icon: <Tv />, color: 'bg-cyan-100 text-cyan-600' },
  { id: '5', name: 'Maison & Déco', icon: <Armchair />, color: 'bg-orange-100 text-orange-600' },
  { id: '6', name: 'Beauté & Santé', icon: <Gift />, color: 'bg-pink-100 text-pink-600' },
  { id: '7', name: 'Alimentation & Boissons', icon: <ShoppingBasket />, color: 'bg-green-100 text-green-600' },
  { id: '8', name: 'Bébé & Jouets', icon: <Baby />, color: 'bg-yellow-100 text-yellow-600' },
  { id: '9', name: 'Sports & Loisirs', icon: <Dumbbell />, color: 'bg-red-100 text-red-600' },
  { id: '10', name: 'Auto & Moto', icon: <Car />, color: 'bg-gray-100 text-gray-600' },
  { id: '11', name: 'Bricolage & Jardin', icon: <Hammer />, color: 'bg-amber-100 text-amber-600' },
  { id: '12', name: 'Montres & Bijoux', icon: <Watch />, color: 'bg-teal-100 text-teal-600' },
  { id: '13', name: 'Livres & Papeterie', icon: <BookOpen />, color: 'bg-emerald-100 text-emerald-600' },
  { id: '14', name: 'Photo & Vidéo', icon: <Camera />, color: 'bg-sky-100 text-sky-600' },
  { id: '15', name: 'Animaux', icon: <Dog />, color: 'bg-lime-100 text-lime-600' },
  { id: '16', name: 'Art & Artisanat', icon: <Palette />, color: 'bg-fuchsia-100 text-fuchsia-600' },
];

export const MOCK_SHOPS: Shop[] = [];
export const MOCK_PRODUCTS: Product[] = [];
export const MOCK_NOTIFICATIONS: Notification[] = [];
export const MOCK_MESSAGES: Message[] = [];
export const MOCK_ORDERS: Order[] = [];
export const MOCK_TRANSACTIONS: WalletTransaction[] = [];
