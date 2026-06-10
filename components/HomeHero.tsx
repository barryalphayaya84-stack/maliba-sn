
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { 
  ArrowRight, ChevronLeft, ChevronRight, HelpCircle, Phone, 
  Store, Zap, Image as ImageIconLucide, Star, Info, Heart,
  Shirt, Sparkles, Home, Smartphone, Activity, Grid
} from 'lucide-react';
import * as LucideIcons from 'lucide-react';
import { supabase, getOptimizedImageUrl } from '../lib/supabaseClient';
import { Category } from '../types';
import { registerHeartbeat } from './UI';

// Fonction utilitaire pour récupérer l'icône Lucide par son nom
const DynamicIcon = ({ name, size = 16, className = "" }: { name: string, size?: number, className?: string }) => {
  const IconComponent = (LucideIcons as any)[name];
  if (!IconComponent) return <LucideIcons.Grid size={size} className={className} />;
  return <IconComponent size={size} className={className} />;
};

// --- COMPOSANT COMPTE À REBOURS ---
export const CountdownTimer: React.FC<{ saleEnd?: string }> = ({ saleEnd }) => {
    const [timeLeft, setTimeLeft] = useState({
        hours: 0,
        minutes: 0,
        seconds: 0
    });

    useEffect(() => {
        const calculateTimeLeft = () => {
            const now = Date.now();
            let end: number;
            
            if (saleEnd) {
                end = new Date(saleEnd).getTime();
            } else {
                const endOfDay = new Date();
                endOfDay.setHours(23, 59, 59, 999);
                end = endOfDay.getTime();
            }

            const msLeft = end - now;

            if (msLeft > 0) {
                setTimeLeft({
                    hours: Math.floor((msLeft / (1000 * 60 * 60)) % 24),
                    minutes: Math.floor((msLeft / 1000 / 60) % 60),
                    seconds: Math.floor((msLeft / 1000) % 60)
                });
            } else {
                setTimeLeft({ hours: 0, minutes: 0, seconds: 0 });
            }
        };

        calculateTimeLeft();
        return registerHeartbeat(calculateTimeLeft);
    }, [saleEnd]);

    return (
        <div className="flex gap-1.5 md:gap-2">
            {[
                { label: 'h', value: timeLeft.hours },
                { label: 'm', value: timeLeft.minutes },
                { label: 's', value: timeLeft.seconds }
            ].map((unit, i) => (
                <div key={i} className="flex items-center gap-1.5">
                    <div className="bg-red-50 dark:bg-red-950/20 text-red-600 dark:text-red-400 w-8 h-8 md:w-[38px] md:h-[38px] rounded-lg flex items-center justify-center font-black text-xs md:text-sm shadow-sm border border-red-100 dark:border-red-900/30">
                        {unit.value.toString().padStart(2, '0')}
                    </div>
                    {i < 2 && <span className="text-red-600 dark:text-red-400 font-extrabold text-sm md:text-base">:</span>}
                </div>
            ))}
        </div>
    );
};

