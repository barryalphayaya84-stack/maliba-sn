
import React, { useState, memo, useCallback, useEffect, useMemo, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Star, MapPin, BadgeCheck, Heart, ShoppingBag, Loader, X, Clock, ArrowRight, MessageSquare, Send, RefreshCw, WifiOff, Sparkles, Store, ArrowUpRight, ShoppingCart, Plus, Check, User, Zap, CornerDownRight, ShieldCheck, Users, Phone, Mail, Timer, AlertCircle, ThumbsUp, Filter, ChevronDown, Award, ShoppingBasket, Flame, HelpCircle, Tag, Camera, ImagePlus, AlertTriangle } from 'lucide-react';
import { Product, Shop, Review } from '../types';
import { useAuth } from '../contexts/AuthContext';
import { supabase, getOptimizedImageUrl } from '../lib/supabaseClient';
import { useUI } from '../contexts/UIContext';
import { usePlatformConfig } from '../contexts/PlatformConfigContext';

// Standard Toast Utility for MALIBA
const showToast = (msg: string, type: 'success' | 'error' | 'info' = 'success') => {
    try {
        const el = document.createElement('div');
        const bgColor = type === 'error' ? '#ef4444' : type === 'info' ? '#3b82f6' : '#22c55e';
        el.style.cssText = `position:fixed;top:2rem;right:1.5rem;z-index:99999;padding:0.75rem 1.25rem;border-radius:1rem;background:${bgColor};color:white;font-size:0.8125rem;font-weight:800;text-transform:uppercase;letter-spacing:0.025em;box-shadow:0 10px 25px -5px rgba(0,0,0,0.2);animation:toast-in 0.4s forwards;pointer-events:none;`;
        if (!document.getElementById('toast-styles')) {
            const style = document.createElement('style');
            style.id = 'toast-styles';
            style.textContent = `@keyframes toast-in { from { opacity: 0; transform: translateY(-20px); } to { opacity: 1; transform: translateY(0); } } @keyframes toast-out { from { opacity: 1; transform: translateY(0); } to { opacity: 0; transform: translateY(-10px); } }`;
            document.head.appendChild(style);
        }
        el.textContent = msg;
        document.body.appendChild(el);
        setTimeout(() => {
            el.style.animation = 'toast-out 0.3s forwards';
            setTimeout(() => el.remove(), 300);
        }, 4000);
    } catch (err) { console.error('Toast error:', err); }
};

export const MalibaLogo = memo(({ variant = 'primary', size = 32, mdSize, showText = true, className = "" }: { variant?: 'primary' | 'black' | 'white', size?: number, mdSize?: number, showText?: boolean, className?: string }) => {
  const isDarkClass = variant === 'white' ? 'text-white' : 'text-neutral-900 dark:text-white';
  const sloganColor = variant === 'white' ? 'text-white/80' : 'text-slate-500 dark:text-neutral-400';
  
  const currentSize = mdSize || size;
  
  return (
    <div className={`flex items-center gap-[0.25rem] select-none justify-start ${className}`}>
      <img 
        src="https://eooxfudyhhimmzxqdaur.supabase.co/storage/v1/object/public/store_logos/photo_2025-12-22_17-11-43__2_-removebg-preview.png" 
        alt="Maliba" 
        className="object-contain" 
        style={{ height: currentSize }} 
      />
      {showText && (
        <div className="flex flex-col justify-center h-full">
            <span className={`font-sans font-extrabold uppercase tracking-tight ${isDarkClass}`} style={{ fontSize: `${Math.max(14, currentSize * 0.35)}px`, lineHeight: 1 }}>MALIBA</span>
            <span className={`font-medium uppercase tracking-widest ${sloganColor}`} style={{ fontSize: `${Math.max(7, currentSize * 0.12)}px`, lineHeight: 1.2, whiteSpace: 'nowrap', marginTop: '2px' }}>Satisfait ou remboursé</span>
        </div>
      )}
    </div>
  );
});

export const ProductSkeleton = memo(() => (
  <div className="bg-white dark:bg-dark-lighter rounded-xl p-2 flex flex-col h-full animate-pulse border border-gray-100 dark:border-gray-800">
    <div className="aspect-square bg-gray-100 dark:bg-gray-800 w-full rounded-lg mb-2"></div>
    <div className="space-y-1.5">
        <div className="h-2 bg-gray-100 dark:bg-gray-800 rounded-full w-1/3"></div>
        <div className="h-2.5 bg-gray-100 dark:bg-gray-800 rounded-full w-full"></div>
        <div className="h-4 bg-gray-100 dark:bg-gray-800 rounded-lg w-1/2 mt-1"></div>
    </div>
  </div>
));

