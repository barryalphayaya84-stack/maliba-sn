
import React, { useState, useEffect, useMemo, useRef } from 'react';
import { usePlatformConfig } from '@/contexts/PlatformConfigContext';
import { Link, useParams, useNavigate, useSearchParams } from 'react-router-dom';
import { 
  ShoppingCart, Store, ArrowLeft, Loader, Zap, 
  ArrowRight, X, Heart, Share2, Minus, Plus, CreditCard, 
  Grid, Filter, Layers, Award, Star, Search, ShoppingBag,
  Users, Phone, Mail, MapPin, BadgeCheck, ShieldCheck, HeartOff, Globe,
  Info, ChevronRight, MessageSquare, RefreshCw, CheckCircle, CheckCircle2, Shield, Truck, Timer,
  RotateCcw, Package, AlertTriangle, Check, Lock, ChevronDown, ChevronUp, ChevronLeft, Map, Tag, Link as LinkIcon, List, SlidersHorizontal,
  Calendar, UserPlus, FileText, Home, MessageCircle, Clock, Eye, Maximize, Percent,
  Headphones, ExternalLink, Scan, HelpCircle, Linkedin, TrendingUp, Coins
} from 'lucide-react';
const Facebook = ({size=24,className=''}:{size?:number,className?:string}) => <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/></svg>;
const Instagram = ({size=24,className=''}:{size?:number,className?:string}) => <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><rect x="2" y="2" width="20" height="20" rx="5" ry="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"/></svg>;
const Twitter = ({size=24,className=''}:{size?:number,className?:string}) => <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M22 4s-.7 2.1-2 3.4c1.6 10-9.4 17.3-18 11.6 2.2.1 4.4-.6 6-2C3 15.5.5 9.6 3 5c2.2 2.7 5.3 4.3 9 4-.9-4.2 4-6.6 7-3.8 1.1 0 3-1.2 3-1.2z"/></svg>;
const Telegram = ({size=24,className=''}:{size?:number,className?:string}) => <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="m22 2-7 20-4-9-9-4Z"/><path d="M22 2 11 13"/></svg>;
const TikTok = ({size=24,className=''}:{size?:number,className?:string}) => <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M9 12a4 4 0 1 0 4 4V4a5 5 0 0 0 5 5"/></svg>;
const VisaIcon = ({ className = "" }) => (
    <svg viewBox="0 0 24 24" className={className} xmlns="http://www.w3.org/2000/svg">
        <rect width="24" height="16" x="0" y="4" rx="2" fill="#1A1F71"/>
        <path d="M4 12h1.5l1-4h1.5L7 12h1.5l1-4h1.5L10 12h1.5l1-4h1.5L13 12h1.5" stroke="white" strokeWidth="1" fill="none" opacity="0.3"/>
        <path d="M5.5 8.5l.8 5h1.2l1.5-5h-1.2l-.8 3.5-.7-3.5H5.5zm4.2 0l-1 5h1.2l.9-5h-1.1zm4.8 0c-.5 0-.8.2-1 .5l-1.5 4.5h1.2l.3-1h1.5l.1 1h1.2l-.7-5h-1.1zm-.5 3l.5-1.8.4 1.8h-.9zm-6.5-3l-.8 5h1.1l.8-5h-1.1z" fill="white"/>
        <path d="M19 8.5c-.3 0-.6.1-.8.3-.3.2-.4.4-.4.8 0 .8.6.9.9 1.1.3.1.5.3.5.5 0 .3-.2.4-.6.4-.3 0-.6-.1-.8-.2l-.2-.1-.2 1c.2.1.6.2 1 .2.6 0 1.1-.3 1.1-.9 0-.8-.6-.9-.9-1.1-.3-.1-.5-.2-.5-.5 0-.2.2-.4.5-.4.3 0 .5.1.7.2l.2.1.2-1c-.2-.2-.5-.3-.9-.3z" fill="#F7B600"/>
    </svg>
);
const MasterCardIcon = ({ className = "" }) => (
    <svg viewBox="0 0 24 24" className={className} xmlns="http://www.w3.org/2000/svg">
        <rect width="24" height="16" x="0" y="4" rx="2" fill="#222"/>
        <circle cx="10" cy="12" r="5" fill="#EB001B"/>
        <circle cx="14" cy="12" r="5" fill="#F79E1B" fillOpacity="0.8"/>
        <path d="M12 8.5c-1 1-1 3.5 0 4.5 1-1 1-3.5 0-4.5z" fill="#FF5F00"/>
    </svg>
);
const OrangeMoneyIcon = ({ className = "" }) => (
    <svg viewBox="0 0 24 24" className={className} xmlns="http://www.w3.org/2000/svg">
        <rect width="24" height="24" rx="4" fill="#FF7900"/>
        <path d="M6 6h12v12H6z" fill="white"/>
        <path d="M7 17V7h3.5c1.4 0 2.5 1.1 2.5 2.5S11.9 12 10.5 12H9v5H7zm2-7v3h1.5c.3 0 .5-.2.5-.5V10c0-.3-.2-.5-.5-.5H9zm6 7V7h2l1.5 5 1.5-5h2v10h-2v-7l-1.5 5h-1l-1.5-5v7h-2z" fill="#FF7900" transform="scale(0.6) translate(8, 8)"/>
        <text x="12" y="15.5" fontFamily="Arial" fontSize="9" fontWeight="black" textAnchor="middle" fill="#FF7900">OM</text>
    </svg>
);
const WaveIcon = ({ className = "" }) => (
    <svg viewBox="0 0 24 24" className={className} xmlns="http://www.w3.org/2000/svg">
        <rect width="24" height="24" rx="4" fill="#1AC6FF"/>
        <path d="M12 5c-3.87 0-7 3.13-7 7s3.13 7 7 7 7-3.13 7-7-3.13-7-7-7zm0 12c-2.76 0-5-2.24-5-5s2.24-5 5-5 5 2.24 5 5-2.24 5-5 5z" fill="white" opacity="0.3"/>
        <path d="M12 7c-2.76 0-5 2.24-5 5s2.24 5 5 5 5-2.24 5-5-2.24-5-5-5zm0 8.5c-1.93 0-3.5-1.57-3.5-3.5s1.57-3.5 3.5-3.5 3.5 1.57 3.5 3.5-1.57 3.5-3.5 3.5z" fill="white"/>
        <circle cx="12" cy="12" r="2" fill="white"/>
    </svg>
);
const MobileMoneyIcon = ({ className = "" }) => (
    <svg viewBox="0 0 24 24" className={className} xmlns="http://www.w3.org/2000/svg">
        <rect width="18" height="24" x="3" y="0" rx="3" fill="#FFCC00"/>
        <rect width="14" height="18" x="5" y="2" rx="1" fill="#FFF"/>
        <circle cx="12" cy="21.5" r="1.5" fill="#333"/>
        <path d="M9 11v-1h2V8h1v2h2v1h-2v2h2v1h-2v2h-1v-2H9v-1h2v-2H9z" fill="#333"/>
    </svg>
);
import { motion, AnimatePresence } from 'motion/react';
import { supabase, getOptimizedImageUrl } from '../lib/supabaseClient';
import { useLiveProducts } from '../hooks/useLiveProducts';
import { Product, Shop, Category } from '../types';
import { ProductCard, ReviewSection, StarRating, SectionHeader, ProductSkeleton, ShopCard } from '../components/UI';
import { formatCurrency } from '../components/VendorUI';
import { useAuth } from '../contexts/AuthContext';
import { useUI } from '../contexts/UIContext';
import DOMPurify from 'dompurify';

// Standard Toast Utility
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

const REGIONS_SENEGAL = [
    "Dakar", "Thiès", "Saint-Louis", "Diourbel", "Louga", "Fatick", "Kaolack", 
    "Kolda", "Ziguinchor", "Matam", "Kaffrine", "Kédougou", "Sédhiou", "Tambacounda"
];

// --- HELPERS ---
const formatPrice = (price: number) => `${price.toLocaleString()} F`;

// --- COMPOSANT COMPTE À REBOURS DIGITAL ---
const PromoCountdown = ({ targetDate, size = 'md' }: { targetDate?: string, size?: 'sm'|'md' }) => {
    const [timeLeft, setTimeLeft] = useState({ d: 0, h: 0, m: 0, s: 0 });

    useEffect(() => {
        const calculateTimeLeft = () => {
            const now = new Date();
            
            if (targetDate) {
                // Si on a une vraie date (ex: détail produit), on la respecte strictement
                const end = new Date(targetDate);
                const diff = end.getTime() - now.getTime();
                
                if (diff > 0) {
                    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
                    const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
                    const minutes = Math.floor((diff / 1000 / 60) % 60);
                    const seconds = Math.floor((diff / 1000) % 60);
                    setTimeLeft({ d: days, h: hours, m: minutes, s: seconds });
                } else {
                    setTimeLeft({ d: 0, h: 0, m: 0, s: 0 });
                }
            } else {
                // Timer par défaut (pour les pages globales)
                let defaultEnd = new Date();
                defaultEnd.setHours(23, 59, 59, 999);
                const diff = defaultEnd.getTime() - now.getTime();
                const days = Math.floor(diff / (1000 * 60 * 60 * 24));
                const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
                const minutes = Math.floor((diff / 1000 / 60) % 60);
                const seconds = Math.floor((diff / 1000) % 60);
                setTimeLeft({ d: days, h: hours, m: minutes, s: seconds });
            }
        };

        calculateTimeLeft();
        const timer = setInterval(calculateTimeLeft, 1000);
        return () => clearInterval(timer);
    }, [targetDate]);

    const f = (n: number) => n.toString().padStart(2, '0');
    const boxClass = size === 'sm' 
        ? "bg-white/20 text-white rounded px-1.5 py-0.5 text-[10px] font-black text-center leading-none inline-block min-w-[20px]" 
        : "bg-black/30 backdrop-blur-md text-white rounded-lg px-2 py-1 min-w-[32px] text-center border border-white/20 shadow-inner";
    
    const textClass = size === 'sm' ? "text-[10px] font-bold" : "text-lg font-black font-mono";

    return (
        <div className="flex items-center gap-1">
             <span className={`${textClass} ${boxClass}`} title="Jours">{timeLeft.d}j</span>
             <span className="text-white/80 font-black mb-0.5">:</span>
             <span className={`${textClass} ${boxClass}`} title="Heures">{f(timeLeft.h)}h</span>
             <span className="text-white/80 font-black mb-0.5">:</span>
             <span className={`${textClass} ${boxClass}`} title="Minutes">{f(timeLeft.m)}m</span>
             <span className="text-white/80 font-black mb-0.5">:</span>
             <span className={`${textClass} ${boxClass}`} title="Secondes">{f(timeLeft.s)}s</span>
        </div>
    );
};

