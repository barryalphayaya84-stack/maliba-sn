
import React, { useState, useEffect } from 'react';
import { supabase } from '../../../lib/supabaseClient';
import { Product } from '../../../types';
import { ProductCard, ProductSkeleton, SectionHeader } from '../../UI';
import { Star, Sparkles } from 'lucide-react';

import { useActiveCategories } from '../../../hooks/useActiveCategories';

export const HomeSponsored: React.FC = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const { activeCategoryNames, loading: catsLoading } = useActiveCategories();

  useEffect(() => {
    const fetchSponsoredProducts = async () => {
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
          .select('*, shops:shop_id(is_verified, trust_badge_color)')
          .eq('is_sponsored', true)
          .eq('status', 'active')
          .in('category', activeCategoryNames)
          .or(`boost_end_date.is.null,boost_end_date.gte.${nowISO}`)
          .order('boost_start_date', { ascending: false, nullsFirst: false })
          .order('created_at', { ascending: false })
          .limit(8);

        if (error) throw error;
        if (data) {
          const activeSponsored = data.map((p: any) => ({
            ...p,
            discountPrice: p.discount_price,
            shop_is_verified: p.shops?.is_verified,
            shop_trust_badge_color: p.shops?.trust_badge_color
          }));
          
          setProducts(activeSponsored);
        }
      } catch (err) {
        console.error("Erreur HomeSponsored:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchSponsoredProducts();
  }, [catsLoading, activeCategoryNames]);

  if (!loading && products.length === 0) return null;

  return (
    <section className="w-full animate-fade-in mb-0 bg-white dark:bg-dark-lighter rounded-none sm:rounded-xl md:rounded-2xl border-y sm:border border-gray-200 dark:border-white/5 overflow-hidden shadow-sm">
      <SectionHeader 
        title="Mises en Avant" 
        subtitle="Les pépites sélectionnées pour vous" 
        icon={<Star className="text-white" size={16} fill="currentColor" />}
        linkText="Voir tout"
        linkTo="/products?sort=newest"
        bgClass="bg-gradient-to-r from-amber-500 to-amber-600"
        noShadow={true}
      />
      
      <div className="bg-white dark:bg-dark border-t border-gray-100 dark:border-white/10 px-0 py-2 sm:p-2 md:p-4">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-2 md:gap-4 px-1 sm:px-0">
          {loading 
            ? [1, 2, 3, 4].map(i => <ProductSkeleton key={i} />) 
            : products.map(product => (
                <div key={product.id} className="relative">
                  <ProductCard product={product} showCartButton={false} showBuyButton={products.length !== 3} />
                  <div className="absolute top-2 right-12 z-20 pointer-events-none">
                      <span className="bg-white/90 dark:bg-dark/90 backdrop-blur-sm text-primary text-[8px] font-black px-1.5 py-0.5 rounded shadow-sm border border-primary/20 flex items-center gap-0.5 uppercase tracking-tighter">
                          <Sparkles size={8} /> Ad
                      </span>
                  </div>
                </div>
              ))
          }
        </div>
      </div>
    </section>
  );
};
