
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { supabase } from '../../../lib/supabaseClient';
import { Product } from '../../../types';
import { ProductCard, ProductSkeleton, SectionHeader } from '../../UI';
import { Zap, ChevronLeft, ChevronRight } from 'lucide-react';
import { CountdownTimer } from '../../HomeHero';
import { Link } from 'react-router-dom';

import { useLiveProducts } from '../../../hooks/useLiveProducts';

import { useActiveCategories } from '../../../hooks/useActiveCategories';

export const HomeFlashSales: React.FC = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const { activeCategoryNames, loading: catsLoading } = useActiveCategories();

  // Synchronisation temps réel (Amina)
  useLiveProducts(products, setProducts);
  const scrollRef = useRef<HTMLDivElement>(null);
  const [scrollProgress, setScrollProgress] = useState(0);
  const autoScrollRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const fetchFlashSales = useCallback(async () => {
    if (catsLoading) return;
    if (activeCategoryNames.length === 0) {
      setProducts([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    try {
      const nowISO = new Date().toISOString();
      const { data, error: supabaseError } = await supabase
        .from('products')
        .select('*, shops!inner(name, is_verified, trust_badge_color, status)')
        .eq('is_sponsored', true)
        .eq('status', 'active')
        .in('shops.status', ['active', 'Validated'])
        .in('category', activeCategoryNames)
        .or(`boost_end_date.is.null,boost_end_date.gte.${nowISO}`)
        .order('boost_start_date', { ascending: false, nullsFirst: false })
        .order('created_at', { ascending: false })
        .limit(15);

      if (supabaseError) throw supabaseError;
      if (data) {
        const activeFlash = data.map((p: any) => ({
          ...p,
          discountPrice: p.discount_price,
          shop_name: p.shops?.name,
          shop_is_verified: p.shops?.is_verified,
          shop_trust_badge_color: p.shops?.trust_badge_color
        }));
        
        setProducts(activeFlash as unknown[]);
      }
    } catch (err) {
      console.warn("HomeFlashSales fetch issue:", err.message || err);
    } finally {
      setLoading(false);
    }
  }, [catsLoading, activeCategoryNames]);

  useEffect(() => {
    fetchFlashSales();
  }, [fetchFlashSales]);

  useEffect(() => {
    if (products.length > 0 && !loading) {
      autoScrollRef.current = setInterval(() => {
        if (scrollRef.current) {
          const { scrollLeft, scrollWidth, clientWidth } = scrollRef.current;
          if (scrollLeft + clientWidth >= scrollWidth - 10) {
            scrollRef.current.scrollTo({ left: 0, behavior: 'smooth' });
          } else {
            scrollRef.current.scrollBy({ left: 200, behavior: 'smooth' });
          }
        }
      }, 5000);
    }
    return () => { if (autoScrollRef.current) clearInterval(autoScrollRef.current); };
  }, [products, loading]);

  const handleScroll = () => {
    if (scrollRef.current) {
      const { scrollLeft, scrollWidth, clientWidth } = scrollRef.current;
      const progress = (scrollLeft / (scrollWidth - clientWidth)) * 100;
      requestAnimationFrame(() => {
        setScrollProgress(progress);
      });
    }
  };

  const scroll = (direction: 'left' | 'right') => {
    if (scrollRef.current) {
      const scrollAmount = 400;
      scrollRef.current.scrollBy({
        left: direction === 'left' ? -scrollAmount : scrollAmount,
        behavior: 'smooth'
      });
    }
  };

  if (!loading && products.length === 0) return null;

  return (
    <section className="w-full animate-fade-in mb-0 group/carousel relative bg-transparent pb-0">
      <div className="w-full rounded-none sm:rounded-2xl overflow-hidden border-none sm:border border-gray-150 dark:border-white/5 bg-white dark:bg-dark-lighter">
        {/* Header Ajusté */}
        <SectionHeader 
          title="Ventes Flash" 
          icon={<Zap className="text-red-600 dark:text-red-400 fill-current mt-[-2px]" size={16} />}
          linkText="Voir tout"
          linkTo="/flash-sales"
          bgClass="bg-transparent border-b border-gray-100 dark:border-white/5"
          textClass="text-red-600 dark:text-red-400 font-extrabold"
          rightElement={
            <div className="scale-75 md:scale-90 origin-right">
              <CountdownTimer saleEnd={products[0]?.boost_end_date || products[0]?.sale_end} />
            </div>
          }
        />

        {/* Contenu Ajusté */}
        <div className="w-full relative pt-4 bg-white dark:bg-dark-lighter">
          <button onClick={() => scroll('left')} className="absolute left-2 top-1/2 -translate-y-1/2 z-30 p-2 bg-white/10 hover:bg-white/30 backdrop-blur-sm text-red-600 rounded-full transition-all border-none hidden md:flex items-center justify-center opacity-0 group-hover/carousel:opacity-100"><ChevronLeft size={20} strokeWidth={4}/></button>
          <button onClick={() => scroll('right')} className="absolute right-2 top-1/2 -translate-y-1/2 z-30 p-2 bg-white/10 hover:bg-white/30 backdrop-blur-sm text-red-600 rounded-full transition-all border-none hidden md:flex items-center justify-center opacity-0 group-hover/carousel:opacity-100"><ChevronRight size={20} strokeWidth={4}/></button>

          <div ref={scrollRef} onScroll={handleScroll} className="flex gap-2 overflow-x-auto no-scrollbar snap-x snap-mandatory pb-4 px-1 sm:px-2 md:px-4">
            {loading 
              ? [1, 2, 3, 4, 5, 6, 7, 8].map(i => (
                  <div key={i} className="min-w-[125px] md:min-w-[160px]"><ProductSkeleton /></div>
                )) 
              : products.map(product => (
                  <div key={product.id} className="min-w-[125px] md:min-w-[160px] snap-start">
                    <ProductCard product={product} variant="flash" showCartButton={false} showBuyButton={false} />
                  </div>
                ))
            }
          </div>
        </div>
        
        {/* Progress Bar intégrée dans la largeur */}
        <div className="w-full bg-gray-100 dark:bg-white/5 h-1 overflow-hidden">
          <div className="h-full bg-red-600 transition-all duration-300 ease-out" style={{ width: `${scrollProgress}%` }} />
        </div>
      </div>
    </section>
  );
};
