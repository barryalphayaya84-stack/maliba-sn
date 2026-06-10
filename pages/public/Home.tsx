
import React, { useState, useEffect, Suspense } from 'react';
import { Link } from 'react-router-dom';
import { 
  Plus, Grid, Store, Zap, Users, ShieldCheck, Tag, ArrowRight, Truck, Rocket, TrendingUp
} from 'lucide-react';
import { motion } from 'motion/react';
import { SectionHeader } from '@/components/UI';
import { supabase } from '@/lib/supabaseClient';
import { HomeHero } from '@/components/HomeHero';
import { LazyLoad } from '@/components/LazyLoad';
import * as LucideIcons from 'lucide-react';
import { Category } from '@/types';
import { lazyWithRetry } from '@/utils/lazyWithRetry';

// High-converting compact components
const BecomeSellerSection: React.FC = () => {
    return (
        <section className="mx-0 sm:mx-6 mt-0 mb-10 md:my-14 rounded-none sm:rounded-3xl bg-gradient-to-br from-zinc-900 via-neutral-950 to-zinc-900 text-white border-0 sm:border border-white/5 shadow-xl relative overflow-hidden py-10 px-5 sm:p-12 md:p-16">
            {/* Background ambient glowing details */}
            <div className="absolute top-0 right-0 w-80 h-80 bg-primary/10 rounded-full blur-[100px] pointer-events-none translate-x-1/3 -translate-y-1/3" />
            <div className="absolute bottom-0 left-0 w-85 h-85 bg-orange-500/5 rounded-full blur-[120px] pointer-events-none -translate-x-1/3 translate-y-1/3" />
            
            <div className="max-w-[1140px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center relative z-10">
                
                {/* Left Side: Editorial Intro & CTA (Centered on Mobile, Left-aligned on Desktop) */}
                <div className="lg:col-span-5 flex flex-col items-center lg:items-start space-y-4 md:space-y-5 text-center lg:text-left">
                    <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-white/10 text-orange-400 rounded-full border border-white/5">
                        <Rocket size={11} className="animate-pulse" />
                        <span className="text-[9px] font-black uppercase tracking-wider">Espace Vendeurs</span>
                    </div>
                    
                    <h2 className="text-xl sm:text-2xl md:text-3xl font-black uppercase italic tracking-tighter leading-tight">
                        Vendez facilement <br className="hidden sm:inline" />partout au Sénégal
                    </h2>
                    
                    <p className="text-[11px] sm:text-xs md:text-sm text-zinc-400 font-medium leading-relaxed max-w-sm sm:max-w-md">
                        Rejoignez des milliers de marchands sur notre plateforme. Exposez vos produits, gérez vos livraisons professionnelles et retirez vos gains instantanément.
                    </p>
                    
                    <div className="w-full sm:w-auto pt-2">
                        <Link 
                            to="/sell" 
                            className="inline-flex items-center justify-center gap-2 bg-primary hover:bg-primary/90 text-white font-black uppercase text-[10px] md:text-xs tracking-wider px-6 py-4 rounded-xl transition-all shadow-lg hover:shadow-primary/25 active:scale-95 group w-full sm:w-auto"
                        >
                            Créer ma boutique
                            <ArrowRight size={13} className="group-hover:translate-x-1 transition-transform" />
                        </Link>
                    </div>
                </div>
                
                {/* Right Side: Key Features Bento/Grid (Always 2x2 for a tight layout with custom borders) */}
                <div className="lg:col-span-7 col-span-1 grid grid-cols-2 gap-3 sm:gap-5 md:gap-6 mt-4 lg:mt-0">
                    
                    {/* Benefit 1 */}
                    <div className="bg-white/5 backdrop-blur-sm p-4 sm:p-5 rounded-2xl border border-white/5 shadow-sm space-y-2.5 sm:space-y-3 hover:bg-white/[0.08] transition-all duration-300">
                        <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-orange-500/10 flex items-center justify-center text-orange-400">
                            <Store size={16} sm:size={18} strokeWidth={2.5} />
                        </div>
                        <div>
                            <h4 className="font-bold text-xs uppercase tracking-tight italic text-white">Boutique Gratuite</h4>
                            <p className="text-[9px] sm:text-[10px] text-zinc-400 leading-snug font-medium mt-1">
                                Créez votre boutique en ligne sans frais d'entrée ni commissions exorbitantes.
                            </p>
                        </div>
                    </div>
                    
                    {/* Benefit 2 */}
                    <div className="bg-white/5 backdrop-blur-sm p-4 sm:p-5 rounded-2xl border border-white/5 shadow-sm space-y-2.5 sm:space-y-3 hover:bg-white/[0.08] transition-all duration-300">
                        <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-blue-500/10 flex items-center justify-center text-blue-400">
                            <TrendingUp size={16} sm:size={18} strokeWidth={2.5} />
                        </div>
                        <div>
                            <h4 className="font-bold text-xs uppercase tracking-tight italic text-white">Clients Qualifiés</h4>
                            <p className="text-[9px] sm:text-[10px] text-zinc-400 leading-snug font-medium mt-1">
                                Touchez immédiatement des milliers de personnes actives à Dakar et régions.
                            </p>
                        </div>
                    </div>
                    
                    {/* Benefit 3 */}
                    <div className="bg-white/5 backdrop-blur-sm p-4 sm:p-5 rounded-2xl border border-white/5 shadow-sm space-y-2.5 sm:space-y-3 hover:bg-white/[0.08] transition-all duration-300">
                        <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-emerald-500/10 flex items-center justify-center text-emerald-400">
                            <ShieldCheck size={16} sm:size={18} strokeWidth={2.5} />
                        </div>
                        <div>
                            <h4 className="font-bold text-xs uppercase tracking-tight italic text-white">Retraits Web/Wave</h4>
                            <p className="text-[9px] sm:text-[10px] text-zinc-400 leading-snug font-medium mt-1">
                                Récupérez vos fonds instantanément via Wave ou Orange Money en direct.
                            </p>
                        </div>
                    </div>

                    {/* Benefit 4 */}
                    <div className="bg-white/5 backdrop-blur-sm p-4 sm:p-5 rounded-2xl border border-white/5 shadow-sm space-y-2.5 sm:space-y-3 hover:bg-white/[0.08] transition-all duration-300">
                        <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-purple-500/10 flex items-center justify-center text-purple-400">
                            <Truck size={16} sm:size={18} strokeWidth={2.5} />
                        </div>
                        <div>
                            <h4 className="font-bold text-xs uppercase tracking-tight italic text-white">Livreurs Intégrés</h4>
                            <p className="text-[9px] sm:text-[10px] text-zinc-400 leading-snug font-medium mt-1">
                                Bénéficiez de tarifs de livraison fixes et d'un suivi de colis en direct.
                            </p>
                        </div>
                    </div>
                    
                </div>
                
            </div>
        </section>
    );
};

