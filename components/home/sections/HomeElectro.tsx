
import React, { useState, useEffect, useRef } from 'react';
import { supabase } from '../../../lib/supabaseClient';
import { Product } from '../../../types';
import { ProductCard, ProductSkeleton, SectionHeader } from '../../UI';
import { Tv, ChevronLeft, ChevronRight } from 'lucide-react';

import { useActiveCategories } from '../../../hooks/useActiveCategories';

export const HomeElectro: React.FC = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const { activeCategoryNames, loading: catsLoading } = useActiveCategories();
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const fetchElectroProducts = async () => {
      if (catsLoading) return;
      
      const isElectroActive = activeCategoryNames.some(name => name.toLowerCase().includes('électroménager'));
      if (!isElectroActive) {
        setProducts([]);
        setLoading(false);
        return;
      }

      setLoading(true);
      try {
        const { data, error } = await supabase
          .from('products')
          .select('*, shops!inner(name, is_verified, trust_badge_color, status)')
          .ilike('category', '%Électroménager%')
          .eq('status', 'active')
          .in('shops.status', ['active', 'Validated'])
          .order('created_at', { ascending: false })
          .limit(12);

        if (error) throw error;
        if (data) {
          setProducts(data.map((p: unknown) => ({
            ...p,
            discountPrice: p.discount_price,
            shop_name: p.shops?.name,
            shop_is_verified: p.shops?.is_verified
          })));
        }
      } catch (err) {
        console.error("Erreur HomeElectro:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchElectroProducts();
  }, [catsLoading, activeCategoryNames]);

  const scroll = (direction: 'left' | 'right') => {
    if (scrollRef.current) {
      const scrollAmount = 600;
      scrollRef.current.scrollBy({
        left: direction === 'left' ? -scrollAmount : scrollAmount,
        behavior: 'smooth'
      });
    }
  };

  if (!loading && products.length === 0) return null;

  return (
    <section className="w-full mb-0 animate-fade-in">

        <SectionHeader 
            title="Électroménager" 
            icon={<Tv className="text-white" size={20} />}
            linkText="Voir plus"
            linkTo="/products?category=Électroménager"
            bgClass="bg-cyan-700"
        />
        
        <div className="bg-white dark:bg-dark border-y sm:border-x sm:border-b border-gray-100 dark:border-white/10 px-0 py-2 sm:p-2 md:p-4 relative group/carousel">
            {/* Navigation Buttons */}
            <button 
                onClick={() => scroll('left')} 
                className="absolute left-4 top-1/2 -translate-y-1/2 z-20 p-2 bg-white/90 dark:bg-black/70 hover:bg-white dark:hover:bg-black text-gray-800 dark:text-white rounded-full shadow-lg border border-gray-100 dark:border-gray-700 transition-all opacity-0 group-hover/carousel:opacity-100 hidden md:flex items-center justify-center transform active:scale-95"
            >
                <ChevronLeft size={20} strokeWidth={3} />
            </button>
            <button 
                onClick={() => scroll('right')} 
                className="absolute right-4 top-1/2 -translate-y-1/2 z-20 p-2 bg-white/90 dark:bg-black/70 hover:bg-white dark:hover:bg-black text-gray-800 dark:text-white rounded-full shadow-lg border border-gray-100 dark:border-gray-700 transition-all opacity-0 group-hover/carousel:opacity-100 hidden md:flex items-center justify-center transform active:scale-95"
            >
                <ChevronRight size={20} strokeWidth={3} />
            </button>

            <div ref={scrollRef} className="flex gap-2 overflow-x-auto no-scrollbar snap-x snap-mandatory pb-2 px-1 sm:px-0">
            {loading 
                ? [1, 2, 3, 4, 5, 6].map(i => (
                    <div key={i} className="min-w-[130px] md:min-w-[160px] snap-start">
                        <ProductSkeleton />
                    </div>
                )) 
                : products.map(product => (
                    <div key={product.id} className="min-w-[130px] md:min-w-[160px] snap-start">
                        <ProductCard product={product} showCartButton={false} showBuyButton={products.length !== 3} />
                    </div>
                ))
            }
            </div>
        </div>

    </section>
  );
};
