
import React, { useState, useEffect, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { useAffiliateTracking } from '../hooks/useAffiliateTracking';
import { 
  Trash2, ArrowRight, CheckCircle, Loader, X, MapPin, CreditCard as CreditCardIcon, 
  Lock, Banknote, Minus, Plus, ShoppingCart, ChevronDown, Smartphone, Truck, Check, 
  Clock, ShieldCheck, ChevronLeft, ChevronRight, Package, Info, AlertCircle,
  CreditCard, Wallet, Apple, CreditCard as CardIcon, Shield, Search, Copy,
  Sun, Sunset, Briefcase, Calendar, Tag, ArrowLeft
} from 'lucide-react';
import { Product, Coupon, Address } from '../types';
import { useAuth } from '../contexts/AuthContext';
import { supabase, getOptimizedImageUrl } from '../lib/supabaseClient';
import confetti from 'canvas-confetti';
import { ProductCard } from '../components/UI';
import { REGIONS_SENEGAL } from '../constants';

const CART_STORAGE_KEY = 'maliba_cart';

  const showToast = (msg: string, _type = 'success') => {
    const el = document.createElement('div');
    el.style.cssText = 'position:fixed;bottom:1rem;right:1rem;z-index:9999;padding:.75rem 1rem;border-radius:.75rem;background:#22c55e;color:white;font-size:.875rem;box-shadow:0 4px 6px rgba(0,0,0,.15)';
    el.textContent = msg;
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 3000);
  };
const RecommendationSection = ({ title, products, bgColor = "bg-white" }: { title: string, products: Product[], bgColor?: string }) => { const scrollRef = React.useRef<HTMLDivElement>(null); const scroll = (direction: 'left' | 'right') => { if (scrollRef.current) { const scrollAmount = 400; scrollRef.current.scrollBy({ left: direction === 'left' ? -scrollAmount : scrollAmount, behavior: 'smooth' }); } }; if (!products || products.length === 0) return null; return ( <div className={`py-6 px-6 ${bgColor} dark:bg-dark-lighter rounded-[2rem] border border-gray-100 dark:border-gray-800 shadow-sm relative group`}> <div className="flex justify-between items-center mb-4 px-2"> <h3 className="font-black text-lg text-gray-900 dark:text-white uppercase italic tracking-tighter">{title}</h3> <div className="flex gap-2"> <button onClick={() => scroll('left')} className="p-1.5 bg-gray-100 dark:bg-gray-800 rounded-full hover:bg-gray-200 dark:hover:bg-gray-700 transition"><ChevronLeft size={16}/></button> <button onClick={() => scroll('right')} className="p-1.5 bg-gray-100 dark:bg-gray-800 rounded-full hover:bg-gray-200 dark:hover:bg-gray-700 transition"><ChevronRight size={16}/></button> </div> </div> <div ref={scrollRef} className="flex gap-4 overflow-x-auto no-scrollbar pb-4 snap-x snap-mandatory"> {products.map(product => ( <div key={product.id} className="min-w-[160px] max-w-[160px] snap-start"> <ProductCard product={product} /> </div> ))} </div> </div> ); };
const DeliverySlotPicker = ({ selectedSlot, onSelect }: { selectedSlot: string, onSelect: (id: string) => void }) => { const slots = [ { id: 'morning', label: 'Matin', time: '8h - 12h', icon: <Sun size={16}/> }, { id: 'afternoon', label: 'Après-midi', time: '14h - 18h', icon: <Sunset size={16}/> }, { id: 'office', label: 'Bureau', time: '9h - 17h', icon: <Briefcase size={16}/> }, ]; return ( <div className="space-y-3"> <div className="flex items-center gap-2 mb-2"> <Calendar size={14} className="text-primary" /> <span className="text-[10px] font-black uppercase tracking-widest text-gray-400">Moment de réception</span> </div> <div className="grid grid-cols-1 sm:grid-cols-3 gap-2"> {slots.map((slot) => ( <button key={slot.id} type="button" onClick={() => onSelect(slot.id)} className={`flex items-center gap-3 p-3 rounded-2xl border-2 transition-all text-left group ${ selectedSlot === slot.id ? 'border-primary bg-primary/5' : 'border-gray-50 dark:border-gray-800 bg-white dark:bg-dark-lighter hover:border-gray-100' }`} > <div className={`p-2 rounded-xl transition-transform shrink-0 ${ selectedSlot === slot.id ? 'bg-primary text-white' : 'bg-gray-100 dark:bg-gray-800 text-gray-400' }`}> {slot.icon} </div> <div className="min-w-0"> <p className={`text-[10px] font-black uppercase tracking-tighter leading-none ${selectedSlot === slot.id ? 'text-primary' : 'text-gray-900 dark:text-white'}`}> {slot.label} </p> <p className="text-[10px] font-bold text-gray-400 mt-0.5">{slot.time}</p> </div> </button> ))} </div> </div> ); };
const DeliveryEstimation = ({ city }: { city: string }) => { const [timeLeft, setTimeLeft] = useState({ h: 0, m: 0, s: 0 }); const [isNextDay, setIsNextDay] = useState(false); useEffect(() => { const timer = setInterval(() => { const now = new Date(); const currentHour = now.getHours(); let deadline = new Date(); if (currentHour < 14) { deadline.setHours(14, 0, 0, 0); setIsNextDay(false); } else { deadline.setHours(24, 0, 0, 0); setIsNextDay(true); } const diff = deadline.getTime() - now.getTime(); if (diff > 0) { setTimeLeft({ h: Math.floor((diff / (1000 * 60 * 60)) % 24), m: Math.floor((diff / 1000 / 60) % 60), s: Math.floor((diff / 1000) % 60) }); } }, 1000); return () => clearInterval(timer); }, []); return ( <div className="mb-6 p-4 bg-blue-50/50 dark:bg-blue-900/10 border border-blue-100 dark:border-blue-900/30 rounded-3xl flex items-center gap-4 animate-fade-in"> <div className="w-10 h-10 bg-white dark:bg-blue-900/20 rounded-xl flex items-center justify-center text-primary shrink-0 shadow-sm"> <Clock size={20} className="animate-pulse" /> </div> <div className="flex-1"> <h4 className="text-xs font-bold text-gray-900 dark:text-white leading-tight"> Livraison {isNextDay ? 'Demain' : 'Aujourd\'hui'} </h4> <div className="flex items-center gap-2 mt-1"> <span className="text-[10px] font-mono font-black text-primary"> {timeLeft.h}h {timeLeft.m}m restants </span> </div> </div> </div> ); };

// PaymentGatewayModal supprimé car non utilisé pour le moment (Paiement uniquement à la livraison)

import { usePlatformConfig } from '@/contexts/PlatformConfigContext';