// Fonction utilitaire pour récupérer l'icône Lucide par son nom
const DynamicIcon = ({ name, size = 16, className = "" }: { name: string, size?: number, className?: string }) => {
  const IconComponent = (LucideIcons as any)[name];
  if (!IconComponent) return <LucideIcons.Grid size={size} className={className} />;
  return <IconComponent size={size} className={className} />;
};

// Import des sections thématiques chargées paresseusement (Lazy Loading) avec retry pour éviter les erreurs de chunk obsolète
const HomeMode = lazyWithRetry(() => import('@/components/home/sections/HomeMode'), 'HomeMode');
const HomeTech = lazyWithRetry(() => import('@/components/home/sections/HomeTech'), 'HomeTech');
const HomeElectro = lazyWithRetry(() => import('@/components/home/sections/HomeElectro'), 'HomeElectro');
const HomeFlashSales = lazyWithRetry(() => import('@/components/home/sections/HomeFlashSales'), 'HomeFlashSales');
const HomePromotions = lazyWithRetry(() => import('@/components/home/sections/HomePromotions'), 'HomePromotions');
const HomeOfficialShops = lazyWithRetry(() => import('@/components/home/sections/HomeOfficialShops'), 'HomeOfficialShops');
const HomeDecor = lazyWithRetry(() => import('@/components/home/sections/HomeDecor'), 'HomeDecor');
const HomeBeauty = lazyWithRetry(() => import('@/components/home/sections/HomeBeauty'), 'HomeBeauty');
const HomeFood = lazyWithRetry(() => import('@/components/home/sections/HomeFood'), 'HomeFood');
const HomeFeaturedAds = lazyWithRetry(() => import('@/components/home/sections/HomeFeaturedAds'), 'HomeFeaturedAds');
const HomeBestRated = lazyWithRetry(() => import('@/components/home/sections/HomeBestRated'), 'HomeBestRated');
const HomeTelephones = lazyWithRetry(() => import('@/components/home/sections/HomeTelephones'), 'HomeTelephones');
const HomeSponsored = lazyWithRetry(() => import('@/components/home/sections/HomeSponsored'), 'HomeSponsored');