// --- MINI CARROUSEL PRODUIT SPONSORISÉ (STYLE CARTE VENTE FLASH) ---
const FlashWidgetCarousel: React.FC = () => {
  const [products, setProducts] = useState<unknown[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchSponsoredProducts = async () => {
      try {
        const nowISO = new Date().toISOString();
        const { data } = await supabase
          .from('products')
          .select('*')
          .eq('status', 'active')
          .eq('is_sponsored', true)
          .or(`boost_end_date.is.null,boost_end_date.gte.${nowISO}`)
          .order('boost_start_date', { ascending: false, nullsFirst: false })
          .limit(5);
        
        if (data && data.length > 0) {
          setProducts(data);
        }
      } catch (err) {
        console.error("Error fetching sponsored products for hero:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchSponsoredProducts();
  }, []);

  useEffect(() => {
    if (products.length <= 1) return;
    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % products.length);
    }, 6000); // Rotation 6s
    return () => clearInterval(interval);
  }, [products.length]);

  if (loading) return (
    <div className="w-full h-full bg-white dark:bg-dark-lighter border border-gray-100 dark:border-gray-800 rounded-xl flex items-center justify-center animate-pulse">
        <Store size={20} className="text-gray-300" />
    </div>
  );

  if (products.length === 0) return null;

  return (
    <div className="relative w-full h-full bg-white dark:bg-dark-lighter rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden group transition-shadow">
      {products.map((product, index) => (
        <div 
          key={product.id} 
          className={`absolute inset-0 w-full h-full transition-opacity duration-700 ease-in-out flex flex-col ${index === currentIndex ? 'opacity-100 z-10' : 'opacity-0 z-0'}`}
        >
            <Link to={`/products/${product.id}`} className="block h-full flex flex-col p-3">
                {/* Image Section */}
                <div className="h-[60%] w-full flex items-center justify-center bg-[#f5f5f5] dark:bg-white/5 rounded-lg mb-2 overflow-hidden relative isolate">
                    <button 
                        className="absolute right-0 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-all p-1.5 bg-black/5 hover:bg-black/10 dark:bg-white/5 dark:hover:bg-white/10 rounded-full z-20"
                        onClick={(e) => { e.preventDefault(); e.stopPropagation(); setCurrentIndex((prev) => (prev + 1) % products.length); }}
                    >
                        <ChevronRight size={14} />
                    </button>
                    <div className="absolute bottom-[10%] left-0 right-0 flex justify-center gap-1 z-20">
                        {products.map((_, idx) => (
                            <div key={idx} className={`h-0.5 rounded-full transition-all duration-300 ${idx === currentIndex ? 'bg-primary w-4' : 'bg-gray-200 dark:bg-white/10 w-1'}`} />
                        ))}
                    </div>
                    <img 
                        src={getOptimizedImageUrl(product.image, 300)} 
                        className="w-full h-full object-contain p-2 mix-blend-multiply dark:mix-blend-normal group-hover:scale-110 transition-transform duration-700" 
                        alt={product.name}
                        loading="lazy"
                    />
                </div>
                
                {/* Details Section */}
                <div className="flex-1 flex flex-col justify-between min-h-0">
                    <div>
                        <h4 className="text-[11px] font-medium text-gray-900 dark:text-white line-clamp-2 leading-tight mb-1" title={product.name}>
                            {product.name}
                        </h4>
                        
                        <div className="flex items-center gap-1 mb-1">
                            <div className="flex text-yellow-400">
                                {[1,2,3,4,5].map(i => (
                                    <Star key={i} size={8} fill={i <= Math.round(product.rating || 5) ? "currentColor" : "none"} />
                                ))}
                            </div>
                            <span className="text-[8px] text-gray-400">({product.reviews_count || 0})</span>
                        </div>
                    </div>

                    <div className="flex items-end justify-between mt-1">
                        <div>
                            <p className="text-sm font-black text-gray-900 dark:text-white leading-none">
                                {product.discount_price ? product.discount_price.toLocaleString() : product.price.toLocaleString()} FCFA
                            </p>
                            {product.discount_price && (
                                <p className="text-[9px] text-red-500 line-through font-bold">
                                    {product.price.toLocaleString()} FCFA
                                </p>
                            )}
                        </div>
                    </div>
                </div>
            </Link>
            
            {/* Sponsorisé Label (Bottom Right) */}
            <div className="absolute bottom-2 right-2 flex items-center gap-0.5 text-[8px] text-gray-400 bg-white/90 dark:bg-black/90 px-1 py-0.5 rounded border border-gray-100 dark:border-gray-700 pointer-events-none">
                <span>Sponsorisé</span>
                <Info size={8} />
            </div>
        </div>
      ))}
    </div>
  );
};

