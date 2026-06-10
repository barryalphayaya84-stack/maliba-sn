
import React, { useState, useEffect, useCallback } from 'react';
import { supabase } from '../../../lib/supabaseClient';
import { Product } from '../../../types';
import { ProductCard, ProductSkeleton, SectionHeader } from '../../UI';
import { Tag } from 'lucide-react';
import { Link } from 'react-router-dom';
import { CountdownTimer } from '../../HomeHero';

import { useLiveProducts } from '../../../hooks/useLiveProducts';

import { useActiveCategories } from '../../../hooks/useActiveCategories';

export const HomePromotions: React.FC = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const { activeCategoryNames, loading: catsLoading } = useActiveCategories();

  // Synchronisation temps réel (Amina)
  useLiveProducts(products, setProducts);

  const fetchPromotions = useCallback(async () => {
    if (catsLoading) return;
    if (activeCategoryNames.length === 0) {
      setProducts([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    try {
      const nowISO = new Date().toISOString();
      const { data, error } = await supabase
        .from('products')
        .select('*, shops!inner(name, is_verified, trust_badge_color, status)')
        .gt('discount_price', 0)
        .eq('status', 'active')
        .in('shops.status', ['active', 'Validated'])
        .in('category', activeCategoryNames)
        .or(`sale_end.is.null,sale_end.gte.${nowISO}`)
        .order('sale_start', { ascending: false, nullsFirst: false })
        .order('created_at', { ascending: false })
        .limit(16);

      if (!error && data) {
        const activePromos = data.map((p: any) => ({
          ...p,
          discountPrice: p.discount_price,
          shop_name: p.shops?.name,
          shop_is_verified: p.shops?.is_verified,
          shop_trust_badge_color: p.shops?.trust_badge_color
        }));
        
        setProducts(activePromos as unknown[]);
      }
    } catch (err) {
      console.error("Erreur HomePromotions:", err);
    } finally {
      setLoading(false);
    }
  }, [catsLoading, activeCategoryNames]);

  useEffect(() => {
    fetchPromotions();
  }, [fetchPromotions]);

  if (!loading && products.length === 0) return null;

  return (
    <section className="w-full animate-fade-in mb-0 bg-white dark:bg-dark-lighter rounded-none sm:rounded-xl md:rounded-2xl border-y sm:border border-gray-200 dark:border-white/5 overflow-hidden">

        {/* Header avec Compte à rebours comme ventes flash */}
        <SectionHeader 
          title="Grandes Promotions" 
          icon={<Tag className="text-white mt-[-2px]" size={16} />}
          linkText="Voir tout"
          linkTo="/promotions"
          bgClass="bg-primary"
          rightElement={
            <div className="scale-75 md:scale-90 origin-right">
              <CountdownTimer saleEnd={products[0]?.sale_end} />
            </div>
          }
        />

        <div className="px-0 py-2 sm:p-4">
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2 px-1 sm:px-0">
            {loading 
              ? [1, 2, 3, 4, 5, 6, 7, 8].map(i => (
                  <ProductSkeleton key={i} />
                )) 
              : products.map(product => (
                  <ProductCard key={product.id} product={product} showCartButton={false} showBuyButton={true} />
                ))
            }
          </div>
        </div>

    </section>
  );
};
