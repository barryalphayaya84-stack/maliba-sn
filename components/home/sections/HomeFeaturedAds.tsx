import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '../../../lib/supabaseClient';
import { ChevronLeft, ChevronRight, ExternalLink } from 'lucide-react';

export const HomeFeaturedAds: React.FC = () => {
  const [ads, setAds] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    const fetchAds = async () => {
      setLoading(true);
      try {
        const { data } = await supabase
          .from('marketing_assets')
          .select('*')
          .eq('status', 'active')
          .eq('type', 'ad')
          .order('display_order', { ascending: true })
          .limit(12);

        if (data && data.length > 0) {
          setAds(data);
        } else {
          setAds([]); 
        }
      } catch (err) {
        console.error("Error loading ads:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchAds();
  }, []);

  // Auto-play interval of 5 seconds (5000ms)
  useEffect(() => {
    if (ads.length <= 1) return;

    const timer = setInterval(() => {
      setCurrentIndex((prevIndex) => (prevIndex + 1) % ads.length);
    }, 5000);

    return () => clearInterval(timer);
  }, [ads]);

  const handlePrev = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (ads.length === 0) return;
    setCurrentIndex((prevIndex) => (prevIndex - 1 + ads.length) % ads.length);
  };

  const handleNext = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (ads.length === 0) return;
    setCurrentIndex((prevIndex) => (prevIndex + 1) % ads.length);
  };

  if (!loading && ads.length === 0) return null;

  return (
    <section className="w-full mb-4 bg-transparent border-none overflow-hidden relative group/carousel-wrapper aspect-[3/1]">
      {loading ? (
        <div className="w-full h-full bg-gray-150 dark:bg-zinc-800 animate-pulse flex items-center justify-center">
          <span className="text-xs text-gray-400 font-mono">Chargement des offres...</span>
        </div>
      ) : (
        <div className="relative w-full h-full overflow-hidden">
          {/* Slides Container */}
          <div 
            className="w-full h-full flex transition-transform duration-700 ease-out"
            style={{ transform: `translateX(-${currentIndex * 100}%)` }}
          >
            {ads.map((ad, idx) => (
              <Link 
                key={ad.id || idx} 
                to={ad.link_url || '#'} 
                className="w-full h-full shrink-0 relative block"
              >
                <div className="w-full h-full bg-[#f5f5f5] dark:bg-zinc-950 flex items-center justify-center relative">
                  <img 
                    src={ad.image_url} 
                    alt={ad.title} 
                    className="w-full h-full object-contain rounded-none" 
                    loading="lazy"
                  />
                  
                  {/* Modern and immersive dark overlay at the bottom with labels */}
                  {(ad.title || ad.description) && (
                    <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-transparent p-6 md:p-8 flex flex-col justify-end">
                      {ad.category && (
                        <span className="inline-block bg-primary text-white text-[9px] font-black px-2.5 py-1 rounded-none mb-2 w-fit uppercase tracking-widest">
                          {ad.category}
                        </span>
                      )}
                      <h3 className="text-white font-black text-xl md:text-3xl uppercase italic tracking-tighter leading-none mb-1 text-shadow-sm">
                        {ad.title}
                      </h3>
                      {ad.description && (
                        <p className="text-gray-200 text-xs md:text-sm max-w-2xl font-semibold leading-snug">
                          {ad.description}
                        </p>
                      )}
                      
                      <div className="mt-4 flex items-center gap-1 text-[10px] md:text-xs font-black text-primary uppercase tracking-widest opacity-90 hover:opacity-100 transition-all">
                        Voir l'offre <ExternalLink size={12}/>
                      </div>
                    </div>
                  )}
                </div>
              </Link>
            ))}
          </div>

          {/* Navigation Arrows */}
          {ads.length > 1 && (
            <>
              <button 
                onClick={handlePrev} 
                className="absolute left-4 top-1/2 -translate-y-1/2 p-3 bg-black/50 hover:bg-black/85 backdrop-blur-sm border border-white/10 text-white shadow-xl hover:scale-105 transition-all rounded-none opacity-0 group-hover/carousel-wrapper:opacity-100 z-20 active:scale-95"
                aria-label="Previous Slide"
              >
                <ChevronLeft size={20} />
              </button>
              <button 
                onClick={handleNext} 
                className="absolute right-4 top-1/2 -translate-y-1/2 p-3 bg-black/50 hover:bg-black/85 backdrop-blur-sm border border-white/10 text-white shadow-xl hover:scale-105 transition-all rounded-none opacity-0 group-hover/carousel-wrapper:opacity-100 z-20 active:scale-95"
                aria-label="Next Slide"
              >
                <ChevronRight size={20} />
              </button>
            </>
          )}

          {/* Indicator Dots at bottom */}
          {ads.length > 1 && (
            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex items-center gap-2 z-20">
              {ads.map((_, idx) => (
                <button
                  key={idx}
                  onClick={(e) => {
                    e.preventDefault();
                    setCurrentIndex(idx);
                  }}
                  className={`h-2 transition-all duration-300 rounded-none ${currentIndex === idx ? 'w-8 bg-primary' : 'w-2 bg-white/40 hover:bg-white/70'}`}
                  aria-label={`Go to slide ${idx + 1}`}
                />
              ))}
            </div>
          )}
        </div>
      )}
    </section>
  );
};