// --- CARROUSEL CENTRAL ---
const HeroCarousel: React.FC<{ banners: any[] }> = ({ banners = [] }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [sponsoredProducts, setSponsoredProducts] = useState<any[]>([]);

  useEffect(() => {
    const fetchFeatured = async () => {
      try {
        const nowISO = new Date().toISOString();
        const { data } = await supabase
          .from('products')
          .select('*')
          .eq('status', 'active')
          .eq('is_sponsored', true)
          .or(`boost_end_date.is.null,boost_end_date.gte.${nowISO}`)
          .order('boost_start_date', { ascending: false, nullsFirst: false })
          .limit(3);
        if (data && data.length > 0) {
          setSponsoredProducts(data);
        }
      } catch (err) {
        console.error("Error fetching featured products for custom banner:", err);
      }
    };
    fetchFeatured();
  }, []);

  const slides = [...banners.filter(Boolean)];

  useEffect(() => {
    if (slides.length <= 1) return;
    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % slides.length);
    }, 12000); 
    return () => clearInterval(interval);
  }, [slides.length]);

  const nextSlide = () => setCurrentIndex((prev) => (prev + 1) % slides.length);
  const prevSlide = () => setCurrentIndex((prev) => (prev - 1 + slides.length) % slides.length);

  return (
    <div className="relative w-full h-full bg-white dark:bg-black overflow-hidden group">
      <div className="absolute inset-0 z-10">
        {slides.map((banner, index) => {
          const isSelected = index === currentIndex;
          return (
            <div 
              key={banner.id || index}
              className={`absolute inset-0 w-full h-full transition-opacity duration-1000 ease-in-out ${isSelected ? 'opacity-100 z-10' : 'opacity-0 z-0'}`}
            >
              <div className="absolute inset-0 flex items-center justify-center bg-white dark:bg-neutral-900 overflow-hidden rounded-xl md:rounded-2xl">
                {banner.image_url ? (
                  <img 
                    src={getOptimizedImageUrl(banner.image_url, 1200)} 
                    alt={banner.title} 
                    className="w-full h-full object-contain rounded-xl md:rounded-2xl" 
                    loading={index === 0 ? "eager" : "lazy"}
                  />
                ) : (
                  <div className="text-gray-300 flex flex-col items-center gap-2">
                    <ImageIconLucide size={40}/>
                    <span className="text-[9px] uppercase font-black tracking-widest">Image non disponible</span>
                  </div>
                )}
                <Link 
                  to={banner.link_url || "/products"} 
                  className="absolute inset-0 z-30 cursor-pointer" 
                  aria-label={banner.title} 
                />
              </div>
            </div>
          );
        })}
      </div>

      {slides.length > 1 && (
        <>
          <button onClick={prevSlide} className="absolute left-3 top-1/2 -translate-y-1/2 z-40 p-2 bg-black/10 hover:bg-black/40 backdrop-blur-md text-white rounded-full transition-all border-none opacity-0 group-hover:opacity-100 flex items-center justify-center"><ChevronLeft size={16} strokeWidth={4} /></button>
          <button onClick={nextSlide} className="absolute right-3 top-1/2 -translate-y-1/2 z-40 p-2 bg-black/10 hover:bg-black/40 backdrop-blur-md text-white rounded-full transition-all border-none opacity-0 group-hover:opacity-100 flex items-center justify-center"><ChevronRight size={16} strokeWidth={4} /></button>
          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-40 flex gap-2">
            {slides.map((_, idx) => (
              <button 
                key={idx} 
                onClick={() => setCurrentIndex(idx)} 
                className={`h-1 rounded-full transition-all duration-300 ${idx === currentIndex ? 'bg-primary w-6' : 'bg-gray-300 dark:bg-white/20 w-1.5'}`} 
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
};

export const HomeHero: React.FC<{ banners: unknown[] }> = ({ banners }) => {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loadingCategories, setLoadingCategories] = useState(true);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        setLoadingCategories(true);
        const { data, error } = await supabase
          .from('categories')
          .select('*')
          .eq('status', 'Active')
          .order('name', { ascending: true });
        
        if (error) throw error;
        if (data) setCategories(data as Category[]);
      } catch (err) {
        console.error("Error fetching categories:", err);
      } finally {
        setLoadingCategories(false);
      }
    };
    fetchCategories();
  }, []);

  return (
    <section className="relative w-full bg-transparent border-none">
      <div className="w-full lg:max-w-7xl mx-auto px-0 md:px-4 py-0 md:py-2 lg:py-6">
         <div className="grid grid-cols-1 md:grid-cols-12 gap-2 md:gap-4 lg:gap-5 min-h-[auto] lg:h-[420px]">
            
            {/* GAUCHE : NAVIGATION SIDEBAR (RAYONS SCROLLABLES) */}
            <div className="hidden md:flex md:col-span-3 flex-col bg-white dark:bg-dark-lighter rounded-[1rem] border border-gray-100 dark:border-white/5 overflow-hidden h-full shadow-sm">
                <div className="p-3 border-b border-gray-50 dark:border-white/5 shrink-0">
                    <p className="text-[10px] font-black uppercase text-primary tracking-[0.2em] italic">Rayons Maliba</p>
                </div>
                <div className="flex-1 overflow-y-auto custom-scrollbar py-2 px-1">
                    {loadingCategories ? (
                      Array(10).fill(0).map((_, i) => (
                        <div key={i} className="w-full h-10 px-4 py-2 flex items-center gap-3.5"><div className="w-4 h-4 bg-gray-100 dark:bg-white/5 animate-pulse rounded"></div><div className="w-20 h-3 bg-gray-100 dark:bg-white/5 animate-pulse rounded"></div></div>
                      ))
                    ) : (
                      categories.map((cat) => (
                          <motion.div
                              key={cat.id}
                              whileHover={{ x: 5 }}
                              className="w-full"
                          >
                              <Link 
                                  to={`/products?category=${encodeURIComponent(cat.name)}`}
                                  className="flex items-center gap-3.5 px-4 py-2 rounded-xl text-[11px] md:text-[12px] font-bold text-gray-700 dark:text-gray-300 hover:text-primary hover:bg-primary/5 dark:hover:bg-primary/10 transition-all group uppercase tracking-tight"
                              >
                                  <span className="opacity-50 group-hover:opacity-100 transition-all duration-500 group-hover:scale-110 shrink-0 text-primary">
                                      {typeof cat.icon === 'string' ? (
                                        <DynamicIcon name={cat.icon} size={16} strokeWidth={2.5} />
                                      ) : React.isValidElement(cat.icon) ? (
                                        React.cloneElement(cat.icon as React.ReactElement<any>, { size: 16, strokeWidth: 2.5 })
                                      ) : <LucideIcons.Grid size={16} />}
                                  </span>
                                  <span className="truncate leading-none">{cat.name}</span>
                              </Link>
                          </motion.div>
                      ))
                    )}
                </div>
            </div>

            {/* CENTRE : CARROUSEL PRINCIPAL (FIX TABLETTE ET ADJUSTEMENT RATIO DESKTOP) */}
            <div className="col-span-1 md:col-span-6 lg:col-span-6 xl:col-span-7 h-[220px] md:h-[350px] lg:h-full p-0 md:p-1.5 bg-transparent">
               <div className="w-full h-full relative group rounded-xl md:rounded-2xl lg:rounded-[1rem] overflow-hidden bg-white dark:bg-neutral-900 border border-gray-100 dark:border-white/5 shadow-sm">
                  <div className="w-full h-full">
                    <HeroCarousel banners={banners} />
                  </div>
               </div>
            </div>

            {/* DROITE : ASSISTANCE (BLEU) & PUB CARREE */}
            <div className="hidden md:flex md:col-span-3 lg:col-span-3 xl:col-span-2 flex-col items-center justify-between gap-4 h-full">
                
                {/* Boîte de liens épurée (Style EXACT Image - Bleu Maliba) */}
                <div className="w-full bg-white dark:bg-dark-lighter p-4 rounded-[1rem] border border-gray-100 dark:border-gray-800 space-y-3 shrink-0 flex-1">
                    <Link to="/help" className="flex items-center gap-3 group transition-transform active:scale-95 duration-200">
                        <motion.div 
                            whileHover={{ rotate: 10, scale: 1.1 }}
                            className="w-8 h-8 rounded-full border-2 border-primary flex items-center justify-center text-primary shrink-0 transition-colors group-hover:bg-primary group-hover:text-white shadow-sm"
                        >
                            <HelpCircle size={16} />
                        </motion.div>
                        <div>
                            <h4 className="text-[12px] font-bold text-gray-900 dark:text-white leading-none group-hover:text-primary transition-colors">Centre d'assistance</h4>
                            <p className="text-[10px] text-gray-500 dark:text-gray-400 mt-1">Guide du service client</p>
                        </div>
                    </Link>
                    
                    <a href="tel:+221703531431" className="flex items-center gap-3 group transition-transform active:scale-95 duration-200">
                        <motion.div 
                            whileHover={{ rotate: -10, scale: 1.1 }}
                            className="w-8 h-8 rounded-full border-2 border-primary flex items-center justify-center text-primary shrink-0 transition-colors group-hover:bg-primary group-hover:text-white shadow-sm"
                        >
                            <Phone size={14} />
                        </motion.div>
                        <div>
                            <h4 className="text-[12px] font-bold text-gray-900 dark:text-white leading-none group-hover:text-primary transition-colors">Commandez au</h4>
                            <p className="text-[11px] text-gray-700 dark:text-gray-300 font-black mt-1">+221 70 353 14 31</p>
                        </div>
                    </a>

                    <Link to="/sell" className="flex items-center gap-3 group transition-transform active:scale-95 duration-200">
                        <motion.div 
                            whileHover={{ rotate: 10, scale: 1.1 }}
                            className="w-8 h-8 rounded-full border-2 border-primary flex items-center justify-center text-primary shrink-0 transition-colors group-hover:bg-primary group-hover:text-white shadow-sm"
                        >
                            <Store size={14} />
                        </motion.div>
                        <div>
                            <h4 className="text-[12px] font-bold text-gray-900 dark:text-white leading-none group-hover:text-primary transition-colors">Vendez sur Maliba</h4>
                            <p className="text-[10px] text-gray-500 dark:text-gray-400 mt-1">Ouvrez votre shop ici</p>
                        </div>
                    </Link>
                </div>

                {/* Pub Carrée Produit Sponsorisé (Augmenté à 160px pour contenir la carte produit) */}
                <div className="w-full h-[180px] min-h-0 flex items-center justify-center">
                    <FlashWidgetCarousel />
                </div>
            </div>

         </div>
      </div>
    </section>
  );
};
