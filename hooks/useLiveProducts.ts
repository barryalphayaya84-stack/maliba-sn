
import { useEffect } from 'react';
import { supabase } from '../lib/supabaseClient';
import { Product } from '../types';

/**
 * Hook for real-time synchronization of products.
 * Listens to status changes (active, inactive, rejected) and updates the local state.
 * 
 * @param products Current list of products in status 'active'
 * @param setProducts Function to update the list of products
 */
export function useLiveProducts(
  products: Product[],
  setProducts: React.Dispatch<React.SetStateAction<Product[]>>
) {
  useEffect(() => {
    // Generates a unique channel name per hook instance to prevent channel reuse collisions
    const channelId = `realtime-products-${Math.random().toString(36).substring(2, 11)}`;
    const subscription = supabase
      .channel(channelId)
      .on(
        'postgres_changes',
        { 
          event: 'UPDATE', 
          schema: 'public', 
          table: 'products' 
        },
        (payload) => {
          const updatedProduct = payload.new as Product;
          
          // We need to fetch the shop info as well if we want to keep consistency
          // but for status updates, it might be enough to just handle the ID and status
          
          if (updatedProduct.status === 'active') {
            setProducts((prev) => {
              const exists = prev.some((p) => p.id === updatedProduct.id);
              if (exists) {
                // Update existing product in our current list
                return prev.map((p) => (p.id === updatedProduct.id ? { ...p, ...updatedProduct } : p));
              }
              // If it's a new 'active' product, we could theoretically add it, 
              // but we usually don't want to mess up pagination unless it's a small list.
              // For simplicity and matching user intent:
              return [updatedProduct, ...prev];
            });
          } else {
            // Remove instantantly if inactive or rejected
            setProducts((prev) => prev.filter((p) => p.id !== updatedProduct.id));
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(subscription);
    };
  }, [setProducts]);
}