const HOME_CATEGORIES = [
  { name: 'Mode', img: 'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?q=80&w=400&auto=format&fit=crop', link: '/products?category=Mode %26 Vêtements' },
  { name: 'Téléphones', img: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?q=80&w=400&auto=format&fit=crop', link: '/products?category=Téléphones %26 Tablettes' },
  { name: 'Informatique', img: 'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?q=80&w=400&auto=format&fit=crop', link: '/products?category=Informatique %26 Bureau' },
  { name: 'Électroménager', img: 'https://images.unsplash.com/photo-1584622650111-993a426fbf0a?q=80&w=400&auto=format&fit=crop', link: '/products?category=Électroménager' },
  { name: 'Maison & Déco', img: 'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?q=80&w=400&auto=format&fit=crop', link: '/products?category=Maison %26 Déco' },
  { name: 'Beauté', img: 'https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?q=80&w=400&auto=format&fit=crop', link: '/products?category=Beauté %26 Santé' },
  { name: 'Supermarché', img: 'https://images.unsplash.com/photo-1542838132-92c53300491e?q=80&w=400&auto=format&fit=crop', link: '/products?category=Alimentation %26 Boissons' },
  { name: 'Bébé & Jouets', img: 'https://images.unsplash.com/photo-1515488764276-beab7607c1e6?q=80&w=400&auto=format&fit=crop', link: '/products?category=Bébé %26 Jouets' },
  { name: 'Sport', img: 'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?q=80&w=400&auto=format&fit=crop', link: '/products?category=Sports %26 Loisirs' },
  { name: 'Auto & Moto', img: 'https://images.unsplash.com/photo-1485291571150-772bcfc10da5?q=80&w=400&auto=format&fit=crop', link: '/products?category=Auto %26 Moto' },
  { name: 'Montres', img: 'https://images.unsplash.com/photo-1524592094714-0f0654e20314?q=80&w=400&auto=format&fit=crop', link: '/products?category=Montres %26 Bijoux' },
  { name: 'Vendre', img: 'orange_special', link: '/sell' },
];

const Home: React.FC = () => {
    const [heroBanners, setHeroBanners] = useState<unknown[]>([]);

    useEffect(() => {
        const fetchMarketing = async () => {
            try {
                // Récupérer Hero Slider (type='carousel')
                const { data: heroes, error } = await supabase
                    .from('marketing_assets')
                    .select('*')
                    .eq('status', 'active')
                    .eq('type', 'carousel') 
                    .order('display_order', { ascending: true });
                
                if (error) {
                    console.error("[MALIBA] Erreur fetch marketing:", error);
                }
                
                if (heroes && heroes.length > 0) {
                    setHeroBanners(heroes);
                } else {
                    console.warn("[MALIBA] Aucun banner carousel actif trouvé.");
                }
            } catch (err) {
                console.error("[MALIBA] Exception fetch marketing:", err);
            }
        };
        fetchMarketing();
        window.scrollTo(0, 0);
    }, []);

    return (
        <div className="w-full pb-0 md:pb-10 relative bg-transparent">

            <div className="w-full max-w-[1280px] mx-auto flex flex-col gap-0 pt-0 px-0 sm:px-6">

                {/* HERO SLIDER (Standard layout on mobile and desktop without gaps) */}
                <div className="w-full px-0 py-0 md:px-0 md:py-0">
                    <HomeHero banners={heroBanners} />
                </div>
                
                {/* Ventes Flash */}
                <div className="w-full mt-0">
                    <LazyLoad minHeight="300px" rootMargin="400px">
                        <Suspense fallback={<div className="w-full animate-pulse bg-slate-100 dark:bg-slate-900 rounded-3xl" style={{ minHeight: "300px" }} />}>
                            <HomeFlashSales />
                        </Suspense>
                    </LazyLoad>
                </div>

                {/* Parcourez Nos Catégories */}
                <div className="w-full mt-0">
                    <div className="w-full px-0 sm:px-2">
                        <SectionHeader title="Parcourez nos catégories" icon={<Grid size={16} />} bgClass="bg-primary" />
                        <div className="px-2.5 py-4 md:px-3.5 md:py-5 bg-white dark:bg-dark-lighter border-none sm:border-x border-b border-gray-100 dark:border-white/5 rounded-b-2xl">
                            <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 lg:grid-cols-10 xl:grid-cols-12 gap-2 sm:gap-2.5 md:gap-3">
                                {HOME_CATEGORIES.map((cat, idx) => (
                                    <Link key={idx} to={cat.link} className="flex flex-col items-center group transition-all">
                                        <div className="w-full aspect-square rounded-xl overflow-hidden relative border border-gray-100 dark:border-white/5 bg-gray-50 shadow-sm hover:shadow-md transition-all group-hover:-translate-y-0.5 duration-300">
                                            {cat.img === 'orange_special' ? (
                                                <div className="w-full h-full bg-primary flex flex-col items-center justify-center p-2 text-white text-center">
                                                    <div className="relative mb-0.5">
                                                        <div className="absolute inset-0 bg-white/20 blur-md rounded-full"></div>
                                                        <Store size={18} className="relative z-10" />
                                                    </div>
                                                    <div className="bg-white/20 p-0.5 rounded-full mt-0.5">
                                                        <Plus size={6} strokeWidth={4} />
                                                    </div>
                                                </div>
                                            ) : (
                                                <img src={cat.img} alt={cat.name} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" loading="lazy"/>
                                            )}
                                        </div>
                                        <span className="mt-1.5 text-[8px] sm:text-[9px] md:text-[10px] font-black uppercase text-gray-950 dark:text-gray-100 text-center tracking-tight leading-none group-hover:text-primary transition-colors px-0.5 truncate w-full">{cat.name}</span>
                                    </Link>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
                
                {/* Lazy Loading pour tout le reste */}
                <div className="w-full">
                    <LazyLoad minHeight="200px">
                        <Suspense fallback={<div className="w-full animate-pulse bg-slate-100 dark:bg-slate-900 rounded-3xl" style={{ minHeight: "200px" }} />}>
                            <HomeOfficialShops />
                        </Suspense>
                    </LazyLoad>
                </div>
            </div>

            {/* GRANDES PROMOTIONS - SECTION PLEINE LARGEUR DU PORTAIL */}
            <div className="w-full bg-gradient-to-r from-orange-500/[0.03] via-primary/[0.01] to-orange-500/[0.03] dark:from-orange-500/[0.015] dark:to-orange-500/[0.015] border-y border-orange-500/10 dark:border-white/5 py-0 my-0">
                <div className="max-w-[1280px] mx-auto px-0 sm:px-6">
                    <LazyLoad minHeight="400px">
                        <Suspense fallback={<div className="w-full animate-pulse bg-slate-100 dark:bg-slate-900 rounded-3xl" style={{ minHeight: "400px" }} />}>
                            <HomePromotions />
                        </Suspense>
                    </LazyLoad>
                </div>
            </div>

            <div className="max-w-[1280px] mx-auto flex flex-col gap-0 pt-0 px-0 sm:px-6">

                <div className="w-full">
                    <LazyLoad minHeight="400px">
                        <Suspense fallback={<div className="w-full animate-pulse bg-slate-100 dark:bg-slate-900 rounded-3xl" style={{ minHeight: "400px" }} />}>
                            <HomeBestRated />
                        </Suspense>
                    </LazyLoad>
                </div>

                <div className="w-full">
                    <LazyLoad minHeight="200px">
                        <Suspense fallback={<div className="w-full animate-pulse bg-slate-100 dark:bg-slate-900 rounded-3xl" style={{ minHeight: "200px" }} />}>
                            <HomeFeaturedAds />
                        </Suspense>
                    </LazyLoad>
                </div>

                <div className="w-full">
                    <LazyLoad minHeight="400px">
                        <Suspense fallback={<div className="w-full animate-pulse bg-slate-100 dark:bg-slate-900 rounded-3xl" style={{ minHeight: "400px" }} />}>
                            <HomeTelephones />
                        </Suspense>
                    </LazyLoad>
                </div>

                <div className="w-full">
                    <LazyLoad minHeight="400px">
                        <Suspense fallback={<div className="w-full animate-pulse bg-slate-100 dark:bg-slate-900 rounded-3xl" style={{ minHeight: "400px" }} />}>
                            <HomeTech />
                        </Suspense>
                    </LazyLoad>
                </div>
                
                <div className="w-full">
                    <LazyLoad minHeight="400px">
                        <Suspense fallback={<div className="w-full animate-pulse bg-slate-100 dark:bg-slate-900 rounded-3xl" style={{ minHeight: "400px" }} />}>
                            <HomeMode />
                        </Suspense>
                    </LazyLoad>
                </div>

                <div className="w-full">
                    <LazyLoad minHeight="400px">
                        <Suspense fallback={<div className="w-full animate-pulse bg-slate-100 dark:bg-slate-900 rounded-3xl" style={{ minHeight: "400px" }} />}>
                            <HomeBeauty />
                        </Suspense>
                    </LazyLoad>
                </div>

                <div className="w-full">
                    <LazyLoad minHeight="400px">
                        <Suspense fallback={<div className="w-full animate-pulse bg-slate-100 dark:bg-slate-900 rounded-3xl" style={{ minHeight: "400px" }} />}>
                            <HomeElectro />
                        </Suspense>
                    </LazyLoad>
                </div>

                <div className="w-full">
                    <LazyLoad minHeight="400px">
                        <Suspense fallback={<div className="w-full animate-pulse bg-slate-100 dark:bg-slate-900 rounded-3xl" style={{ minHeight: "400px" }} />}>
                            <HomeDecor />
                        </Suspense>
                    </LazyLoad>
                </div>

                <div className="w-full">
                    <LazyLoad minHeight="400px">
                        <Suspense fallback={<div className="w-full animate-pulse bg-slate-100 dark:bg-slate-900 rounded-3xl" style={{ minHeight: "400px" }} />}>
                            <HomeFood />
                        </Suspense>
                    </LazyLoad>
                </div>

            </div>

            {/* MISES EN AVANT - SECTION PLEINE LARGEUR DU PORTAIL */}
            <div className="w-full bg-gradient-to-r from-amber-500/[0.03] via-primary/[0.01] to-amber-500/[0.03] dark:from-amber-500/[0.015] dark:to-amber-500/[0.015] border-y border-amber-500/10 dark:border-white/5 py-0 my-0">
                <div className="max-w-[1280px] mx-auto px-0 sm:px-6">
                    <LazyLoad minHeight="300px" rootMargin="400px">
                        <Suspense fallback={<div className="w-full animate-pulse bg-slate-100 dark:bg-slate-900 rounded-3xl" style={{ minHeight: "300px" }} />}>
                            <HomeSponsored />
                        </Suspense>
                    </LazyLoad>
                </div>
            </div>

            {/* UPGRADED REDESIGNED BECOME SELLER SECTION AT THE ABSOLUTE BOTTOM RIGHT ABOVE THE LAYOUT FOOTER */}
            <BecomeSellerSection />
        </div>
    );
};

export default Home;
