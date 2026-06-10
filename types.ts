
import React from 'react';

// --- DATABASE TYPES (Mapping Direct SQL) ---

export interface Profile {
  id: string;
  full_name: string;
  avatar_url?: string;
  email: string;
  role: 'client' | 'vendor' | 'admin' | 'courier';
  phone?: string;
  addresses?: Address[];
}

export interface SupportTicket {
  id: string;
  user_id: string;
  title: string;
  description: string;
  priority: 'low' | 'medium' | 'high' | 'urgent';
  status: 'pending' | 'open' | 'approved' | 'rejected' | 'closed';
  conversation_id?: string;
  created_at: string;
  updated_at?: string;
}

export interface Shop {
  id: string;
  owner_id: string;
  name: string;
  slug?: string;
  description?: string;
  logo?: string;
  banner?: string;
  status: 'active' | 'inactive' | 'banned';
  verified: boolean; // Deprecated
  is_verified: boolean; // NEW: Source of truth
  trust_badge_color: string; // NEW: Badge color (#FF9800 default)
  rating: number;
  category?: string;
  region?: string;
  phone?: string;
  email?: string;
  socials?: {
    facebook?: string;
    instagram?: string;
    tiktok?: string;
    website?: string;
  };
  policy_return?: string;
  policy_shipping?: string;
  created_at: string;
  followers_count?: number; 
  reviews_count?: number;   
  settings?: unknown; 
}

export interface Product {
  id: string;
  shop_id: string;
  vendor_id?: string;
  owner?: string; 
  name: string;
  description?: string;
  price: number;
  old_price?: number; 
  discountPrice?: number; 
  discount_price?: number; 
  stock: number;
  category?: string;
  image: string; 
  images?: string[]; 
  status: 'active' | 'draft' | 'archived';
  sales: number;
  rating: number;
  sku?: string;
  brand?: string;
  tags?: string[];
  sale_start?: string;
  sale_end?: string;
  boost_start_date?: string;
  boost_end_date?: string;
  weight?: number;
  dimensions?: string;
  is_sponsored?: boolean;
  views?: number;
  created_at: string;
  updated_at?: string;
  
  // Joined fields
  shop_name?: string; 
  shop_is_verified?: boolean; // NEW
  shop_trust_badge_color?: string; // NEW
  variants?: ProductVariant[];
  reviews_count?: number;
}

export interface ProductVariant {
  id: string;
  product_id?: string;
  variant_name: string; 
  variant_value: string; 
  price: number;
  stock: number;
  image?: string;
  name?: string; 
  value?: string;
  color?: string;      // NEW: For color variants
  colorCode?: string;  // NEW: Hex code
}

export interface Order {
  id: string;
  checkout_group_id: string;
  shop_id: string;
  user_id?: string;
  customer_name: string;
  customer_email: string;
  shipping_address?: string;
  total_amount: number;
  shipping_cost: number;
  status: 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled' | 'refunded' | 'paid' | 'completed';
  payment_method: string;
  tracking_number?: string;
  items: OrderItemJSON[];
  date: string;
  created_at?: string;
  updated_at?: string;
  notes?: string;
  
  // --- NOUVEAUX CHAMPS LIVRAISON ---
  delivery_token?: string; 
  delivery_code?: string; 
  delivery_step?: 'pickup' | 'transit' | 'near' | 'delivered'; 
  delivery_gps?: { lat: number; lng: number; last_update: string }; 
}

export interface OrderItemJSON {
  id?: string;
  name: string;
  qty: number;
  price: number;
  image: string;
}

export interface Wallet {
  id: string;
  user_id: string;
  balance: number;
  currency: string;
  updated_at: string;
}

export interface WalletTransaction {
  id: string;
  wallet_id: string;
  amount: number;
  type: 'credit' | 'debit' | 'withdrawal' | 'sale' | 'refund';
  description?: string;
  created_at: string;
  status: 'completed' | 'pending' | 'failed';
}

export interface WithdrawalRequest {
  id: string;
  seller_id: string;
  amount: number;
  amount_gross?: number;
  commission_amount?: number;
  amount_net?: number;
  method: 'wave' | 'orange_money' | 'free_money' | 'bank';
  status: 'pending' | 'approved' | 'rejected';
  comment?: string;
  admin_comment?: string;
  requested_at: string;
  processed_at?: string;
  created_at?: string;
}

export interface VerificationRequest {
  id: string;
  seller_id: string;
  shop_id: string;
  doc_type: string;
  doc_front: string;
  doc_back?: string;
  doc_selfie: string;
  company_doc?: string;
  status: 'pending' | 'approved' | 'rejected';
  admin_comment?: string;
  submitted_at: string;
  processed_at?: string;
}

export interface MarketingBanner {
  id: string;
  title: string;
  subtitle?: string;
  image_url: string;
  link_url?: string;
  button_text?: string;
  position: string;
  display_order: number;
  is_active: boolean;
  start_date: string;
  end_date: string;
}

// --- UI / APP TYPES ---

export interface Address {
  id: string;
  name: string;
  recipient: string;
  phone: string;
  city: string;
  street: string;
  isDefault: boolean;
}

export interface Category {
  id: string;
  name: string;
  icon: string | React.ReactNode;
  status?: 'Active' | 'Inactive';
  color?: string;
  image_url?: string;
}

export interface Notification {
  id: string;
  user_id: string;
  title: string;
  message: string;
  date: string;
  read: boolean;
  type: 'order' | 'message' | 'review' | 'security' | 'promo' | 'info' | 'moderation';
  link?: string;
  shop_logo?: string;
  created_at?: string;
}

export interface Message {
  id: string;
  conversation_id: string;
  sender_id: string;
  content?: string;
  media_url?: string;
  type: 'text' | 'image' | 'audio';
  created_at: string;
  is_read: boolean;
  sender?: 'me' | 'other';
  time?: string;
}

export interface Review {
  id: string;
  productId: string;
  productName?: string;
  productImage?: string;
  userId?: string;
  userName: string;
  userAvatar?: string;
  rating: number;
  comment: string;
  reply?: string;
  date: string;
  status: 'pending' | 'approved' | 'rejected';
  images?: string[]; // Champ ajouté pour les images
}

export interface Coupon {
  id: string;
  code: string;
  type: 'percent' | 'fixed';
  value: number;
  min_purchase?: number;
  start_date?: string;
  end_date?: string;
  usage_limit?: number;
  used_count: number;
  shop_id: string;
  status: 'active' | 'expired';
}

export interface ShopFollower {
  id: string;
  shop_id: string;
  user_id: string;
  follower_name?: string;
  follower_email?: string;
  created_at: string;
}