export const ErrorRetry = memo(({ message, onRetry, techError }: { message: string, onRetry: () => void, techError?: string }) => (
  <div className="bg-white dark:bg-dark-lighter p-8 rounded-3xl border border-gray-100 dark:border-gray-800 text-center animate-fade-in shadow-sm">
    <div className="w-16 h-16 bg-red-50 dark:bg-red-900/20 rounded-2xl flex items-center justify-center mx-auto mb-4 text-red-500"><WifiOff size={32} /></div>
    <p className="text-gray-900 dark:text-white font-black uppercase italic tracking-tighter mb-1">{message}</p>
    {techError && <div className="mb-4 flex items-center justify-center gap-2 text-red-400"><AlertCircle size={14} /><p className="text-[10px] font-mono uppercase tracking-widest leading-none">{techError}</p></div>}
    <button onClick={onRetry} className="inline-flex items-center gap-2 bg-primary text-white px-8 py-3 rounded-xl font-black uppercase text-[10px] tracking-widest hover:brightness-110 transition active:scale-95 shadow-lg shadow-primary/20"><RefreshCw size={14} /> Réessayer</button>
  </div>
));

export const StarRating = memo(({ rating, count, size = 10, showLabel = true }: { rating: number, count?: number, size?: number, showLabel?: boolean }) => (
  <div className="flex items-center gap-0.5 shrink-0">
    <div className="flex text-yellow-400">
        {[1,2,3,4,5].map(i => (
            <Star key={i} size={size} fill={i <= Math.round(rating) ? "currentColor" : "none"} className={i <= Math.round(rating) ? "text-yellow-400" : "text-gray-300"} strokeWidth={0} />
        ))}
    </div>
    {showLabel && count !== undefined && (
        <span className="text-[9px] text-gray-400 font-medium ml-0.5">({count})</span>
    )}
  </div>
));

export const SectionHeader = memo(({ title, subtitle, linkText, linkTo, icon, bgClass = "bg-primary", textClass = "text-white", noShadow = false, rightElement }: { title: string, subtitle?: string, linkText?: string, linkTo?: string, icon?: React.ReactNode, bgClass?: string, textClass?: string, noShadow?: boolean, rightElement?: React.ReactNode }) => (
  <div className={`${bgClass} w-full px-4 py-3 md:py-4 rounded-none flex flex-row justify-between items-center mb-0 border-none relative z-10 overflow-hidden`}>
    {bgClass !== "bg-transparent" && (
      <div className="absolute inset-0 opacity-10 pointer-events-none flex items-center justify-center font-black text-4xl italic uppercase tracking-tighter text-white select-none whitespace-nowrap">Maliba Maliba Maliba</div>
    )}
    
    <div className="flex items-center gap-4 relative z-20">
        <div className="flex items-center gap-2">
            {icon && <div className={`${textClass} ${noShadow ? '' : 'drop-shadow-sm'}`}>{icon}</div>}
            <h2 className={`text-sm md:text-lg font-black ${textClass} uppercase italic tracking-tighter leading-none ${noShadow ? '' : 'drop-shadow-md'}`}>{title}</h2>
        </div>
        {linkText && linkTo && (
            <Link to={linkTo} className={`text-[9px] md:text-xs font-black uppercase ${textClass === 'text-white' ? 'text-white/80 hover:text-white' : 'text-red-500 dark:text-red-400 hover:opacity-80'} border-b ${textClass === 'text-white' ? 'border-white/20' : 'border-red-500/30'} pb-0.5 transition-all flex items-center gap-1`}>
                {linkText} <ChevronDown size={12} className="-rotate-90" />
            </Link>
        )}
    </div>
    <div className="flex items-center gap-4 relative z-20">
      {subtitle && <p className={`hidden md:block ${textClass === 'text-white' ? 'text-white/70' : 'text-gray-500 dark:text-gray-400'} text-[10px] font-bold uppercase tracking-widest`}>{subtitle}</p>}
      {rightElement}
    </div>
  </div>
));

// Centralized, high-performance timer registry to prevent CPU layout thrashing from multiple intervals
const heartbeatListeners = new Set<(timestamp: number) => void>();
let heartbeatInterval: number | null = null;

const runHeartbeat = () => {
  const now = Date.now();
  heartbeatListeners.forEach((listener) => listener(now));
};

export const registerHeartbeat = (listener: (timestamp: number) => void) => {
  heartbeatListeners.add(listener);
  if (!heartbeatInterval) {
    heartbeatInterval = window.setInterval(runHeartbeat, 1000);
  }
  return () => {
    heartbeatListeners.delete(listener);
    if (heartbeatListeners.size === 0 && heartbeatInterval) {
      window.clearInterval(heartbeatInterval);
      heartbeatInterval = null;
    }
  };
};

export const CardCountdown = ({ targetDate }: { targetDate: string }) => {
    const [timeLeft, setTimeLeft] = useState({ h: '00', m: '00', s: '00' });
    const [expired, setExpired] = useState(false);
    
    useEffect(() => {
        const calc = () => {
            const diff = new Date(targetDate).getTime() - Date.now();
            if (diff > 0) {
                const hours = Math.floor((diff / (1000 * 60 * 60)));
                const minutes = Math.floor((diff / 1000 / 60) % 60);
                const seconds = Math.floor((diff / 1000) % 60);
                setTimeLeft({
                    h: hours.toString().padStart(2, '0'),
                    m: minutes.toString().padStart(2, '0'),
                    s: seconds.toString().padStart(2, '0')
                });
                setExpired(false);
            } else {
                setExpired(true);
            }
        };
        calc();
        return registerHeartbeat(calc);
    }, [targetDate]);

    if (expired) return null;

    return (
        <span className="bg-red-600/90 backdrop-blur-sm text-white px-1.5 py-0.5 rounded shadow shadow-red-500/20 text-[8px] font-black uppercase flex items-center gap-0.5 shrink-0 whitespace-nowrap tracking-wider font-mono">
            <Clock size={8} className="shrink-0"/> {timeLeft.h}:{timeLeft.m}:{timeLeft.s}
        </span>
    );
};