const OrderSummary = ({ cartItems, subtotal, delivery, total, isCheckoutStep = false }: any) => {
  const isFree = delivery === 0;

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white dark:bg-dark-lighter rounded-3xl sm:rounded-[2.5rem] border border-gray-100 dark:border-white/5 overflow-hidden shadow-sm sticky sm:top-24 w-full"
    >
      <div className="p-4 sm:p-6 md:p-8">
        <h3 className="font-black text-lg sm:text-xl mb-4 sm:mb-6 text-gray-900 dark:text-white uppercase italic tracking-tighter flex items-center gap-3">
          <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary shrink-0">
            <ShoppingCart size={18} />
          </div>
          Résumé de commande
        </h3>

        {/* Product Cards in Summary */}
        <div className="space-y-3 sm:space-y-4 mb-6 sm:mb-8 max-h-[300px] sm:max-h-[350px] overflow-y-auto no-scrollbar pr-1">
          {(cartItems || []).map((item: unknown, idx: number) => (
            <motion.div 
              key={`${item.id}-${idx}`}
              whileHover={{ x: 5 }}
              className="group flex gap-3 sm:gap-4 p-2.5 sm:p-3 rounded-2xl bg-white dark:bg-black/20 border border-gray-50 dark:border-white/5 shadow-sm hover:border-primary/20 transition-all"
            >
              <div className="w-12 h-12 sm:w-16 sm:h-16 rounded-xl bg-gray-50 dark:bg-white/5 p-1 flex-shrink-0 flex items-center justify-center border border-gray-100 dark:border-white/5">
                <img src={getOptimizedImageUrl(item.image, 100)} className="w-full h-full object-contain" alt={item.name} />
              </div>
              <div className="flex-1 min-w-0 flex flex-col justify-center overflow-hidden">
                <p className="font-black text-gray-900 dark:text-white text-[9px] sm:text-[11px] truncate uppercase tracking-tighter mb-1">{item.name}</p>
                {item.stock !== undefined && item.qty > item.stock && (
                  <p className="text-[9px] text-red-500 font-bold mb-1 max-w-full truncate flex items-center gap-1">
                    <AlertCircle size={10} />
                    {item.stock > 0 ? `Stock: ${item.stock}` : 'Rupture'}
                  </p>
                )}
                <div className="flex items-center justify-between">
                  <div className="text-[9px] sm:text-[10px] font-bold text-gray-400">
                    <span className="text-gray-900 dark:text-gray-300 font-black">{item.qty}</span> x {item.price.toLocaleString()} F
                  </div>
                  <div className="text-[10px] sm:text-[11px] font-black text-primary">{(item.price * item.qty).toLocaleString()} F</div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Totals */}
        <div className="space-y-3 sm:space-y-4 pt-5 sm:pt-6 border-t border-gray-100 dark:border-white/5">
          <div className="flex justify-between items-center text-[10px] sm:text-[11px] font-bold text-gray-400 uppercase tracking-widest px-1 sm:px-2">
            <span>Sous-total</span>
            <span className="text-gray-900 dark:text-white">{(subtotal || 0).toLocaleString()} F</span>
          </div>
          <div className="flex justify-between items-center text-[10px] sm:text-[11px] font-bold text-gray-400 uppercase tracking-widest px-1 sm:px-2">
            <span>Livraison</span>
            <span className={isFree ? 'text-green-500 font-black' : 'text-gray-900 dark:text-white'}>
              {isFree ? 'OFFERTE' : `${(delivery || 0).toLocaleString()} F`}
            </span>
          </div>
          
          <div className="relative mt-6 sm:mt-8 group">
            <div className="absolute -inset-1 bg-gradient-to-r from-primary to-secondary rounded-[1.6rem] sm:rounded-[2.2rem] blur opacity-10 group-hover:opacity-20 transition duration-1000"></div>
            <div className="relative flex justify-between items-center p-4 sm:p-6 bg-primary rounded-[1.5rem] sm:rounded-[2rem] border border-white/10 shadow-lg overflow-hidden">
              <div className="flex flex-col min-w-0 pr-2">
                <span className="text-[8px] sm:text-[9px] font-black text-white/70 uppercase tracking-[0.2em] mb-1">Total à payer</span>
                <span className="text-xl sm:text-2xl font-black text-white tracking-tighter truncate">{(total || 0).toLocaleString()} <span className="text-[10px] sm:text-xs ml-0.5 text-white/80">F</span></span>
              </div>
              <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-white/20 flex shrink-0 items-center justify-center text-white">
                <Lock size={16} className="sm:w-5 sm:h-5" />
              </div>
            </div>
          </div>
        </div>
        
        {/* Trust Batch */}
        <div className="mt-6 sm:mt-8 flex items-center justify-center gap-2 sm:gap-3 opacity-30">
           <Shield size={14} className="text-gray-400 sm:w-4 sm:h-4" />
           <span className="text-[8px] sm:text-[9px] font-black uppercase tracking-[0.2em] sm:tracking-[0.3em] text-gray-500">Paiement 100% Sécurisé</span>
        </div>
      </div>
    </motion.div>
  );
};

import { useLiveProducts } from '../hooks/useLiveProducts';

export const Cart: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [items, setItems] = useState<(Product & { qty: number, selectedSize?: string, selectedVariant?: string })[]>(() => {
    try {
      const saved = localStorage.getItem(CART_STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch (e) {
      return [];
    }
  });

  const [recommendations, setRecommendations] = useState<{ recents: Product[], alsoViewed: Product[], promos: Product[] }>({
    recents: [],
    alsoViewed: [],
    promos: []
  });

  // Real-time sync for recommendations
  useLiveProducts(recommendations.recents, (newRecents) => setRecommendations(prev => ({ ...prev, recents: typeof newRecents === 'function' ? newRecents(prev.recents) : newRecents })));
  useLiveProducts(recommendations.alsoViewed, (newAlso) => setRecommendations(prev => ({ ...prev, alsoViewed: typeof newAlso === 'function' ? newAlso(prev.alsoViewed) : newAlso })));
  useLiveProducts(recommendations.promos, (newPromos) => setRecommendations(prev => ({ ...prev, promos: typeof newPromos === 'function' ? newPromos(prev.promos) : newPromos })));

  useEffect(() => {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items || []));
    window.dispatchEvent(new CustomEvent('cart_updated'));
  }, [items]);

  useEffect(() => {
    const fetchRecs = async () => {
      try {
        const { data: recents } = await supabase.from('products').select('*').eq('status', 'active').order('created_at', { ascending: false }).limit(10);
        const { data: promos } = await supabase.from('products').select('*').gt('discount_price', 0).eq('status', 'active').limit(10);
        
        let alsoViewedData: any[] = [];
        if (items.length > 0) {
          const firstItem = items[0];
          if (firstItem.category) {
            const { data: related } = await supabase.from('products').select('*').eq('category', firstItem.category).eq('status', 'active').neq('id', firstItem.id).limit(10);
            alsoViewedData = related || [];
          }
        } else {
          const { data: popular } = await supabase.from('products').select('*').eq('status', 'active').order('sales', { ascending: false }).limit(10);
          alsoViewedData = popular || [];
        }

        setRecommendations({
          recents: (recents || []).map((p: unknown) => ({ ...p, discountPrice: p.discount_price })),
          promos: (promos || []).map((p: unknown) => ({ ...p, discountPrice: p.discount_price })),
          alsoViewed: (alsoViewedData || []).map((p: unknown) => ({ ...p, discountPrice: p.discount_price }))
        });
      } catch (e) {
        console.error("Error fetching recommendations", e);
      }
    };
    fetchRecs();
  }, [items.length]);

  const { config } = usePlatformConfig();

  const regionToUse = localStorage.getItem('maliba_delivery_region') || 'Dakar';
  const getShippingCost = (region: string) => {
    return region === 'Dakar' ? (config?.deliveryDakarFee ?? 1000) : (config?.deliveryRegionsFee ?? 2500);
  };

  const subtotal = useMemo(() => (items || []).reduce((acc, item) => acc + (item.price * item.qty), 0), [items]);
  const delivery = useMemo(() => {
    const vendors = new Set((items || []).map(item => item.shop_id || item.vendor_id || item.id));
    return vendors.size * getShippingCost(regionToUse);
  }, [items, regionToUse, config]);
  const total = subtotal + delivery;

  const updateQty = (id: string, delta: number, variant?: string, size?: string) => {
    setItems((prev) => prev.map(item => 
      (item.id === id && item.selectedVariant === variant && item.selectedSize === size) 
        ? { ...item, qty: Math.max(1, item.qty + delta) } 
        : item
    ));
  };

  const removeItem = (id: string, variant?: string, size?: string) => {
    setItems((prev) => prev.filter(i => 
      !(i.id === id && i.selectedVariant === variant && i.selectedSize === size)
    ));
  };

  const [showClearConfirm, setShowClearConfirm] = useState(false);

  const clearCart = () => {
    setItems([]);
    setShowClearConfirm(false);
  };

  return (
    <div className="min-h-screen bg-[#faf9f6] dark:bg-[#0a0a0a] pt-8 pb-10">
      <div className="max-w-[1280px] mx-auto px-2.5 sm:px-4 md:px-6">
        <div className="mb-4">
          <button
            onClick={() => navigate('/')}
            className="inline-flex items-center gap-2 px-4 py-2 bg-white dark:bg-dark-lighter border border-gray-100 dark:border-white/5 rounded-2xl text-xs font-black uppercase text-gray-500 hover:text-primary transition-all duration-300 shadow-sm"
          >
            <ArrowLeft size={14} strokeWidth={3} /> Continuer mes achats
          </button>
        </div>
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-6">
          <div className="space-y-4">
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-primary/10 rounded-full">
              <span className="w-2 h-2 rounded-full bg-primary animate-pulse" />
              <span className="text-[9px] font-black uppercase tracking-widest text-primary">Votre Sélection</span>
            </div>
            <h1 className="font-display font-black text-4xl md:text-5xl text-gray-900 dark:text-white uppercase italic tracking-tighter leading-none">
              Panier <span className="text-primary">MALIBA</span>
            </h1>
          </div>
          
          <div className="flex flex-col sm:flex-row items-end sm:items-center gap-4">
            <div className="hidden sm:flex flex-col items-end">
              <span className="text-[10px] font-black uppercase text-gray-400 tracking-widest">Total panier</span>
              <span className="text-xl font-black text-gray-900 dark:text-white">{total.toLocaleString()} F</span>
            </div>
            
            <div className="flex sm:flex-row w-full sm:w-auto items-center gap-2 sm:gap-3">
              <AnimatePresence>
              {items.length > 0 && showClearConfirm && (
                <motion.div initial={{ opacity: 0, w: 0 }} animate={{ opacity: 1, w: "auto" }} exit={{ opacity: 0, w: 0 }} className="flex items-center gap-2 w-full sm:w-auto justify-between sm:justify-start">
                  <button 
                    type="button"
                    onClick={() => setShowClearConfirm(false)}
                    className="flex-1 sm:flex-none text-gray-500 hover:text-gray-700 bg-gray-100 hover:bg-gray-200 dark:bg-white/5 dark:hover:bg-white/10 px-3 py-3 sm:px-4 rounded-xl sm:rounded-2xl font-bold uppercase text-[9px] sm:text-[10px] tracking-widest transition-all text-center"
                  >
                    Annuler
                  </button>
                  <button 
                    type="button"
                    onClick={clearCart}
                    className="flex-1 sm:flex-none text-white bg-red-500 hover:bg-red-600 px-3 py-3 sm:px-4 rounded-xl sm:rounded-2xl font-bold uppercase text-[9px] sm:text-[10px] tracking-widest transition-all shadow-lg shadow-red-500/25 text-center"
                  >
                    Confirmer
                  </button>
                </motion.div>
              )}
              </AnimatePresence>
              {items.length > 0 && !showClearConfirm && (
                <button 
                  type="button"
                  onClick={() => setShowClearConfirm(true)}
                  className="flex-1 sm:flex-none text-red-500 hover:text-red-600 bg-red-50 hover:bg-red-100 dark:bg-red-900/20 dark:hover:bg-red-900/40 px-3 sm:px-4 py-3 sm:py-5 rounded-xl sm:rounded-2xl font-bold uppercase text-[9px] sm:text-[10px] tracking-widest transition-all text-center"
                >
                  Vider le panier
                </button>
              )}
              
              <button 
                type="button"
                onClick={() => navigate('/checkout')}
                disabled={items.length === 0}
                className="flex-1 sm:flex-none bg-primary hover:bg-primary/90 text-white px-4 sm:px-8 py-3 sm:py-5 rounded-xl sm:rounded-2xl font-black uppercase text-[10px] tracking-[0.2em] shadow-xl shadow-primary/20 transition-all active:scale-95 disabled:opacity-50 text-center"
              >
                Commander
              </button>
            </div>
          </div>
        </div>

        {(!items || items.length === 0) ? (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center py-24 bg-white dark:bg-dark-lighter rounded-[3rem] border border-gray-100 dark:border-white/5 border-dashed"
          >
            <div className="w-24 h-24 bg-gray-50 dark:bg-white/5 rounded-full flex items-center justify-center mx-auto mb-4 text-gray-200">
              <ShoppingCart size={48} strokeWidth={1.5} />
            </div>
            <h2 className="text-xl font-black text-gray-900 dark:text-white uppercase italic tracking-tighter mb-4">Votre panier fait grise mine</h2>
            <p className="text-gray-400 font-bold uppercase tracking-widest text-[10px] mb-8">Ajoutez des produits pour commencer votre expérience Maliba</p>
            <Link to="/products" className="bg-primary text-white px-12 py-5 rounded-2xl font-black uppercase text-[10px] tracking-[0.2em] shadow-2xl shadow-primary/30 inline-flex items-center gap-3 transition-all hover:scale-105 active:scale-95">
              Découvrir la collection <ArrowRight size={16}/> 
            </Link>
          </motion.div>
        ) : (
          <div className="grid lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-8 space-y-4">
              <AnimatePresence mode="popLayout">
                {items.map((item, idx) => (
                  <motion.div 
                    layout
                    key={`${item.id}-${idx}`}
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95, x: -20 }}
                    transition={{ type: "spring", damping: 20 }}
                    className="group bg-white dark:bg-dark-lighter p-2 sm:p-5 rounded-xl sm:rounded-[2rem] border border-gray-100 dark:border-white/5 flex gap-2.5 sm:gap-6 items-start sm:items-center shadow-sm hover:shadow-xl hover:border-primary/10 transition-all duration-500 relative w-full overflow-hidden box-border"
                  >
                    <div className="relative group/img flex-shrink-0">
                      <div className="absolute inset-0 bg-primary/20 blur-xl rounded-full opacity-0 group-hover/img:opacity-100 transition-opacity duration-500" />
                      <div className="w-[54px] h-[54px] sm:w-24 sm:h-24 rounded-lg bg-gray-50 dark:bg-black/20 p-1 flex items-center justify-center border border-gray-50 dark:border-white/5 overflow-hidden">
                        <img 
                          src={getOptimizedImageUrl(item.image, 300)} 
                          className="w-full h-full object-contain transition-transform duration-500 group-hover:scale-110" 
                          alt={item.name} 
                        />
                      </div>
                    </div>

                    <div className="flex-1 text-left min-w-0 sm:pr-0 w-full overflow-hidden flex flex-col justify-between">
                      <div className="flex items-start justify-between gap-1 w-full relative">
                        <div className="min-w-0 flex-1 overflow-hidden">
                          <div className="flex items-center gap-1 mb-0.5">
                             <span className="text-[8px] sm:text-[9px] font-black uppercase text-primary tracking-widest truncate">{item.category}</span>
                          </div>
                          <h3 className="font-black text-gray-900 dark:text-white uppercase italic tracking-tighter text-[10px] sm:text-lg truncate group-hover:text-primary transition-colors">
                            {item.name}
                          </h3>
                        </div>
                        <button 
                          onClick={() => removeItem(item.id, item.selectedVariant, item.selectedSize)} 
                          className="sm:hidden p-1 text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10 rounded-lg transition-all flex-shrink-0"
                          aria-label="Remove item"
                        >
                          <Trash2 size={12} />
                        </button>
                      </div>

                      <div className="mt-0.5 flex items-center gap-2 sm:gap-4">
                        <span className="text-[10px] sm:text-xl font-black text-gray-900 dark:text-white tracking-tighter truncate">
                          {item.price.toLocaleString()} F
                        </span>
                        {(item as unknown).discountPrice && (
                          <span className="text-[8.5px] sm:text-xs text-red-500 line-through font-bold truncate">
                            {(item as unknown).discountPrice.toLocaleString()} F
                          </span>
                        )}
                      </div>
                      
                      {(item.selectedSize || item.selectedVariant || (item.stock !== undefined && item.qty > item.stock)) && (
                        <div className="mt-1 flex flex-wrap justify-start gap-1 sm:gap-2">
                          {item.stock !== undefined && item.qty > item.stock && (
                            <span className="px-1 py-0.5 bg-red-100 dark:bg-red-900/40 text-red-600 dark:text-red-400 rounded-full text-[7.5px] font-black uppercase tracking-widest flex items-center gap-1">
                              {item.stock > 0 ? `Stock: ${item.stock}` : 'Rupture'}
                            </span>
                          )}
                          {item.selectedSize && (
                            <span className="px-1 py-0.5 bg-gray-100 dark:bg-white/5 rounded-full text-[7.5px] font-black uppercase tracking-widest text-gray-500 truncate max-w-[60px]">
                              Taille: {item.selectedSize}
                            </span>
                          )}
                          {item.selectedVariant && (
                            <span className="px-1 py-0.5 bg-gray-100 dark:bg-white/5 rounded-full text-[7.5px] font-black uppercase tracking-widest text-gray-500 truncate max-w-[70px]">
                              Style: {item.selectedVariant}
                            </span>
                          )}
                        </div>
                      )}

                      <div className="mt-1.5 flex sm:hidden items-center bg-gray-100 dark:bg-black/40 p-0.5 rounded-lg border border-gray-100 dark:border-white/5 w-max">
                        <button 
                          onClick={() => updateQty(item.id, -1, item.selectedVariant, item.selectedSize)} 
                          className="w-5 h-5 flex items-center justify-center hover:bg-white dark:hover:bg-white/10 rounded-[4px] transition-all shadow-sm active:scale-95 dark:text-white"
                        >
                          <Minus size={9}/>
                        </button>
                        <span className="w-5 text-center text-[9px] font-black dark:text-white">{item.qty}</span>
                        <button 
                          onClick={() => updateQty(item.id, 1, item.selectedVariant, item.selectedSize)} 
                          disabled={item.stock !== undefined && item.qty >= item.stock}
                          className="w-5 h-5 flex items-center justify-center hover:bg-white dark:hover:bg-white/10 rounded-[4px] transition-all shadow-sm active:scale-95 dark:text-white disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          <Plus size={9}/>
                        </button>
                      </div>
                    </div>

                    <div className="hidden sm:flex flex-col items-end gap-4 w-auto">
                      <div className="flex items-center bg-gray-100 dark:bg-black/40 p-1.5 rounded-2xl border border-gray-100 dark:border-white/5 justify-start">
                        <button 
                          onClick={() => updateQty(item.id, -1, item.selectedVariant, item.selectedSize)} 
                          className="w-10 h-10 flex items-center justify-center hover:bg-white dark:hover:bg-white/10 rounded-xl transition-all shadow-sm active:scale-95 dark:text-white"
                        >
                          <Minus size={14}/>
                        </button>
                        <span className="w-10 text-center text-sm font-black dark:text-white">{item.qty}</span>
                        <button 
                          onClick={() => updateQty(item.id, 1, item.selectedVariant, item.selectedSize)} 
                          disabled={item.stock !== undefined && item.qty >= item.stock}
                          className="w-10 h-10 flex items-center justify-center hover:bg-white dark:hover:bg-white/10 rounded-xl transition-all shadow-sm active:scale-95 dark:text-white disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          <Plus size={14}/>
                        </button>
                      </div>
                      
                      <button 
                        onClick={() => removeItem(item.id, item.selectedVariant, item.selectedSize)} 
                        className="p-3 text-gray-300 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10 rounded-xl transition-all flex items-center justify-center"
                        title="Retirer l'article"
                      >
                        <Trash2 size={20} />
                      </button>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
              
              <div className="pt-8 border-t border-gray-100 dark:border-white/5 flex flex-col sm:flex-row items-center justify-between gap-6">
                <Link to="/products" className="flex items-center gap-2 text-gray-400 hover:text-primary font-black uppercase tracking-widest text-[10px] transition-colors">
                  <ChevronLeft size={16} /> Continuer mes achats
                </Link>
                <div className="flex items-center gap-6 text-gray-400">
                  <div className="flex items-center gap-2">
                    <ShieldCheck size={16} />
                    <span className="text-[9px] font-black uppercase tracking-widest">Garantie Maliba</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Lock size={16} />
                    <span className="text-[9px] font-black uppercase tracking-widest">Paiement Sécurisé</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="lg:col-span-4 lg:sticky lg:top-24">
              <OrderSummary 
                cartItems={items} 
                subtotal={subtotal} 
                delivery={delivery} 
                total={total} 
              />
              <motion.button 
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => navigate('/checkout')}
                className="w-full mt-6 bg-secondary text-white py-6 rounded-[2rem] font-black uppercase text-[11px] tracking-[0.2em] shadow-xl shadow-secondary/20 hover:bg-sky-600 transition-all flex items-center justify-center gap-3 group"
              >
                Paiement sécurisé
                <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
              </motion.button>
              
              <div className="mt-8 p-6 bg-blue-50 dark:bg-blue-900/10 rounded-3xl border border-blue-100 dark:border-blue-900/30">
                 <div className="flex items-center gap-3 mb-3">
                   <div className="w-8 h-8 rounded-lg bg-blue-500/20 flex items-center justify-center text-blue-600">
                     <Info size={16} />
                   </div>
                   <span className="text-[10px] font-black uppercase text-blue-900 dark:text-blue-300 tracking-widest">Aide au paiement</span>
                 </div>
                 <p className="text-[10px] font-bold text-blue-800/60 dark:text-blue-400 leading-relaxed">
                   Besoin d'aide ? Contactez notre support client 24/7 au <span className="font-black underline">+221 33 000 00 00</span>
                 </p>
              </div>
            </div>
          </div>
        )}

        <div className="mt-12 space-y-8">
          <RecommendationSection title="Vus récemment" products={recommendations.recents} />
          <RecommendationSection title="Articles recommandés" products={recommendations.alsoViewed} bgColor="bg-gray-50/50" />
          <RecommendationSection title="Promotions Flash" products={recommendations.promos} bgColor="bg-primary/5" />
        </div>
      </div>
    </div>
  );
};
export const Checkout: React.FC = () => {
  const { trackConversion } = useAffiliateTracking();
  const [step, setStep] = useState<'info' | 'payment' | 'success'>('info');
  const [loading, setLoading] = useState(false);
  const [orderId, setOrderId] = useState<string | null>(null);
  const [checkoutError, setCheckoutError] = useState<{ message: string; isStockError: boolean } | null>(null);
  const navigate = useNavigate();
  const { user } = useAuth();
  const [cartItems, setCartItems] = useState<(Product & { qty: number, selectedSize?: string, selectedVariant?: string })[]>(() => {
    try {
      const saved = localStorage.getItem(CART_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        return Array.isArray(parsed) ? parsed : [];
      }
    } catch(e) {
      return [];
    }
    return [];
  });
  const [showMobileSummary, setShowMobileSummary] = useState(false);
  const [selectedSlot, setSelectedSlot] = useState('morning');
  const [promoCode, setPromoCode] = useState('');
  const [promoApplied, setPromoApplied] = useState(false);
  const [promoDiscount, setPromoDiscount] = useState(0);
  const [promoError, setPromoError] = useState('');
  const [paymentDetails, setPaymentDetails] = useState({
    phone: '',
    accountName: '',
    cardNumber: '',
    cardExpiry: '',
    cardCvv: '',
    cardName: ''
  });
  const [formData, setFormData] = useState(() => {
    const savedRegion = localStorage.getItem('maliba_delivery_region');
    const regionToUse = savedRegion || 'Dakar';
    return { 
      firstName: user?.user_metadata?.full_name?.split(' ')[0] || '', 
      lastName: user?.user_metadata?.full_name?.split(' ').slice(1).join(' ') || '', 
      address: '', 
      city: regionToUse, 
      phone: user?.user_metadata?.phone || '', 
      paymentMethod: 'wave' 
    };
  });

  // Track if user changes later to sync data
  useEffect(() => {
    if (user) {
      setFormData(prev => ({
        ...prev,
        firstName: prev.firstName || user.user_metadata?.full_name?.split(' ')[0] || '',
        lastName: prev.lastName || user.user_metadata?.full_name?.split(' ').slice(1).join(' ') || '',
        phone: prev.phone || user.user_metadata?.phone || ''
      }));
      setPaymentDetails(prev => ({
        ...prev,
        phone: prev.phone || user.user_metadata?.phone || ''
      }));
    }
  }, [user]);

  useEffect(() => { 
    if (cartItems.length === 0) {
      navigate('/cart');
    }
  }, [cartItems.length, navigate]); 

  const updateQty = (id: string, delta: number, variant?: string, size?: string) => {
    setCartItems((prev) => {
      const next = prev.map(item => 
        (item.id === id && item.selectedVariant === variant && item.selectedSize === size) 
          ? { ...item, qty: Math.max(1, item.qty + delta) } 
          : item
      );
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(next));
      window.dispatchEvent(new CustomEvent('cart_updated'));
      return next;
    });
  };

  const { config } = usePlatformConfig();

  const getShippingCost = (region: string) => {
    return region === 'Dakar' ? (config?.deliveryDakarFee ?? 1000) : (config?.deliveryRegionsFee ?? 2500);
  };

  const subtotal = useMemo(() => (cartItems || []).reduce((acc, item) => acc + (item.price * item.qty), 0), [cartItems]);
  const delivery = useMemo(() => {
    const vendors = new Set((cartItems || []).map(item => item.shop_id || item.vendor_id || item.id));
    return vendors.size * getShippingCost(formData.city);
  }, [cartItems, formData.city, config]);

  const total = Math.max(0, subtotal + delivery - promoDiscount);

  const applyPromo = () => {
    const code = promoCode.trim().toUpperCase();
    const PROMOS: Record<string, number> = { 'MALIBA10': 10, 'MALIBA15': 15, 'BIENVENUE': 20 };
    if (PROMOS[code]) {
      const pct = PROMOS[code];
      setPromoDiscount(Math.round(subtotal * pct / 100));
      setPromoApplied(true);
      setPromoError('');
    } else {
      setPromoError('Code promo invalide');
      setPromoDiscount(0);
      setPromoApplied(false);
    }
  };

  const createOrder = async () => {
    if (!user) {
        showToast("Veuillez vous connecter pour valider votre commande.");
        navigate('/login', { state: { from: '/checkout' } });
        return;
    }
    setLoading(true); 
    try { 
        if (formData.paymentMethod === 'card') {
            if (!paymentDetails.cardNumber || !paymentDetails.cardExpiry || !paymentDetails.cardCvv || !paymentDetails.cardName) {
                showToast("Veuillez remplir tous les champs de la carte bancaire.");
                setLoading(false);
                return;
            }
        } else if (formData.paymentMethod !== 'cash') {
            if (!paymentDetails.phone || !paymentDetails.accountName) {
                showToast(`Veuillez entrer les détails de votre compte ${formData.paymentMethod === 'wave' ? 'Wave' : formData.paymentMethod === 'orange_money' ? 'Orange Money' : 'Free Money'}.`);
                setLoading(false);
                return;
            }
        }

        const productIds = cartItems.map(i => i.id);
        const { data: dbProducts, error: dbError } = await supabase
            .from('products')
            .select('id, shop_id, price, status, name, stock, shops ( owner_id )')
            .in('id', productIds);
        
        if (dbError || !dbProducts) throw new Error("Impossible de vérifier les produits.");

        const insufficientItems: string[] = [];
        const validItems = cartItems.map(item => {
            const fresh = dbProducts.find(p => p.id === item.id);
            if (!fresh || !fresh.shop_id) return null;
            if (fresh.stock !== undefined && fresh.stock !== null && fresh.stock < item.qty) {
                insufficientItems.push(`${fresh.name || item.name} (Max: ${fresh.stock})`);
            }
            const shopData: unknown = fresh.shops;
            const ownerId = Array.isArray(shopData) ? shopData[0]?.owner_id : shopData?.owner_id;
            return { ...item, shop_id: fresh.shop_id, price: fresh.price, vendor_id: ownerId };
        }).filter(i => i !== null) as (Product & { qty: number; selectedSize?: string; selectedVariant?: string; vendor_id?: string })[];

        if (insufficientItems.length > 0) {
            throw new Error(`STOCKS_INSUFFICIENTS:${insufficientItems.join(", ")}`);
        }

        if (validItems.length === 0) throw new Error("Panier invalide.");
        
        const rpcItems = validItems.map(item => ({
            id: item.id,
            qty: item.qty,
            selectedSize: item.selectedSize || null,
            selectedVariant: item.selectedVariant || null
        }));

        const { data: rpcResult, error: rpcError } = await supabase.rpc('validate_and_create_order', {
            p_items: rpcItems,
            p_promo_code: promoCode || null,
            p_delivery_fee: delivery,
            p_customer_name: `${formData.firstName || ''} ${formData.lastName || ''}`.trim() || 'Client Anonyme',
            p_customer_email: user.email || 'client@maliba.sn',
            p_shipping_address: `${formData.address || 'Adresse non fournie'}, ${formData.city || 'Dakar'}, ${formData.phone || ''}`,
            p_payment_method: formData.paymentMethod || 'wave',
            p_notes: `Créneau choisi: ${selectedSlot?.toUpperCase() || 'MATIN'} | Paiement: ${formData.paymentMethod === 'card' ? `Carte (Titulaire: ${paymentDetails.cardName}, Num: ${paymentDetails.cardNumber.slice(-4)})` : formData.paymentMethod !== 'cash' ? `Compte (${paymentDetails.accountName}, Tel: ${paymentDetails.phone})` : 'Espèce'}`
        });

        if (rpcError) throw rpcError;
        
        const checkoutGroupId = rpcResult?.checkout_group_id;
        
        setOrderId(checkoutGroupId);
        trackConversion(checkoutGroupId, total + delivery, validItems).catch(console.error);

        // Advanced Analytics Orders and Revenue Telemetry on checkout success
        try {
            const todayStr = new Date().toISOString().split('T')[0];
            validItems.forEach(item => {
                const itemRevenue = Number(item.price || 0) * Number(item.qty || 1);
                if (item.shop_id && item.id) {
                    supabase.rpc('increment_vendor_product_metric', {
                        p_shop_id: item.shop_id,
                        p_product_id: item.id,
                        p_date: todayStr,
                        p_metric: 'orders',
                        p_increment: Number(item.qty || 1),
                        p_revenue_add: itemRevenue
                    }).then();

                    supabase.rpc('increment_vendor_daily_metric', {
                        p_shop_id: item.shop_id,
                        p_date: todayStr,
                        p_metric: 'orders',
                        p_increment: 1,
                        p_revenue_add: itemRevenue
                    }).then();
                }
            });
        } catch (telemetryErr) {
            console.warn("Advanced order telemetry increment error:", telemetryErr);
        }

        setStep('success'); 
        localStorage.removeItem(CART_STORAGE_KEY); 
        window.dispatchEvent(new CustomEvent('cart_updated')); 
        confetti({ particleCount: 150, spread: 70, origin: { y: 0.6 } }); 
    } catch (e) { 
        console.error("Order creation failed - Full Error:", e);
        const errorMessage = e?.message || e?.details || '';
        let displayError = "Une erreur est survenue lors de la validation de votre commande. Veuillez réessayer plus tard.";
        let isStockError = false;

        if (errorMessage.includes("STOCKS_INSUFFICIENTS:")) {
            const items = errorMessage.split("STOCKS_INSUFFICIENTS:")[1];
            displayError = `Stock insuffisant pour: ${items}. Veuillez ajuster les quantités avant de commander.`;
            isStockError = true;
        } else if (errorMessage.includes("Stock insuffisant") || errorMessage.includes("P0001")) {
            displayError = "Certains articles de votre panier ne sont plus disponibles dans les quantités demandées. Veuillez vérifier votre panier.";
            isStockError = true;
        } else if (errorMessage) {
            displayError = errorMessage;
        }

        setCheckoutError({ message: displayError, isStockError });
    } finally { setLoading(false); } 
  };

  if (step === 'success') return (
    <div className="min-h-screen bg-white dark:bg-black flex items-center justify-center p-4">
      <motion.div 
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="max-w-md w-full text-center space-y-8"
      >
        <div className="relative inline-block">
          <motion.div 
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: "spring", damping: 10, delay: 0.2 }}
            className="w-32 h-32 bg-green-500 rounded-full flex items-center justify-center text-white mx-auto shadow-2xl shadow-green-500/20"
          >
            <Check size={64} strokeWidth={4} />
          </motion.div>
          <motion.div 
            animate={{ scale: [1, 1.2, 1], opacity: [0.5, 0, 0.5] }}
            transition={{ repeat: Infinity, duration: 2 }}
            className="absolute inset-0 bg-green-500 rounded-full"
          />
        </div>
        
        <div className="space-y-4">
          <h1 className="font-black text-4xl md:text-5xl text-gray-900 dark:text-white uppercase italic tracking-tighter">C'est Partit !</h1>
          <p className="text-gray-500 dark:text-gray-400 font-bold uppercase tracking-widest text-[10px]">Votre commande est enregistrée avec succès</p>
        </div>

        {orderId ? (
          <motion.div 
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.4 }}
            className="p-6 bg-gray-50 dark:bg-white/5 rounded-[2rem] border border-gray-100 dark:border-white/5"
          >
              <span className="text-[9px] font-black text-gray-400 uppercase tracking-widest block mb-2">Référence Maliba</span>
              <div className="flex items-center justify-center gap-3">
                <span className="text-2xl font-mono font-black text-primary">#{orderId.slice(0, 8).toUpperCase()}</span>
                <button 
                  onClick={() => { 
                    navigator.clipboard.writeText(orderId);
                  }} 
                  className="p-2 bg-white dark:bg-dark rounded-xl text-gray-400 hover:text-primary transition-colors shadow-sm"
                >
                  <Copy size={16} />
                </button>
              </div>
          </motion.div>
        ) : null}

          <div className="flex flex-col gap-3">
            <Link to="/dashboard/client/orders" className="w-full bg-primary text-white py-5 rounded-2xl font-black uppercase text-[10px] tracking-[0.2em] shadow-xl shadow-primary/20 hover:scale-[1.02] active:scale-95 transition-all">
              Suivre mon colis
            </Link>
            <Link to="/" className="w-full bg-white dark:bg-white/5 text-gray-900 dark:text-white border-2 border-gray-100 dark:border-white/5 py-5 rounded-2xl font-black uppercase text-[10px] tracking-[0.2em] transition-all hover:bg-gray-50 dark:hover:bg-white/10">
              Retour à l'accueil
            </Link>
          </div>
      </motion.div>
    </div>
  );

  const steps = [
    { id: 'info', title: 'Livraison', icon: <Truck size={18}/> },
    { id: 'payment', title: 'Paiement', icon: <CreditCard size={18}/> }
  ];

  return (
    <div className="min-h-[100dvh] bg-[#faf9f6] dark:bg-[#0a0a0a] pb-20 md:pb-28">
      {/* HEADER */}
      <div className="bg-zinc-900 dark:bg-black px-4 py-4 flex items-center gap-3 sticky top-0 z-20 shadow-lg">
        <button onClick={() => navigate(-1)} className="p-2 rounded-full bg-white/10 hover:bg-white/20 transition-colors">
          <ChevronLeft size={20} className="text-white" />
        </button>
        <h1 className="text-white font-black uppercase text-[10px] tracking-[0.12em] flex-1 leading-tight">
          Validation de commande
        </h1>
        <button onClick={() => navigate(-1)} className="p-2 rounded-full bg-white/10 hover:bg-white/20 transition-colors">
          <X size={18} className="text-white" />
        </button>
      </div>

      <div className="max-w-lg md:max-w-5xl lg:max-w-6xl mx-auto px-4 py-5 md:py-10">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 md:gap-10 items-start">
          
          {/* RIGHT COLUMN (DESKTOP) / TOP (MOBILE) */}
          <div className="order-1 md:order-2 md:col-span-5 lg:col-span-5 space-y-4 md:sticky md:top-24">
            {/* PRODUCT LIST */}
            <div className="bg-white dark:bg-zinc-800 rounded-3xl overflow-hidden shadow-sm divide-y divide-gray-100 dark:divide-white/5">
          {cartItems.map((item: unknown, idx: number) => (
            <div key={idx} className="flex items-center gap-4 p-4">
              <div className="w-16 h-16 rounded-2xl overflow-hidden bg-gray-100 dark:bg-white/5 shrink-0 relative">
                {item.images?.[0]
                  ? <img src={item.images[0]} alt={item.name} className="w-full h-full object-cover" />
                  : <div className="w-full h-full flex items-center justify-center"><ShoppingCart size={18} className="text-gray-300" /></div>}
                <span className="absolute -top-1.5 -right-1.5 w-5 h-5 bg-primary rounded-full text-white text-[9px] font-black flex items-center justify-center shadow-md">
                  {item.qty || item.quantity || 1}
                </span>
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-black text-sm dark:text-white truncate">{item.name}</p>
                {item.variant && <p className="text-[11px] text-gray-400 mt-0.5">{item.variant}</p>}
                {item.stock !== undefined && item.qty > item.stock && (
                  <p className="text-xs text-red-500 font-bold mt-0.5 flex items-center gap-1">
                    <AlertCircle size={12} />
                    {item.stock > 0 ? `Stock limité : ${item.stock} dispo` : 'Rupture'}
                  </p>
                )}
                <p className="font-black text-primary mt-1 text-sm">CFA{((item.price || 0) * (item.qty || item.quantity || 1)).toLocaleString()}.00</p>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <button type="button" onClick={() => updateQty(item.id, -1, item.selectedVariant, item.selectedSize)} className="w-7 h-7 rounded-full bg-gray-100 dark:bg-white/5 flex items-center justify-center hover:bg-primary/10 transition-colors">
                  <Minus size={12} />
                </button>
                <span className="w-5 text-center text-sm font-black dark:text-white">{item.qty || item.quantity || 1}</span>
                <button 
                  type="button" 
                  onClick={() => updateQty(item.id, 1, item.selectedVariant, item.selectedSize)} 
                  disabled={item.stock !== undefined && item.qty >= item.stock}
                  className="w-7 h-7 rounded-full bg-gray-100 dark:bg-white/5 flex items-center justify-center hover:bg-primary/10 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <Plus size={12} />
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* ORDER SUMMARY */}
        <div className="bg-gray-100 dark:bg-zinc-800/60 rounded-3xl p-5 space-y-3">
          <div className="flex justify-between items-center">
            <span className="text-sm text-gray-500">Sous-total</span>
            <span className="text-sm font-bold dark:text-white">CFA{subtotal.toLocaleString()}.00</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-sm text-gray-500">Livraison</span>
            <span className={`text-sm font-bold ${delivery === 0 ? 'text-green-600' : 'text-gray-900 dark:text-white'}`}>
              {delivery === 0 ? 'Gratuit' : `CFA${delivery.toLocaleString()}.00`}
            </span>
          </div>
          <div className="pt-3 border-t border-gray-200 dark:border-white/10 flex justify-between items-center">
            <span className="font-black dark:text-white">Total</span>
            <span className="font-black text-xl dark:text-white">CFA{total.toLocaleString()}.00</span>
          </div>
          
          {/* DESKTOP SUBMIT BUTTON */}
          <div className="pt-4 hidden md:block">
             <button
              form={step === 'info' ? "checkout-form" : undefined}
              onClick={step === 'payment' ? createOrder : undefined}
              type={step === 'info' ? "submit" : "button"}
              disabled={loading}
              className="w-full bg-primary hover:bg-primary/90 active:scale-[0.98] text-white py-4 rounded-2xl font-black text-sm flex items-center justify-center gap-3 shadow-lg shadow-primary/25 disabled:opacity-50 transition-all"
            >
              {loading ? <Loader className="animate-spin" size={20} /> : <ShoppingCart size={20} />}
              {step === 'info' ? `Terminez votre achat` : `Confirmer & Payer`}
            </button>
          </div>
        </div>
      </div>

      {/* LEFT COLUMN (DESKTOP) / BOTTOM (MOBILE) */}
      <div className="order-2 md:order-1 md:col-span-7 lg:col-span-7">
        <AnimatePresence mode="wait">
          {step === 'info' ? (
            <motion.div 
              key="step-info"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-4"
            >
              {/* DELIVERY MODE */}
        <div className="bg-white dark:bg-zinc-800 rounded-3xl p-5">
          <p className="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-3">Mode de livraison</p>
          <div className="border-2 border-primary rounded-2xl p-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-5 h-5 rounded-full border-2 border-primary flex items-center justify-center shrink-0">
                <div className="w-2.5 h-2.5 rounded-full bg-primary" />
              </div>
              <span className="font-bold text-sm dark:text-white">Livraison standard</span>
            </div>
            <span className={`text-[11px] font-bold ${delivery === 0 ? 'text-green-600' : 'text-primary'}`}>
              {delivery === 0 ? 'Gratuit' : `${delivery.toLocaleString()} F`}
            </span>
          </div>
        </div>

        {/* ADDRESS FORM */}
        <div className="bg-white dark:bg-zinc-800 rounded-3xl p-5">
          <p className="text-center text-gray-600 dark:text-gray-300 text-[13px] mb-6 font-medium bg-gray-50 dark:bg-white/5 p-3 rounded-xl border border-gray-100 dark:border-white/5">
            Entrez votre adresse de livraison pour finaliser votre commande.
          </p>
          <form id="checkout-form" onSubmit={e => { e.preventDefault(); setStep('payment'); window.scrollTo({ top: 0, behavior: 'smooth' }); }} className="space-y-4">
            <div>
              <label className="block text-sm text-gray-600 dark:text-gray-400 mb-1.5">Nom de famille</label>
              <input
                value={formData.lastName}
                onChange={e => setFormData({...formData, lastName: e.target.value})}
                placeholder="Nom de famille"
                className="w-full border border-gray-200 dark:border-white/10 rounded-2xl px-4 py-3.5 bg-transparent outline-none focus:border-primary/40 dark:text-white transition-all text-sm"
              />
            </div>
            <div>
              <label className="block text-sm text-gray-600 dark:text-gray-400 mb-1.5">
                Téléphone <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <Smartphone size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
                <input
                  required
                  type="tel"
                  value={formData.phone}
                  onChange={e => setFormData({...formData, phone: e.target.value})}
                  placeholder="Téléphone"
                  className="w-full border border-gray-200 dark:border-white/10 rounded-2xl pl-11 pr-4 py-3.5 bg-transparent outline-none focus:border-primary/40 dark:text-white transition-all text-sm"
                />
              </div>
            </div>
            <div>
              <label className="block text-sm text-gray-600 dark:text-gray-400 mb-1.5">
                Adresse <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <MapPin size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
                <input
                  required
                  value={formData.address}
                  onChange={e => setFormData({...formData, address: e.target.value})}
                  placeholder="Adresse de livraison"
                  className="w-full border border-gray-200 dark:border-white/10 rounded-2xl pl-11 pr-4 py-3.5 bg-transparent outline-none focus:border-primary/40 dark:text-white transition-all text-sm"
                />
              </div>
            </div>
            <label className="flex items-start gap-3 cursor-pointer pt-1">
              <input type="checkbox" className="mt-0.5 w-4 h-4 accent-primary rounded shrink-0" />
              <span className="text-[12px] text-gray-500 leading-relaxed">
                Inscrivez-vous pour recevoir des communications sur les nouveaux produits et offres !
              </span>
            </label>
            
            {/* MOBILE SUBMIT BUTTON */}
            <div className="mt-8 md:hidden">
              <button
                form="checkout-form"
                type="submit"
                disabled={loading}
                className="w-full bg-primary hover:bg-primary/90 active:scale-[0.98] text-white py-4 rounded-2xl font-black text-[13px] flex items-center justify-center gap-3 shadow-lg shadow-primary/25 disabled:opacity-50 transition-all"
              >
                {loading ? <Loader className="animate-spin" size={20} /> : <ShoppingCart size={20} />}
                {`Terminez votre achat — CFA${total.toLocaleString()}`}
              </button>
            </div>
          </form>
        </div>
            </motion.div>
          ) : (
            <motion.div 
              key="step-payment"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              className="bg-white dark:bg-zinc-800 rounded-3xl p-5 md:p-8 space-y-6 shadow-sm"
            >
              <div className="flex items-center gap-4 border-b border-gray-100 dark:border-white/10 pb-4">
                <button onClick={() => setStep('info')} className="p-2 rounded-full bg-gray-100 dark:bg-white/5 hover:bg-gray-200 transition-colors">
                  <ChevronLeft size={20} className="text-gray-600 dark:text-gray-300" />
                </button>
                <h2 className="text-lg font-black dark:text-white uppercase tracking-wider">Mode de paiement</h2>
              </div>

              <div className="bg-gray-100 dark:bg-zinc-900 rounded-2xl p-4 flex justify-between items-center">
                <span className="text-sm font-bold text-gray-500 dark:text-gray-400">Total à payer</span>
                <span className="text-xl font-black text-primary">CFA{total.toLocaleString()}</span>
              </div>

              {checkoutError && (
                <div className="bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 p-4 rounded-xl text-sm border border-red-100 dark:border-red-900/50">
                  <p className="font-bold mb-1">Erreur de commande</p>
                  <p>{checkoutError.message}</p>
                  {checkoutError.isStockError && (
                    <button 
                      onClick={() => navigate('/cart')}
                      className="mt-3 text-red-700 dark:text-red-300 font-bold underline text-xs"
                    >
                      Retour au panier
                    </button>
                  )}
                </div>
              )}

              <div className="space-y-3">
                {/* OM */}
                {config?.paymentMethods?.orangeMoney !== false && (
                <div className={`rounded-2xl border-2 transition-all overflow-hidden ${formData.paymentMethod === 'orange_money' ? 'border-primary bg-primary/5' : 'border-gray-200 dark:border-white/10'}`}>
                  <label className="relative flex items-center gap-4 p-4 cursor-pointer">
                    <input type="radio" name="payment" value="orange_money" checked={formData.paymentMethod === 'orange_money'} onChange={() => setFormData({...formData, paymentMethod: 'orange_money'})} className="hidden" />
                    <div className="w-12 h-12 rounded-full bg-orange-100 dark:bg-orange-900/30 flex items-center justify-center text-orange-500">
                      <CreditCard size={24} />
                    </div>
                    <div className="flex-1">
                      <span className="font-black text-sm dark:text-white block">Orange Money</span>
                      <span className="text-xs text-gray-500">Paiement rapide via OM</span>
                    </div>
                    <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${formData.paymentMethod === 'orange_money' ? 'border-primary bg-primary' : 'border-gray-300'}`}>
                      {formData.paymentMethod === 'orange_money' && <div className="w-2 h-2 bg-white rounded-full" />}
                    </div>
                  </label>
                  <AnimatePresence>
                    {formData.paymentMethod === 'orange_money' && (
                      <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }}>
                        <div className="p-4 pt-0 border-t border-primary/10 mt-2 space-y-4">
                            <div>
                                <label className="block text-xs font-bold text-gray-600 dark:text-gray-400 mb-1">Numéro de téléphone</label>
                                <input type="tel" value={paymentDetails.phone} onChange={e => setPaymentDetails({...paymentDetails, phone: e.target.value})} placeholder="+221 XX XXX XX XX" className="w-full border border-gray-200 dark:border-white/10 rounded-xl px-3 py-3 bg-white dark:bg-zinc-800 outline-none focus:border-primary text-sm dark:text-white" />
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-gray-600 dark:text-gray-400 mb-1">Nom du titulaire du compte</label>
                                <input type="text" value={paymentDetails.accountName} onChange={e => setPaymentDetails({...paymentDetails, accountName: e.target.value})} placeholder="Pape Ndiaye" className="w-full border border-gray-200 dark:border-white/10 rounded-xl px-3 py-3 bg-white dark:bg-zinc-800 outline-none focus:border-primary text-sm dark:text-white" />
                            </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
                )}

                {/* Wave */}
                {config?.paymentMethods?.wave !== false && (
                <div className={`rounded-2xl border-2 transition-all overflow-hidden ${formData.paymentMethod === 'wave' ? 'border-primary bg-primary/5' : 'border-gray-200 dark:border-white/10'}`}>
                  <label className="relative flex items-center gap-4 p-4 cursor-pointer">
                    <input type="radio" name="payment" value="wave" checked={formData.paymentMethod === 'wave'} onChange={() => setFormData({...formData, paymentMethod: 'wave'})} className="hidden" />
                    <div className="w-12 h-12 rounded-full bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center text-blue-500">
                      <Smartphone size={24} />
                    </div>
                    <div className="flex-1">
                      <span className="font-black text-sm dark:text-white block">Wave</span>
                      <span className="text-xs text-gray-500">Paiement simple avec Wave</span>
                    </div>
                    <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${formData.paymentMethod === 'wave' ? 'border-primary bg-primary' : 'border-gray-300'}`}>
                      {formData.paymentMethod === 'wave' && <div className="w-2 h-2 bg-white rounded-full" />}
                    </div>
                  </label>
                  <AnimatePresence>
                    {formData.paymentMethod === 'wave' && (
                      <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }}>
                        <div className="p-4 pt-0 border-t border-primary/10 mt-2 space-y-4">
                            <div>
                                <label className="block text-xs font-bold text-gray-600 dark:text-gray-400 mb-1">Numéro de téléphone</label>
                                <input type="tel" value={paymentDetails.phone} onChange={e => setPaymentDetails({...paymentDetails, phone: e.target.value})} placeholder="+221 77 XXX XX XX" className="w-full border border-gray-200 dark:border-white/10 rounded-xl px-3 py-3 bg-white dark:bg-zinc-800 outline-none focus:border-primary text-sm dark:text-white" />
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-gray-600 dark:text-gray-400 mb-1">Nom du titulaire du compte</label>
                                <input type="text" value={paymentDetails.accountName} onChange={e => setPaymentDetails({...paymentDetails, accountName: e.target.value})} placeholder="Pape Ndiaye" className="w-full border border-gray-200 dark:border-white/10 rounded-xl px-3 py-3 bg-white dark:bg-zinc-800 outline-none focus:border-primary text-sm dark:text-white" />
                            </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
                )}

                {/* Free Money */}
                {config?.paymentMethods?.freeMoney !== false && (
                <div className={`rounded-2xl border-2 transition-all overflow-hidden ${formData.paymentMethod === 'free_money' ? 'border-primary bg-primary/5' : 'border-gray-200 dark:border-white/10'}`}>
                  <label className="relative flex items-center gap-4 p-4 cursor-pointer">
                    <input type="radio" name="payment" value="free_money" checked={formData.paymentMethod === 'free_money'} onChange={() => setFormData({...formData, paymentMethod: 'free_money'})} className="hidden" />
                    <div className="w-12 h-12 rounded-full bg-red-100 dark:bg-red-900/30 flex items-center justify-center text-red-500">
                      <Smartphone size={24} />
                    </div>
                    <div className="flex-1">
                      <span className="font-black text-sm dark:text-white block">Free Money</span>
                      <span className="text-xs text-gray-500">Paiement simple via Free Money</span>
                    </div>
                    <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${formData.paymentMethod === 'free_money' ? 'border-primary bg-primary' : 'border-gray-300'}`}>
                      {formData.paymentMethod === 'free_money' && <div className="w-2 h-2 bg-white rounded-full" />}
                    </div>
                  </label>
                  <AnimatePresence>
                    {formData.paymentMethod === 'free_money' && (
                      <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }}>
                        <div className="p-4 pt-0 border-t border-primary/10 mt-2 space-y-4">
                            <div>
                                <label className="block text-xs font-bold text-gray-600 dark:text-gray-400 mb-1">Numéro de téléphone</label>
                                <input type="tel" value={paymentDetails.phone} onChange={e => setPaymentDetails({...paymentDetails, phone: e.target.value})} placeholder="+221 XX XXX XX XX" className="w-full border border-gray-200 dark:border-white/10 rounded-xl px-3 py-3 bg-white dark:bg-zinc-800 outline-none focus:border-primary text-sm dark:text-white" />
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-gray-600 dark:text-gray-400 mb-1">Nom du titulaire du compte</label>
                                <input type="text" value={paymentDetails.accountName} onChange={e => setPaymentDetails({...paymentDetails, accountName: e.target.value})} placeholder="Pape Ndiaye" className="w-full border border-gray-200 dark:border-white/10 rounded-xl px-3 py-3 bg-white dark:bg-zinc-800 outline-none focus:border-primary text-sm dark:text-white" />
                            </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
                )}

                {/* Card */}
                {config?.paymentMethods?.card !== false && (
                <div className={`rounded-2xl border-2 transition-all overflow-hidden ${formData.paymentMethod === 'card' ? 'border-primary bg-primary/5' : 'border-gray-200 dark:border-white/10'}`}>
                  <label className="relative flex items-center gap-4 p-4 cursor-pointer">
                    <input type="radio" name="payment" value="card" checked={formData.paymentMethod === 'card'} onChange={() => setFormData({...formData, paymentMethod: 'card'})} className="hidden" />
                    <div className="w-12 h-12 rounded-full bg-indigo-100 dark:bg-indigo-900/30 flex items-center justify-center text-indigo-500">
                      <CreditCard size={24} />
                    </div>
                    <div className="flex-1">
                      <span className="font-black text-sm dark:text-white block">Carte bancaire</span>
                      <span className="text-xs text-gray-500">Visa, Mastercard</span>
                    </div>
                    <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${formData.paymentMethod === 'card' ? 'border-primary bg-primary' : 'border-gray-300'}`}>
                      {formData.paymentMethod === 'card' && <div className="w-2 h-2 bg-white rounded-full" />}
                    </div>
                  </label>
                  <AnimatePresence>
                    {formData.paymentMethod === 'card' && (
                      <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }}>
                        <div className="p-4 pt-0 border-t border-primary/10 mt-2 space-y-4">
                            <div>
                                <label className="block text-xs font-bold text-gray-600 dark:text-gray-400 mb-1">Numéro de carte</label>
                                <input type="text" value={paymentDetails.cardNumber} onChange={e => {
                                    const raw = e.target.value.replace(/\D/g, '').substring(0, 16);
                                    const formatted = raw.match(/.{1,4}/g)?.join(' ') || raw;
                                    setPaymentDetails({...paymentDetails, cardNumber: formatted});
                                }} placeholder="XXXX XXXX XXXX XXXX" className="w-full border border-gray-200 dark:border-white/10 rounded-xl px-3 py-3 bg-white dark:bg-zinc-800 outline-none focus:border-primary text-sm font-mono dark:text-white mb-2" />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-bold text-gray-600 dark:text-gray-400 mb-1">Date d'expiration</label>
                                    <input type="text" value={paymentDetails.cardExpiry} onChange={e => {
                                        let val = e.target.value.replace(/\D/g, '').substring(0, 4);
                                        if (val.length >= 2) val = val.substring(0, 2) + '/' + val.substring(2);
                                        setPaymentDetails({...paymentDetails, cardExpiry: val});
                                    }} placeholder="MM/AA" className="w-full border border-gray-200 dark:border-white/10 rounded-xl px-3 py-3 bg-white dark:bg-zinc-800 outline-none focus:border-primary text-sm font-mono dark:text-white" />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-gray-600 dark:text-gray-400 mb-1">CVV</label>
                                    <input type="password" value={paymentDetails.cardCvv} onChange={e => setPaymentDetails({...paymentDetails, cardCvv: e.target.value.replace(/\D/g, '').substring(0, 3)})} placeholder="•••" className="w-full border border-gray-200 dark:border-white/10 rounded-xl px-3 py-3 bg-white dark:bg-zinc-800 outline-none focus:border-primary text-sm font-mono dark:text-white tracking-[0.3em]" />
                                </div>
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-gray-600 dark:text-gray-400 mb-1">Nom sur la carte</label>
                                <input type="text" value={paymentDetails.cardName} onChange={e => setPaymentDetails({...paymentDetails, cardName: e.target.value.toUpperCase()})} placeholder="PAPE NDIAYE" className="w-full border border-gray-200 dark:border-white/10 rounded-xl px-3 py-3 bg-white dark:bg-zinc-800 outline-none focus:border-primary text-sm dark:text-white uppercase" />
                            </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
                )}

              </div>
              
              {/* MOBILE SUBMIT BUTTON */}
              <div className="mt-8 md:hidden">
                <button
                  onClick={createOrder}
                  type="button"
                  disabled={loading}
                  className="w-full bg-primary hover:bg-primary/90 active:scale-[0.98] text-white py-4 rounded-2xl font-black text-[13px] flex items-center justify-center gap-3 shadow-lg shadow-primary/25 disabled:opacity-50 transition-all"
                >
                  {loading ? <Loader className="animate-spin" size={20} /> : <ShoppingCart size={20} />}
                  Confirmer & Payer
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

    </div>
  </div>
    </div>
  );
};
