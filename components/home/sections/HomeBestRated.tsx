
import React, { useState, useEffect, useCallback } from 'react';
import { supabase } from '../../../lib/supabaseClient';
import { Product } from '../../../types';
import { ProductCard, ProductSkeleton, SectionHeader } from '../../UI';
import { Award } from 'lucide-react';

import { useActiveCategories } from '../../../hooks/useActiveCategories';

export const HomeBestRated: React.FC = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const { activeCategoryNames, loading: catsLoading } = useActiveCategories();

  const fetchBestRated = useCallback(async () => {
    if (catsLoading) return;
    if (activeCategoryNames.length === 0) {
      setProducts([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    try {
      const { data, error: supabaseError } = await supabase
        .from('products')
        .select('*, shops!inner(name, is_verified, trust_badge_color, status)')
        .eq('status', 'active')
        .in('shops.status', ['active', 'Validated'])
        .in('category', activeCategoryNames)
        .order('rating', { ascending: false })
        .limit(12);

      if (supabaseError) throw supabaseError;
      if (data) {
        setProducts(data.map((p: unknown) => ({
          ...p,
          discountPrice: p.discount_price,
          shop_name: p.shops?.name,
          shop_is_verified: p.shops?.is_verified
        })));
      }
    } catch (err) {
      // Silent fail for build stability, just log warning
      console.warn("HomeBestRated fetch issue:", err.message);
    } finally {
      setLoading(false);
    }
  }, [catsLoading, activeCategoryNames]);

  useEffect(() => {
    fetchBestRated();
  }, [fetchBestRated]);

  if (!loading && products.length === 0) return null;

  return (
    <section className="w-full animate-fade-in mb-0 bg-white dark:bg-dark-lighter rounded-none sm:rounded-xl md:rounded-2xl border-y sm:border border-gray-200 dark:border-white/5 overflow-hidden">

        <SectionHeader 
            title="Produits populaires" 
            icon={<Award className="text-white" size={16} />}
            linkText="Voir plus"
            linkTo="/best-rated"
            bgClass="bg-indigo-600"
        />

        <div className="px-0 pt-4 pb-4 sm:px-2 md:px-4">
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2 px-1 sm:px-0">
            {loading 
              ? [1, 2, 3, 4, 5, 6].map(i => (
                  <ProductSkeleton key={i} />
                )) 
              : products.map(product => (
                  <ProductCard key={product.id} product={product} showBuyButton={products.length !== 3} />
                ))
            }
          </div>
        </div>

    </section>
  );
};
