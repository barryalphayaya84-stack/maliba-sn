
import React, { useState, useEffect, useRef } from 'react';
import { supabase } from '../../../lib/supabaseClient';
import { Shop } from '../../../types';
import { SectionHeader } from '../../UI';
import { BadgeCheck, ChevronLeft, ChevronRight, Store } from 'lucide-react';
import { Link } from 'react-router-dom';

export const HomeOfficialShops: React.FC = () => {
  const [shops, setShops] = useState<Shop[]>([]);
  const [loading, setLoading] = useState(true);
  const [isFallback, setIsFallback] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const [showLeftArrow, setShowLeftArrow] = useState(false);
  const [showRightArrow, setShowRightArrow] = useState(true);

  useEffect(() => {
    const fetchShops = async () => {
      setLoading(true);
      try {
        const { data, error } = await supabase
          .from('shops')
          .select('*')
          .in('status', ['active', 'Validated']) // Correction critique : Exclusion suspendus
          .or('is_verified.eq.true,verified.eq.true')
          .order('created_at', { ascending: false })
          .limit(15);

        if (!error && data && data.length > 0) {
          setShops(data as Shop[]);
          setIsFallback(false);
        } else {
          const { data: allShops } = await supabase
            .from('shops')
            .select('*')
            .in('status', ['active', 'Validated']) // Correction critique : Exclusion suspendus
            .order('created_at', { ascending: false })
            .limit(15);
          
          if (allShops) {
            setShops(allShops as Shop[]);
            setIsFallback(true);
          }
        }
      } catch (err) {
        console.error("Erreur HomeOfficialShops:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchShops();
  }, []);

  const handleScroll = () => {
    if (scrollRef.current) {
      const { scrollLeft, scrollWidth, clientWidth } = scrollRef.current;
      requestAnimationFrame(() => {
        setShowLeftArrow(scrollLeft > 10);
        setShowRightArrow(scrollLeft < scrollWidth - clientWidth - 10);
      });
    }
  };

  const scroll = (direction: 'left' | 'right') => {
    if (scrollRef.current) {
      const scrollAmount = 300; 
      scrollRef.current.scrollBy({
        left: direction === 'left' ? -scrollAmount : scrollAmount,
        behavior: 'smooth'
      });
    }
  };

  if (!loading && shops.length === 0) return null;

  return (
    <section className="w-full animate-fade-in mb-0 bg-white dark:bg-dark-lighter rounded-none sm:rounded-xl md:rounded-2xl border-y sm:border border-gray-200 dark:border-white/5 overflow-hidden">

        <SectionHeader 
          title={isFallback ? "Nos Boutiques Partenaires" : "Boutiques Officielles"} 
          subtitle={isFallback ? "Découvrez les meilleurs vendeurs de la communauté" : "Marques leaders certifiées Maliba"} 
          icon={isFallback ? <Store className="text-blue-600 dark:text-blue-400" size={20} /> : <BadgeCheck className="text-blue-600 dark:text-blue-400" size={20} />}
          linkText="Tout voir"
          linkTo={isFallback ? "/shops" : "/official-shops"}
          bgClass="bg-transparent border-b border-gray-100 dark:border-white/5"
          textClass="text-gray-900 dark:text-white"
        />
        
        <div className="relative mt-4">
          {showLeftArrow && (
            <button 
              onClick={() => scroll('left')}
              className="absolute -left-2 top-1/2 -translate-y-1/2 z-30 p-1.5 bg-black/10 hover:bg-black/30 backdrop-blur-sm text-white rounded-full transition-all border-none hidden md:flex items-center justify-center shadow-none"
            >
              <ChevronLeft size={14} strokeWidth={4} />
            </button>
          )}
          
          {showRightArrow && (
            <button 
              onClick={() => scroll('right')}
              className="absolute -right-2 top-1/2 -translate-y-1/2 z-30 p-1.5 bg-black/10 hover:bg-black/30 backdrop-blur-sm text-white rounded-full transition-all border-none hidden md:flex items-center justify-center shadow-none"
            >
              <ChevronRight size={14} strokeWidth={4} />
            </button>
          )}
 
          <div 
            ref={scrollRef}
            onScroll={handleScroll}
            className="flex gap-3 md:gap-5 overflow-x-auto no-scrollbar snap-x snap-mandatory pb-4 px-2"
          >
            {loading ? (
              [1, 2, 3, 4, 5, 6, 7, 8].map(i => (
                <div key={i} className="min-w-[65px] flex flex-col items-center gap-1.5">
                  <div className="w-11 h-11 md:w-16 md:h-16 rounded-full bg-gray-100 dark:bg-gray-800 animate-pulse"></div>
                  <div className="h-1.5 w-10 bg-gray-100 dark:bg-gray-800 animate-pulse rounded"></div>
                </div>
              ))
            ) : (
              shops.map(shop => (
                <Link 
                  to={`/shops/${shop.id}`}
                  key={shop.id} 
                  className="min-w-[70px] md:min-w-[100px] snap-start flex flex-col items-center text-center group cursor-pointer"
                >
                  <div className="relative mb-2">
                      <div className={`w-12 h-12 md:w-16 md:h-16 rounded-full bg-white dark:bg-dark-lighter border ${shop.is_verified || shop.verified ? 'border-blue-200 dark:border-blue-900 animate-pulse-slow' : 'border-gray-100 dark:border-gray-800'} p-1 md:p-1.5 flex items-center justify-center transition-all duration-500 group-hover:border-primary group-hover:scale-105 overflow-hidden shadow-sm group-hover:shadow-md`}>
                        <img 
                            src={shop.logo || 'https://via.placeholder.com/100?text=Shop'} 
                            alt={shop.name} 
                            className="w-full h-full object-contain" 
                        />
                      </div>
                      {(shop.is_verified || shop.verified) && (
                        <div className="absolute -bottom-0.5 -right-0.5 bg-white dark:bg-dark rounded-full p-0.5 shadow-md border border-white">
                          <BadgeCheck size={12} fill="#2563eb" className="text-white" />
                        </div>
                      )}
                  </div>
                  
                  <h4 className="font-bold text-[8px] md:text-[10px] text-gray-900 dark:text-white leading-tight break-words whitespace-normal px-0.5 group-hover:text-primary transition-colors uppercase tracking-tight italic">
                    {shop.name}
                  </h4>
                </Link>
              ))
            )}
          </div>
        </div>

    </section>
  );
};