export const ProductCard = memo(({ product, variant = 'default', showCartButton = false, showBuyButton = true }: { product: Product, variant?: 'default' | 'flash' | 'premium', showCartButton?: boolean, showBuyButton?: boolean }) => {
  const { isInWishlist, toggleWishlist } = useUI();
  const { config } = usePlatformConfig();
  const navigate = useNavigate();
  const [added, setAdded] = useState(false);
  const [imgError, setImgError] = useState(false);
  
  const isLiked = isInWishlist(product.id);
  const effectiveDiscountPrice = product.discount_price ?? product.discountPrice ?? 0;
  const discountPercentage = (effectiveDiscountPrice > 0 && product.price > effectiveDiscountPrice) 
    ? Math.round(((product.price - effectiveDiscountPrice) / product.price) * 100) 
    : 0;
  const isFlash = product.is_sponsored || !!product.boost_end_date;
  const isPromo = (effectiveDiscountPrice > 0) && product.price > effectiveDiscountPrice;
  
  const price = (effectiveDiscountPrice > 0 && product.price > effectiveDiscountPrice) ? effectiveDiscountPrice : product.price;
  const oldPrice = (effectiveDiscountPrice > 0 && product.price > effectiveDiscountPrice) ? product.price : null;

  const handleBuyNow = (e: React.MouseEvent) => {
    e.preventDefault(); e.stopPropagation();
    navigate((product as any).slug ? `/product/${(product as any).slug}` : `/products/${product.id}`);
  };

  const catLower = (product.category || '').toLowerCase();
  const isTech = catLower.includes('téléphone') || catLower.includes('tablette') || catLower.includes('informatique') || catLower.includes('tech') || catLower.includes('électronique');
  const isFashion = catLower.includes('mode') || catLower.includes('vêtement') || catLower.includes('chaussure') || catLower.includes('sac') || catLower.includes('bijou') || catLower.includes('accessoire');
  const isBeauty = catLower.includes('beauté') || catLower.includes('cosmétique') || catLower.includes('parfum') || catLower.includes('beauty') || catLower.includes('soin');
  const isFood = catLower.includes('alimentation') || catLower.includes('épicerie') || catLower.includes('supermarché') || catLower.includes('food') || catLower.includes('boisson');
  const isElectro = catLower.includes('électro') || catLower.includes('cuisine') || catLower.includes('appareil');
  const isDecor = catLower.includes('déco') || catLower.includes('design') || catLower.includes('maison') || catLower.includes('meuble') || catLower.includes('bureau') || catLower.includes('jardin');

  const theme = useMemo(() => {
    if (variant === 'flash' || isFlash) {
      return {
        colorClass: "text-red-600 dark:text-red-400",
        borderClass: "hover:border-red-500/40 hover:shadow-red-500/5",
        bgClass: "bg-red-50/80 dark:bg-red-500/10 border-red-100 dark:border-red-500/20",
        badgeBg: "bg-red-500 text-white",
        icon: Flame,
        label: "VENTE FLASH",
        tagColor: "bg-red-500/10 text-red-700 dark:text-red-300 border-red-500/10 dark:border-red-500/20"
      };
    }
    if (variant === 'premium' || product.is_sponsored) {
      return {
        colorClass: "text-amber-600 dark:text-amber-400",
        borderClass: "hover:border-amber-500/40 hover:shadow-amber-500/5",
        bgClass: "bg-amber-50/80 dark:bg-amber-500/10 border-amber-100 dark:border-amber-500/20",
        badgeBg: "bg-amber-500 text-white",
        icon: Award,
        label: "EN VEDETTE",
        tagColor: "bg-amber-500/10 text-amber-700 dark:text-amber-300 border-amber-500/10 dark:border-amber-500/20"
      };
    }
    if (isTech) {
      return {
        colorClass: "text-cyan-600 dark:text-cyan-400",
        borderClass: "hover:border-cyan-500/40 hover:shadow-cyan-500/5",
        bgClass: "bg-cyan-50/80 dark:bg-cyan-500/10 border-cyan-100 dark:border-cyan-500/20",
        badgeBg: "bg-cyan-600 text-white",
        icon: Zap,
        label: "TECH & SMART",
        tagColor: "bg-cyan-500/10 text-cyan-700 dark:text-cyan-300 border-cyan-500/10 dark:border-cyan-500/20"
      };
    }
    if (isFashion) {
      return {
        colorClass: "text-emerald-600 dark:text-emerald-400",
        borderClass: "hover:border-emerald-500/40 hover:shadow-emerald-500/5",
        bgClass: "bg-emerald-50/80 dark:bg-emerald-500/10 border-emerald-100 dark:border-emerald-500/20",
        badgeBg: "bg-emerald-600 text-white",
        icon: ShoppingBag,
        label: "MODE & STYLE",
        tagColor: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/10 dark:border-emerald-500/20"
      };
    }
    if (isBeauty) {
      return {
        colorClass: "text-pink-600 dark:text-pink-400",
        borderClass: "hover:border-pink-500/40 hover:shadow-pink-500/5",
        bgClass: "bg-pink-50/80 dark:bg-pink-500/10 border-pink-100 dark:border-pink-500/20",
        badgeBg: "bg-pink-600 text-white",
        icon: Sparkles,
        label: "ELEGANCE & SOIN",
        tagColor: "bg-pink-500/10 text-pink-700 dark:text-pink-300 border-pink-500/10 dark:border-pink-500/20"
      };
    }
    if (isFood) {
      return {
        colorClass: "text-green-600 dark:text-green-400",
        borderClass: "hover:border-green-500/40 hover:shadow-green-500/5",
        bgClass: "bg-green-50/80 dark:bg-green-500/10 border-green-100 dark:border-green-500/20",
        badgeBg: "bg-green-600 text-white",
        icon: ShoppingBasket,
        label: "EPICERIE FINE",
        tagColor: "bg-green-500/10 text-green-700 dark:text-green-300 border-green-500/10 dark:border-green-500/20"
      };
    }
    if (isElectro) {
      return {
        colorClass: "text-indigo-600 dark:text-indigo-400",
        borderClass: "hover:border-indigo-500/40 hover:shadow-indigo-500/5",
        bgClass: "bg-indigo-50/80 dark:bg-indigo-500/10 border-indigo-100 dark:border-indigo-500/20",
        badgeBg: "bg-indigo-600 text-white",
        icon: Zap,
        label: "ELECTROMENAGER",
        tagColor: "bg-indigo-500/10 text-indigo-700 dark:text-indigo-300 border-indigo-500/10 dark:border-indigo-500/20"
      };
    }
    if (isDecor) {
      return {
        colorClass: "text-violet-600 dark:text-violet-400",
        borderClass: "hover:border-violet-500/40 hover:shadow-violet-500/5",
        bgClass: "bg-violet-50/80 dark:bg-violet-500/10 border-violet-100 dark:border-violet-500/20",
        badgeBg: "bg-violet-600 text-white",
        icon: Sparkles,
        label: "MAISON & DECO",
        tagColor: "bg-violet-500/10 text-violet-700 dark:text-violet-300 border-violet-500/10 dark:border-violet-500/20"
      };
    }
    return {
      colorClass: "text-primary",
      borderClass: "hover:border-primary/40 hover:shadow-primary/5",
      bgClass: "bg-primary/5 dark:bg-primary/10 border-primary/10 dark:border-primary/20",
      badgeBg: "bg-primary text-white",
      icon: Tag,
      label: (product.category || 'ARTICLE').toUpperCase(),
      tagColor: "bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 border-zinc-200 dark:border-zinc-700"
    };
  }, [product.category, product.is_sponsored, variant, isFlash, isTech, isFashion, isBeauty, isFood, isElectro, isDecor]);

  const outOfStock = useMemo(() => {
    let variants = product.variants;
    if (typeof variants === 'string') {
        try {
            variants = JSON.parse(variants);
        } catch (e) {
            variants = [];
        }
    }
    if (variants && Array.isArray(variants) && variants.length > 0) {
        let total = 0;
        variants.forEach((v: any) => {
            if (v.sizes && Array.isArray(v.sizes)) {
                v.sizes.forEach((s: any) => { total += Number(s.stock) || 0; });
            }
        });
        return total <= 0;
    }
    return product.stock == null || Number(product.stock) <= 0;
  }, [product.variants, product.stock]);

  const handleQuickAddToCart = (e: React.MouseEvent) => {
    e.preventDefault(); e.stopPropagation();
    if (outOfStock) return;
    try {
        const cart = JSON.parse(localStorage.getItem('maliba_cart') || '[]');
        const exists = cart.find((i: any) => i.id === product.id && i.selectedVariant === null && i.selectedSize === null);
        const currentQtyInCart = exists ? exists.qty : 0;
        
        if (product.stock !== undefined && (1 + currentQtyInCart > product.stock)) {
            showToast(`Stock insuffisant. Il ne reste que ${product.stock} exemplaire(s) disponible(s).`);
            return;
        }

        const item = { ...product, price: price, qty: 1, selectedVariant: null, selectedSize: null };
        if (exists) exists.qty += 1; else cart.push(item);
        
        localStorage.setItem('maliba_cart', JSON.stringify(cart));
        setAdded(true); setTimeout(() => setAdded(false), 1500);
        window.dispatchEvent(new CustomEvent('cart_updated'));
        window.dispatchEvent(new CustomEvent('cart_item_added', { detail: item }));
        if (navigator.vibrate) navigator.vibrate(40);
    } catch (err) { console.error(err); }
  };

  return (
    <Link 
        to={(product as any).slug ? `/product/${(product as any).slug}` : `/products/${product.id}`}
        className="flex flex-col bg-white dark:bg-zinc-900 rounded-none border border-gray-100 dark:border-zinc-800/80 overflow-hidden hover:shadow-xl group cursor-pointer relative h-full"
    >
      <div className="relative w-full h-[140px] sm:h-[155px] bg-gray-50/70 dark:bg-zinc-800/20 p-3 shrink-0 border-b border-gray-50/50 dark:border-zinc-800/10 overflow-hidden">
        {imgError ? (
          <div className="w-full h-full flex flex-col items-center justify-center gap-2 bg-gray-100 dark:bg-gray-800 rounded-lg">
            <svg xmlns="http://www.w3.org/2000/svg" className="w-10 h-10 text-gray-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
            <span className="text-[9px] text-gray-400 font-medium">Image non disponible</span>
          </div>
        ) : (
          <div className="relative w-full h-full flex items-center justify-center isolate">
            {/* Ambient background glow behind product for high-end look */}
            <div className="absolute w-24 h-24 rounded-full bg-gradient-to-tr from-gray-200/20 to-gray-200/5 dark:from-white/5 dark:to-transparent blur-xl pointer-events-none" />
            
            <img
              src={getOptimizedImageUrl(product.image, 400)}
              alt={product.name}
              className={`w-full h-full object-contain object-center mix-blend-multiply dark:mix-blend-normal ${outOfStock ? 'opacity-40 grayscale' : ''}`}
              loading="lazy"
              onError={() => setImgError(true)}
            />
            {outOfStock && (
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-10">
                    <span className="bg-red-600/95 text-white font-black text-[10px] sm:text-xs tracking-widest uppercase px-3.5 py-1.5 rounded-full rotate-[-12deg] shadow-lg border border-red-500/50 backdrop-blur-sm">Rupture</span>
                </div>
            )}
          </div>
        )}

        {/* Wishlist Button */}
        <button 
            onClick={(e) => { e.preventDefault(); e.stopPropagation(); toggleWishlist(product.id); }} 
            className="absolute top-2 right-2 p-1.5 bg-white/90 dark:bg-zinc-900/90 rounded-full text-zinc-400 hover:text-red-500 z-20 shadow-sm border border-gray-100/10 dark:border-zinc-800"
        >
            <Heart size={14} fill={isLiked ? "red" : "none"} className={isLiked ? "text-red-500" : ""} />
        </button>

        {/* Hover Quick Add Icon on Image */}
        {!outOfStock && !showCartButton && (
          <button
            onClick={handleQuickAddToCart}
            className="absolute bottom-2 right-2 p-2 bg-primary hover:bg-primary/95 text-white rounded-full z-20 shadow-md opacity-0 group-hover:opacity-100 transition-opacity duration-200"
            title="Ajouter au panier rapide"
          >
            {added ? <Check size={14} strokeWidth={3} className="text-white shrink-0" /> : <ShoppingCart size={14} strokeWidth={2.5} className="text-white shrink-0" />}
          </button>
        )}
      </div>

      <div className="p-2 sm:p-2.5 flex flex-col flex-1 gap-0.5 sm:gap-1 relative">
        <div className="flex items-center flex-wrap content-start gap-1 mb-0.5 min-h-[14px]">
            {product.category && (
                <span className={`text-[7.5px] sm:text-[8.5px] font-bold tracking-wider px-1.5 py-0.5 rounded-full border flex items-center gap-0.5 shrink-0 ${theme.tagColor}`}>
                    <theme.icon size={8} className="shrink-0" />
                    <span>{theme.label}</span>
                </span>
            )}

            {isFlash && !outOfStock && (
                product.boost_end_date ? (
                    <CardCountdown targetDate={product.boost_end_date} />
                ) : (
                    <span className="bg-red-500 text-white text-[7.5px] sm:text-[8px] font-extrabold px-1.5 py-0.5 rounded-full flex items-center gap-0.5 uppercase tracking-wider shrink-0 shadow-sm leading-none">
                        <Zap size={7} fill="currentColor"/> FLASH
                    </span>
                )
            )}
            
            {discountPercentage > 0 && !outOfStock && (
                <span className="text-red-600 dark:text-red-400 text-[8px] sm:text-[9px] font-black bg-red-50 dark:bg-red-500/10 px-1.5 py-0.5 rounded-full border border-red-100 dark:border-red-500/20 leading-none shadow-sm">
                    -{discountPercentage}%
                </span>
            )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-x-1 gap-y-0.5 mb-1">
           <div className="flex items-center gap-0.5 sm:gap-1 min-w-0">
              <Store size={9} className="text-zinc-400 shrink-0"/>
              <span className="text-[9px] sm:text-[10px] text-zinc-500 dark:text-zinc-400 truncate font-semibold hover:text-primary transition-colors leading-none">{product.shop_name || "Boutique"}</span>
              {config?.verifiedBadge !== false && product.shop_is_verified && (
                  <BadgeCheck size={11} className="text-white shrink-0" fill="#2563EB" />
              )}
           </div>
           
           <div className="flex items-center gap-0.5 bg-amber-50 dark:bg-amber-500/10 border border-amber-100/50 dark:border-amber-500/20 px-1.5 py-0.5 rounded-full text-[7px] sm:text-[8px] font-bold text-amber-700 dark:text-amber-400 shrink-0 whitespace-nowrap leading-none">
               <Flame className="w-[7px] h-[7px] text-amber-500" fill="currentColor" />
               <span>{product.sales > 0 ? `${product.sales} vendus` : 'Nouveau'}</span>
           </div>
        </div>

        <h3 className="text-xs sm:text-[13px] font-bold text-zinc-900 dark:text-white truncate leading-tight mb-0.5 group-hover:text-primary transition-colors" title={product.name}>
             {product.name}
        </h3>

        <div className="flex items-baseline gap-1 mb-0.5 mt-0.5">
            <span className="text-sm sm:text-base font-black text-zinc-900 dark:text-white leading-none tracking-tight">
                {price.toLocaleString()} <span className="text-[10px] font-bold text-primary">F</span>
            </span>
            {oldPrice && (
                <span className="text-[9px] sm:text-[10px] text-zinc-400 line-through font-medium">
                    {oldPrice.toLocaleString()} F
                </span>
            )}
        </div>

        {/* Bottom line: Star Ratings & 24h Shipping */}
        <div className="flex flex-wrap items-center justify-between gap-x-1 gap-y-1 mb-1 mt-auto pt-1 border-t border-gray-100/80 dark:border-zinc-800/40">
            <div className="flex items-center gap-0.5 shrink-0">
                <div className="flex text-yellow-400">
                    {[1,2,3,4,5].map(i => <Star key={i} size={8} fill="currentColor" strokeWidth={0}/>)}
                </div>
                <span className="text-[8px] text-zinc-400 dark:text-zinc-500 font-bold ml-0.5">({product.reviews_count || 0})</span>
            </div>

            <div className="flex items-center justify-between gap-1.5 min-w-0">
                <span className="text-[7.5px] sm:text-[8px] text-emerald-600 dark:text-emerald-400 font-black uppercase tracking-tight bg-emerald-50 dark:bg-emerald-500/10 px-1 py-0.5 rounded-md truncate max-w-[70px] sm:max-w-none" title="Livraison 24h">
                    Livraison 24h
                </span>
                <span className="flex items-center gap-0.5 text-[8px] text-zinc-400 dark:text-zinc-500 font-medium shrink-0">
                    👁 {product.views ?? 0}
                </span>
            </div>
        </div>

        {showCartButton && (
          <button
            onClick={handleQuickAddToCart}
            disabled={outOfStock}
            className={`w-full py-1.5 px-3 rounded-xl shadow-sm flex items-center justify-center gap-1.5 text-white text-xs font-black transition-colors ${
              outOfStock 
                ? 'bg-zinc-100 dark:bg-zinc-800 text-zinc-400 dark:text-zinc-600 cursor-not-allowed shadow-none'
                : added
                  ? 'bg-emerald-500 text-white'
                  : 'bg-primary hover:bg-primary/95 text-white'
            }`}
            title="Ajouter au panier"
          >
            {outOfStock ? <AlertTriangle size={13} strokeWidth={2.5}/> : added ? <Check size={13} strokeWidth={3}/> : <ShoppingCart size={13} strokeWidth={2.5} />}
            <span>{outOfStock ? 'Rupture' : added ? 'Ajouté !' : 'Ajouter au panier'}</span>
          </button>
        )}

        {showBuyButton && !showCartButton && !outOfStock && (
          <button
            onClick={handleBuyNow}
            className="w-full mt-2 py-2 px-3.5 rounded-xl text-[10.5px] font-extrabold uppercase tracking-widest text-[#0a1a2f] bg-zinc-50 border border-zinc-200/60 hover:border-transparent hover:bg-primary hover:text-white dark:text-white dark:bg-zinc-800/60 dark:border-zinc-700/50 dark:hover:bg-primary dark:hover:text-white dark:hover:border-transparent transition-all duration-300 ease-out transform active:scale-95 flex items-center justify-center gap-1.5 shadow-sm hover:shadow-lg hover:shadow-primary/10 group/btn"
          >
            <span>Acheter</span>
            <ArrowRight size={12} className="transition-transform duration-300 ease-out group-hover/btn:translate-x-1 shrink-0" />
          </button>
        )}
      </div>
    </Link>
  );
});

export const ShopCard = memo(({ shop }: { shop: Shop }) => {
  const { config } = usePlatformConfig();
  return (
    <div className="bg-white dark:bg-dark-lighter border border-gray-100 dark:border-gray-800 group transition-all flex flex-col h-full relative overflow-hidden rounded-[2rem] hover:border-primary/30">
      <div className="h-28 bg-[#f5f5f5] dark:bg-gray-800 relative overflow-hidden">
        <img src={getOptimizedImageUrl(shop.banner || '', 600)} className="w-full h-full object-cover opacity-60 group-hover:scale-110 transition-transform duration-700" alt={shop.name} />
        <div className="absolute inset-0 bg-gradient-to-t from-white dark:from-dark-lighter to-transparent"></div>
        {config?.verifiedBadge !== false && shop.is_verified && <div className="absolute top-3 right-3 z-20"><div className="bg-blue-600 text-white px-3 py-1 rounded-full font-black text-[9px] uppercase tracking-widest flex items-center gap-1 animate-fade-in border border-white"><BadgeCheck size={12} fill="#2563EB" className="text-white"/> VÉRIFIÉ</div></div>}
      </div>
      <div className="px-5 pb-5 -mt-8 relative z-10 flex flex-col flex-1">
        <div className="w-16 h-16 border-4 border-white dark:border-dark-lighter bg-white rounded-2xl overflow-hidden mb-3 transition-transform group-hover:scale-105 shadow-md flex items-center justify-center p-1">
            <img src={getOptimizedImageUrl(shop.logo || '', 200)} className="w-full h-full object-contain" alt={shop.name} />
        </div>
        <h3 className="font-black text-lg text-gray-900 dark:text-white mb-1 flex items-center gap-1 uppercase italic tracking-tighter">{shop.name}{config?.verifiedBadge !== false && shop.is_verified && <BadgeCheck size={16} fill="#2563EB" className="text-white" />}</h3>
        <p className="text-[10px] text-gray-500 dark:text-gray-400 mb-4 line-clamp-2 opacity-80 leading-relaxed italic">{shop.description || "Découvrez nos produits exclusifs."}</p>
        <Link to={`/shops/${shop.id}`} className="mt-auto block text-center py-3 bg-gray-900 dark:bg-white text-white dark:text-black text-[9px] font-black uppercase tracking-[0.2em] hover:bg-primary transition-all rounded-xl active:scale-95">VISITER</Link>
      </div>
    </div>
  );
});

export const ReviewSection: React.FC<{ reviews: Review[], productId: string, onReviewAdded?: () => void }> = ({ reviews, productId, onReviewAdded }) => {
  const { user } = useAuth();
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [rating, setRating] = useState(5);
  const [hoverRating, setHoverRating] = useState(0);
  const [comment, setComment] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [filter, setFilter] = useState<number | null>(null);
  
  const [reviewImages, setReviewImages] = useState<File[]>([]);
  const [previews, setPreviews] = useState<string[]>([]);
  const [uiToast, setUiToast] = useState<{msg:string,type:string}|null>(null);
  const showToast = (msg: string, type = 'success') => { setUiToast({msg, type}); setTimeout(() => setUiToast(null), 3000); };
  const fileInputRef = useRef<HTMLInputElement>(null);

  const filteredReviews = useMemo(() => {
    if (!filter) return reviews;
    return reviews.filter(r => r.rating === filter);
  }, [reviews, filter]);

  const stats = useMemo(() => {
    if (reviews.length === 0) return { avg: 5.0, count: 0, breakdown: [0, 0, 0, 0, 0] };
    const avg = reviews.reduce((acc, r) => acc + r.rating, 0) / reviews.length;
    const breakdown = [5, 4, 3, 2, 1].map(star => {
      const count = reviews.filter(r => r.rating === star).length;
      return Math.round((count / reviews.length) * 100);
    });
    return { avg: avg.toFixed(1), count: reviews.length, breakdown };
  }, [reviews]);

  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
        const filesArray = Array.from(e.target.files) as File[];
        setReviewImages(prev => [...prev, ...filesArray]);
        
        const newPreviews = filesArray.map(file => URL.createObjectURL(file));
        setPreviews(prev => [...prev, ...newPreviews]);
    }
  };

  const removeImage = (index: number) => {
    setReviewImages(prev => prev.filter((_, i) => i !== index));
    setPreviews(prev => prev.filter((_, i) => i !== index));
  };

  const uploadImages = async () => {
    const urls: string[] = [];
    for (const file of reviewImages) {
        const fileName = `reviews/${user?.id}_${Date.now()}_${Math.random().toString(36).substring(7)}.${file.name.split('.').pop()}`;
        const { error } = await supabase.storage.from('products').upload(fileName, file);
        if (!error) {
            const { data } = supabase.storage.from('products').getPublicUrl(fileName);
            urls.push(data.publicUrl);
        }
    }
    return urls;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return showToast("Veuillez vous connecter.");
    if (!comment.trim()) return showToast("Commentaire vide.");
    setIsSubmitting(true);
    try {
      const uploadedUrls = await uploadImages();

      const payload = {
        user_id: user.id,
        user_name: user.user_metadata?.full_name || "Client Maliba",
        user_avatar: user.user_metadata?.avatar_url || "",
        product_id: productId,
        rating: rating,
        comment: comment,
        status: 'approved',
        images: uploadedUrls
      };
      let { error } = await supabase.from('reviews').insert([payload]);
      if (error) throw error;
      setComment(""); setRating(5); setReviewImages([]); setPreviews([]); setIsFormOpen(false);
      if (onReviewAdded) onReviewAdded();
    } catch (err) { showToast(`Erreur : ${err.message}`); } finally { setIsSubmitting(false); }
  };

  return (
    <div className="space-y-8 py-4">
      <div className="grid lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-4 bg-white dark:bg-[#0a0a0a] p-6 rounded-[2rem] border border-gray-100 dark:border-gray-800 shadow-sm text-center">
              <p className="text-[9px] font-black text-gray-400 uppercase tracking-[0.2em] mb-3">Note globale</p>
              <div className="flex flex-col items-center">
                  <span className="text-6xl font-black text-gray-900 dark:text-white tracking-tighter leading-none">{stats.avg}</span>
                  <div className="flex text-yellow-400 gap-1 my-3">
                      {[1,2,3,4,5].map(i => <Star key={i} size={16} fill={i <= Math.round(Number(stats.avg)) ? "currentColor" : "none"} className={i > Math.round(Number(stats.avg)) ? "text-gray-100 dark:text-gray-800" : ""} />)}
                  </div>
                  <p className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">{stats.count} avis vérifiés</p>
                  <p className="mt-4 text-[9px] text-gray-400 uppercase tracking-widest leading-relaxed px-4">Seuls les clients ayant acheté ce produit peuvent laisser un avis via leurs commandes.</p>
              </div>
          </div>
          <div className="lg:col-span-8 bg-gray-50/50 dark:bg-white/5 p-6 rounded-[2rem] border border-gray-100 dark:border-white/5">
              <h3 className="text-[9px] font-black text-gray-400 uppercase tracking-[0.2em] mb-4">Répartition</h3>
              <div className="space-y-3">
                  {[5,4,3,2,1].map((star, i) => {
                      const pct = stats.breakdown[i];
                      return (
                          <button key={star} onClick={() => setFilter(filter === star ? null : star)} className={`w-full group flex items-center gap-3 transition-all ${filter && filter !== star ? 'opacity-30 grayscale' : ''}`}>
                              <span className="text-[10px] font-black text-gray-900 dark:text-white w-3">{star}</span>
                              <Star size={10} fill="currentColor" className="text-yellow-400" />
                              <div className="flex-1 h-2 bg-gray-200 dark:bg-gray-800 rounded-full overflow-hidden relative shadow-inner">
                                  <div className="absolute inset-y-0 left-0 bg-yellow-400 rounded-full transition-all duration-1000 ease-out" style={{ width: `${pct}%` }}></div>
                              </div>
                              <span className="text-[9px] font-black text-gray-400 w-6 text-right group-hover:text-primary">{pct}%</span>
                          </button>
                      );
                  })}
              </div>
          </div>
      </div>
      
      <div className="space-y-6 mt-8 bg-white dark:bg-white/5 p-6 rounded-[2rem] border border-gray-100 dark:border-gray-800">
          <h3 className="font-black text-sm text-gray-900 dark:text-white border-b border-gray-100 dark:border-gray-800 pb-3 flex items-center gap-2">
            <MessageSquare size={16} className="text-primary"/> Commentaires ({filteredReviews.length})
          </h3>
          <div className="space-y-5">
            {filteredReviews.length > 0 ? (
                filteredReviews.map((review) => (
                    <div key={review.id} className="border-b border-gray-100 dark:border-gray-800 pb-5 last:border-0 last:pb-0 flex gap-3 animate-fade-in">
                        <div className="shrink-0">
                            {review.userAvatar ? (
                                <img src={review.userAvatar} className="w-8 h-8 rounded-full object-cover border border-gray-100" alt={review.userName}/>
                            ) : (
                                <div className="w-8 h-8 rounded-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center text-gray-500 font-bold text-xs">
                                    {review.userName?.charAt(0) || 'U'}
                                </div>
                            )}
                        </div>
                        <div className="flex-1 space-y-1">
                            <div className="flex items-center justify-between">
                                <h4 className="font-bold text-xs text-gray-900 dark:text-white">{review.userName}</h4>
                                <span className="text-[9px] text-gray-400">{review.date}</span>
                            </div>
                            <div className="flex text-yellow-400 mb-1">
                                {[1,2,3,4,5].map(i => <Star key={i} size={8} fill={i <= review.rating ? "currentColor" : "none"} className={i > review.rating ? "text-gray-300" : ""}/>)}
                            </div>
                            <p className="text-[11px] text-gray-600 dark:text-gray-300 leading-relaxed bg-gray-50 dark:bg-black/20 p-2.5 rounded-lg rounded-tl-none">
                                {review.comment}
                            </p>
                            
                            {review.images && Array.isArray(review.images) && review.images.length > 0 && (
                                <div className="flex gap-2 mt-2 overflow-x-auto pb-1">
                                    {review.images.map((img: string, idx: number) => (
                                        <div key={idx} className="w-16 h-16 rounded-lg overflow-hidden border border-gray-100 dark:border-gray-700 cursor-pointer hover:opacity-80 transition" onClick={() => window.open(img, '_blank')}>
                                            <img src={getOptimizedImageUrl(img, 200)} className="w-full h-full object-cover" />
                                        </div>
                                    ))}
                                </div>
                            )}
                            
                            {review.reply && (
                                <div className="mt-2 ml-3 bg-blue-50/50 dark:bg-blue-900/10 p-2.5 rounded-lg border-l-2 border-blue-500">
                                    <p className="text-[9px] font-black uppercase text-blue-800 dark:text-blue-300 mb-0.5 flex items-center gap-1">
                                        <Store size={8}/> Réponse
                                    </p>
                                    <p className="text-[10px] text-blue-700 dark:text-blue-400 italic leading-snug">"{review.reply}"</p>
                                </div>
                            )}
                        </div>
                    </div>
                ))
            ) : (
                <div className="text-center py-8 text-gray-400 italic text-xs">
                    Aucun avis pour le moment.
                </div>
            )}
          </div>
      </div>
    {uiToast && (
        <div className={`fixed bottom-[calc(80px+env(safe-area-inset-bottom))] sm:bottom-4 right-4 z-50 px-4 py-3 rounded-xl text-white text-sm shadow-lg ${uiToast.type === 'error' ? 'bg-red-500' : 'bg-green-500'}`}>
            {uiToast.msg}
        </div>
    )}
    </div>
  );
};