// --- COMPOSANT CARROUSEL ---
const AmazonCarousel = ({ title, products, isSponsored = false, layout = 'carousel', compact = false }: { title: string, products: Product[], isSponsored?: boolean, layout?: 'carousel' | 'grid', compact?: boolean }) => {
    const scrollRef = useRef<HTMLDivElement>(null);

    const scroll = (direction: 'left' | 'right') => {
        if (scrollRef.current) {
            const { current } = scrollRef;
            const scrollAmount = compact ? 400 : 600;
            current.scrollBy({ left: direction === 'left' ? -scrollAmount : scrollAmount, behavior: 'smooth' });
        }
    };

    if (!products || products.length === 0) return null;

    return (
        <div className={`relative animate-fade-in bg-white dark:bg-gray-900 rounded-none shadow-sm border border-gray-200 dark:border-gray-800 ${compact ? 'p-3 sm:p-5' : 'p-4 sm:p-6'} mb-8`}>
            <SectionHeader title={title} subtitle={isSponsored ? "Sélectionnés pour vous" : undefined} bgClass="bg-primary" />
            
            <div className={`relative ${compact ? 'mt-4' : 'mt-6'}`}>
                {layout === 'carousel' ? (
                    <div className="group/carousel">
                        <button onClick={() => scroll('left')} className="absolute -left-4 top-1/2 -translate-y-1/2 z-10 w-10 h-10 bg-white/90 dark:bg-[#111]/90 backdrop-blur-md border border-gray-200 dark:border-white/10 rounded-full flex items-center justify-center shadow-xl text-gray-900 dark:text-white hover:scale-110 opacity-0 group-hover/carousel:opacity-100 transition-all disabled:opacity-0 focus:outline-none"><ChevronLeft size={20}/></button>
                        <button onClick={() => scroll('right')} className="absolute -right-4 top-1/2 -translate-y-1/2 z-10 w-10 h-10 bg-white/90 dark:bg-[#111]/90 backdrop-blur-md border border-gray-200 dark:border-white/10 rounded-full flex items-center justify-center shadow-xl text-gray-900 dark:text-white hover:scale-110 opacity-0 group-hover/carousel:opacity-100 transition-all disabled:opacity-0 focus:outline-none"><ChevronRight size={20}/></button>
                        
                        <div ref={scrollRef} className={`flex ${compact ? 'gap-3' : 'gap-4'} overflow-x-auto no-scrollbar pb-6 scroll-smooth px-2`}>
                            {products.map((p) => (
                                <div key={p.id} className={compact 
                                    ? "min-w-[140px] max-w-[140px] sm:min-w-[160px] sm:max-w-[160px]" 
                                    : "min-w-[180px] max-w-[180px] sm:min-w-[200px] sm:max-w-[200px]"}>
                                    <ProductCard product={p} showCartButton={title === 'Les Mieux Notés'} />
                                </div>
                            ))}
                        </div>
                    </div>
                ) : (
                    <div className={`grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 ${compact ? 'lg:grid-cols-6 xl:grid-cols-7' : 'lg:grid-cols-5 xl:grid-cols-6'} gap-4 sm:gap-6`}>
                        {products.map((p) => (
                            <ProductCard key={p.id} product={p} showCartButton={title === 'Les Mieux Notés'} />
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

const SidebarFilters = ({ categories, activeCategory, onCategoryChange, priceMin, priceMax, onPriceChange }: unknown) => { return (<aside className="bg-white dark:bg-dark-lighter rounded-lg shadow-sm border border-gray-100 dark:border-gray-800 h-fit p-4"><div className="mb-6"><h3 className="font-bold text-sm uppercase tracking-wider text-gray-900 dark:text-white mb-3 pb-2 border-b border-gray-100 dark:border-gray-800">Catégories</h3><div className="space-y-1"><button onClick={() => onCategoryChange('Toutes')} className={`w-full text-left px-2 py-1.5 rounded text-xs font-medium transition-colors ${activeCategory === 'Toutes' ? 'bg-primary/10 text-primary font-bold' : 'text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800'}`}>Toutes les catégories</button>{categories.map((c: unknown) => (<button key={c.id} onClick={() => onCategoryChange(c.name)} className={`w-full text-left px-2 py-1.5 rounded text-xs font-medium transition-colors truncate ${activeCategory === c.name ? 'bg-primary/10 text-primary font-bold' : 'text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800'}`}>{c.name}</button>))}</div></div><div className="mb-6"><h3 className="font-bold text-sm uppercase tracking-wider text-gray-900 dark:text-white mb-3 pb-2 border-b border-gray-100 dark:border-gray-800">Prix (FCFA)</h3><div className="space-y-3"><div className="flex items-center gap-2"><input type="number" placeholder="Min" value={priceMin} onChange={(e) => onPriceChange('min', e.target.value)} className="w-full bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded px-2 py-1 text-xs outline-none focus:border-primary"/><span className="text-gray-400">-</span><input type="number" placeholder="Max" value={priceMax} onChange={(e) => onPriceChange('max', e.target.value)} className="w-full bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded px-2 py-1 text-xs outline-none focus:border-primary"/></div><button className="w-full bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300 py-1.5 rounded text-xs font-bold uppercase tracking-wide hover:bg-gray-200 transition">Appliquer</button></div></div><div><h3 className="font-bold text-sm uppercase tracking-wider text-gray-900 dark:text-white mb-3 pb-2 border-b border-gray-100 dark:border-gray-800">Note du produit</h3><div className="space-y-2">{[4, 3, 2, 1].map((stars) => (<div key={stars} className="flex items-center gap-2 cursor-pointer group"><input type="radio" name="rating" className="cursor-pointer" /><div className="flex text-yellow-400 text-xs">{[...Array(5)].map((_, i) => (<Star key={i} size={12} fill={i < stars ? "currentColor" : "none"} className={i < stars ? "text-yellow-400" : "text-gray-300"} />))}</div><span className="text-[10px] text-gray-500 group-hover:text-primary">& plus</span></div>))}</div></div></aside>); };

export const ProductList: React.FC<{ forcedFilter?: unknown; pageTitle?: string; pageSubtitle?: string; icon?: React.ReactNode; bgClass?: string; cardVariant?: 'default' | 'premium' | 'flash' }> = ({ forcedFilter, pageTitle, pageSubtitle, icon, bgClass, cardVariant = 'default' }) => { 
    const { config } = usePlatformConfig();
    const [products, setProducts] = useState<Product[]>([]); 
    const [loading, setLoading] = useState(true); 
    const [categories, setCategories] = useState<Category[]>([]);

    useEffect(() => {
        const fetchCategories = async () => {
          try {
            const { data, error } = await supabase
              .from('categories')
              .select('*')
              .eq('status', 'Active')
              .order('name', { ascending: true });
            
            if (error) throw error;
            if (data) setCategories(data as Category[]);
          } catch (err) {
            console.error("Error fetching categories:", err);
          }
        };
        fetchCategories();
    }, []);

    // Active real-time synchronization
    useLiveProducts(products, setProducts);
    const [loadingMore, setLoadingMore] = useState(false);
    const [page, setPage] = useState(1);
    const [hasMore, setHasMore] = useState(true);
    const ITEMS_PER_PAGE = config?.productsPerPage ?? 30;

    const [searchParams, setSearchParams] = useSearchParams(); 
    const searchQuery = searchParams.get('search') || ''; 
    const categoryQuery = searchParams.get('category') || 'Toutes'; 
    const sortQuery = searchParams.get('sort') || 'popular'; 
    const priceMin = searchParams.get('min') || ''; 
    const priceMax = searchParams.get('max') || ''; 

    const currentFiltersStr = [searchQuery, categoryQuery, sortQuery, priceMin, priceMax, String(JSON.stringify(forcedFilter))].join('|');
    const [prevFiltersStr, setPrevFiltersStr] = useState(currentFiltersStr);

    if (currentFiltersStr !== prevFiltersStr) {
        setPrevFiltersStr(currentFiltersStr);
        setPage(1);
        setProducts([]);
        setHasMore(true);
    }
    
    // Détection si c'est une page avec timer (Flash ou Promo)
    const isTimedPage = pageTitle?.includes('Flash') || pageTitle?.includes('Promotions');

    useEffect(() => { 
        const fetchProducts = async () => { 
            if (page === 1) setLoading(true);
            else setLoadingMore(true);

            try { 
                // 1. D'abord, récupérer les noms des catégories actives pour filtrer les produits
                const { data: activeCats, error: catError } = await supabase
                    .from('categories')
                    .select('name')
                    .eq('status', 'Active');
                
                if (catError) throw catError;
                const activeCategoryNames = (activeCats || []).map(c => c.name);

                if (activeCategoryNames.length === 0 && !forcedFilter?.shop_id) {
                    setProducts([]);
                    setLoading(false);
                    setLoadingMore(false);
                    return;
                }

                let query = supabase.from('products')
                    .select('id, shop_id, slug, name, price, discount_price, image, category, stock, variants, sales, rating, reviews_count, is_sponsored, sale_start, sale_end, boost_start_date, boost_end_date, created_at, views, shops!inner(name, is_verified, trust_badge_color, status)')
                    .eq('status', 'active')
                    .in('shops.status', ['active', 'Validated']); 
                
                // Filtre par catégories actives
                if (categoryQuery && categoryQuery !== 'Toutes') {
                    if (activeCategoryNames.includes(categoryQuery)) {
                        query = query.eq('category', categoryQuery);
                    } else {
                        setProducts([]);
                        setHasMore(false);
                        setLoading(false);
                        setLoadingMore(false);
                        return;
                    }
                } else {
                    query = query.in('category', activeCategoryNames);
                }

                if (forcedFilter) { 
                    const nowISO = new Date().toISOString();
                    if (forcedFilter.is_sponsored) {
                        query = query.eq('is_sponsored', true).or(`boost_end_date.is.null,boost_end_date.gte.${nowISO}`); 
                    }
                    if (forcedFilter.has_discount) {
                        query = query.gt('discount_price', 0).or(`sale_end.is.null,sale_end.gte.${nowISO}`); 
                    }
                    if (forcedFilter.min_rating) query = query.gte('rating', forcedFilter.min_rating); 
                } 
                
                if (searchQuery) query = query.ilike('name', `%${searchQuery}%`); 
                if (priceMin) query = query.gte('price', priceMin); 
                if (priceMax) query = query.lte('price', priceMax); 
                
                if (sortQuery === 'price_asc') query = query.order('price', { ascending: true }); 
                else if (sortQuery === 'price_desc') query = query.order('price', { ascending: false }); 
                else if (sortQuery === 'newest') query = query.order('boost_start_date', { ascending: false, nullsFirst: false }).order('created_at', { ascending: false }); 
                else query = query.order('sales', { ascending: false }); 
                
                const from = (page - 1) * ITEMS_PER_PAGE;
                const to = from + ITEMS_PER_PAGE - 1;
                query = query.range(from, to);

                const { data, error } = await query; 
                
                if (error) throw error; 
                if (data) { 
                    const validProducts = data.map((p: any) => ({ ...p, shop_name: p.shops?.name, shop_is_verified: p.shops?.is_verified, shop_trust_badge_color: p.shops?.trust_badge_color }));
                    
                    if (data.length < ITEMS_PER_PAGE) setHasMore(false);
                    else setHasMore(true);

                    if (page === 1) {
                        setProducts(validProducts); 
                        window.scrollTo(0, 0); 
                    } else {
                        setProducts(prev => [...prev, ...validProducts]);
                    }
                } 
            } catch (err) { 
                console.error("Error fetching products:", err); 
            } finally { 
                setLoading(false); 
                setLoadingMore(false);
            } 
        }; 
        fetchProducts(); 
    }, [searchQuery, categoryQuery, sortQuery, priceMin, priceMax, forcedFilter, page]); 
    
    const handleCategoryChange = (cat: string) => { setSearchParams(prev => { prev.set('category', cat); return prev; }); }; 
    const handlePriceChange = (type: 'min'|'max', val: string) => { setSearchParams(prev => { prev.set(type, val); return prev; }); }; 
    
    return (<div className="animate-fade-in pb-10 bg-gray-50 dark:bg-black min-h-screen">
        {pageTitle && (
            <div className="mb-0">
                <SectionHeader title={pageTitle} subtitle={pageSubtitle} icon={icon} bgClass={bgClass} />
                {/* TIMER GLOBAL POUR LES PAGES PROMO/FLASH */}
                {isTimedPage && (
                    <div className={`${bgClass} text-white px-4 py-2 flex justify-center border-t border-white/10`}>
                        <div className="flex items-center gap-2">
                             <span className="text-xs font-black uppercase tracking-widest opacity-80">Fin dans :</span>
                             <PromoCountdown size="sm" />
                        </div>
                    </div>
                )}
            </div>
        )}
        <div className="max-w-[1280px] mx-auto px-3 md:px-6 py-4 md:py-6">
          <div className="md:hidden mb-4 overflow-x-auto no-scrollbar flex gap-2 pb-2 sticky top-[56px] z-20 bg-gray-50 dark:bg-black pt-2">
            <button onClick={() => handleCategoryChange('Toutes')} className={`px-4 py-2 rounded-full text-xs font-bold whitespace-nowrap transition border ${categoryQuery === 'Toutes' ? 'bg-primary text-white border-primary' : 'bg-white dark:bg-dark-lighter text-gray-600 dark:text-gray-300 border-gray-200 dark:border-gray-700'}`}>Tout</button>
            {categories.map(c => (<button key={c.id} onClick={() => handleCategoryChange(c.name)} className={`px-4 py-2 rounded-full text-xs font-bold whitespace-nowrap transition border ${categoryQuery === c.name ? 'bg-primary text-white border-primary' : 'bg-white dark:bg-dark-lighter text-gray-600 dark:text-gray-300 border-gray-200 dark:border-gray-700'}`}>{c.name}</button>))}
          </div>
          <div className="grid grid-cols-12 gap-2 sm:gap-4 lg:gap-6">
            <div className="hidden lg:block lg:col-span-3 xl:col-span-2 sticky top-24 h-fit">
              <SidebarFilters categories={categories} activeCategory={categoryQuery} onCategoryChange={handleCategoryChange} priceMin={priceMin} priceMax={priceMax} onPriceChange={handlePriceChange}/>
            </div>
            <div className="col-span-12 lg:col-span-9 xl:col-span-10 md:bg-white md:dark:bg-[#111827] md:rounded-2xl md:shadow-sm md:border md:border-gray-100 md:dark:border-white/10 md:p-4 lg:p-6">
              <div className="bg-white dark:bg-dark-lighter p-3 md:p-4 rounded-lg shadow-sm border border-gray-100 dark:border-gray-800 mb-4 flex flex-col sm:flex-row justify-between items-center gap-4">
                <h1 className="text-base md:text-lg font-bold uppercase italic tracking-tighter dark:text-white leading-none">
                  {searchQuery ? `Résultats pour "${searchQuery}"` : categoryQuery !== 'Toutes' ? categoryQuery : 'Tout le catalogue'}
                  <span className="text-xs font-normal text-gray-500 ml-2 normal-case not-italic">({products.length} articles)</span>
                </h1>
                <div className="flex items-center gap-2 w-full sm:w-auto">
                  <span className="text-xs font-bold text-gray-500 uppercase hidden sm:inline">Trier par :</span>
                  <select value={sortQuery} onChange={(e) => setSearchParams(prev => { prev.set('sort', e.target.value); return prev; })} className="bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg px-3 py-2 text-xs font-bold outline-none flex-1 sm:flex-none cursor-pointer">
                    <option value="popular">Popularité</option>
                    <option value="newest">Les plus récents</option>
                    <option value="price_asc">Prix le plus bas</option>
                    <option value="price_desc">Prix le plus élevé</option>
                  </select>
                </div>
              </div>
              {loading ? (
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-2 md:gap-4">{[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(i => <ProductSkeleton key={i} />)}</div>
              ) : products.length === 0 ? (
                <div className="text-center py-24 bg-white dark:bg-dark-lighter rounded-xl border border-gray-100 dark:border-gray-800">
                  <ShoppingBag size={48} className="mx-auto text-gray-300 mb-4"/>
                  <h3 className="text-xl font-bold text-gray-500">Aucun produit trouvé</h3>
                  <p className="text-gray-400 text-sm mt-2">Essayez de modifier vos filtres ou votre recherche.</p>
                  <button onClick={() => { setSearchParams({}); }} className="mt-6 text-primary font-bold text-sm hover:underline">Voir tous les produits</button>
                </div>
              ) : (
                <>
                  <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-2 md:gap-4">
                    {products.map(p => (<ProductCard key={p.id} product={p} variant={cardVariant} showCartButton={pageTitle === 'Les Mieux Notés'} />))}
                  </div>
                  {hasMore && (
                    <div className="mt-8 flex justify-center">
                      <button 
                        onClick={() => setPage(p => p + 1)}
                        disabled={loadingMore}
                        className="bg-white dark:bg-white/5 border border-gray-200 dark:border-white/10 text-gray-700 dark:text-white px-8 py-3 rounded-full font-bold text-sm hover:bg-gray-50 dark:hover:bg-white/10 transition-all flex items-center gap-2"
                      >
                        {loadingMore ? <Loader size={16} className="animate-spin" /> : <RefreshCw size={16} />}
                        Afficher plus
                      </button>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    ); 
};

// --- WRAPPERS PAGES ---
export const FlashSalesPage = () => ( <ProductList forcedFilter={{ is_sponsored: true }} pageTitle="Ventes Flash" pageSubtitle="Offres limitées dans le temps" icon={<Zap size={24} className="text-yellow-400" />} bgClass="bg-red-600" cardVariant="flash" /> );
export const PromotionsPage = () => ( <ProductList forcedFilter={{ has_discount: true }} pageTitle="Promotions" pageSubtitle="Les meilleures affaires du moment" icon={<Tag size={24} className="text-white" />} bgClass="bg-sky-600" /> );
export const BestRatedPage = () => ( <ProductList forcedFilter={{ min_rating: 4 }} pageTitle="Les Mieux Notés" pageSubtitle="Produits plébiscités par la communauté" icon={<Award size={24} className="text-yellow-400" />} bgClass="bg-indigo-600" /> );
export const ShopList: React.FC = () => { 
    const [shops, setShops] = useState<Shop[]>([]); 
    const [loading, setLoading] = useState(true); 
    const [searchTerm, setSearchTerm] = useState(''); 
    
    useEffect(() => { 
        const fetchShops = async () => { 
            setLoading(true); 
            const { data } = await supabase.from('shops').select('*').in('status', ['active', 'Validated']).order('created_at', { ascending: false }); 
            if (data) setShops(data as Shop[]); 
            setLoading(false); 
        }; 
        fetchShops(); 
    }, []); 

    const filteredShops = useMemo(() => shops.filter(s => s.name.toLowerCase().includes(searchTerm.toLowerCase())), [shops, searchTerm]); 
    const featuredShops = useMemo(() => shops.slice(0, 3), [shops]);

    return (
        <div className="bg-gray-50 dark:bg-[#0a0a0a] min-h-screen pb-20">
            {/* HERO SHOPS */}
            <section className="relative pt-32 pb-24 md:pt-40 md:pb-32 overflow-hidden bg-gray-900 border-b border-gray-800">
                <div className="absolute inset-0 bg-gradient-to-t from-gray-900 via-gray-900/60 to-transparent"></div>
                <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-primary/20 rounded-full blur-[100px] pointer-events-none"></div>
                
                <div className="max-w-[1280px] mx-auto px-4 relative z-10 text-center">
                    <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
                        <div className="inline-flex p-4 bg-white/10 text-white rounded-[1.5rem] shadow-2xl backdrop-blur-md border border-white/10 mb-6">
                            <Store size={32} />
                        </div>
                        <h1 className="text-4xl md:text-6xl font-black text-white uppercase italic tracking-tighter leading-none mb-4">
                            L'Avenue <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-blue-500">MALIBA</span>
                        </h1>
                        <p className="text-gray-400 text-lg md:text-xl font-medium max-w-2xl mx-auto mb-10">
                            Découvrez nos marchands partenaires. Des boutiques vérifiées, de qualité, livrées directement chez vous.
                        </p>

                        <div className="max-w-xl mx-auto relative group">
                            <div className="absolute inset-0 bg-gradient-to-r from-primary/20 to-blue-500/20 rounded-[2rem] blur-xl opacity-0 group-hover:opacity-100 transition-opacity"></div>
                            <div className="relative flex items-center bg-white/10 backdrop-blur-md border border-white/20 rounded-[2rem] p-2">
                                <Search className="text-white/50 ml-4" size={24}/>
                                <input 
                                    type="text" 
                                    placeholder="Rechercher une boutique, une marque..." 
                                    value={searchTerm} 
                                    onChange={(e) => setSearchTerm(e.target.value)} 
                                    className="w-full bg-transparent border-none outline-none text-white placeholder-white/50 px-4 py-3 font-medium"
                                />
                                {searchTerm && (
                                    <button onClick={() => setSearchTerm('')} className="p-2 text-white/50 hover:text-white transition">
                                        <X size={20}/>
                                    </button>
                                )}
                            </div>
                        </div>
                    </motion.div>
                </div>
            </section>

            <div className="max-w-[1280px] mx-auto px-4 relative z-20 -mt-10">
                {/* EXPLORE GRID */}
                <div className="bg-white dark:bg-dark-lighter rounded-[3rem] shadow-2xl border border-gray-100 dark:border-gray-800 p-6 md:p-10 mb-10 min-h-[400px]">
                    <div className="flex items-center gap-3 mb-8">
                        <Grid className="text-primary" size={24}/>
                        <h2 className="text-2xl font-black text-gray-900 dark:text-white uppercase tracking-tighter italic">Résultats ({filteredShops.length})</h2>
                    </div>

                    {loading ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                            {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
                                <div key={i} className="h-72 bg-gray-100 dark:bg-gray-800 rounded-3xl animate-pulse"></div>
                            ))}
                        </div>
                    ) : filteredShops.length === 0 ? (
                        <div className="text-center py-24 text-gray-400">
                            <Store className="w-16 h-16 mx-auto opacity-20 mb-4"/>
                            <p className="text-xl font-medium">Aucune boutique ne correspond à votre recherche.</p>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                            {filteredShops.map((shop, i) => (
                                <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }} key={shop.id}>
                                    <ShopCard shop={shop} />
                                </motion.div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    ); 
};

// --- DÉTAIL PRODUIT (OPTIMISÉ : CHARGEMENT PROGRESSIF) ---
const SECTORS_BY_REGION: Record<string, string[]> = {
    'Dakar': ['Medina', 'Plateau', 'Mermoz - Sacré Cœur', 'Almadies', 'Ngor', 'Yoff', 'Pikine', 'Guédiawaye', 'Rufisque', 'Parcelles Assainies'],
    'Thiès': ['Thiès Ville', 'Mbour', 'Saly', 'Joal-Fadiouth', 'Tivaouane'],
    'Saint-Louis': ['Saint-Louis Ville', 'Richard-Toll', 'Dagana', 'Podor'],
    'Diourbel': ['Touba', 'Mbacké', 'Diourbel Ville', 'Bambey'],
    'Kaolack': ['Kaolack Ville', 'Nioro du Rip', 'Guinguinéo'],
    'Ziguinchor': ['Ziguinchor Ville', 'Oussouye', 'Bignona', 'Cap Skirring'],
    'Louga': ['Louga Ville', 'Linguère', 'Kebemer'],
    'Kolda': ['Kolda Ville', 'Velingara', 'Medina Yoro Foula'],
    'Tambacounda': ['Tambacounda Ville', 'Bakel', 'Goudiry'],
    'Fatick': ['Fatick Ville', 'Foundiougne', 'Gossas'],
    'Kaffrine': ['Kaffrine Ville', 'Birkelane', 'Koungheul'],
    'Kedougou': ['Kedougou Ville', 'Saraya', 'Salemata'],
    'Matam': ['Matam Ville', 'Kanel', 'Ranerou'],
    'Sedhiou': ['Sedhiou Ville', 'Bounkiling', 'Goudomp']
};

export const ProductDetail: React.FC = () => {
    const { config } = usePlatformConfig();
    const { id, slug } = useParams<{ id?: string; slug?: string }>();
    const { toggleWishlist, isInWishlist } = useUI();
    const { user, loading: authLoading } = useAuth();
    const navigate = useNavigate();
    
    // Core Data State (Product & Shop) - Critical for First Paint
    const [product, setProduct] = useState<Product | null>(null);
    const [shop, setShop] = useState<unknown>(null);
    const [mainLoading, setMainLoading] = useState(true);
    const [shopStatusError, setShopStatusError] = useState(false);

    // Unique views tracker
    const productId = product?.id;
    useEffect(() => {
        if (!productId || mainLoading || authLoading || !shop) return;

        // Clé unique pour ce produit dans cette session
        const sessionKey = `viewed_product_${productId}`;

        // Si déjà vu dans cette session, ne pas compter
        if (sessionStorage.getItem(sessionKey)) return;

        // Marquer comme vu dans cette session
        sessionStorage.setItem(sessionKey, '1');

        // Ne pas compter si c'est le vendeur propriétaire
        if ((shop as any)?.owner_id === user?.id) return;

        // Incrémenter la vue en BDD (fire & forget)
        supabase.rpc('increment_product_views', { product_id: productId }).then();
        
        // Advanced Analytics Telemetry Increments
        const shopId = (shop as any)?.id;
        if (shopId) {
            const todayStr = new Date().toISOString().split('T')[0];
            supabase.rpc('increment_vendor_product_metric', {
                p_shop_id: shopId,
                p_product_id: productId,
                p_date: todayStr,
                p_metric: 'views',
                p_increment: 1,
                p_revenue_add: 0
            }).then();

            supabase.rpc('increment_vendor_daily_metric', {
                p_shop_id: shopId,
                p_date: todayStr,
                p_metric: 'product_views',
                p_increment: 1,
                p_revenue_add: 0
            }).then();
            
            // Unique Store Visitor logic
            const shopSessionKey = `viewed_shop_${shopId}`;
            if (!sessionStorage.getItem(shopSessionKey)) {
                sessionStorage.setItem(shopSessionKey, '1');
                supabase.rpc('increment_vendor_daily_metric', {
                    p_shop_id: shopId,
                    p_date: todayStr,
                    p_metric: 'visitors',
                    p_increment: 1,
                    p_revenue_add: 0
                }).then();
            }
        }
    }, [productId, shop, user, mainLoading, authLoading]);

    // Secondary Data State (Recommendations) - Lazy Loaded
    const [relatedProducts, setRelatedProducts] = useState<Product[]>([]);
    const [sponsoredProducts, setSponsoredProducts] = useState<Product[]>([]);
    const [bestRatedProducts, setBestRatedProducts] = useState<Product[]>([]);
    const [promoProducts, setPromoProducts] = useState<Product[]>([]);
    const [reviews, setReviews] = useState<unknown[]>([]);
    const [shopProducts, setShopProducts] = useState<Product[]>([]);
    const [isFollowingShop, setIsFollowingShop] = useState(false);
    const [shopFollowersCount, setShopFollowersCount] = useState(0);
    const [selectedShopCategoryFilter, setSelectedShopCategoryFilter] = useState('Tout');
    const [shopTotalSales, setShopTotalSales] = useState(0);
    const [shopTotalRevenue, setShopTotalRevenue] = useState(0);

    // UI State
    const [activeImage, setActiveImage] = useState<string>('');
    const [quantity, setQuantity] = useState(1);
    const [selectedVariant, setSelectedVariant] = useState<unknown>(null);
    const [selectedSize, setSelectedSize] = useState<string>('');
    const [variantsValidationError, setVariantsValidationError] = useState(false);
    const [selectedRegion, setSelectedRegion] = useState('Dakar');
    const [selectedSector, setSelectedSector] = useState('');

    useEffect(() => {
        if (!selectedVariant && product?.variants && product.variants.length === 1) {
            setSelectedVariant(product.variants[0]);
            if (product.variants[0].image) setActiveImage(product.variants[0].image);
        }
    }, [product?.variants, selectedVariant]);

    useEffect(() => {
        if (selectedVariant) {
            const variantSizes = (selectedVariant as any).sizes;
            if (Array.isArray(variantSizes) && variantSizes.length === 1) {
                const size = variantSizes[0];
                const sizeName = typeof size === 'object' ? size.name : size;
                if (sizeName) {
                    setSelectedSize(sizeName);
                }
            } else if (!variantSizes || variantSizes.length === 0) {
                setSelectedSize('');
            }
        } else {
            setSelectedSize('');
        }
    }, [selectedVariant]);

    useEffect(() => {
        const sectors = SECTORS_BY_REGION[selectedRegion] || [];
        if (sectors.length > 0) {
            setSelectedSector(sectors[0]);
        } else {
            setSelectedSector('');
        }
    }, [selectedRegion]);

    const [copied, setCopied] = useState(false);
    const [isShareModalOpen, setIsShareModalOpen] = useState(false);
    const [showStickyBar, setShowStickyBar] = useState(false);

    useEffect(() => {
        const handleScroll = () => {
            if (window.scrollY > 450) {
                setShowStickyBar(true);
            } else {
                setShowStickyBar(false);
            }
        };
        window.addEventListener('scroll', handleScroll, { passive: true });
        return () => {
            window.removeEventListener('scroll', handleScroll);
        };
    }, []);
    
    // Real-time synchronization for related/sponsored/best rated lists
    useLiveProducts(relatedProducts, setRelatedProducts);
    useLiveProducts(sponsoredProducts, setSponsoredProducts);
    useLiveProducts(bestRatedProducts, setBestRatedProducts);
    useLiveProducts(promoProducts, setPromoProducts);
    useLiveProducts(shopProducts, setShopProducts);
    
    // Description Expansion State
    const [isDescExpanded, setIsDescExpanded] = useState(false);
    const [activeTab, setActiveTab] = useState<'description' | 'specs' | 'reviews'>('description');
    
    const reviewsRef = useRef<HTMLDivElement>(null);
    const variantsRef = useRef<HTMLDivElement>(null);

    // 1. PHASE 1: Chargement Produit Principal (Bloquant / Important)
    useEffect(() => {
        const fetchMainData = async () => {
            const identifier = id || slug;
            if (!identifier) return;
            setMainLoading(true);
            setShopStatusError(false);
            
            try {
                // Fetch Product + Shop Only (Lightweight)
                let query = supabase
                    .from('products')
                    .select('*, shops!inner(*)')
                    .in('shops.status', ['active', 'Validated']);

                if (id) {
                    query = query.eq('id', id);
                } else if (slug) {
                    query = query.eq('slug', slug);
                }

                const { data, error } = await query.maybeSingle();

                if (error || !data) throw new Error("Produit introuvable");

                // Vérifier si la catégorie est active
                const { data: catData } = await supabase
                    .from('categories')
                    .select('status')
                    .eq('name', data.category)
                    .single();
                
                if (catData && catData.status !== 'Active') {
                    throw new Error("Catégorie inactive");
                }

                const shopData = data.shops;
                if (shopData?.status !== 'active' && shopData?.status !== 'Validated') {
                    setShopStatusError(true);
                    setMainLoading(false);
                    return;
                }

                const formattedProduct = {
                    ...data, 
                    shop_name: shopData.name, 
                    shop_is_verified: shopData.is_verified, 
                    discountPrice: data.discount_price, 
                    images: data.images || [data.image], 
                    variants: typeof data.variants === 'string' ? JSON.parse(data.variants) : (data.variants || [])
                };

                setProduct(formattedProduct as unknown);
                setShop(shopData);
                setActiveImage(data.image);
                
                if (formattedProduct.variants && formattedProduct.variants.length > 0) {
                    setSelectedVariant(null);
                    setSelectedSize('');
                }
                
                setMainLoading(false); // AFFICHER LE PRODUIT IMMÉDIATEMENT ICI
                
                // 2. PHASE 2: Chargement Secondaire (Non Bloquant)
                fetchSecondaryData(data.id, data.category, shopData.id);

            } catch (err) { 
                console.error(err); 
                setShopStatusError(true); 
                setMainLoading(false);
            }
        };

        fetchMainData();
        window.scrollTo(0, 0);
    }, [id, slug]);

    // Fonction séparée pour les données secondaires
    const fetchSecondaryData = async (productId: string, category: string, shopId?: string) => {
        try {
            const nowISO = new Date().toISOString();
            // Parallel fetches for speed
            const promises = [
                supabase.from('reviews').select('*').eq('product_id', productId).eq('status', 'approved').order('created_at', { ascending: false }),
                supabase.from('products').select('*, shops!inner(status)').eq('category', category).eq('status', 'active').in('shops.status', ['active', 'Validated']).neq('id', productId).limit(10),
                supabase.from('products').select('*, shops!inner(status)').eq('is_sponsored', true).eq('status', 'active').in('shops.status', ['active', 'Validated']).neq('id', productId).or(`boost_end_date.is.null,boost_end_date.gte.${nowISO}`).order('boost_start_date', {ascending: false, nullsFirst: false}).order('created_at', {ascending: false}).limit(10),
                supabase.from('products').select('*, shops!inner(status)').eq('status', 'active').in('shops.status', ['active', 'Validated']).gte('rating', 4).order('rating', {ascending: false}).limit(10),
                supabase.from('products').select('*, shops!inner(status)').eq('status', 'active').in('shops.status', ['active', 'Validated']).gt('discount_price', 0).or(`sale_end.is.null,sale_end.gte.${nowISO}`).order('discount_price', {ascending: false}).limit(10),
                shopId ? supabase.from('products').select('*, shops!inner(status)').eq('shop_id', shopId).eq('status', 'active').in('shops.status', ['active', 'Validated']).neq('id', productId).limit(12) : Promise.resolve({ data: [] }),
                shopId ? supabase.from('shop_followers').select('id', { count: 'exact' }).eq('shop_id', shopId) : Promise.resolve({ count: 0 }),
                shopId && user ? supabase.from('shop_followers').select('id').eq('shop_id', shopId).eq('user_id', user.id).maybeSingle() : Promise.resolve({ data: null })
            ];

            const [
                reviewsRes, 
                relatedRes, 
                sponsoredRes, 
                bestRatedRes, 
                promosRes,
                shopProductsRes,
                followersCountRes,
                followStatusRes
            ] = await Promise.all(promises);

            if (reviewsRes.data) {
                setReviews(reviewsRes.data.map((r: unknown) => ({
                    id: r.id, userId: r.user_id, userName: r.user_name || 'Client MALIBA', userAvatar: r.user_avatar, rating: r.rating, comment: r.comment, reply: r.reply, date: new Date(r.created_at).toLocaleDateString(), productId: r.product_id, status: r.status, images: r.images
                })));
            }
            if (relatedRes.data) setRelatedProducts(relatedRes.data as unknown);
            if (sponsoredRes.data) {
                setSponsoredProducts(sponsoredRes.data as unknown);
            }
            if (bestRatedRes.data) setBestRatedProducts(bestRatedRes.data as unknown);
            if (promosRes.data) {
                setPromoProducts(promosRes.data as unknown);
            }
            if (shopProductsRes && (shopProductsRes as any).data) setShopProducts((shopProductsRes as any).data as unknown);
            if (followersCountRes && (followersCountRes as any).count !== undefined) setShopFollowersCount((followersCountRes as any).count);
            if (followStatusRes && (followStatusRes as any).data) setIsFollowingShop(true);

            if (shopId) {
                const { data: statsData } = await supabase
                    .from('products')
                    .select('sales, price, discount_price')
                    .eq('shop_id', shopId);
                
                if (statsData) {
                    const totalSales = statsData.reduce((acc, p) => acc + (p.sales || 0), 0);
                    const totalRevenue = statsData.reduce((acc, p) => {
                        const activePrice = p.discount_price && p.discount_price > 0 ? p.discount_price : p.price;
                        return acc + (p.sales || 0) * (activePrice || 0);
                    }, 0);
                    setShopTotalSales(totalSales);
                    setShopTotalRevenue(totalRevenue);
                }
            }

        } catch (err) {
            console.warn("Secondary data fetch failed silently", err);
        }
    };

    const addToCart = () => {
        if (!product) return false;
        
        // Validation check for variants
        if (product.variants && product.variants.length > 0) {
            if (!selectedVariant) {
                showToast("Veuillez sélectionner un modèle / couleur !", "error");
                setVariantsValidationError(true);
                variantsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
                return false;
            }
            // Check if chosen variant actually has VALID, selectable sizes before requiring one
            const variantSizes = (selectedVariant as any).sizes || [];
            const hasMultipleSizes = Array.isArray(variantSizes) && 
                                   variantSizes.length > 0; // If there are sizes, show selection is mandatory if multiple exist or if it's important

            // If the product has variants and the chosen variant has sizes, ensure one is picked
            if (hasMultipleSizes && !selectedSize) {
                showToast("Veuillez sélectionner votre taille !", "error");
                setVariantsValidationError(true);
                variantsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
                return false;
            }
        }

        try {
            const cart = JSON.parse(localStorage.getItem('maliba_cart') || '[]');
            const exists = cart.find((i: any) => i.id === product.id && (i.selectedVariant === selectedVariant?.id || i.selectedVariant?.id === selectedVariant?.id) && i.selectedSize === selectedSize);
            const currentQtyInCart = exists ? exists.qty : 0;
            
            if (quantity + currentQtyInCart > currentStock) {
                showToast(`Stock insuffisant. Il ne reste que ${currentStock} exemplaire(s) disponible(s).`, "error");
                return false;
            }

            const item = { 
                ...product, 
                qty: quantity, 
                selectedVariant: selectedVariant ? selectedVariant.id : null,
                selectedSize: selectedSize,
                variantLabel: selectedVariant ? `${selectedVariant.color}${selectedSize ? ` - ${selectedSize}` : ''}` : null,
                price: currentPrice,
                image: selectedVariant?.image || product.image
            };

            if (exists) exists.qty += quantity;
            else cart.push(item);
            
            localStorage.setItem('maliba_cart', JSON.stringify(cart));
            localStorage.setItem('maliba_delivery_region', selectedRegion); // Sauvegarde de la région
            
            window.dispatchEvent(new CustomEvent('cart_updated'));
            window.dispatchEvent(new CustomEvent('cart_item_added', { detail: item }));
            
            const btns = document.querySelectorAll('#add-to-cart-btn, #add-to-cart-btn-mobile');
            btns.forEach(btn => {
                const textEl = btn.querySelector('.add-text') || btn;
                const originalText = textEl.textContent;
                textEl.textContent = "Ajouté !";
                setTimeout(() => textEl.textContent = originalText, 1500);
            });
            if (navigator.vibrate) navigator.vibrate(50);
            return true;
        } catch (e) { 
            console.error(e); 
            return false;
        }
    };


    const handleBuyNow = () => {
        if (!product) return;
        const success = addToCart(); 
        if (success) {
            navigate('/checkout');
        }
    };

    const handleCopyLink = () => {
        navigator.clipboard.writeText(window.location.href);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    const getDeliveryDate = () => {
        const now = new Date();
        const isLate = now.getHours() >= 15;
        const deliveryDate = new Date(now);
        
        let daysToAdd = 1; 
        
        if (selectedRegion === 'Dakar') {
            daysToAdd = isLate ? 2 : 1; 
        } else if (['Thiès', 'Mbour'].includes(selectedRegion)) {
            daysToAdd = isLate ? 3 : 2; 
        } else {
            daysToAdd = 5;
        }

        deliveryDate.setDate(now.getDate() + daysToAdd);
        
        return deliveryDate.toLocaleDateString('fr-FR', { weekday: 'long' });
    };

    const handleScrollToReviews = () => {
        if (reviewsRef.current) {
            reviewsRef.current.scrollIntoView({ behavior: 'smooth' });
        }
    };

    const handleShopFollowToggle = async () => {
        if (!shop || !(shop as any).id) return;
        const shopId = (shop as any).id;
        if (!user) {
            navigate('/login');
            return;
        }
        try {
            if (isFollowingShop) {
                await supabase.from('shop_followers').delete().eq('shop_id', shopId).eq('user_id', user.id);
                setShopFollowersCount(prev => Math.max(0, prev - 1));
                setIsFollowingShop(false);
                showToast("Vous ne suivez plus cette boutique.", "info");
            } else {
                await supabase.from('shop_followers').insert([{ 
                    shop_id: shopId, 
                    user_id: user.id, 
                    follower_name: user.user_metadata?.full_name || 'Utilisateur', 
                    follower_email: user.email 
                }]);
                setShopFollowersCount(prev => prev + 1);
                setIsFollowingShop(true);
                showToast("Boutique suivie avec succès !", "success");
            }
        } catch (err) {
            console.error("Error toggling shop follow status:", err);
        }
    };

    const shopCategories = useMemo(() => {
        const cats = new Set<string>();
        shopProducts.forEach(p => { if (p.category) cats.add(p.category); });
        return ['Tout', 'En promotion', ...Array.from(cats)];
    }, [shopProducts]);

    const filteredShopProducts = useMemo(() => {
        return shopProducts.filter(p => {
            if (selectedShopCategoryFilter === 'Tout') return true;
            if (selectedShopCategoryFilter === 'En promotion') return p.discount_price && p.discount_price > 0;
            return p.category === selectedShopCategoryFilter;
        });
    }, [shopProducts, selectedShopCategoryFilter]);

    const currentStock = useMemo(() => {
        if (!product) return 0;
        if (product.variants && product.variants.length > 0) {
            if (selectedVariant && selectedSize) {
                const sizeObj = (selectedVariant as any).sizes?.find((s: unknown) => {
                    const sName = typeof s === 'object' ? ((s as any).name || 'Standard') : s;
                    return sName === selectedSize;
                });
                return sizeObj && typeof sizeObj !== 'string' && (sizeObj as any).stock !== undefined ? Number((sizeObj as any).stock) : 0;
            } else if (selectedVariant) {
                const totalStock = (selectedVariant as any).sizes?.reduce((acc: number, s: any) => acc + (Number(s.stock) || 0), 0);
                return totalStock !== undefined ? totalStock : 0;
            } else {
                const totalAllVariantsStock = product.variants.reduce((acc: number, v: any) => {
                    const vStock = v.sizes ? v.sizes.reduce((sAcc: number, s: any) => sAcc + (Number(s.stock) || 0), 0) : 0;
                    return acc + vStock;
                }, 0);
                return totalAllVariantsStock;
            }
        }
        return Number(product.stock) || 0;
    }, [product, selectedVariant, selectedSize]);

    const shippingInfo = useMemo(() => {
        if (selectedRegion === 'Dakar') return { cost: 1500, time: '24H' };
        if (['Thiès', 'Mbour', 'Diourbel', 'Fatick'].includes(selectedRegion)) return { cost: 3000, time: '24H - 48H' };
        if (['Saint-Louis', 'Louga', 'Kaolack', 'Kaffrine'].includes(selectedRegion)) return { cost: 4000, time: '48H - 72H' };
        return { cost: 6500, time: '3 - 5 Jours' };
    }, [selectedRegion]);

    const currentPrice = useMemo(() => {
        if (!product) return 0;
        let p = Number(product.discount_price || product.price || 0);
        if (selectedVariant && selectedSize) {
            const sizeObj = selectedVariant.sizes?.find((s: unknown) => {
                const sName = typeof s === 'object' ? (s.name || 'Standard') : s;
                return sName === selectedSize;
            });
            if (sizeObj && typeof sizeObj === 'object' && sizeObj.price !== undefined) {
                p = Number(sizeObj.price);
            } else if (selectedVariant.price !== undefined) {
                p = Number(selectedVariant.price);
            }
        } else if (selectedVariant && selectedVariant.price !== undefined) {
            p = Number(selectedVariant.price);
        }
        return isNaN(p) ? 0 : p;
    }, [product, selectedVariant, selectedSize]);

    if (mainLoading) return <div className="min-h-screen flex items-center justify-center"><Loader className="animate-spin text-primary" size={40}/></div>;
    
    if (shopStatusError) return (
        <div className="min-h-screen flex flex-col items-center justify-center text-center p-6">
            <Store size={64} className="text-gray-300 mb-4" />
            <h2 className="text-2xl font-black uppercase italic">Produit Indisponible</h2>
            <p className="text-gray-500 mt-2">Ce produit n'est plus en vente ou la boutique est momentanément fermée.</p>
            <Link to="/products" className="mt-6 text-primary font-bold hover:underline">Retour au catalogue</Link>
        </div>
    );

    if (!product) return null;

    const isFlashSale = product.is_sponsored && (!product.boost_end_date || new Date(product.boost_end_date).getTime() > new Date().getTime());
    const isPromo = (product.discount_price || 0) > 0 && product.price > (product.discount_price || 0) && (!product.sale_end || new Date(product.sale_end).getTime() > new Date().getTime());
    
    // Choose the target date for the countdown
    const countdownTargetDate = isFlashSale ? product.boost_end_date : (isPromo ? product.sale_end : null);
    const discount = product.discount_price ? Math.round(((product.price - currentPrice) / product.price) * 100) : 0;
    const currentUrl = window.location.href;
    const shareText = `Découvrez ${product.name} sur Maliba !`;

    // Deterministic custom metrics for the supplier profile based on shop data
    const shopNameForHash = (shop as any)?.name || 'Maliba Vendor';
    const shopHash = shopNameForHash.split('').reduce((acc: number, char: string) => acc + char.charCodeAt(0), 0);

    const deliveryRate = (94.5 + (shopHash % 54) / 10).toFixed(1);
    const supportTimes = ["≤ 1h", "≤ 2h", "≤ 3h", "≤ 4h"];
    const responseTime = supportTimes[shopHash % supportTimes.length];
    const responseTimeLabel = (shopHash % 4) < 2 ? "Assistance ultra-rapide" : "Assistance très active";

    const joinYear = (shop as any)?.created_at ? new Date((shop as any).created_at).getFullYear() : (2024 + (shopHash % 3));

    const rawRegion = (shop as any)?.region || "Dakar";
    const primaryRegionClean = rawRegion.charAt(0).toUpperCase() + rawRegion.slice(1).toLowerCase();

    const region1Pct = 45 + (shopHash % 16); // 45% - 60%
    const region2Pct = 20 + (shopHash % 11); // 20% - 30%
    const region3Pct = 10 + (shopHash % 6);   // 10% - 15%
    const region4Pct = 100 - (region1Pct + region2Pct + region3Pct);

    const reg1 = primaryRegionClean;
    const reg2 = primaryRegionClean === "Dakar" ? "Thiès" : "Dakar";
    const reg3 = ["Saint-Louis", "Mbour", "Diourbel", "Ziguinchor"][shopHash % 4] || "Saint-Louis";
    const reg4 = "Autres régions";

    const allCommitments = [
        "Personnalisation simple",
        "Inspection des produits finis",
        "Conformité Maliba Premium",
        "Service Clientèle VIP H24/J7",
        "Emballage éco-responsable",
        "Garantie satisfait ou remboursé",
        "Expédition express disponible",
        "Qualité contrôlée",
        "Soutien direct au vendeur"
    ];

    const shopCommitments = [
        allCommitments[shopHash % allCommitments.length],
        allCommitments[(shopHash + 2) % allCommitments.length],
        allCommitments[(shopHash + 5) % allCommitments.length],
        allCommitments[(shopHash + 7) % allCommitments.length]
    ].filter((v, i, a) => a.indexOf(v) === i).slice(0, 4);

    while (shopCommitments.length < 4) {
        const missing = allCommitments.find(c => !shopCommitments.includes(c));
        if (missing) {
            shopCommitments.push(missing);
        } else {
            break;
        }
    }

    const getCommitmentIcon = (commitment: string) => {
        switch (commitment) {
            case "Personnalisation simple":
                return <SlidersHorizontal size={14} className="text-primary" />;
            case "Inspection des produits finis":
                return <CheckCircle size={14} className="text-emerald-500" />;
            case "Conformité Maliba Premium":
                return <Award size={14} className="text-blue-500" />;
            case "Service Clientèle VIP H24/J7":
                return <Headphones size={14} className="text-indigo-500" />;
            case "Emballage éco-responsable":
                return <Package size={14} className="text-teal-500" />;
            case "Garantie satisfait ou remboursé":
                return <RotateCcw size={14} className="text-sky-500" />;
            case "Expédition express disponible":
                return <Truck size={14} className="text-sky-500" />;
            case "Qualité contrôlée":
                return <ShieldCheck size={14} className="text-green-500" />;
            case "Soutien direct au vendeur":
                return <Heart size={14} className="text-red-500" fill="currentColor" />;
            default:
                return <Check size={14} className="text-primary" />;
        }
    };

    return (
        <div className="bg-[#fcfbf9] dark:bg-[#0c0c0d] min-h-screen pb-0 transition-colors duration-300">
            {/* Top Premium Navigation Header - Ultra Modern Glassmorphism */}
            <div className="sticky top-[7rem] md:top-[9.5rem] b-sticky-nav z-[100] bg-white/70 dark:bg-black/80 backdrop-blur-3xl border-b border-gray-100 dark:border-white/5 py-3 px-4 sm:px-6 lg:px-8 transition-all duration-300">
                <div className="w-full max-w-[1400px] mx-auto flex items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                        <button 
                            onClick={() => navigate(-1)} 
                            className="flex items-center gap-2 px-4 py-2 rounded-2xl bg-gray-50/50 dark:bg-white/5 border border-gray-100 dark:border-white/5 text-gray-900 dark:text-gray-100 hover:bg-white dark:hover:bg-white/10 hover:shadow-xl hover:shadow-primary/5 active:scale-95 transition-all group relative overflow-hidden"
                            title="Retour"
                        >
                            <span className="absolute inset-0 bg-gradient-to-r from-primary/10 to-transparent -translate-x-full group-hover:translate-x-0 transition-transform duration-500" />
                            <ArrowLeft size={16} className="group-hover:-translate-x-1 transition-transform relative z-10" />
                            <span className="text-[10px] font-bold uppercase tracking-[0.2em] relative z-10">Retour</span>
                        </button>
                        <div className="hidden sm:block pl-4 border-l border-gray-200 dark:border-white/10">
                            <h2 className="text-[9px] font-black uppercase tracking-[0.3em] text-primary mb-0.5 opacity-90">Maliba Market</h2>
                            <p className="text-xs font-black text-gray-900 dark:text-white truncate max-w-[150px] lg:max-w-[300px] italic">{product.name}</p>
                        </div>
                    </div>
                    
                    <div className="flex items-center gap-2 sm:gap-3">
                        <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 bg-yellow-500/5 rounded-2xl border border-yellow-500/10 group cursor-help transition-all hover:bg-yellow-500/10 text-yellow-600 dark:text-yellow-400">
                            <Star size={13} fill="currentColor" className="group-hover:rotate-12 transition-transform" />
                            <span className="text-xs font-black">{product.rating || "5.0"}</span>
                        </div>
                        
                        <div className="flex items-center gap-1.5 p-1 bg-gray-50/50 dark:bg-white/5 rounded-2xl border border-gray-100 dark:border-white/5">
                            <button 
                                onClick={() => toggleWishlist(product.id)}
                                className={`w-9 h-9 rounded-xl flex items-center justify-center transition-all ${isInWishlist(product.id) ? 'bg-red-500/10 text-red-500 shadow-sm' : 'text-gray-400 hover:text-red-500 hover:bg-white dark:hover:bg-white/5'}`}
                            >
                                <Heart size={18} fill={isInWishlist(product.id) ? "currentColor" : "none"} />
                            </button>
                            <button 
                                onClick={handleCopyLink}
                                className="w-9 h-9 rounded-xl text-gray-500 dark:text-gray-400 hover:text-primary dark:hover:text-white hover:bg-white dark:hover:bg-white/5 transition-all flex items-center justify-center"
                                title="Copier le lien d'exception"
                            >
                                <Share2 size={18} />
                            </button>
                        </div>

                        <Link 
                            to="/checkout"
                            className="bg-primary hover:bg-primary-dark text-white h-10 px-5 rounded-2xl text-[10px] font-bold uppercase tracking-[0.2em] shadow-[0_10px_25px_-5px_rgba(33,150,243,0.3)] hover:shadow-[0_15px_30px_-5px_rgba(33,150,243,0.4)] hover:scale-[1.02] active:scale-95 transition-all flex items-center gap-2.5 group"
                        >
                            <ShoppingBag size={14} className="group-hover:bounce transition-transform" />
                            <span className="hidden xs:inline">Mon Panier</span>
                        </Link>
                    </div>
                </div>
            </div>

            {/* Breadcrumbs - Elegant & Subtle */}
            <div className="bg-gray-50/20 dark:bg-black/10 py-3.5 px-4 sm:px-6 lg:px-8 border-b border-gray-100/50 dark:border-white/5">
                <div className="max-w-[1400px] mx-auto flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.2em]">
                    <Link to="/" className="text-gray-400 hover:text-primary transition-all flex items-center gap-1.5 shrink-0 group">
                        <Home size={12} className="group-hover:scale-115 transition-transform" /> 
                        Accueil
                    </Link>
                    <ChevronRight size={12} className="text-gray-300 dark:text-gray-800 shrink-0" />
                    <Link to={`/products?category=${encodeURIComponent(product.category || '')}`} className="text-gray-400 hover:text-primary transition-colors shrink-0">
                        {product.category}
                    </Link>
                    <ChevronRight size={12} className="text-gray-300 dark:text-gray-800 shrink-0" />
                    <span className="text-primary truncate max-w-[150px] sm:max-w-[400px] shrink-0 font-black italic">
                        {product.name}
                    </span>
                </div>
            </div>

            <div className="max-w-[1400px] mx-auto px-0 lg:px-6 py-0 lg:py-6">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-0 lg:gap-6 items-start">
                              {/* COLUMN 1: GALLERY & THUMBNAILS (Spans 4 columns on desktop) */}
                    <div className="lg:col-span-4 space-y-0 lg:space-y-4">
                        <div className="bg-white dark:bg-[#121214] border-b border-x-0 border-t-0 lg:border border-gray-100 dark:border-white/5 rounded-none lg:rounded-2xl p-4 lg:p-6 shadow-xs">
                            <div className="flex flex-col-reverse sm:flex-row gap-3 lg:gap-4">
                                {/* Thumbnails - Vertical on desktop/tablet, horizontal on mobile */}
                                <div className="flex sm:flex-col gap-2 overflow-x-auto sm:overflow-y-auto no-scrollbar max-h-[380px] w-full sm:w-[80px] shrink-0 pb-2 sm:pb-0">
                                    {product.images && product.images.map((img: string, i: number) => (
                                        <button 
                                            key={i} 
                                            onMouseEnter={() => setActiveImage(img)}
                                            onClick={() => setActiveImage(img)}
                                            className={`w-12 h-12 rounded-xl flex-shrink-0 flex items-center justify-center overflow-hidden transition-all duration-300 border ${
                                                activeImage === img 
                                                ? 'ring-2 ring-sky-500 border-transparent shadow-xs bg-white dark:bg-white/10' 
                                                : 'border-gray-100 dark:border-white/5 hover:border-sky-300 bg-white dark:bg-[#0f0f10]'
                                            }`}
                                        >
                                            {img && (
                                                <img 
                                                    src={getOptimizedImageUrl(img, 200)} 
                                                    className="w-full h-full object-contain p-1" 
                                                    alt={`Thumbnail ${i + 1}`}
                                                    onError={(e) => { (e.target as HTMLImageElement).classList.add('opacity-0'); }} 
                                                />
                                            )}
                                        </button>
                                    ))}
                                </div>
                                
                                {/* Main view */}
                                <div className="flex-1 relative bg-white dark:bg-white/2 rounded-xl border border-gray-100 dark:border-white/5 overflow-hidden flex items-center justify-center p-2 aspect-square">
                                    <img 
                                        src={getOptimizedImageUrl(activeImage, 1200)} 
                                        className="w-full h-full object-contain"
                                        alt={product.name}
                                        onError={(e) => { (e.target as HTMLImageElement).classList.add('opacity-0'); }}
                                    />
                                    {discount > 0 && (
                                        <div className="absolute top-3 left-3 bg-red-600 text-white text-[9px] font-black uppercase tracking-wider px-2 py-0.5 rounded shadow-xs z-10">
                                            -{discount}%
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* SOCIAL SHARING (Classic Jumia style) */}
                        <div className="bg-white dark:bg-[#121214] border-b border-x-0 border-t-0 lg:border border-gray-100 dark:border-white/5 rounded-none lg:rounded-2xl p-3 lg:p-4 shadow-xs flex items-center justify-between gap-3">
                            <span className="text-[10px] font-black uppercase text-gray-400 tracking-wider flex items-center gap-1">
                                <Share2 size={12} className="text-sky-500" /> Partager ce produit
                            </span>
                            <div className="flex gap-2">
                                <a 
                                    href={`https://wa.me/?text=${encodeURIComponent(shareText + ' ' + currentUrl)}`} 
                                    target="_blank" 
                                    rel="noopener noreferrer" 
                                    className="p-2 rounded-xl bg-green-500/10 text-green-500 hover:bg-green-500/20 transition-all"
                                    title="Partager sur WhatsApp"
                                >
                                    <MessageCircle size={16} />
                                </a>
                                <button 
                                    onClick={() => setIsShareModalOpen(true)} 
                                    className="p-2 rounded-xl bg-gray-50 dark:bg-white/5 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-white/10 transition-all"
                                    title="Autres options"
                                >
                                    <Share2 size={16} />
                                </button>
                            </div>
                        </div>
                    </div>

                    {/* COLUMN 2: CUSTOM PRODUCT CHECKOUT CARD (Spans 5 columns on desktop) */}
                    <div className="lg:col-span-5 space-y-0 lg:space-y-4">
                        <div className="bg-white dark:bg-[#121214] border-b border-x-0 border-t-0 lg:border border-gray-100 dark:border-white/5 rounded-none lg:rounded-2xl p-4 sm:p-5 lg:p-6 space-y-4 lg:space-y-5 shadow-xs">
                            
                            {/* SECTION 1: Details & Pricing */}
                            <div className="space-y-2 lg:space-y-3">
                                <div className="flex items-center justify-between">
                                    <Link to={`/shops/${shop.id}`} className="text-[10px] font-black text-sky-500 hover:underline uppercase tracking-wider flex items-center gap-1">
                                        <Store size={12} /> Boutique : {shop.name}
                                    </Link>
                                    <div className="text-[10px] font-bold text-gray-450 dark:text-zinc-500 uppercase tracking-widest">
                                        Ref: {product.id.slice(0, 8)}
                                    </div>
                                </div>
                                
                                <h1 className="text-lg sm:text-xl font-bold text-gray-950 dark:text-white leading-snug">
                                    {product.name}
                                </h1>
                                
                                <div className="flex items-center flex-wrap gap-2">
                                    <div className="flex items-center gap-1 bg-amber-400/10 text-amber-600 dark:text-amber-400 px-1.5 py-0.5 rounded text-[10px] font-black uppercase tracking-wider">
                                        <Star size={10} fill="currentColor" />
                                        <span>{product.rating || "5.0"}</span>
                                    </div>
                                    <button onClick={handleScrollToReviews} className="text-[11px] font-bold text-blue-600 hover:underline">
                                        ({reviews.length || 0} avis clients)
                                    </button>
                                    <span className="w-1 h-3 bg-gray-200 dark:bg-white/10" />
                                    <div className="text-[11px] text-gray-500 font-bold uppercase tracking-wider">
                                        {product.sales || 0} vendus
                                    </div>
                                </div>

                                {/* Jumia styled flash/regular pricing block */}
                                <div className="bg-sky-500/5 dark:bg-sky-500/10 border border-sky-500/10 rounded-xl p-3.5 space-y-2 relative overflow-hidden">
                                    {countdownTargetDate && (
                                        <div className="absolute top-0 right-0 bg-gradient-to-r from-amber-500 via-orange-500 to-red-500 text-white text-[9px] font-black uppercase tracking-widest px-2.5 py-1 rounded-bl-xl flex items-center gap-1 shadow-sm">
                                            <Clock size={10} /> FLASH <PromoCountdown targetDate={countdownTargetDate} size="sm" />
                                        </div>
                                    )}

                                    <div className="flex flex-col">
                                        <span className="text-[9px] font-black text-gray-400 uppercase tracking-widest">Prix exclusif</span>
                                        <div className="flex items-baseline gap-2 mt-1">
                                            <span className="text-2xl font-black text-gray-950 dark:text-white font-mono">
                                                {currentPrice.toLocaleString()} <span className="text-xs font-black text-gray-500 uppercase">F CFA</span>
                                            </span>
                                            {discount > 0 && (
                                                <span className="text-xs text-red-500 line-through font-bold decoration-red-500/40">
                                                    {product.price.toLocaleString()} F
                                                </span>
                                            )}
                                        </div>
                                        {discount > 0 && (
                                            <div className="flex items-center gap-2 mt-1.5">
                                                <span className="text-[9px] bg-red-600 text-white px-2 py-0.5 rounded font-black uppercase tracking-wider">
                                                    -{discount}% de remise
                                                </span>
                                                {isFlashSale && (
                                                    <span className="text-[9px] text-sky-600 font-extrabold uppercase tracking-wider flex items-center gap-0.5">
                                                        <Zap size={9} fill="currentColor" /> Vente Flash
                                                    </span>
                                                )}
                                            </div>
                                        )}
                                    </div>

                                    <div className="h-px bg-sky-500/10 w-full my-1" />

                                    <div className="flex items-center justify-between text-xs">
                                        <div className="flex items-center gap-1">
                                            <span className={`w-1.5 h-1.5 rounded-full ${currentStock > 0 ? 'bg-green-500' : 'bg-red-500'}`} />
                                            <span className={`text-[10px] font-black uppercase tracking-wider ${currentStock > 0 ? 'text-green-600' : 'text-red-500'}`}>
                                                {currentStock > 0 ? `${currentStock} articles disponibles` : 'Rupture de stock'}
                                            </span>
                                        </div>
                                        {currentStock > 0 && currentStock <= 10 && (
                                            <p className="text-[10px] font-black text-red-600 uppercase tracking-wider animate-pulse flex items-center gap-0.5">
                                                <AlertTriangle size={10} /> Reste {currentStock} articles !
                                            </p>
                                        )}
                                    </div>
                                </div>
                            </div>

                             {/* SECTION 2: Variants select */}
                             {((product.variants && product.variants.length > 0) || (selectedVariant && (selectedVariant as any).sizes && (selectedVariant as any).sizes.length > 0)) && (
                                 <div 
                                     ref={variantsRef} 
                                     className={`space-y-4 pt-3 border-t border-gray-100 dark:border-white/5 scroll-mt-24 rounded-2xl transition-all duration-300 ${
                                         variantsValidationError 
                                             ? 'p-3 bg-red-500/5 dark:bg-red-500/10 border border-red-505/30' 
                                             : ''
                                     }`}
                                 >
                                     {product.variants && product.variants.length > 0 && (
                                         <div className="space-y-2">
                                             <label className={`text-[10px] font-black uppercase tracking-widest block transition-colors ${variantsValidationError && !selectedVariant ? 'text-red-500' : 'text-gray-400'}`}>
                                                 Variantes disponibles ({product.variants.length}) {!selectedVariant && product.variants.length > 1 && <span className="text-rose-500 font-bold">* (Sélection obligatoire)</span>}
                                             </label>
                                             
                                             <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                                                 {product.variants.map((v: any, i: number) => {
                                                     const totalVariantStock = v.sizes ? v.sizes.reduce((acc: number, s: any) => acc + (Number(s.stock) || 0), 0) : 0;
                                                     const sizeNames = v.sizes ? v.sizes.map((s: any) => s.name).filter(Boolean).join(', ') : '';
                                                     
                                                     // Calculate price range helper
                                                     let priceDisplay = null;
                                                     if (v.sizes && v.sizes.length > 0) {
                                                         const prices = v.sizes.map((s: any) => Number(s.promo_price || s.price || 0)).filter((p: number) => p > 0);
                                                         if (prices.length > 0) {
                                                             const minPrice = Math.min(...prices);
                                                             const maxPrice = Math.max(...prices);
                                                             if (minPrice === maxPrice) {
                                                                 priceDisplay = `${minPrice.toLocaleString()} F CFA`;
                                                             } else {
                                                                 priceDisplay = `${minPrice.toLocaleString()} - ${maxPrice.toLocaleString()} F CFA`;
                                                             }
                                                         }
                                                     }
                                                     
                                                     const isSelected = (selectedVariant as any)?.id === v.id;
                                                     
                                                     return (
                                                         <button 
                                                             key={v.id || i}
                                                             type="button" 
                                                             onClick={() => { 
                                                                 setSelectedVariant(v); 
                                                                 setVariantsValidationError(false);
                                                                 if(v.image) setActiveImage(v.image); 
                                                                 setSelectedSize(''); // Forces customer to select a size manually
                                                             }} 
                                                             className={`p-3 rounded-2xl border text-left transition-all duration-300 relative flex gap-3 items-center ${
                                                                 isSelected 
                                                                     ? 'border-sky-500 bg-sky-50 dark:bg-sky-500/10 ring-2 ring-sky-500/20 shadow-md shadow-sky-500/5' 
                                                                     : 'border-gray-200 dark:border-white/10 bg-white dark:bg-zinc-900/40 hover:border-sky-300 dark:hover:border-zinc-800'
                                                             }`}
                                                         >
                                                             {/* Image preview */}
                                                             {v.image ? (
                                                                 <div className={`w-12 h-12 rounded-xl overflow-hidden shrink-0 border transition-all duration-300 ${
                                                                     isSelected 
                                                                         ? 'bg-white dark:bg-zinc-800 border-sky-200 dark:border-sky-500/30 shadow-inner' 
                                                                         : 'bg-gray-100 dark:bg-zinc-800 border-gray-200/50 dark:border-zinc-700/50'
                                                                 }`}>
                                                                     <img 
                                                                         src={v.image} 
                                                                         alt={v.color} 
                                                                         className="w-full h-full object-cover"
                                                                         referrerPolicy="no-referrer"
                                                                     />
                                                                 </div>
                                                             ) : (
                                                                 <div className="w-12 h-12 rounded-xl bg-gray-50 dark:bg-zinc-850 shrink-0 border border-dashed border-gray-200 dark:border-zinc-700/50 flex items-center justify-center">
                                                                     <Tag size={18} className="text-gray-400" />
                                                                 </div>
                                                             )}
                                                             
                                                             {/* Info */}
                                                             <div className="flex-1 min-w-0 space-y-0.5">
                                                                 <div className="flex items-center gap-1.5">
                                                                     {v.colorCode && (
                                                                         <span className="w-3 h-3 rounded-full border border-black/10 inline-block shrink-0 shadow-xs" style={{ backgroundColor: v.colorCode }} />
                                                                     )}
                                                                     <span className="text-xs font-black text-gray-900 dark:text-white uppercase truncate tracking-tight">
                                                                         {v.color || `Modèle ${i + 1}`}
                                                                     </span>
                                                                 </div>
                                                                 
                                                                 {priceDisplay && (
                                                                     <p className="text-xs font-black text-primary leading-none">
                                                                         {priceDisplay}
                                                                     </p>
                                                                 )}
                                                                 
                                                                 {sizeNames && (
                                                                     <p className="text-[10px] text-gray-400 dark:text-gray-500 font-bold leading-none">
                                                                         Tailles : <span className="text-gray-700 dark:text-gray-300 font-extrabold">{sizeNames}</span>
                                                                     </p>
                                                                 )}
                                                                 
                                                                 <div className="flex items-center gap-1 text-[9px] font-black uppercase tracking-wider leading-none pt-0.5">
                                                                     <span className={`w-1.5 h-1.5 rounded-full ${totalVariantStock > 0 ? 'bg-emerald-500 animate-pulse' : 'bg-rose-500'}`} />
                                                                     <span className={totalVariantStock > 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-500'}>
                                                                         {totalVariantStock > 0 ? `${totalVariantStock} en stock` : 'Indisponible'}
                                                                     </span>
                                                                 </div>
                                                             </div>
                                                             
                                                             {/* Selected check */}
                                                             {isSelected && (
                                                                 <div className="absolute top-2 right-2 flex items-center justify-center w-4 h-4 bg-sky-500 text-white rounded-full shadow-xs">
                                                                     <Check size={10} strokeWidth={4} />
                                                                 </div>
                                                             )}
                                                         </button>
                                                     );
                                                 })}
                                             </div>
                                         </div>
                                     )}
 
                                     {selectedVariant && (selectedVariant as any).sizes && (selectedVariant as any).sizes.length > 0 && (
                                         <div className="space-y-1.5 pt-3 border-t border-gray-100 dark:border-white/5">
                                             <label className={`text-[10px] font-black uppercase tracking-widest block transition-colors ${variantsValidationError && !selectedSize ? 'text-red-500' : 'text-gray-400'}`}>
                                                 Sélectionner Taille {!selectedSize && (selectedVariant as any).sizes && (selectedVariant as any).sizes.length > 1 && <span className="text-rose-500 font-bold">* (Sélection obligatoire)</span>}
                                             </label>
                                             <div className="flex flex-wrap gap-1.5">
                                                 {(selectedVariant as any).sizes.map((size: any, i: number) => {
                                                     const sizeObj = typeof size === 'object' ? size : null;
                                                     const sizeName = sizeObj ? sizeObj.name : size;
                                                     const sizePrice = sizeObj ? (sizeObj.promo_price || sizeObj.price) : null;
                                                     const sizeStock = sizeObj ? sizeObj.stock : null;
                                                     const isSelected = selectedSize === sizeName;
                                                     
                                                     return (
                                                         <button 
                                                             key={i} 
                                                             type="button"
                                                             onClick={() => {
                                                                 setSelectedSize(sizeName);
                                                                 setVariantsValidationError(false);
                                                             }} 
                                                             className={`px-3 py-1.5 rounded-xl border text-[10px] font-black transition-all flex flex-col items-center justify-center min-w-[50px] ${
                                                                 isSelected 
                                                                      ? 'border-sky-500 bg-sky-500 text-white shadow-md shadow-sky-500/20 scale-105 transition-all' 
                                                                     : 'border-gray-200 dark:border-white/10 bg-white dark:bg-zinc-900/50 hover:border-sky-300 dark:hover:border-zinc-800'
                                                             }`}
                                                         >
                                                             <span className="text-[11px] font-black">{sizeName}</span>
                                                             {sizePrice !== null && sizePrice !== undefined && (
                                                                 <span className={`text-[8px] font-bold mt-0.5 leading-none ${isSelected ? 'text-white/90' : 'text-primary'}`}>
                                                                     {Number(sizePrice).toLocaleString()} F
                                                                 </span>
                                                             )}
                                                             {sizeStock !== null && sizeStock !== undefined && (
                                                                 <span className={`text-[7px] uppercase font-bold tracking-wider mt-0.5 leading-none ${sizeStock > 0 ? (isSelected ? 'text-white/70' : 'text-gray-450') : 'text-rose-500 font-extrabold'}`}>
                                                                     {sizeStock > 0 ? `${sizeStock} dispo` : 'Rupture'}
                                                                 </span>
                                                             )}
                                                         </button>
                                                     );
                                                 })}
                                             </div>
                                         </div>
                                     )}
                                 </div>
                             )}

                            {/* SECTION 3: Jumia High-Impact checkout action buttons */}
                            <div className="pt-4 border-t border-gray-100 dark:border-white/5 space-y-4">
                                <div className="flex flex-col xs:flex-row items-center gap-3">
                                    {/* Ergonomic selector of quantity */}
                                    <div className="flex items-center bg-gray-100 dark:bg-zinc-800 p-0.5 rounded-xl border border-gray-200/50 dark:border-zinc-700 shrink-0 h-11 w-full xs:w-[110px] justify-between shadow-xs">
                                        <button 
                                            onClick={() => setQuantity(Math.max(1, quantity - 1))} 
                                            className="w-8 h-8 flex items-center justify-center rounded-lg bg-white dark:bg-zinc-700 text-gray-700 dark:text-zinc-200 hover:text-sky-500 active:scale-95 transition-all text-xs font-black border border-gray-100 dark:border-zinc-600"
                                            title="Moins"
                                        >
                                            <Minus size={12} strokeWidth={3} />
                                        </button>
                                        <span className="font-mono font-black text-xs text-gray-900 dark:text-white select-none w-6 text-center">{quantity}</span>
                                        <button 
                                            onClick={() => setQuantity(Math.min(currentStock, quantity + 1))} 
                                            disabled={quantity >= currentStock} 
                                            className="w-8 h-8 flex items-center justify-center rounded-lg bg-white dark:bg-zinc-700 text-gray-700 dark:text-zinc-200 hover:text-sky-500 active:scale-95 transition-all text-xs font-black border border-gray-100 dark:border-zinc-600 disabled:opacity-30"
                                            title="Plus"
                                        >
                                            <Plus size={12} strokeWidth={3} />
                                        </button>
                                    </div>

                                    {/* Actions CTAs buttons */}
                                    <div className="flex-1 flex gap-2 w-full">
                                        <button 
                                            id="add-to-cart-btn"
                                            onClick={addToCart} 
                                            disabled={currentStock === 0}
                                            className="flex-1 h-11 rounded-xl flex items-center justify-center gap-2 text-[10px] font-black uppercase tracking-wider text-white transition-all duration-300 bg-sky-500 hover:bg-sky-600 shadow-md hover:shadow-sky-500/20 active:scale-98 disabled:opacity-40"
                                        >
                                            <ShoppingCart size={14} />
                                            <span>Ajouter au panier</span>
                                        </button>
                                        <button 
                                            onClick={handleBuyNow} 
                                            disabled={currentStock === 0}
                                            className="flex-1 h-11 rounded-xl flex items-center justify-center gap-2 text-[10px] font-black uppercase tracking-wider text-white transition-all duration-300 bg-zinc-900 hover:bg-black dark:bg-zinc-800 dark:hover:bg-zinc-750 shadow-md active:scale-98 disabled:opacity-40"
                                        >
                                            <span>Acheter</span>
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* COLUMN 3: SIDEBAR DELIVERY & SHIPPING DETAILS (Spans 3 columns on desktop) */}
                    <div className="lg:col-span-3 space-y-0 lg:space-y-4">
                        <div className="bg-white dark:bg-[#121214] border-b border-x-0 border-t-0 lg:border border-gray-100 dark:border-white/5 rounded-none lg:rounded-2xl p-4 space-y-3 lg:space-y-4 shadow-xs">
                            
                            {/* Destination / Shipping address selectors */}
                            <div className="space-y-2 lg:space-y-3">
                                <h4 className="text-[10px] font-black text-gray-400 uppercase tracking-widest flex items-center gap-1.5 pb-2 border-b border-gray-50 dark:border-white/5">
                                    <Truck size={14} className="text-sky-500" /> Livraison & Retours
                                </h4>
                                
                                <div className="space-y-1.5">
                                    <label className="text-[9px] font-black text-gray-400 uppercase tracking-widest">Région (Sénégal)</label>
                                    <div className="relative">
                                        <select 
                                            value={selectedRegion} 
                                            onChange={(e) => {
                                                setSelectedRegion(e.target.value);
                                                setSelectedSector(''); // Reset sector on region change
                                            }} 
                                            className="w-full bg-gray-50 dark:bg-white/5 border border-gray-200 dark:border-white/10 rounded-xl py-2.5 px-3 text-[10px] font-black outline-none appearance-none cursor-pointer uppercase tracking-wider text-gray-900 dark:text-gray-100"
                                        >
                                            {REGIONS_SENEGAL.map(region => <option key={region} value={region} className="bg-white dark:bg-[#121214] text-gray-950 dark:text-white font-bold">{region}</option>)}
                                        </select>
                                        <ChevronDown size={12} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-450 pointer-events-none" />
                                    </div>
                                </div>

                                {SECTORS_BY_REGION[selectedRegion] && (
                                    <div className="space-y-1.5 animate-fade-in">
                                        <label className="text-[9px] font-black text-gray-400 uppercase tracking-widest">Ville / Secteur</label>
                                        <div className="relative">
                                            <select 
                                                value={selectedSector} 
                                                onChange={(e) => setSelectedSector(e.target.value)} 
                                                className="w-full bg-gray-50 dark:bg-white/5 border border-gray-200 dark:border-white/10 rounded-xl py-2.5 px-3 text-[10px] font-black outline-none appearance-none cursor-pointer uppercase tracking-wider text-gray-900 dark:text-gray-100"
                                            >
                                                <option value="" className="bg-white dark:bg-[#121214]">Choisir ma ville...</option>
                                                {SECTORS_BY_REGION[selectedRegion].map(sector => (
                                                    <option key={sector} value={sector} className="bg-white dark:bg-[#121214] text-gray-950 dark:text-white font-bold">{sector}</option>
                                                ))}
                                            </select>
                                            <ChevronDown size={12} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-450 pointer-events-none" />
                                        </div>
                                    </div>
                                )}

                                <div className="p-3 bg-sky-500/5 dark:bg-sky-500/10 border border-sky-500/10 rounded-xl space-y-1">
                                    <p className="text-[8px] font-black text-gray-400 uppercase tracking-widest">Temps de livraison estimé</p>
                                    <p className="text-xs font-black text-gray-900 dark:text-white leading-none">
                                        {getDeliveryDate().charAt(0).toUpperCase() + getDeliveryDate().slice(1)}
                                    </p>
                                    <div className="flex items-center justify-between pt-1 text-[10px]">
                                        <span className="text-gray-450 uppercase tracking-widest">Frais d'envoi</span>
                                        <span className="text-sky-500 font-mono font-black">{shippingInfo.cost.toLocaleString()} FCFA</span>
                                    </div>
                                </div>
                            </div>

                            {/* Trust elements & security guarantees */}
                            <div className="pt-3 border-t border-gray-100 dark:border-white/5 space-y-2 text-[10px] font-bold text-gray-500 dark:text-gray-400">
                                <div className="flex items-center justify-between">
                                    <span>Vendeur certifié :</span>
                                    <Link to={`/shops/${shop.id}`} className="text-sky-500 hover:underline flex items-center gap-0.5 font-black uppercase tracking-wider">
                                        {shop.name} <ExternalLink size={10} />
                                    </Link>
                                </div>
                                <div className="flex items-center justify-between">
                                    <span>Garantie Maliba :</span>
                                    <span className="text-emerald-600 font-black uppercase tracking-wider">100% Authentique</span>
                                </div>
                                <div className="flex items-center justify-between">
                                    <span>Politique Retours :</span>
                                    <span className="text-gray-950 dark:text-white uppercase tracking-wider">Gratuit 7 jours</span>
                                </div>
                            </div>

                            {/* Helpful support guides shortcuts */}
                            <div className="pt-3 border-t border-gray-100 dark:border-white/5 flex flex-wrap gap-1">
                                {[
                                    { label: 'Retours', path: '/returns', icon: <RotateCcw size={9} /> },
                                    { label: 'Tailles', path: '#', onClick: (e: any) => { e.preventDefault(); showToast("Le guide des tailles sera bientôt disponible pour cet article.", "info"); }, icon: <Scan size={9} /> },
                                    { label: 'Aide', path: '/help', icon: <HelpCircle size={9} /> }
                                ].map((link, idx) => (
                                    link.onClick ? (
                                        <button 
                                            key={idx} 
                                            onClick={link.onClick}
                                            className="inline-flex items-center gap-1 px-2 py-1 bg-gray-50 dark:bg-white/5 border border-gray-200 dark:border-white/10 rounded-lg text-[9px] font-extrabold text-gray-400 hover:text-sky-500 hover:border-sky-500/20 transition-all uppercase tracking-wider cursor-pointer"
                                        >
                                            {link.icon} <span>{link.label}</span>
                                        </button>
                                    ) : (
                                        <Link 
                                            key={idx} 
                                            to={link.path || '#'}
                                            className="inline-flex items-center gap-1 px-2 py-1 bg-gray-50 dark:bg-white/5 border border-gray-200 dark:border-white/10 rounded-lg text-[9px] font-extrabold text-gray-400 hover:text-sky-500 hover:border-sky-500/20 transition-all uppercase tracking-wider"
                                        >
                                            {link.icon} <span>{link.label}</span>
                                        </Link>
                                    )
                                ))}
                            </div>

                            {/* Elegant verified payments badge channels */}
                            <div className="pt-3 border-t border-gray-150/40 dark:border-white/5 flex flex-col items-center justify-center text-center gap-1.5">
                                <p className="text-[8px] font-black text-gray-400 uppercase tracking-widest">Paiements sécurisés</p>
                                <div className="flex flex-wrap justify-center items-center gap-2 bg-gray-50/50 dark:bg-black/15 p-1 rounded-xl border border-gray-150/50 dark:border-white/5 w-full">
                                    <VisaIcon className="h-4 w-auto" />
                                    <MasterCardIcon className="h-4 w-auto" />
                                    <OrangeMoneyIcon className="h-4 w-auto" />
                                    <WaveIcon className="h-4 w-auto" />
                                    <MobileMoneyIcon className="h-4 w-auto" />
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* TABS COMPONENT: Description, Specs, Reviews - Elegant full width view */}
            <div className="max-w-[1400px] mx-auto px-0 lg:px-6 py-0 lg:py-4 border-t-0 lg:border-t border-gray-100 dark:border-white/5">
                <div className="bg-white dark:bg-[#121214] border-b border-x-0 border-t-0 lg:border border-gray-100 dark:border-white/5 rounded-none lg:rounded-2xl p-4 sm:p-5 lg:p-6 shadow-xs">
                    {/* SECTION 6: Tabs Information Block (Description, Specifications, Evaluation Reviews) */}
                    <div className="space-y-4">
                                <div className="relative bg-gray-100/80 dark:bg-black/25 p-1 rounded-xl overflow-hidden border border-gray-200/50 dark:border-white/5">
                                    <div className="flex justify-between gap-1 relative z-10 w-full">
                                        {[
                                            { id: 'description', label: 'Description' },
                                            { id: 'specs', label: 'Spécifications' },
                                            ...(config?.reviewsActive !== false ? [{ id: 'reviews', label: `Avis (${reviews.length})` }] : [])
                                        ].map((tab) => (
                                            <button
                                                key={tab.id}
                                                onClick={() => setActiveTab(tab.id as any)}
                                                className={`flex-1 py-2 px-1 rounded-lg text-[10px] font-extrabold uppercase tracking-wider transition-all duration-300 ${
                                                    activeTab === tab.id
                                                        ? 'bg-white dark:bg-gray-800 text-primary dark:text-white shadow-xs ring-1 ring-black/5 dark:ring-white/15'
                                                        : 'text-gray-450 hover:text-gray-700 dark:hover:text-gray-200'
                                                }`}
                                            >
                                                {tab.label}
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                {/* Tab Content */}
                                <div className="pt-2">
                                    {activeTab === 'description' && (
                                        <div className="animate-fade-in max-w-none">
                                            <div className="prose prose-sm dark:prose-invert max-w-none text-gray-700 dark:text-gray-300 leading-relaxed text-xs sm:text-sm">
                                                <div dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(product.description || "Aucune description détaillée disponible.") }} />
                                            </div>
                                        </div>
                                    )}

                                    {activeTab === 'specs' && (
                                        <div className="animate-fade-in max-w-none overflow-hidden rounded-xl border border-gray-105 dark:border-white/5">
                                            <table className="w-full text-left border-collapse">
                                                <thead>
                                                    <tr className="bg-gray-50 dark:bg-white/5 text-gray-500 border-b border-gray-100 dark:border-white/5">
                                                        <th className="p-2.5 text-[9px] font-black uppercase tracking-widest text-gray-400">Caractéristique</th>
                                                        <th className="p-2.5 text-[9px] font-black uppercase tracking-widest text-gray-400">Donnée</th>
                                                    </tr>
                                                </thead>
                                                <tbody className="text-[10px] sm:text-xs">
                                                    <tr className="border-b border-gray-150/40 dark:border-white/5">
                                                        <td className="p-2.5 font-bold text-gray-400 uppercase tracking-widest">Catégorie</td>
                                                        <td className="p-2.5 text-gray-950 dark:text-gray-100 font-bold">{product.category}</td>
                                                    </tr>
                                                    <tr className="border-b border-gray-150/40 dark:border-white/5 bg-gray-50/30 dark:bg-white/1">
                                                        <td className="p-2.5 font-bold text-gray-400 uppercase tracking-widest">Boutique</td>
                                                        <td className="p-2.5 text-gray-950 dark:text-gray-100 font-bold">{shop.name}</td>
                                                    </tr>
                                                    <tr className="border-b border-gray-150/40 dark:border-white/5">
                                                        <td className="p-2.5 font-bold text-gray-400 uppercase tracking-widest">État</td>
                                                        <td className="p-2.5 text-gray-950 dark:text-gray-100 font-bold">Neuf</td>
                                                    </tr>
                                                    <tr className="border-b border-gray-150/40 dark:border-white/5 bg-gray-50/30 dark:bg-white/1">
                                                        <td className="p-2.5 font-bold text-gray-400 uppercase tracking-widest">Livraison</td>
                                                        <td className="p-2.5 text-gray-1000 dark:text-gray-100 font-bold">{getDeliveryDate().charAt(0).toUpperCase() + getDeliveryDate().slice(1)}</td>
                                                    </tr>
                                                    <tr>
                                                        <td className="p-2.5 font-bold text-gray-400 uppercase tracking-widest">Ventes cumulées</td>
                                                        <td className="p-2.5 text-gray-950 dark:text-gray-100 font-bold">{product.sales || 0} vendus</td>
                                                    </tr>
                                                </tbody>
                                            </table>
                                        </div>
                                    )}

                                    {activeTab === 'reviews' && (
                                        <div ref={reviewsRef} className="animate-fade-in max-w-none space-y-4">
                                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-gray-50/50 dark:bg-white/3 p-4 rounded-xl border border-gray-100 dark:border-white/5">
                                                <div className="flex flex-col items-center justify-center border-b sm:border-b-0 sm:border-r border-gray-200 dark:border-white/10 pb-4 sm:pb-0 sm:pr-4">
                                                    <div className="text-4xl font-black text-gray-900 dark:text-white tracking-tighter mb-1 font-mono">
                                                        {product.rating || 0}
                                                    </div>
                                                    <StarRating rating={product.rating || 0} size={15} />
                                                    <div className="text-[9px] font-bold text-gray-400 uppercase tracking-widest mt-2">
                                                        Basé sur {reviews.length} avis
                                                    </div>
                                                </div>
                                                <div className="flex flex-col justify-center space-y-2">
                                                    {[5, 4, 3, 2, 1].map((star) => {
                                                        const percentage = star === 5 ? 80 : star === 4 ? 15 : 5;
                                                        return (
                                                            <div key={star} className="flex items-center gap-3">
                                                                <span className="text-[9px] font-bold text-gray-500 w-3">{star}</span>
                                                                <div className="flex-1 h-1.5 bg-gray-200 dark:bg-white/10 rounded-full overflow-hidden">
                                                                    <motion.div 
                                                                        initial={{ width: 0 }}
                                                                        animate={{ width: `${percentage}%` }}
                                                                        className="h-full bg-sky-450"
                                                                    />
                                                                </div>
                                                                <span className="text-[9px] font-bold text-gray-400 w-6">{percentage}%</span>
                                                            </div>
                                                        );
                                                    })}
                                                </div>
                                            </div>
                                            <ReviewSection productId={product.id} reviews={reviews} />
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>

            {/* VENDOR PRODUCTS GRID */}
            {shop && (
                <div className="max-w-[1280px] mx-auto px-0 lg:px-6 mb-4">
                    <div className="flex flex-col gap-6 bg-white dark:bg-gray-950 border-y sm:border border-gray-100 dark:border-white/5 rounded-none lg:rounded-[2rem] p-6 md:p-8 shadow-sm">
                        {/* Upper Header: Vendor profile & Actions */}
                        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-6 border-b border-gray-50 dark:border-white/5">
                            <div className="flex items-center gap-4">
                                <div className="w-14 h-14 md:w-16 md:h-16 bg-gray-50 dark:bg-white/5 rounded-2xl p-1 shadow-sm border border-gray-100 dark:border-white/5 shrink-0 flex items-center justify-center">
                                    <img 
                                        src={getOptimizedImageUrl((shop as any).logo || '', 200)} 
                                        className="w-full h-full object-contain rounded-xl" 
                                        alt={(shop as any).name} 
                                        onError={(e) => { (e.target as HTMLImageElement).classList.add('opacity-0'); }} 
                                    />
                                </div>
                                <div className="space-y-1.5">
                                    <div className="flex items-center gap-2">
                                        <Link to={`/shops/${(shop as any).id}`} className="text-sm md:text-base font-black uppercase italic tracking-tighter text-gray-900 dark:text-white hover:text-primary transition-colors">
                                            {(shop as any).name}
                                        </Link>
                                        {(shop as any).is_verified && (
                                            <span className="relative inline-flex items-center justify-center w-5.5 h-5.5 shrink-0" title="Boutique Vérifiée">
                                                {/* Solid white central dot below BadgeCheck to fill output check cutout */}
                                                <span className="absolute w-2.5 h-2.5 bg-white rounded-full z-0" />
                                                <BadgeCheck size={18} className="text-blue-500 fill-current relative z-10" />
                                            </span>
                                        )}
                                    </div>
                                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-[10px] font-bold text-gray-400 uppercase tracking-widest leading-none">
                                        <span className="flex items-center gap-1"><Users size={11} className="text-gray-400" /> {shopFollowersCount} abonnés</span>
                                        <span className="w-1 h-1 rounded-full bg-gray-300 dark:bg-gray-700"></span>
                                        <span className="flex items-center gap-1"><Star size={11} className="text-yellow-400 fill-yellow-400" /> {(shop as any).rating || "5.0"}</span>
                                        <span className="w-1 h-1 rounded-full bg-gray-300 dark:bg-gray-700"></span>
                                        <span className="flex items-center gap-1"><TrendingUp size={11} className="text-gray-400" /> {shopTotalSales} ventes</span>
                                        <span className="w-1 h-1 rounded-full bg-gray-300 dark:bg-gray-700"></span>
                                        <span className="flex items-center gap-1"><Coins size={11} className="text-gray-400" /> {formatCurrency(shopTotalRevenue)}</span>
                                        <span className="w-1 h-1 rounded-full bg-gray-300 dark:bg-gray-700"></span>
                                        <span className="text-primary hover:underline italic"><Link to={`/shops/${(shop as any).id}`}>Visiter la boutique</Link></span>
                                    </div>
                                </div>
                            </div>

                            {/* Contact & Follow Actions */}
                            <div className="flex items-center gap-2.5 w-full sm:w-auto justify-end">
                                {/* Contacter nous Button */}
                                <button 
                                    onClick={() => navigate(`/dashboard/client/messages?conversation_id=new&recipient=${(shop as any).owner_id}`)}
                                    className="h-10 px-5 rounded-xl bg-gray-900 hover:bg-black text-white dark:bg-white/10 dark:hover:bg-white/15 dark:text-white border border-transparent dark:border-white/10 flex items-center justify-center gap-2 transition-all font-black uppercase text-[9px] tracking-widest active:scale-95 shadow-sm shrink-0"
                                    title="Contacter le vendeur"
                                >
                                    <MessageSquare size={14} className="fill-current animate-pulse text-primary" />
                                    <span>Contacter nous</span>
                                </button>
                                
                                {/* Follow Button */}
                                <button 
                                    onClick={handleShopFollowToggle} 
                                    className={`h-10 px-5 rounded-xl font-black uppercase text-[9px] tracking-widest transition-all flex items-center justify-center gap-1.5 active:scale-95 ${isFollowingShop ? 'bg-gray-50 dark:bg-white/5 text-gray-900 dark:text-white border border-gray-200 dark:border-white/10 hover:bg-red-50 hover:text-red-500 dark:hover:bg-red-500/10 dark:hover:text-red-500' : 'bg-primary text-white hover:bg-blue-600'}`}
                                >
                                    {isFollowingShop ? 'Suivi' : 'Suivre'}
                                    {isFollowingShop ? <CheckCircle size={12} /> : <UserPlus size={12} />}
                                </button>
                            </div>
                        </div>

                        {/* Elegant Supplier Profile Presentation & Quality Section (Alibaba Inspired) */}
                        <div className="bg-gray-50/50 dark:bg-white/3 p-5 md:p-6 rounded-none lg:rounded-[2rem] border border-gray-100 dark:border-white/5 space-y-6">
                            
                            {/* Title banner */}
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-gray-100 dark:border-white/5">
                                <h4 className="text-xs md:text-sm font-black uppercase tracking-wider text-gray-900 dark:text-white flex items-center gap-2">
                                    <span className="w-1.5 h-3.5 bg-primary rounded-full inline-block"></span>
                                    Apprenez en plus sur votre fournisseur
                                </h4>
                                <span className="text-[10px] font-black uppercase text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-500/10 px-2.5 py-1 rounded-full border border-blue-100 dark:border-blue-500/20 tracking-wider">
                                    Vérifié par Maliba PRO v2025
                                </span>
                            </div>

                            {/* Section 1: Metrics */}
                            <div className="space-y-3">
                                <h5 className="text-[10px] font-black uppercase tracking-widest text-gray-400 block">Présentation de la boutique</h5>
                                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                                    <div className="bg-white dark:bg-white/5 p-4 rounded-2xl border border-gray-100 dark:border-white/5">
                                        <span className="text-[9px] font-bold text-gray-400 uppercase tracking-widest block mb-1">Taux de livraison</span>
                                        <span className="text-base sm:text-lg font-black text-gray-900 dark:text-white tracking-tight">{deliveryRate}%</span>
                                        <span className="text-[8px] font-bold text-green-500 block uppercase tracking-wider mt-0.5">Dans les délais</span>
                                    </div>
                                    <div className="bg-white dark:bg-white/5 p-4 rounded-2xl border border-gray-100 dark:border-white/5">
                                        <span className="text-[9px] font-bold text-gray-400 uppercase tracking-widest block mb-1">Temps de réponse</span>
                                        <span className="text-base sm:text-lg font-black text-gray-900 dark:text-white tracking-tight">{responseTime}</span>
                                        <span className="text-[8px] font-bold text-primary block uppercase tracking-wider mt-0.5">{responseTimeLabel}</span>
                                    </div>
                                    <div className="bg-white dark:bg-white/5 p-4 rounded-2xl border border-gray-100 dark:border-white/5">
                                        <span className="text-[9px] font-bold text-gray-400 uppercase tracking-widest block mb-1">Recettes en ligne 🔥</span>
                                        <span className="text-base sm:text-lg font-black text-gray-900 dark:text-white tracking-tight">
                                            {shopTotalRevenue > 0 ? formatCurrency(shopTotalRevenue) : formatCurrency(250000 + (shopHash % 15) * 100000)}
                                        </span>
                                        <span className="text-[8px] font-bold text-yellow-500 block uppercase tracking-wider mt-0.5">Volume de confiance</span>
                                    </div>
                                    <div className="bg-white dark:bg-white/5 p-4 rounded-2xl border border-gray-100 dark:border-white/5">
                                        <span className="text-[9px] font-bold text-gray-400 uppercase tracking-widest block mb-1">Ancienneté & Lieu</span>
                                        <span className="text-xs sm:text-sm font-black text-gray-900 dark:text-white tracking-tight uppercase block truncate">
                                            {primaryRegionClean}, SN
                                        </span>
                                        <span className="text-[8px] font-bold text-gray-400 block uppercase tracking-wider mt-0.5">Depuis {joinYear} sur Maliba</span>
                                    </div>
                                </div>
                            </div>

                            {/* Section 2: Main Markets Segmented Bar */}
                            <div className="space-y-3 pt-2 border-t border-gray-100 dark:border-white/5">
                                <h5 className="text-[10px] font-black uppercase tracking-widest text-gray-400 block">Marchés principaux (Clientèle)</h5>
                                
                                {/* Segmented bar with custom proportioned values */}
                                <div className="h-3 w-full rounded-full overflow-hidden bg-gray-200 dark:bg-white/10 flex">
                                    <div style={{ width: `${region1Pct}%` }} className="bg-sky-500 animate-pulse" title={`${reg1}: ${region1Pct}%`} />
                                    <div style={{ width: `${region2Pct}%` }} className="bg-amber-500" title={`${reg2}: ${region2Pct}%`} />
                                    <div style={{ width: `${region3Pct}%` }} className="bg-yellow-500" title={`${reg3}: ${region3Pct}%`} />
                                    <div style={{ width: `${region4Pct}%` }} className="bg-emerald-500" title={`${reg4}: ${region4Pct}%`} />
                                </div>

                                {/* Segmented legends details */}
                                <div className="flex flex-wrap items-center gap-3 text-[10px] sm:text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider pt-1">
                                    <span className="flex items-center gap-1.5">
                                        <span className="w-2.5 h-2.5 bg-sky-500 rounded-sm shrink-0" />
                                        {reg1} ({region1Pct}%)
                                    </span>
                                    <span className="flex items-center gap-1.5">
                                        <span className="w-2.5 h-2.5 bg-amber-500 rounded-sm shrink-0" />
                                        {reg2} ({region2Pct}%)
                                    </span>
                                    <span className="flex items-center gap-1.5">
                                        <span className="w-2.5 h-2.5 bg-yellow-500 rounded-sm shrink-0" />
                                        {reg3} ({region3Pct}%)
                                    </span>
                                    <span className="flex items-center gap-1.5">
                                        <span className="w-2.5 h-2.5 bg-emerald-500 rounded-sm shrink-0" />
                                        {reg4} ({region4Pct}%)
                                    </span>
                                </div>
                            </div>

                            {/* Section 3: Control of Quality & Services */}
                            <div className="space-y-3 pt-4 border-t border-gray-100 dark:border-white/5">
                                <h5 className="text-[10px] font-black uppercase tracking-widest text-gray-400 block">Contrôle du service et de la qualité</h5>
                                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                                    {shopCommitments.map((commitment, idx) => (
                                        <div key={idx} className="flex items-center gap-2.5 text-[11px] text-gray-700 dark:text-gray-300 font-extrabold uppercase tracking-wide bg-white dark:bg-white/5 border border-gray-100 dark:border-white/5 py-2 px-3 rounded-xl shadow-xs hover:border-primary/20 transition-all">
                                            <div className="w-7 h-7 rounded-lg bg-gray-50 dark:bg-black/20 flex items-center justify-center shrink-0">
                                                {getCommitmentIcon(commitment)}
                                            </div>
                                            <span className="truncate">{commitment}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>

                        </div>

                        {/* Middle Filter Tags: Categories */}
                        {shopProducts.length > 0 && shopCategories.length > 1 && (
                            <div className="flex items-center gap-3 overflow-x-auto no-scrollbar py-1">
                                <span className="text-[9px] font-black uppercase tracking-widest text-gray-400 shrink-0">Filtrer par :</span>
                                <div className="flex gap-2">
                                    {shopCategories.map(cat => (
                                        <button
                                            key={cat}
                                            onClick={() => setSelectedShopCategoryFilter(cat)}
                                            className={`px-3 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-wider transition-all border shrink-0 ${
                                                selectedShopCategoryFilter === cat
                                                    ? 'bg-primary border-primary text-white shadow-md shadow-primary/10'
                                                    : 'bg-gray-50 dark:bg-white/5 border-gray-100 dark:border-white/5 text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white hover:border-gray-200 dark:hover:border-white/10'
                                            }`}
                                        >
                                            {cat}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Products Grid */}
                        {shopProducts.length > 0 ? (
                            <div>
                                {filteredShopProducts.length > 0 ? (
                                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4 md:gap-6">
                                        {filteredShopProducts.map(p => (
                                            <ProductCard key={p.id} product={p} showCartButton={false} />
                                        ))}
                                    </div>
                                ) : (
                                    <div className="py-12 text-center text-gray-400 text-xs font-bold uppercase tracking-widest">
                                        Aucun produit trouvé dans cette catégorie.
                                    </div>
                                )}
                            </div>
                        ) : (
                            <div className="py-8 text-center text-gray-400 text-xs font-bold uppercase tracking-widest flex items-center justify-center gap-2">
                                <Loader className="animate-spin text-primary" size={16} /> Chargement des articles...
                            </div>
                        )}
                    </div>
                </div>
            )}

            {/* SPONSORED PRODUCTS GRID */}
            {sponsoredProducts.length > 0 && (
                <div className="max-w-[1280px] mx-auto px-0 md:px-6 mb-4">
                    <div className="flex flex-col gap-6 bg-gradient-to-br from-yellow-500/3 via-transparent to-sky-500/3 dark:from-yellow-500/5 dark:to-transparent border-y sm:border border-yellow-500/10 dark:border-yellow-500/5 rounded-none sm:rounded-[2rem] p-6 md:p-8">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <span className="flex h-3.5 w-3.5 relative">
                                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-yellow-400 opacity-75"></span>
                                    <span className="relative inline-flex rounded-full h-3.5 w-3.5 bg-yellow-500"></span>
                                </span>
                                <h3 className="text-xs md:text-sm font-black uppercase italic tracking-widest text-gray-900 dark:text-white">
                                    Articles sponsorisés
                                </h3>
                            </div>
                            <span className="text-[8px] font-black text-yellow-600 dark:text-yellow-400 uppercase tracking-widest bg-yellow-500/10 dark:bg-yellow-500/5 px-2.5 py-1 rounded-full border border-yellow-500/15">
                                Partenaire
                            </span>
                        </div>
                        
                        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4 md:gap-6">
                            {sponsoredProducts.slice(0, 8).map(p => (
                                <ProductCard key={p.id} product={p} />
                            ))}
                        </div>
                    </div>
                </div>
            )}

            {/* COMPACT PRODUCT GUARANTEES SECTION */}
            <div className="max-w-[1280px] mx-auto px-0 md:px-6 mt-1 mb-0 pb-0">
                <div className="bg-gray-50/55 dark:bg-[#111113]/55 rounded-none sm:rounded-2xl border-y sm:border border-gray-100 dark:border-white/5 p-4 shadow-sm backdrop-blur-md">
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        
                        <div className="flex flex-col items-center justify-center text-center gap-2 p-2">
                            <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-blue-50 dark:bg-blue-500/10 flex items-center justify-center text-blue-500 shrink-0">
                                <Truck size={18} className="sm:w-5 sm:h-5" strokeWidth={2.5} />
                            </div>
                            <div className="min-w-0">
                                <h5 className="text-[10px] sm:text-[11px] font-black uppercase text-gray-900 dark:text-white tracking-widest leading-tight">Livraison Express</h5>
                                <p className="text-[8px] sm:text-[9px] text-gray-400 font-bold uppercase tracking-wider leading-tight mt-1">24h-72h au Sénégal</p>
                            </div>
                        </div>

                        <div className="flex flex-col items-center justify-center text-center gap-2 p-2">
                            <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-green-50 dark:bg-green-500/10 flex items-center justify-center text-green-500 shrink-0">
                                <ShieldCheck size={18} className="sm:w-5 sm:h-5" strokeWidth={2.5} />
                            </div>
                            <div className="min-w-0">
                                <h5 className="text-[10px] sm:text-[11px] font-black uppercase text-gray-900 dark:text-white tracking-widest leading-tight">Sécurité Totale</h5>
                                <p className="text-[8px] sm:text-[9px] text-gray-400 font-bold uppercase tracking-wider leading-tight mt-1">Cryptage SSL 256 bits</p>
                            </div>
                        </div>

                        <div className="flex flex-col items-center justify-center text-center gap-2 p-2">
                            <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-orange-50 dark:bg-orange-500/10 flex items-center justify-center text-orange-500 shrink-0">
                                <RotateCcw size={18} className="sm:w-5 sm:h-5" strokeWidth={2.5} />
                            </div>
                            <div className="min-w-0">
                                <h5 className="text-[10px] sm:text-[11px] font-black uppercase text-gray-900 dark:text-white tracking-widest leading-tight">Retours Faciles</h5>
                                <p className="text-[8px] sm:text-[9px] text-gray-400 font-bold uppercase tracking-wider leading-tight mt-1">Remboursement sous 7j</p>
                            </div>
                        </div>

                        <div className="flex flex-col items-center justify-center text-center gap-2 p-2">
                            <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-indigo-50 dark:bg-indigo-500/10 flex items-center justify-center text-indigo-500 shrink-0">
                                <Headphones size={18} className="sm:w-5 sm:h-5" strokeWidth={2.5} />
                            </div>
                            <div className="min-w-0">
                                <h5 className="text-[10px] sm:text-[11px] font-black uppercase text-gray-900 dark:text-white tracking-widest leading-tight">Support VIP</h5>
                                <p className="text-[8px] sm:text-[9px] text-gray-400 font-bold uppercase tracking-wider leading-tight mt-1">Assistance H24/J7</p>
                            </div>
                        </div>

                    </div>
                </div>
            </div>

            {/* SOCIAL SHARE MODAL */}
            <AnimatePresence>
                {isShareModalOpen && (
                    <div className="fixed inset-0 z-[1000] flex items-end sm:items-center justify-center p-0 sm:p-4">
                        <motion.div 
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={() => setIsShareModalOpen(false)}
                            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
                        />
                        <motion.div 
                            initial={{ y: "100%", opacity: 0.5 }}
                            animate={{ y: 0, opacity: 1 }}
                            exit={{ y: "100%", opacity: 0.5 }}
                            transition={{ type: 'spring', damping: 30, stiffness: 300 }}
                            className="relative w-full max-w-lg bg-white dark:bg-gray-900 rounded-t-[2.5rem] sm:rounded-[2.5rem] p-6 sm:p-8 shadow-2xl border-t sm:border border-gray-100 dark:border-white/10 z-10"
                        >
                            <div className="flex items-center justify-between mb-8">
                                <div className="space-y-1">
                                    <h3 className="text-lg font-black uppercase italic tracking-tighter text-gray-900 dark:text-white">Partager l'expérience</h3>
                                    <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Faites découvrir ce produit d'exception</p>
                                </div>
                                <button 
                                    onClick={() => setIsShareModalOpen(false)}
                                    className="p-2.5 rounded-xl bg-gray-50 dark:bg-white/5 text-gray-400 hover:text-red-500 transition-all hover:rotate-90"
                                >
                                    <X size={20} />
                                </button>
                            </div>

                            <div className="grid grid-cols-3 xs:grid-cols-4 gap-4 mb-8">
                                {[
                                    { name: 'WhatsApp', icon: <MessageCircle size={22} />, color: 'bg-[#25D366]', url: `https://wa.me/?text=${encodeURIComponent(shareText + ' ' + currentUrl)}` },
                                    { name: 'Facebook', icon: <Facebook size={22} />, color: 'bg-[#1877F2]', url: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(currentUrl)}` },
                                    { name: 'Telegram', icon: <Telegram size={22} />, color: 'bg-[#0088cc]', url: `https://t.me/share/url?url=${encodeURIComponent(currentUrl)}&text=${encodeURIComponent(shareText)}` },
                                    { name: 'Twitter', icon: <Twitter size={22} />, color: 'bg-[#000000]', url: `https://twitter.com/intent/tweet?url=${encodeURIComponent(currentUrl)}&text=${encodeURIComponent(shareText)}` },
                                    { name: 'Tiktok', icon: <TikTok size={22} />, color: 'bg-[#010101]', isCopy: true },
                                    { name: 'Instagram', icon: <Instagram size={22} />, color: 'bg-gradient-to-tr from-[#f09433] via-[#e6683c] to-[#bc1888]', isCopy: true },
                                    { name: 'LinkedIn', icon: <Linkedin size={22} />, color: 'bg-[#0077b5]', url: `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(currentUrl)}` },
                                    { name: 'E-mail', icon: <Mail size={22} />, color: 'bg-gray-400', url: `mailto:?subject=${encodeURIComponent(shareText)}&body=${encodeURIComponent(currentUrl)}` }
                                ].map((platform) => (
                                    <a
                                        key={platform.name}
                                        href={platform.url || '#'}
                                        target={platform.url ? "_blank" : undefined}
                                        rel={platform.url ? "noopener noreferrer" : undefined}
                                        onClick={(e) => {
                                            if (platform.isCopy) {
                                                e.preventDefault();
                                                handleCopyLink();
                                                setIsShareModalOpen(false);
                                            }
                                        }}
                                        className="flex flex-col items-center gap-2.5 group"
                                    >
                                        <div className={`${platform.color} w-12 h-12 xs:w-14 xs:h-14 sm:w-16 sm:h-16 rounded-2xl flex items-center justify-center text-white shadow-lg group-hover:scale-110 group-active:scale-95 transition-all duration-300 relative overflow-hidden`}>
                                            <div className="absolute inset-0 bg-white/20 opacity-0 group-hover:opacity-100 transition-opacity"></div>
                                            {platform.icon}
                                        </div>
                                        <span className="text-[8px] xs:text-[9px] font-black uppercase tracking-widest text-gray-500 group-hover:text-primary transition-colors text-center">{platform.name}</span>
                                    </a>
                                ))}
                            </div>

                            <div className="space-y-3">
                                <p className="text-[9px] font-black uppercase tracking-widest text-gray-400 pl-1">Copier le lien direct</p>
                                <div className="flex items-center gap-2 p-1.5 bg-gray-50 dark:bg-black/40 rounded-2xl border border-gray-200 dark:border-white/10 group">
                                    <div className="flex-1 px-3 py-2 text-[10px] font-bold text-gray-400 truncate select-all">
                                        {currentUrl}
                                    </div>
                                    <button 
                                        onClick={handleCopyLink}
                                        className={`px-4 py-2 rounded-xl text-[9px] font-black uppercase tracking-widest transition-all shrink-0 ${copied ? 'bg-green-500 text-white' : 'bg-primary text-white hover:bg-blue-600 shadow-md shadow-primary/20'}`}
                                    >
                                        {copied ? 'Copié !' : 'Copier'}
                                    </button>
                                </div>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>

            {/* STICKY BOTTOM BAR (JUMIA STYLE) */}
            <AnimatePresence>
                {showStickyBar && product && (
                    <motion.div 
                        initial={{ y: 80, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        exit={{ y: 80, opacity: 0 }}
                        transition={{ duration: 0.35, ease: "easeOut" }}
                        className="fixed bottom-0 left-0 right-0 z-50 bg-white/95 dark:bg-[#16161a]/95 backdrop-blur-md border-t border-gray-200/80 dark:border-white/10 shadow-[0_-8px_30px_rgba(0,0,0,0.12)] pb-safe"
                    >
                        <div className="max-w-7xl mx-auto px-3 xs:px-4 py-2 sm:py-3 flex items-center justify-between gap-1.5 xs:gap-3 sm:gap-4">
                            {/* Product info (thumbnail, name, price) */}
                            <div className="flex items-center gap-1.5 xs:gap-2.5 sm:gap-3 min-w-0 flex-1 sm:flex-initial">
                                <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-lg overflow-hidden bg-gray-50 dark:bg-zinc-800 border border-gray-200/50 dark:border-zinc-700/50 flex-shrink-0 flex items-center justify-center p-0.5">
                                    <img 
                                        src={getOptimizedImageUrl(selectedVariant?.image || product.image, 100)} 
                                        alt={product.name} 
                                        className="max-w-full max-h-full object-contain"
                                        onError={(e) => { (e.target as HTMLImageElement).classList.add('opacity-0'); }}
                                        referrerPolicy="no-referrer"
                                    />
                                </div>
                                <div className="hidden xxs:flex flex-col min-w-0 flex-shrink">
                                    <h4 className="text-[10px] sm:text-xs font-black text-gray-900 dark:text-white truncate max-w-[60px] xs:max-w-[100px] sm:max-w-[200px] md:max-w-[300px]">
                                        {product.name}
                                    </h4>
                                    <span className="hidden xs:inline text-[8px] sm:text-[10px] text-gray-500 font-bold uppercase tracking-wider truncate">
                                        {shop ? (shop as any).name : 'Boutique'}
                                    </span>
                                </div>
                                <div className="flex flex-col flex-shrink-0">
                                    <span className="text-[11px] sm:text-sm font-black text-primary leading-none">
                                        {currentPrice.toLocaleString()} <span className="text-[8px] sm:text-[9px] font-black uppercase text-gray-400">FCFA</span>
                                    </span>
                                    {discount > 0 && (
                                        <span className="text-[8px] sm:text-[10px] text-red-500 line-through font-bold leading-none mt-0.5">
                                            {product.price.toLocaleString()} F
                                        </span>
                                    )}
                                </div>
                            </div>

                            {/* Buy controls & actions (Quantity indicator inside bar & buttons) */}
                            <div className="flex items-center gap-1.5 xs:gap-2.5 sm:gap-3 flex-shrink-0">
                                {/* Quantity selector - visible on all screens with optimized responsive sizing */}
                                <div className="flex items-center bg-gray-100/60 dark:bg-zinc-800/80 rounded-full p-0.5 border border-gray-200/20 dark:border-zinc-700/50 shrink-0 h-8 sm:h-9 w-[60px] xs:w-[75px] sm:w-[110px]">
                                    <button 
                                        type="button"
                                        onClick={() => setQuantity(Math.max(1, quantity - 1))} 
                                        className="w-5 h-5 sm:w-7 sm:h-7 flex items-center justify-center rounded-full bg-white dark:bg-zinc-750 text-gray-700 dark:text-zinc-300 hover:text-sky-500 transition-all cursor-pointer shadow-xs"
                                        title="Diminuer"
                                    >
                                        <Minus size={8} strokeWidth={2.5} />
                                    </button>
                                    <span className="font-mono font-bold text-[9px] xs:text-[10px] sm:text-xs text-gray-950 dark:text-white flex-1 text-center select-none">{quantity}</span>
                                    <button 
                                        type="button"
                                        onClick={() => setQuantity(Math.min(currentStock, quantity + 1))} 
                                        disabled={quantity >= currentStock} 
                                        className="w-5 h-5 sm:w-7 sm:h-7 flex items-center justify-center rounded-full bg-white dark:bg-zinc-750 text-gray-700 dark:text-zinc-300 hover:text-sky-500 transition-all disabled:opacity-30 cursor-pointer shadow-xs"
                                        title="Augmenter"
                                    >
                                        <Plus size={8} strokeWidth={2.5} />
                                    </button>
                                </div>

                                {/* Active purchasing buttons */}
                                <div className="flex gap-1 xs:gap-1.5 sm:gap-2">
                                    <button 
                                        id="add-to-cart-btn-mobile"
                                        type="button"
                                        onClick={addToCart} 
                                        disabled={currentStock === 0}
                                        className="h-8 sm:h-10 px-2 sm:px-5 rounded-lg bg-gradient-to-r from-sky-500 to-sky-600 hover:from-sky-650 hover:to-sky-750 text-white text-[9px] sm:text-[10px] font-black uppercase tracking-wider transition-all duration-300 flex items-center justify-center gap-1 sm:gap-1.5 shadow-[0_4px_12px_rgba(14,165,233,0.18)] hover:shadow-[0_4px_18px_rgba(14,165,233,0.28)] active:scale-95 cursor-pointer disabled:opacity-50 animate-fade-in shrink-0"
                                    >
                                        <ShoppingCart size={11} className="shrink-0" />
                                        <span className="add-text">Panier</span>
                                    </button>
                                    <button 
                                        type="button"
                                        onClick={handleBuyNow} 
                                        disabled={currentStock === 0}
                                        className="h-8 sm:h-10 px-2 sm:px-5 rounded-lg bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white text-[9px] sm:text-[10px] font-black uppercase tracking-wider transition-all duration-300 flex items-center justify-center shadow-[0_4px_12px_rgba(37,99,235,0.18)] hover:shadow-[0_4px_18px_rgba(37,99,235,0.28)] active:scale-95 cursor-pointer disabled:opacity-50 shrink-0"
                                    >
                                        <span>Acheter</span>
                                    </button>
                                </div>
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

export const ShopDetail: React.FC = () => {
    const { config } = usePlatformConfig();
    const { id } = useParams<{ id: string }>();
    const { user } = useAuth();
    const navigate = useNavigate();
    const [shop, setShop] = useState<Shop | null>(null);
    const [products, setProducts] = useState<Product[]>([]);
    const [reviews, setReviews] = useState<unknown[]>([]);
    const [loading, setLoading] = useState(true);
    const [isFollowing, setIsFollowing] = useState(false);
    const [stats, setStats] = useState({ followers: 0, sales: 0, productsCount: 0 });
    const [activeTab, setActiveTab] = useState<'products' | 'about' | 'reviews'>('products');
    const [searchTerm, setSearchTerm] = useState('');

    useEffect(() => {
        if (id) {
            fetchShopData();
            fetchShopReviews();
            if (user) checkFollowStatus();
        }
    }, [id, user]);

    const fetchShopData = async () => {
        setLoading(true);
        try {
            const { data: shopData, error: shopError } = await supabase.from('shops').select('*, shop_followers(count)').eq('id', id).in('status', ['active', 'Validated']).single();
            if (shopError) throw shopError;
            setShop(shopData);
            const { data: activeCats } = await supabase.from('categories').select('name').eq('status', 'Active');
            const activeNames = (activeCats || []).map(c => c.name);

            const { data: productsData, error: productsError } = await supabase.from('products')
                .select('id, name, price, discount_price, image, category, status, stock, variants, sales, rating, reviews_count, views')
                .eq('shop_id', id)
                .eq('status', 'active')
                .in('category', activeNames)
                .order('created_at', { ascending: false });
            if (productsError) throw productsError;
            setProducts(productsData || []);
            const salesCount = (productsData || []).reduce((acc, p) => acc + (p.sales || 0), 0);
            setStats({ followers: shopData.shop_followers?.[0]?.count || 0, sales: salesCount, productsCount: productsData?.length || 0 });
        } catch (err) { console.error("Error fetching shop data:", err); } finally { setLoading(false); }
    };

    const fetchShopReviews = async () => {
        try {
            const { data, error } = await supabase
                .from('reviews')
                .select(`
                    id, 
                    vendor_rating, 
                    comment, 
                    created_at, 
                    user_name,
                    user_avatar,
                    products ( name )
                `)
                .eq('shop_id', id)
                .eq('status', 'approved')
                .not('vendor_rating', 'is', null)
                .order('created_at', { ascending: false });
            
            if (error) throw error;
            setReviews(data || []);
        } catch (err) {
            console.error("Error fetching shop reviews:", err);
        }
    };

    const checkFollowStatus = async () => { if (!user || !id) return; const { data } = await supabase.from('shop_followers').select('id').eq('shop_id', id).eq('user_id', user.id).maybeSingle(); setIsFollowing(!!data); };
    const handleFollowToggle = async () => {
        if (!user) { navigate('/login'); return; }
        if (!id) return;
        try {
            if (isFollowing) { await supabase.from('shop_followers').delete().eq('shop_id', id).eq('user_id', user.id); setStats(prev => ({ ...prev, followers: Math.max(0, prev.followers - 1) })); setIsFollowing(false); } 
            else { await supabase.from('shop_followers').insert([{ shop_id: id, user_id: user.id, follower_name: user.user_metadata?.full_name || 'Utilisateur', follower_email: user.email }]); setStats(prev => ({ ...prev, followers: prev.followers + 1 })); setIsFollowing(true); }
        } catch (e) { console.error("Follow error:", e); }
    };
    const filteredProducts = useMemo(() => { return products.filter(p => p.name.toLowerCase().includes(searchTerm.toLowerCase())); }, [products, searchTerm]);

    if (loading) return <div className="min-h-screen flex items-center justify-center"><Loader className="animate-spin text-primary" size={40}/></div>;
    if (!shop) return <div className="min-h-screen flex flex-col items-center justify-center text-gray-500 gap-4"><Store size={64}/><p>Boutique introuvable ou indisponible</p><Link to="/shops" className="text-primary font-bold hover:underline">Retourner à la liste</Link></div>;

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-black pb-10 animate-fade-in">
             <div className="relative">
                <div className="h-48 md:h-72 bg-gray-900 overflow-hidden relative">
                    {shop.banner ? (<img src={getOptimizedImageUrl(shop.banner, 1500)} className="w-full h-full object-cover" alt={shop.name} onError={(e) => { (e.target as HTMLImageElement).classList.add('opacity-0'); }} />) : (<div className="w-full h-full bg-gradient-to-r from-primary to-purple-900 opacity-90"></div>)}

                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-transparent"></div>
                </div>
                <div className="max-w-[1280px] mx-auto px-3 md:px-6 relative -mt-16 md:-mt-24 pb-4 flex flex-col md:flex-row items-end md:items-end gap-6 z-10">
                    <div className="w-28 h-28 md:w-40 md:h-40 bg-white dark:bg-dark rounded-[2rem] p-1.5 shadow-2xl border-4 border-white dark:border-dark-lighter shrink-0">
                        <img src={getOptimizedImageUrl(shop.logo || '', 400)} className="w-full h-full object-contain rounded-[1.5rem]" alt={shop.name} onError={(e) => { (e.target as HTMLImageElement).classList.add('opacity-0'); }} />

                    </div>
                    <div className="flex-1 mb-2 text-center md:text-left text-white md:text-gray-900 dark:md:text-white w-full">
                        <div className="flex flex-col md:flex-row md:items-center gap-2 md:gap-4 justify-center md:justify-start">
                            <h1 className="text-2xl md:text-4xl font-black uppercase italic tracking-tighter drop-shadow-md md:drop-shadow-none text-gray-900 dark:text-white md:text-gray-900 leading-none">{shop.name}</h1>
                            {config?.verifiedBadge !== false && shop.is_verified && (<span className="inline-flex items-center gap-1 bg-blue-600/90 text-white px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest shadow-lg border border-blue-400/50 backdrop-blur-sm mx-auto md:mx-0 w-fit"><BadgeCheck size={14} fill="currentColor"/> Officiel</span>)}
                        </div>
                        <p className="text-xs md:text-sm text-gray-600 md:text-gray-500 font-medium mt-2 line-clamp-1 max-w-2xl mx-auto md:mx-0 drop-shadow-md md:drop-shadow-none">{shop.description || "Bienvenue dans notre boutique officielle sur MALIBA."}</p>
                    </div>
                    <div className="flex gap-3 w-full md:w-auto mb-2">
                        <button onClick={handleFollowToggle} className={`flex-1 md:flex-none px-8 py-3 rounded-2xl font-black uppercase text-xs tracking-widest shadow-xl transition-all flex items-center justify-center gap-2 active:scale-95 ${isFollowing ? 'bg-gray-100 text-gray-900 hover:bg-red-50 hover:text-red-500' : 'bg-primary text-white hover:bg-blue-600'}`}>{isFollowing ? 'Suivi' : 'Suivre'} {isFollowing ? <CheckCircle size={16}/> : <UserPlus size={16}/>}</button>
                        <button onClick={() => navigate(`/dashboard/client/messages?conversation_id=new&recipient=${shop.owner_id}`)} className="px-4 py-3 bg-white dark:bg-white/10 text-gray-700 dark:text-white rounded-2xl border border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-white/20 transition shadow-sm"><MessageSquare size={20}/></button>
                    </div>
                </div>
            </div>
            <div className="border-b border-gray-200 dark:border-gray-800 bg-white dark:bg-dark-lighter sticky top-0 md:top-[70px] z-20 shadow-sm">
                <div className="max-w-[1280px] mx-auto px-3 md:px-6">
                    <div className="flex items-center justify-between overflow-x-auto no-scrollbar py-4 gap-8">
                        <div className="flex gap-8">
                            <div className="flex items-center gap-3 pr-8 border-r border-gray-100 dark:border-gray-700"><div className="text-center"><p className="text-xl font-black dark:text-white leading-none">{stats.productsCount}</p><p className="text-[9px] font-bold text-gray-400 uppercase tracking-widest">Produits</p></div></div>
                            <div className="flex items-center gap-3 pr-8 border-r border-gray-100 dark:border-gray-700"><div className="text-center"><p className="text-xl font-black dark:text-white leading-none">{stats.sales}</p><p className="text-[9px] font-bold text-gray-400 uppercase tracking-widest">Ventes</p></div></div>
                            <div className="flex items-center gap-3 pr-8 border-r border-gray-100 dark:border-gray-700"><div className="text-center"><p className="text-xl font-black dark:text-white leading-none">{stats.followers}</p><p className="text-[9px] font-bold text-gray-400 uppercase tracking-widest">Abonnés</p></div></div>
                            <div className="flex items-center gap-1"><Star size={18} className="text-yellow-400 fill-yellow-400 mb-1"/><div><p className="text-lg font-black dark:text-white leading-none">{shop.rating || 5.0}</p><p className="text-[9px] font-bold text-gray-400 uppercase tracking-widest">Avis</p></div></div>
                        </div>
                    </div>
                </div>
            </div>
            <div className="max-w-[1280px] mx-auto px-3 md:px-6 py-4 grid grid-cols-1 lg:grid-cols-4 gap-8">
                <div className="lg:col-span-3 space-y-4">
                    <div className="flex p-1 bg-gray-100 dark:bg-dark-lighter rounded-2xl w-fit">
                        <button onClick={() => setActiveTab('products')} className={`px-6 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${activeTab === 'products' ? 'bg-white dark:bg-gray-800 text-black dark:text-white shadow-sm' : 'text-gray-500 hover:text-gray-800 dark:hover:text-gray-300'}`}>Produits</button>
                        <button onClick={() => setActiveTab('about')} className={`px-6 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${activeTab === 'about' ? 'bg-white dark:bg-gray-800 text-black dark:text-white shadow-sm' : 'text-gray-500 hover:text-gray-800 dark:hover:text-gray-300'}`}>À Propos</button>
                        {config?.reviewsActive !== false && <button onClick={() => setActiveTab('reviews')} className={`px-6 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${activeTab === 'reviews' ? 'bg-white dark:bg-gray-800 text-black dark:text-white shadow-sm' : 'text-gray-500 hover:text-gray-800 dark:hover:text-gray-300'}`}>Avis Client</button>}
                    </div>
                    {activeTab === 'products' && (
                        <div className="animate-fade-in">
                            <div className="mb-6 relative">
                                <Search className="absolute left-4 top-3.5 text-gray-400" size={18}/>
                                <input type="text" placeholder="Rechercher dans la boutique..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="w-full pl-12 pr-4 py-3 bg-white dark:bg-dark-lighter border border-gray-100 dark:border-gray-800 rounded-2xl text-sm font-bold focus:ring-2 focus:ring-primary/20 outline-none dark:text-white shadow-sm transition-all"/>
                            </div>
                            {filteredProducts.length === 0 ? (
                                <div className="text-center py-20 bg-white dark:bg-dark-lighter rounded-[2rem] border border-dashed border-gray-200 dark:border-gray-800"><ShoppingBag size={48} className="mx-auto text-gray-300 mb-4"/><p className="text-gray-500 font-bold uppercase tracking-widest">Aucun produit trouvé.</p></div>
                            ) : (
                                <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4">
                                    {filteredProducts.map(product => <ProductCard key={product.id} product={product} />)}
                                </div>
                            )}
                        </div>
                    )}
                    {activeTab === 'about' && (
                        <div className="space-y-4 animate-fade-in">
                            <div className="bg-white dark:bg-dark-lighter p-8 rounded-[2.5rem] border border-gray-100 dark:border-gray-800 shadow-sm">
                                <h3 className="font-black text-xl text-gray-900 dark:text-white uppercase italic tracking-tighter mb-4 flex items-center gap-2"><Info size={24} className="text-primary"/> Qui sommes-nous ?</h3>
                                <p className="text-gray-600 dark:text-gray-300 leading-relaxed whitespace-pre-wrap font-medium text-sm">{shop.description || "Aucune description fournie par le vendeur."}</p>
                            </div>
                            <div className="grid md:grid-cols-2 gap-6">
                                <div className="bg-white dark:bg-dark-lighter p-8 rounded-[2.5rem] border border-gray-100 dark:border-gray-800 shadow-sm">
                                    <h4 className="font-black text-gray-900 dark:text-white uppercase tracking-widest text-xs mb-4 flex items-center gap-2"><Truck size={16} className="text-blue-500"/> Politique Livraison</h4>
                                    <p className="text-sm text-gray-500 dark:text-gray-400 leading-relaxed">{shop.policy_shipping || "Livraison via la Flotte Sécurisée MALIBA."}</p>
                                </div>
                                <div className="bg-white dark:bg-dark-lighter p-8 rounded-[2.5rem] border border-gray-100 dark:border-gray-800 shadow-sm">
                                    <h4 className="font-black text-gray-900 dark:text-white uppercase tracking-widest text-xs mb-4 flex items-center gap-2"><RotateCcw size={16} className="text-orange-500"/> Politique Retours</h4>
                                    <p className="text-sm text-gray-500 dark:text-gray-400 leading-relaxed">{shop.policy_return || "Retours acceptés sous 7 jours."}</p>
                                </div>
                            </div>
                        </div>
                    )}
                    {activeTab === 'reviews' && (
                        <div className="space-y-4 animate-fade-in">
                            <div className="bg-white dark:bg-dark-lighter p-8 rounded-[2.5rem] border border-gray-100 dark:border-gray-800 shadow-sm">
                                <h3 className="font-black text-xl text-gray-900 dark:text-white uppercase italic tracking-tighter mb-6 flex items-center gap-2">
                                    <Star size={24} className="text-yellow-400" /> Avis et Note Globale Vendeur
                                </h3>
                                {reviews.length === 0 ? (
                                    <p className="text-gray-500 font-medium">Boutique sans avis pour le moment.</p>
                                ) : (
                                    <div className="space-y-6">
                                        {reviews.map((r, i) => (
                                            <div key={i} className="border-b border-gray-100 dark:border-gray-800 pb-5 last:border-0 last:pb-0 flex gap-4">
                                                <div className="w-10 h-10 rounded-full bg-gray-100 dark:bg-gray-800 shrink-0 overflow-hidden">
                                                    {r.user_avatar ? <img src={r.user_avatar} onError={(e) => { (e.target as HTMLImageElement).classList.add('opacity-0'); }} className="w-full h-full object-cover"/> : <div className="w-full h-full flex items-center justify-center font-bold text-gray-400">{r.user_name?.charAt(0) || 'U'}</div>}

                                                </div>
                                                <div className="flex-1">
                                                    <div className="flex items-center justify-between mb-1">
                                                        <h4 className="font-bold text-sm text-gray-900 dark:text-white">{r.user_name || 'Client Anonyme'}</h4>
                                                        <span className="text-[10px] text-gray-400">{new Date(r.created_at).toLocaleDateString()}</span>
                                                    </div>
                                                    <div className="flex text-yellow-400 mb-2">
                                                        {[1,2,3,4,5].map(star => <Star key={star} size={12} fill={star <= (r.vendor_rating || 0) ? "currentColor" : "none"} className={star > (r.vendor_rating || 0) ? "text-gray-300" : ""} />)}
                                                    </div>
                                                    <p className="text-xs text-gray-600 dark:text-gray-300 bg-gray-50 dark:bg-black/20 p-3 rounded-xl rounded-tl-none line-clamp-4">
                                                        {r.comment || "Aucun commentaire laissé."}
                                                    </p>
                                                    {r.products && r.products.name && (
                                                        <p className="mt-2 text-[9px] uppercase tracking-widest text-primary font-bold">Produit acheté : {r.products.name}</p>
                                                    )}
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </div>
                    )}
                </div>
                <div className="lg:col-span-1 space-y-4">
                    <div className="bg-white dark:bg-dark-lighter p-6 rounded-[2.5rem] border border-gray-100 dark:border-gray-800 shadow-sm">
                        <h4 className="font-black text-gray-900 dark:text-white uppercase tracking-widest text-xs mb-6">Contact & Info</h4>
                        <div className="space-y-4">
                            {shop.region && (<div className="flex items-center gap-3 text-sm text-gray-600 dark:text-gray-300"><div className="w-8 h-8 rounded-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center text-gray-500"><MapPin size={16}/></div><span className="font-medium">{shop.region}, Sénégal</span></div>)}
                            <div className="flex items-center gap-3 text-sm text-gray-600 dark:text-gray-300"><div className="w-8 h-8 rounded-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center text-gray-500"><Calendar size={16}/></div><span className="font-medium">Sur Maliba depuis {new Date(shop.created_at).getFullYear()}</span></div>
                        </div>
                        <div className="mt-8 pt-6 border-t border-gray-100 dark:border-gray-700">
                            <h5 className="font-black text-gray-400 uppercase tracking-widest text-[10px] mb-4">Réseaux Sociaux</h5>
                            <div className="flex gap-2">
                                {shop.socials?.facebook && <a href={shop.socials.facebook} target="_blank" className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center hover:bg-blue-600 hover:text-white transition"><Facebook size={20}/></a>}
                                {shop.socials?.instagram && <a href={shop.socials.instagram} target="_blank" className="w-10 h-10 rounded-xl bg-pink-50 text-pink-600 flex items-center justify-center hover:bg-pink-600 hover:text-white transition"><Instagram size={20}/></a>}
                                {shop.socials?.tiktok && <a href={shop.socials.tiktok} target="_blank" className="w-10 h-10 rounded-xl bg-gray-50 text-black flex items-center justify-center hover:bg-black hover:text-white transition"><MessageSquare size={20}/></a>}
                                {shop.socials?.website && <a href={shop.socials.website} target="_blank" className="w-10 h-10 rounded-xl bg-green-50 text-green-600 flex items-center justify-center hover:bg-green-600 hover:text-white transition"><Globe size={20}/></a>}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};
