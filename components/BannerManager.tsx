
import React, { useState, useEffect } from 'react';
import { ArrowRight, X, Zap } from 'lucide-react';
import { supabase } from '../lib/supabaseClient';
import { Link } from 'react-router-dom';

export interface BannerAsset {
  id: string;
  type: 'banner' | 'carousel' | 'popup' | 'ad' | 'topbar';
  title: string;
  description?: string;
  image_url?: string;
  link_url?: string;
  cta_label?: string;
  status: 'active' | 'inactive';
  position?: string;
  category?: string;
  display_order?: number;
}

// --- TopBar Component (Carrousel 20s) ---
const TopBar: React.FC<{ banners: BannerAsset[] }> = ({ banners }) => {
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    if (banners.length <= 1) return;
    // Défilement automatique toutes les 20 secondes
    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % banners.length);
    }, 20000);
    return () => clearInterval(interval);
  }, [banners.length]);

  if (!banners || banners.length === 0) return null;

  return (
    <div className="w-full relative z-[45] overflow-hidden h-[36px] md:h-[44px] bg-black border-none shadow-none group">
        <div className="absolute inset-0 bg-gradient-to-r from-primary/20 via-transparent to-primary/20 opacity-30"></div>
        {banners.map((banner, index) => (
            <div 
                key={banner.id}
                className={`absolute inset-0 w-full h-full transition-all duration-1000 ease-in-out ${index === currentIndex ? 'opacity-100 translate-y-0 z-10' : 'opacity-0 translate-y-4 z-0'}`}
            >
                <div className="absolute inset-0 w-full h-full">
                    {banner.image_url ? (
                        <div className="relative w-full h-full">
                            <img src={banner.image_url} alt={banner.title} className="w-full h-full object-cover" />
                        </div>
                    ) : (
                        <div className="w-full h-full bg-gradient-to-r from-gray-950 via-gray-900 to-gray-950"></div>
                    )}
                </div>
                <div className="container mx-auto px-4 md:px-10 relative z-10 flex items-center justify-between h-full max-w-[1280px]">
                    <div className="flex items-center gap-3 overflow-hidden">
                        <div className="hidden sm:flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-primary/20 border border-primary/30 shrink-0">
                            <Zap size={10} className="text-primary animate-pulse" fill="currentColor"/>
                            <span className="text-[8px] font-black uppercase text-primary tracking-widest">Flash</span>
                        </div>
                        <p className="text-[10px] md:text-xs font-bold text-gray-100 truncate uppercase tracking-tight">
                            {banner.title} <span className="hidden md:inline text-gray-500 mx-1.5">•</span> <span className="hidden md:inline font-medium normal-case text-gray-400 italic">{banner.description}</span>
                        </p>
                    </div>
                    {banner.link_url && (
                        <Link to={banner.link_url} className="text-[8px] md:text-[9px] font-black uppercase tracking-[0.2em] text-white flex items-center gap-2 bg-white/5 hover:bg-primary px-4 py-1.5 rounded-full border border-white/10 hover:border-primary transition-all duration-300 group/btn">
                            <span className="group-hover/btn:translate-x-0.5 transition-transform">{banner.cta_label || 'Profiter'}</span>
                            <ArrowRight size={10} className="group-hover/btn:translate-x-1 transition-transform"/>
                        </Link>
                    )}
                </div>
            </div>
        ))}
        
        {/* Navigation Dots (Visible only if multiple) */}
        {banners.length > 1 && (
            <div className="absolute bottom-1 left-1/2 -translate-x-1/2 z-20 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                {banners.map((_, idx) => (
                    <div 
                        key={idx} 
                        className={`h-0.5 rounded-full transition-all ${idx === currentIndex ? 'w-4 bg-white' : 'w-1 bg-white/30'}`}
                    />
                ))}
            </div>
        )}
    </div>
  );
};

// --- Popup Modal Component (Pour type='popup') ---
const MarketingPopup: React.FC<{ banner: BannerAsset }> = ({ banner }) => {
    const [isOpen, setIsOpen] = useState(false);

    useEffect(() => {
        // Vérifie si la popup a déjà été fermée dans cette session
        const hasSeen = sessionStorage.getItem(`popup_seen_${banner.id}`);
        if (!hasSeen) {
            // Petit délai pour l'animation d'entrée
            const timer = setTimeout(() => setIsOpen(true), 1000);
            return () => clearTimeout(timer);
        }
    }, [banner.id]);

    const handleClose = () => {
        setIsOpen(false);
        sessionStorage.setItem(`popup_seen_${banner.id}`, 'true');
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
            <div className="bg-white dark:bg-dark-lighter w-full max-w-md md:max-w-lg rounded-[2rem] overflow-hidden shadow-2xl relative animate-pop">
                <button 
                    onClick={handleClose}
                    className="absolute top-4 right-4 z-20 p-2 bg-black/50 hover:bg-black/70 text-white rounded-full transition-colors"
                >
                    <X size={20}/>
                </button>
                <Link to={banner.link_url || '#'} onClick={handleClose} className="block relative group">
                    <img 
                        src={banner.image_url} 
                        alt={banner.title} 
                        className="w-full h-auto object-cover max-h-[70vh]"
                    />
                    {/* Optional Caption Overlay */}
                    {(banner.title || banner.cta_label) && (
                        <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/90 to-transparent p-6 pt-12 text-white">
                            <h3 className="text-xl font-black uppercase italic tracking-tighter mb-2">{banner.title}</h3>
                            {banner.cta_label && (
                                <span className="inline-block bg-primary text-white px-6 py-2 rounded-xl text-xs font-black uppercase tracking-widest shadow-lg group-hover:scale-105 transition-transform">
                                    {banner.cta_label}
                                </span>
                            )}
                        </div>
                    )}
                </Link>
            </div>
        </div>
    );
};

// --- Global Manager ---
export const BannerManager: React.FC = () => {
  const [topBarBanners, setTopBarBanners] = useState<BannerAsset[]>([]);
  const [popupBanner, setPopupBanner] = useState<BannerAsset | null>(null);

  useEffect(() => {
    const fetchAssets = async () => {
        // Récupération des assets type 'topbar' et 'popup'
        const { data } = await supabase
            .from('marketing_assets')
            .select('*')
            .eq('status', 'active')
            .in('type', ['topbar', 'popup'])
            .order('display_order', { ascending: true });

        if (data) {
            // Logique : Prendre TOUTES les topbars
            const topbars = data.filter(item => item.type === 'topbar');
            const popup = data.find(item => item.type === 'popup');
            
            setTopBarBanners(topbars as BannerAsset[]);
            setPopupBanner(popup as BannerAsset);
        }
    };
    fetchAssets();
  }, []);

  return (
    <>
      {topBarBanners.length > 0 && <TopBar banners={topBarBanners} />}
      {popupBanner && <MarketingPopup banner={popupBanner} />}
    </>
  );
};

// Composant pour insérer une bannière horizontale spécifique n'importe où
export const PositionedBanner: React.FC<{ position?: string }> = () => {
    return null; 
};
