
import React, { useState, useEffect, useRef } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Menu, X, Search, ShoppingCart, User, LogOut, LayoutDashboard,
  Store, Package, ShoppingBag, Heart, MessageSquare, Bell, Settings,
  ShieldCheck, Wallet, Users, Mail, CheckCircle, ChevronDown, ChevronRight, ArrowRight, 
  Lock, Facebook, Instagram, Twitter, Linkedin, Youtube, Sun, Moon,
  Home, Banknote, Star, Zap, Phone, HelpCircle, Languages, Laptop, Smartphone, Tv,
  Loader, Megaphone, Mic, Camera, Image as ImageIcon, Bike, Map as MapIcon, History, Activity, Briefcase,
  Navigation, Globe, ArrowLeftRight, BarChart3, PieChart, TrendingUp, Tag, Truck, Info, FileText, Shield, Grid,
  StopCircle, PlayCircle, Sparkles, Layers, LayoutGrid, Award, BarChart, CheckCheck, Clock, ClipboardList, HelpCircle as HelpIcon, PhoneCall,
  ArrowLeft, FileCheck, Sliders, List, Apple, Play, MicOff, ScanLine, LifeBuoy, RefreshCw
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useUI } from '../contexts/UIContext';
import { supabase } from '../lib/supabaseClient';
import { ChatBot } from './ChatBot';
import { BannerManager } from './BannerManager';
import { CartNotification } from './CartNotification';
import { Footer } from './Footer';
import { MalibaLogo } from './UI';
import { Notification as MalibaNotification } from '../types';
import { SUPPORT_ADMIN_ID } from '../constants';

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


// ─── ERROR BOUNDARY GLOBAL MALIBA ───────────────────────────────────────────
interface ErrorBoundaryState { hasError: boolean; error?: Error; }
class ErrorBoundary extends React.Component<{ children: React.ReactNode }, ErrorBoundaryState> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, error };
  }
  componentDidCatch(error: Error, info: React.ErrorInfo) {
    console.error('[MALIBA ErrorBoundary]', { 
        timestamp: new Date().toISOString(), 
        error: error.message, 
        stack: error.stack, 
        componentStack: info.componentStack 
    });
    // En production, envoyer à un service de monitoring (ex: Sentry)
    if (import.meta.env.PROD) {
      // Sentry.captureException(error, { extra: info });
    }
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50 dark:bg-gray-950 p-6 text-center">
          <div className="text-7xl mb-6">⚠️</div>
          <h1 className="text-2xl font-black text-gray-800 dark:text-white mb-2 uppercase tracking-wide">
            Une erreur est survenue
          </h1>
          <p className="text-gray-500 dark:text-gray-400 mb-2 max-w-md">
            Quelque chose s'est mal passé. Notre équipe a été notifiée.
          </p>
          <p className="text-xs text-gray-400 dark:text-gray-600 mb-8 font-mono bg-gray-100 dark:bg-gray-900 px-4 py-2 rounded-lg">
            {this.state.error?.message || 'Erreur inconnue'}
          </p>
          <button
            onClick={() => { this.setState({ hasError: false }); window.location.href = '/'; }}
            className="bg-primary text-white px-8 py-3 rounded-xl font-black uppercase tracking-widest text-sm hover:bg-primary/90 active:scale-95 transition-all shadow-lg shadow-primary/20"
          >
            Retourner à l'accueil
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}
// ─────────────────────────────────────────────────────────────────────────────

/**
 * BOUTON DE RETOUR GLOBAL (OPTIMISÉ COMPACT)
 */
const GlobalBackButton = () => {
    const location = useLocation();
    const navigate = useNavigate();
    
    // Ne pas afficher sur l'accueil
    if (location.pathname === '/' || location.pathname === '') return null;

    return (
        <div className="fixed top-[3.8rem] left-2 md:top-32 md:left-8 z-40 pointer-events-none animate-fade-in">
            <button 
                onClick={() => navigate(-1)}
                className="pointer-events-auto group flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/40 dark:bg-black/30 backdrop-blur-md border border-white/20 dark:border-white/5 text-gray-500 dark:text-gray-400 hover:text-primary hover:bg-white/80 dark:hover:bg-black/80 transition-all duration-300 shadow-sm active:scale-95"
                title="Retour"
            >
                <ArrowLeft size={14} strokeWidth={2.5} className="group-hover:-translate-x-0.5 transition-transform" />
                <span className="text-[8px] font-black uppercase tracking-widest opacity-80 group-hover:opacity-100 hidden sm:inline">Retour</span>
            </button>
        </div>
    );
};

const GlobalNotificationHandler = () => {
    const { user, role: userRole } = useAuth();
    const navigate = useNavigate();
    const [toasts, setToasts] = useState<{id: string, db_id: string, title: string, message: string, type: string, link?: string}[]>([]);

    useEffect(() => {
        if (!user) return;
        
        // Déterminer la table en fonction du rôle
        const isVendor = userRole === 'vendor';
        const tableName = isVendor ? 'vendor_notifications' : 'notifications';
        
        let channel: any = null;
        try {
            channel = supabase.channel(`realtime:public:${tableName}:user_id=eq.${user.id}`)
                .on('postgres_changes', { 
                    event: 'INSERT', 
                    schema: 'public', 
                    table: tableName, 
                    filter: `user_id=eq.${user.id}` 
                }, (payload) => {
                    const newNotif = payload.new;
                    
                    try {
                      const audio = new Audio('https://assets.mixkit.co/active_storage/sfx/2869/2869-preview.mp3');
                      audio.volume = 0.2;
                      audio.play().catch(() => {});
                    } catch(e) {}

                    const id = Date.now().toString();
                    setToasts(prev => [...prev, { 
                        id, 
                        db_id: newNotif.id,
                        title: "MALIBA", 
                        message: newNotif.message, 
                        type: newNotif.type,
                        link: newNotif.link || (newNotif.type === 'message' ? (isVendor ? '/dashboard/vendor/messages' : '/dashboard/client/messages') : null)
                    }]);
                    
                    window.dispatchEvent(new CustomEvent('notification_received'));
                });
            channel.subscribe();
        } catch (err) {
            console.error('[MALIBA] Failed to subscribe to postgres notification updates:', err);
        }

        return () => { if (channel) supabase.removeChannel(channel); };
    }, [user]);

    const markAsRead = async (db_id: string) => {
        const isVendor = userRole === 'vendor';
        const tableName = isVendor ? 'vendor_notifications' : 'notifications';
        await supabase.from(tableName).update({ read: true }).eq('id', db_id);
        window.dispatchEvent(new CustomEvent('notification_received'));
    };

    const handleToastClick = async (toast: {id: string, db_id: string, link?: string}) => {
        await markAsRead(toast.db_id);
        if (toast.link) {
            navigate(toast.link);
        }
        setToasts(prev => prev.filter(t => t.id !== toast.id));
    };

    const closeToast = async (e: React.MouseEvent, id: string, db_id: string) => {
        e.stopPropagation();
        e.preventDefault();
        setToasts(prev => prev.filter(t => t.id !== id));
        await markAsRead(db_id);
    };

    if (toasts.length === 0) return null;

    return (
        <div className="fixed top-20 right-4 z-[99999] flex flex-col gap-3 pointer-events-none max-w-[calc(100vw-32px)]">
            {toasts.map(toast => (
                <div 
                    key={toast.id} 
                    onClick={() => handleToastClick(toast)}
                    className="bg-white dark:bg-dark-lighter p-4 rounded-[2rem] border-l-[8px] border-primary pointer-events-auto animate-slide-in-right flex items-start gap-4 w-80 shadow-[0_20px_50px_rgba(0,0,0,0.25)] border border-gray-100 dark:border-gray-800 cursor-pointer group hover:scale-[1.02] active:scale-95 transition-all"
                >
                    <div className="shrink-0 mt-1">
                        <MalibaLogo size={36} showText={false} variant="primary" />
                    </div>
                    <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between mb-1">
                            <h4 className="font-black text-[12px] text-primary truncate uppercase italic tracking-tighter leading-tight">
                                {toast.title}
                            </h4>
                            {toast.type === 'message' && <MessageSquare size={12} className="text-primary animate-pulse" fill="currentColor"/>}
                        </div>
                        <p className="text-[11px] text-gray-800 dark:text-gray-200 leading-snug line-clamp-3 font-bold group-hover:text-primary transition-colors">
                            {toast.message}
                        </p>
                        <div className="mt-2 flex items-center gap-1.5 text-[8px] font-black text-gray-400 uppercase tracking-widest group-hover:text-primary transition-colors">
                            Voir le détail <ArrowRight size={10} strokeWidth={3} />
                        </div>
                    </div>
                    <button 
                        onClick={(e) => closeToast(e, toast.id, toast.db_id)} 
                        className="text-gray-300 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 p-2 rounded-full transition-all pointer-events-auto"
                        title="Fermer et marquer comme lu"
                    >
                        <X size={18} strokeWidth={3}/>
                    </button>
                </div>
            ))}
        </div>
    );
};

const NotificationBell = ({ forceRole }: { forceRole?: 'client' | 'vendor' | 'courier' }) => {
    const { user, role: userRole } = useAuth();
    const location = useLocation();
    const [notifications, setNotifications] = useState<MalibaNotification[]>([]);
    const [unreadCount, setUnreadCount] = useState(0);
    const [isOpen, setIsOpen] = useState(false);
    const [loading, setLoading] = useState(false);
    const dropdownRef = useRef<HTMLDivElement>(null);
    const navigate = useNavigate();

    const isVendor = React.useMemo(() => {
        if (forceRole) return forceRole === 'vendor';
        if (location.pathname.startsWith('/dashboard/vendor')) return true;
        if (location.pathname.startsWith('/dashboard/client')) return false;
        return userRole === 'vendor';
    }, [forceRole, location.pathname, userRole]);

    const fetchNotifications = React.useCallback(async () => {
        if (!user) return;
        setLoading(true);
        const tableName = isVendor ? 'vendor_notifications' : 'notifications';

        try {
            const { data, error } = await supabase
                .from(tableName)
                .select('*')
                .eq('user_id', user.id)
                .order('created_at', { ascending: false })
                .limit(5);
            
            if (error) {
                console.error(`[MALIBA] Error fetching from ${tableName}:`, error);
                setNotifications([]);
                setUnreadCount(0);
            } else if (data) {
                setNotifications(data as MalibaNotification[]);
                const { count } = await supabase.from(tableName).select('*', { count: 'exact', head: true }).eq('user_id', user.id).eq('read', false);
                const finalCount = count || 0;
                setUnreadCount(finalCount);
                window.dispatchEvent(new CustomEvent('unread_count_updated', { detail: finalCount }));
            }
        } catch (err) {
            console.error('[MALIBA] Exception in fetchNotifications:', err);
        } finally {
            setLoading(false);
        }
    }, [user, isVendor]);

    useEffect(() => {
        if (!user) return;
        fetchNotifications();
        
        const tableName = isVendor ? 'vendor_notifications' : 'notifications';

        let channel: any = null;
        try {
            channel = supabase.channel(`bell_sync:${user.id}_${tableName}`)
                .on('postgres_changes', { 
                    event: '*', 
                    schema: 'public', 
                    table: tableName, 
                    filter: `user_id=eq.${user.id}` 
                }, () => {
                    fetchNotifications();
                });
            channel.subscribe();
        } catch (err) {
            console.error('[MALIBA] Failed to subscribe to bell_sync realtime notifications:', err);
        }

        const handleNotif = () => fetchNotifications();
        window.addEventListener('notification_received', handleNotif);
        
        const handleClickOutside = (event: MouseEvent) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        
        return () => {
            if (channel) supabase.removeChannel(channel);
            window.removeEventListener('notification_received', handleNotif);
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, [user, isVendor, fetchNotifications]);

    const markAllRead = async () => {
        if (!user) return;
        const tableName = isVendor ? 'vendor_notifications' : 'notifications';
        await supabase.from(tableName).update({ read: true }).eq('user_id', user.id);
        fetchNotifications();
    };

    const handleItemClick = async (notif: MalibaNotification) => {
        if (!notif.read) {
            const tableName = isVendor ? 'vendor_notifications' : 'notifications';
            await supabase.from(tableName).update({ read: true }).eq('id', notif.id);
            window.dispatchEvent(new CustomEvent('notification_received'));
        }
        setIsOpen(false);
        if (notif.link) navigate(notif.link);
    };

    return (
        <div className="relative" ref={dropdownRef}>
            <button 
                onClick={() => setIsOpen(!isOpen)}
                className={`relative w-9 h-9 md:w-11 md:h-11 flex items-center justify-center transition-all duration-300 group outline-none active:scale-95 ${isOpen ? 'text-primary' : 'text-gray-700 dark:text-gray-300'} bg-transparent border-none rounded-full`}
            >
                <div className="md:hidden flex items-center justify-center">
                    <Bell size={18} strokeWidth={2.5} className={`relative z-10 transition-colors duration-300 ${isOpen ? 'text-primary' : 'group-hover:text-primary'}`} />
                </div>
                <div className="hidden md:flex items-center justify-center">
                    <Bell size={24} strokeWidth={2.5} className={`relative z-10 transition-colors duration-300 ${isOpen ? 'text-primary' : 'group-hover:text-primary'}`} />
                </div>
                {unreadCount > 0 && (
                    <span className="absolute top-0 right-0 bg-rose-500 text-white text-[7px] md:text-[8px] font-black w-[14px] h-[14px] md:w-[16px] md:h-[16px] rounded-full flex items-center justify-center border ring-1 md:ring-2 ring-white dark:ring-[#070708] shadow-sm transform group-hover:scale-110 group-hover:-translate-y-0.5 transition-all duration-300">
                        {unreadCount > 99 ? '99+' : unreadCount}
                    </span>
                )}
            </button>

            {isOpen && (
                <div className="absolute top-full right-[-80px] md:right-[-10px] mt-4 w-80 max-w-[calc(100vw-32px)] bg-white dark:bg-dark-lighter rounded-[2rem] shadow-[0_20px_60px_-15px_rgba(0,0,0,0.3)] border border-gray-100 dark:border-white/10 overflow-hidden animate-fade-in z-[1100] origin-top-right">
                    {/* Top Arrow */}
                    <div className="absolute -top-1.5 right-[88px] md:right-[22px] w-3 h-3 bg-gray-50 dark:bg-white/5 border-t border-l border-gray-100 dark:border-white/10 rotate-45 z-10"></div>
                    
                    <div className="p-4 border-b border-gray-100 dark:border-white/5 flex items-center justify-between bg-gray-50/50 dark:bg-white/5 relative z-20">
                        <h3 className="font-black text-[10px] uppercase tracking-widest text-gray-900 dark:text-white italic">Alertes MALIBA</h3>
                        {unreadCount > 0 && (
                            <button onClick={markAllRead} className="text-[9px] font-black uppercase text-primary hover:underline">Tout lire</button>
                        )}
                    </div>

                    <div className="max-h-[320px] overflow-y-auto no-scrollbar">
                        {loading && notifications.length === 0 ? (
                            <div className="p-10 text-center"><Loader className="animate-spin mx-auto text-primary" size={20}/></div>
                        ) : notifications.length === 0 ? (
                            <div className="p-10 text-center flex flex-col items-center gap-2">
                                <Bell size={24} className="text-gray-200 dark:text-gray-800"/>
                                <p className="text-[9px] font-black text-gray-400 uppercase tracking-tighter">Aucune notification</p>
                            </div>
                        ) : (
                            <div className="divide-y divide-gray-50 dark:divide-white/5">
                                {notifications.map(notif => (
                                    <div 
                                        key={notif.id} 
                                        onClick={() => handleItemClick(notif)}
                                        className={`p-4 flex gap-3 cursor-pointer transition-colors ${notif.read ? 'opacity-50 grayscale-[0.5]' : 'bg-primary/5 hover:bg-primary/10 border-l-[4px] border-primary'}`}
                                    >
                                        <div className="shrink-0 mt-1">
                                            <MalibaLogo size={28} showText={false} variant="primary" />
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <p className={`text-[10px] uppercase italic tracking-tighter truncate ${notif.read ? 'font-bold text-gray-700' : 'font-black text-primary'}`}>MALIBA</p>
                                            <p className="text-[9px] text-gray-500 dark:text-gray-400 line-clamp-2 mt-0.5 leading-tight font-medium">{notif.message}</p>
                                            <p className="text-[7px] text-gray-400 mt-1.5 font-bold uppercase tracking-widest">{new Date(notif.created_at || notif.date).toLocaleDateString()}</p>
                                        </div>
                                        {!notif.read && <div className="w-1.5 h-1.5 bg-primary rounded-full shrink-0 mt-1.5"></div>}
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    <Link 
                        to={isVendor ? "/dashboard/vendor/notifications" : "/dashboard/client/notifications"} 
                        onClick={() => setIsOpen(false)}
                        className="block text-center p-3 text-[9px] font-black uppercase tracking-[0.2em] bg-gray-900 dark:bg-white text-white dark:text-black hover:opacity-90 transition-all"
                    >
                        Voir tout l'historique
                    </Link>
                </div>
            )}
        </div>
    );
};

const IntelligentSearch = ({ isMobile = false, onClose = () => {} }: { isMobile?: boolean, onClose?: () => void }) => {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<{products: unknown[], shops: unknown[]}>({products: [], shops: []});
  const [showResults, setShowResults] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  
  const searchRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();

  const handleImageSearch = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsAnalyzing(true);
    setIsLoading(true);
    try {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = async () => {
            const base64Data = (reader.result as string).split(',')[1];
            const { data: { session } } = await supabase.auth.getSession();
            const token = session?.access_token;
            const res = await fetch('/api/image-search', {
              method: 'POST',
              headers: { 
                'Content-Type': 'application/json',
                ...(token ? { 'Authorization': `Bearer ${token}` } : {})
              },
              body: JSON.stringify({ imageBase64: base64Data, mimeType: file.type })
            });
            const responseData = await res.json();
            if (!res.ok) throw new Error(responseData.error || 'Erreur IA');
            const identifiedQuery = responseData?.query || '';
            setQuery(identifiedQuery);
            triggerSearch(identifiedQuery);
        };
    } catch (err) { console.error(err); } finally { setIsAnalyzing(false); setIsLoading(false); }
  };

  const handleVoiceSearch = () => {
    // Vérification de compatibilité navigateur (Chrome, Edge, Safari, Firefox récents)
    // @ts-ignore
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      showToast("La recherche vocale n'est pas supportée par votre navigateur.");
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = 'fr-FR'; // Langue française par défaut
    recognition.interimResults = false; // On attend le résultat final
    recognition.maxAlternatives = 1;

    setIsRecording(true);
    setQuery("Je vous écoute..."); // Feedback visuel immédiat

    recognition.onstart = () => {
      setIsRecording(true);
    };

    recognition.onresult = (event: unknown) => {
      const transcript = event.results[0][0].transcript;
      setQuery(transcript);
      triggerSearch(transcript);
      setIsRecording(false);
    };

    recognition.onerror = (event: unknown) => {
      console.error("Erreur reconnaissance vocale :", event.error);
      if (event.error === 'not-allowed') {
        showToast("L'accès au microphone a été bloqué. Veuillez autoriser le microphone dans les paramètres de votre navigateur pour utiliser la recherche vocale.");
      }
      setIsRecording(false);
      setQuery(""); // Reset en cas d'erreur
    };

    recognition.onend = () => {
      setIsRecording(false);
    };

    recognition.start();
  };

  const triggerSearch = (q: string) => { 
      if (!q.trim()) return; 
      onClose(); 
      navigate(`/products?search=${encodeURIComponent(q)}`); 
  };

  const clearSearch = () => {
      setQuery('');
      setResults({products: [], shops: []});
      inputRef.current?.focus();
  };

  useEffect(() => { if (isMobile && inputRef.current) setTimeout(() => inputRef.current?.focus(), 300); }, [isMobile]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => { if (searchRef.current && !searchRef.current.contains(event.target as Node)) setShowResults(false); };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    const fetchResults = async () => {
      if (query.length < 2) { setResults({products: [], shops: []}); return; }
      // Ne pas lancer la recherche si c'est le message placeholder "Je vous écoute..."
      if (query === "Je vous écoute...") return;

      setIsLoading(true);
      try {
        const { data: products } = await supabase
            .from('products')
            .select('id, name, category, image, price, shops!inner(status)')
            .ilike('name', `%${query}%`)
            .eq('status', 'active')
            .in('shops.status', ['active', 'Validated'])
            .limit(5);
            
        const { data: shops } = await supabase
            .from('shops')
            .select('id, name, logo')
            .ilike('name', `%${query}%`)
            .in('status', ['active', 'Validated'])
            .limit(2);
            
        setResults({ products: products || [], shops: shops || [] });
        setShowResults(true);
      } catch (err) { console.error(err); } finally { setIsLoading(false); }
    };
    const timer = setTimeout(fetchResults, 300);
    return () => clearTimeout(timer);
  }, [query]);

  return (
    <div ref={searchRef} className="w-full relative">
       <div 
         className={`relative flex items-center w-full bg-gray-100/80 dark:bg-white/[0.03] border transition-all duration-500 rounded-full pr-2 pl-5 h-11 md:h-13
         ${(isAnalyzing || isRecording) ? 'border-primary ring-4 ring-primary/10 bg-white dark:bg-black shadow-lg shadow-primary/5' : 'border-transparent focus-within:border-primary/40 focus-within:bg-white dark:focus-within:bg-black focus-within:shadow-xl focus-within:shadow-primary/5 hover:bg-white dark:hover:bg-white/[0.06] hover:border-gray-200 dark:hover:border-white/10'}
         `}
       >
         <div className="mr-3.5 shrink-0">
             {isAnalyzing ? (
                 <Sparkles size={22} className="text-primary animate-pulse" />
             ) : isRecording ? (
                 <div className="relative">
                     <span className="absolute inset-0 rounded-full bg-red-500 opacity-20 animate-ping"></span>
                     <Mic size={22} className="text-red-500 relative z-10" />
                 </div>
             ) : (
                 <Search size={20} className="text-gray-400 group-focus-within:text-primary transition-colors" />
             )}
         </div>

         <input 
            ref={inputRef} 
            type="text" 
            value={query} 
            onChange={(e) => setQuery(e.target.value)} 
            onFocus={() => query.length >= 2 && setShowResults(true)} 
            onKeyDown={(e) => e.key === 'Enter' && triggerSearch(query)} 
            placeholder={isRecording ? "Je vous écoute..." : isAnalyzing ? "Description par image..." : "Rechercher des produits, boutiques..."} 
            className="flex-1 bg-transparent py-2 text-[15px] focus:outline-none text-gray-900 dark:text-gray-100 placeholder-gray-400/80 font-medium h-full" 
            disabled={isAnalyzing}
         />

         <div className="flex items-center gap-1 pl-2">
            {query && !isRecording && !isAnalyzing && (
                <button onClick={clearSearch} className="p-2 rounded-full text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/20 transition-all active:scale-90">
                    <X size={18} strokeWidth={2.5} />
                </button>
            )}
            
            <div className="h-6 w-px bg-gray-200 dark:bg-white/10 mx-1.5"></div>

            <button 
                onClick={handleVoiceSearch} 
                className={`p-2.5 rounded-full transition-all duration-300 active:scale-90 ${isRecording ? 'text-white bg-red-500 shadow-lg shadow-red-500/20' : 'text-gray-400 hover:text-primary hover:bg-primary/5'}`} 
                title="Recherche vocale"
            >
                <Mic size={20} />
            </button>
            
            <button 
                onClick={() => fileInputRef.current?.click()} 
                className={`p-2.5 rounded-full transition-all duration-300 active:scale-90 ${isAnalyzing ? 'text-white bg-primary shadow-lg shadow-primary/20' : 'text-gray-400 hover:text-primary hover:bg-primary/5'}`} 
                title="Recherche par image"
            >
                {isAnalyzing ? <ScanLine size={20} className="animate-pulse"/> : <Camera size={20} />}
            </button>
         </div>
         
         <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={handleImageSearch} />
       </div>

       {showResults && (results.products.length > 0 || results.shops.length > 0) && (
         <div className="absolute top-full left-0 w-full mt-3 bg-white/95 dark:bg-[#070708]/95 backdrop-blur-3xl rounded-[2.5rem] border border-slate-150/40 dark:border-white/5 shadow-[0_25px_60px_-15px_rgba(0,0,0,0.30)] overflow-hidden animate-fade-in z-[110]">
            <div className="p-2 space-y-1 max-h-[400px] overflow-y-auto">
                {results.shops.length > 0 && (
                <div className="p-2">
                    <p className="text-[9px] font-black text-primary/80 uppercase mb-3 px-2 tracking-[0.2em] italic">Boutiques trouvées</p>
                    {results.shops.map(shop => (
                    <Link to={`/shops/${shop.id}`} key={shop.id} onClick={() => { setShowResults(false); onClose(); }} className="flex items-center gap-3 p-2 hover:bg-gray-50 dark:hover:bg-white/5 rounded-2xl transition group">
                        <div className="w-10 h-10 rounded-full border-2 border-white dark:border-gray-700 overflow-hidden shadow-sm">
                            <img src={shop.logo || 'https://via.placeholder.com/40'} className="w-full h-full object-cover" />
                        </div>
                        <p className="text-sm font-bold text-gray-800 dark:text-gray-200 group-hover:text-primary transition-colors">{shop.name}</p>
                    </Link>
                    ))}
                </div>
                )}
                {results.products.length > 0 && (
                <div className="p-2">
                    <p className="text-[9px] font-black text-primary/80 uppercase mb-3 px-2 tracking-[0.2em] italic">Produits suggérés</p>
                    <div className="space-y-1">
                        {results.products.map(prod => (
                        <Link to={`/products/${prod.id}`} key={prod.id} onClick={() => { setShowResults(false); onClose(); }} className="flex items-center gap-4 p-2 hover:bg-gray-50 dark:hover:bg-white/5 rounded-2xl transition group">
                            <div className="w-12 h-12 rounded-xl bg-gray-100 dark:bg-gray-800 overflow-hidden shrink-0 border border-gray-100 dark:border-gray-700 group-hover:border-primary/30 transition-colors">
                                <img src={prod.image} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"/>
                            </div>
                            <div className="flex-1 min-w-0">
                                <p className="text-sm font-bold text-gray-800 dark:text-gray-200 truncate group-hover:text-primary transition-colors">{prod.name}</p>
                                <p className="text-xs text-primary font-black mt-0.5">{prod.price.toLocaleString()} F</p>
                            </div>
                        </Link>
                        ))}
                    </div>
                </div>
                )}
                <div className="p-2 border-t border-gray-50 dark:border-white/5">
                    <button onClick={() => triggerSearch(query)} className="w-full py-3 bg-gray-50 dark:bg-white/5 rounded-xl text-xs font-bold text-center text-gray-600 dark:text-gray-300 hover:bg-primary hover:text-white transition-colors">
                        Voir tous les résultats pour "{query}"
                    </button>
                </div>
            </div>
         </div>
       )}
    </div>
  );
};

const DashboardSidebar = ({ role, isOpen, setIsOpen }: { role: string, isOpen: boolean, setIsOpen: (val: boolean) => void }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, signOut, role: userRole } = useAuth();
  
  const vendorLinks = [
    { label: 'Tableau de bord', icon: <LayoutGrid size={20}/>, path: '/dashboard/vendor' },
    { label: 'Analytics', icon: <BarChart size={20}/>, path: '/dashboard/vendor/analytics' },
    { label: 'Produits', icon: <Package size={20}/>, path: '/dashboard/vendor/products' },
    { label: 'Commandes', icon: <Truck size={20}/>, path: '/dashboard/vendor/orders' },
    { label: 'Livreurs', icon: <Bike size={20}/>, path: '/dashboard/vendor/couriers' },
    { label: 'Finances', icon: <Wallet size={20}/>, path: '/dashboard/vendor/finances' },
    { label: 'Retraits', icon: <Banknote size={20}/>, path: '/dashboard/vendor/withdrawals' },
    { label: 'Clients', icon: <Users size={20}/>, path: '/dashboard/vendor/customers' },
    { label: 'Avis', icon: <Star size={20}/>, path: '/dashboard/vendor/reviews' },
    { label: 'Marketing', icon: <Megaphone size={20}/>, path: '/dashboard/vendor/marketing' },
    { label: 'Messages', icon: <MessageSquare size={20}/>, path: '/dashboard/vendor/messages' },
    { label: 'Notifications', icon: <Bell size={20}/>, path: '/dashboard/vendor/notifications' },
    { label: 'Paramètres', icon: <Settings size={20}/>, path: '/dashboard/vendor/settings' },
    { label: 'Support', icon: <LifeBuoy size={20}/>, path: '/dashboard/vendor/support' },
  ];
  
  const mainLinks = [
    { label: 'Accueil', icon: <Home size={20}/>, path: '/' },
    { label: 'Catégories', icon: <Grid size={20}/>, path: '/categories' },
    { label: 'Boutiques', icon: <Store size={20}/>, path: '/shops' },
    { label: 'Promotions', icon: <Tag size={20}/>, path: '/products?promo=true' },
  ];
  
  const clientLinks = [
    { label: 'Mon Compte', icon: <LayoutGrid size={20}/>, path: '/dashboard/client' },
    { label: 'Mes Commandes', icon: <ShoppingBag size={20}/>, path: '/dashboard/client/orders' },
    { label: 'Mes Favoris', icon: <Heart size={20}/>, path: '/dashboard/client/favorites' },
    { label: 'Mes Boutiques', icon: <Store size={20}/>, path: '/dashboard/client/shops' },
    { label: 'Messages', icon: <MessageSquare size={20}/>, path: '/dashboard/client/messages' },
    { label: 'Notifications', icon: <Bell size={20}/>, path: '/dashboard/client/notifications' },
    { label: 'Paramètres', icon: <Settings size={20}/>, path: '/dashboard/client/settings' },
    { label: 'Support', icon: <LifeBuoy size={20}/>, path: '/dashboard/client/support' },
  ];
  
  const courierLinks = [
    { label: 'Accueil Livreur', icon: <LayoutGrid size={20}/>, path: '/dashboard/courier' },
    { label: 'Missions Disponibles', icon: <ShoppingBag size={20}/>, path: '/dashboard/courier/missions' },
    { label: 'Mon Profil Pro', icon: <User size={20}/>, path: '/dashboard/courier/profile' },
  ];

  let links = clientLinks;
  if (role === 'vendor') links = vendorLinks;
  if (role === 'courier') links = courierLinks;

  const isPermanentVendor = user?.user_metadata?.role === 'vendor';

  return (
    <>
      {isOpen && (
        <div className="fixed inset-0 bg-black/60 z-[120] md:hidden backdrop-blur-sm animate-fade-in" onClick={() => setIsOpen(false)}/>
      )}
      <aside className={`fixed md:sticky top-0 left-0 z-[130] h-full md:h-screen w-[280px] bg-white dark:bg-dark-lighter border-r border-gray-100 dark:border-white/5 transition-transform duration-300 ${isOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'} flex flex-col`}>
        <div className="p-6 border-b border-gray-100 dark:border-white/5 flex items-center justify-between h-20">
           <Link to="/"><MalibaLogo variant="primary" size={32} /></Link>
           <button onClick={() => setIsOpen(false)} className="p-2 text-gray-500 hover:text-red-500 md:hidden"><X size={24}/></button>
        </div>
        <div className="flex-1 overflow-y-auto no-scrollbar py-2 px-4 space-y-6">
          <div className="space-y-1">
            <p className="text-[9px] font-black text-gray-400 uppercase tracking-[0.2em] mb-2 px-4 opacity-70">Tableau de bord</p>
            {links.map((link) => {
              const isActive = location.pathname === link.path || (location.pathname.startsWith(link.path) && link.path !== '/dashboard/vendor' && link.path !== '/dashboard/client' && link.path !== '/dashboard/courier');
              return (
                <Link
                  key={link.path}
                  to={link.path}
                  onClick={() => window.innerWidth < 768 && setIsOpen(false)}
                  className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold transition-all group ${isActive ? 'bg-primary text-white shadow-lg shadow-primary/20' : 'text-gray-500 hover:bg-gray-50 dark:hover:bg-white/5 hover:text-gray-900 dark:hover:text-white'}`}
                >
                  <span className={`${isActive ? 'text-white' : 'text-gray-400 group-hover:text-primary transition-colors'}`}>{link.icon}</span>
                  {link.label}
                </Link>
              );
            })}
          </div>

          <div className="space-y-1">
            <p className="text-[9px] font-black text-gray-400 uppercase tracking-[0.2em] mb-2 px-4 opacity-70">Menu Principal</p>
            {mainLinks.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                onClick={() => window.innerWidth < 768 && setIsOpen(false)}
                className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold text-gray-500 hover:bg-gray-50 dark:hover:bg-white/5 hover:text-gray-900 dark:hover:text-white transition-all group"
              >
                <span className="text-gray-400 group-hover:text-primary transition-colors">{link.icon}</span>
                {link.label}
              </Link>
            ))}
          </div>
        </div>
        <div className="p-4 border-t border-gray-100 dark:border-white/5 space-y-1">
           {role !== 'courier' && (
             <>
               {role === 'vendor' ? (
                 <Link to="/dashboard/client" className="flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-black uppercase text-orange-500 bg-orange-50 dark:bg-orange-900/10 hover:bg-orange-100 transition mb-1">
                    <User size={18}/> Mode Acheteur
                 </Link>
               ) : isPermanentVendor && (
                 <Link to="/dashboard/vendor" className="flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-black uppercase text-primary bg-primary/10 hover:bg-primary/20 transition mb-1">
                    <Store size={18}/> Retour Mode Vendeur
                 </Link>
               )}
               <Link to="/" className="flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-black uppercase text-gray-500 hover:bg-gray-50 dark:hover:bg-white/5">
                  <Home size={18}/> Retour au site
               </Link>
             </>
           )}
           <button onClick={async () => { await signOut(); navigate('/login'); }} className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-black uppercase text-red-500 hover:bg-red-50 dark:hover:bg-red-900/10 text-left">
              <LogOut size={18}/> Déconnexion
           </button>
        </div>
      </aside>
    </>
  );
};

export const Header: React.FC = () => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [cartCount, setTableCartCount] = useState(0);
  const [isBouncing, setIsBouncing] = useState(false);
  const [unreadNotifs, setUnreadNotifs] = useState(0);
  const { user, signOut, role: userRole } = useAuth();
  const { theme, toggleTheme, lang, setLang, t, wishlist } = useUI();
  const navigate = useNavigate();
  const location = useLocation();
  const isCourier = userRole === 'courier';
  const isVendor = userRole === 'vendor';
  
  // Suppression de la logique admin dans le header car géré en externe

  const updateCartCount = () => {
    try { 
        const cart = JSON.parse(localStorage.getItem('maliba_cart') || '[]'); 
        const safeCart = Array.isArray(cart) ? cart : [];
        setTableCartCount(safeCart.reduce((acc: unknown, item: unknown) => acc + (item.qty || 1), 0)); 
    } catch (e) { setTableCartCount(0); }
  };
  
  useEffect(() => {
    updateCartCount(); 
    
    const handleCartUpdated = () => {
        updateCartCount();
        setIsBouncing(true);
        setTimeout(() => setIsBouncing(false), 1000);
    };
    
    window.addEventListener('cart_updated', handleCartUpdated);
    const handleUnreadUpdate = (e: unknown) => setUnreadNotifs(e.detail || 0);
    window.addEventListener('unread_count_updated', handleUnreadUpdate);
    const interval = setInterval(updateCartCount, 1500);
    return () => { 
        window.removeEventListener('cart_updated', handleCartUpdated); 
        window.removeEventListener('unread_count_updated', handleUnreadUpdate);
        clearInterval(interval); 
    };
  }, []);

  const isInVendorMode = location.pathname.startsWith('/dashboard/vendor');

  const profileLinks = isVendor ? [
    { label: isInVendorMode ? 'Mode Acheteur' : 'Retour Mode Vendeur', icon: isInVendorMode ? <User size={20}/> : <Store size={20}/>, path: isInVendorMode ? '/dashboard/client' : '/dashboard/vendor' },
    { label: 'Gérer mes produits', icon: <Package size={20}/>, path: '/dashboard/vendor/products' },
    { label: 'Aide & Contact', icon: <HelpCircle size={20}/>, path: '/help' },
    { label: 'Accueil Boutique', icon: <Home size={20}/>, path: '/' },
  ] : isCourier ? [
    { label: 'Dashboard Livreur', icon: <LayoutDashboard size={20}/>, path: '/dashboard/courier' },
    { label: 'Missions Disponibles', icon: <ShoppingBag size={20}/>, path: '/dashboard/courier/missions' },
    { label: 'Mon Profil Pro', icon: <User size={20}/>, path: '/dashboard/courier/profile' },
  ] : [
    { label: 'Mon Espace Client', icon: <LayoutDashboard size={20}/>, path: '/dashboard/client' },
    { label: 'Mes Favoris', icon: <Heart size={20}/>, path: '/dashboard/client/favorites' },
    { label: 'Suivre mes colis', icon: <Package size={20}/>, path: '/dashboard/client/orders' },
    { label: 'Vendre sur Maliba', icon: <Store size={20}/>, path: '/sell' },
  ];

  return (
    <>
      <div className="sticky top-0 left-0 right-0 w-full z-[1000] flex flex-col bg-white dark:bg-[#070708]">
        <BannerManager />
        
        {/* LIGNE SECONDAIRE (Desktop Only) - Liens importants */}
        {!isCourier && (
            <div className="hidden md:block border-b border-black/10 dark:border-white/5 bg-gray-900 dark:bg-black overflow-hidden relative">
                {/* Visual bottom accent shine line */}
                <div className="absolute bottom-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-primary/20 to-transparent opacity-50"></div>
                
                <div className="max-w-[1280px] mx-auto px-4 md:px-10 flex justify-between items-center h-12.5 relative">
                    {/* Background Soft Interactive Blur */}
                    <div className="absolute left-[20%] top-0 w-80 h-full bg-primary/10 blur-3xl rounded-full translate-y-[-50%] pointer-events-none"></div>
                    
                    <div className="flex items-center gap-8 relative z-10">
                        <Link to="/sell" className="flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.18em] text-primary hover:text-primary transition-all group scale-100 active:scale-95 duration-200">
                            <motion.div 
                                whileHover={{ scale: 1.1, rotate: 5 }}
                                className="w-8 h-8 rounded-xl bg-primary/20 flex items-center justify-center ring-1 ring-primary/30 shadow-sm"
                            >
                                <Store size={13} strokeWidth={2.5} /> 
                            </motion.div>
                            <span className="relative">
                                Vendre sur MALIBA
                                <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-primary rounded-full transition-all duration-300 group-hover:w-full"></span>
                            </span>
                        </Link>
                        
                        <div className="h-4 w-[1px] bg-white/10"></div>

                        <Link to="/shops" className="flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.18em] text-white/70 hover:text-white transition-all duration-300 group scale-100 active:scale-95">
                            <motion.div whileHover={{ y: -2 }} className="flex items-center gap-2">
                                <Layers size={13} className="text-white/40 group-hover:text-primary transition-colors" /> 
                                <span>Nos Boutiques</span>
                            </motion.div>
                        </Link>

                        <Link to="/dashboard/client/orders" className="flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.18em] text-white/70 hover:text-white transition-all duration-300 group scale-100 active:scale-95">
                            <motion.div whileHover={{ y: -2 }} className="flex items-center gap-2">
                                <ClipboardList size={13} className="text-white/40 group-hover:text-primary transition-colors" /> 
                                <span>Suivi Commande</span>
                            </motion.div>
                        </Link>

                        <Link to="/flash-sales" className="flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.18em] text-rose-400 hover:text-rose-500 transition-all duration-300 group scale-100 active:scale-95 relative">
                            <motion.div whileHover={{ scale: 1.05 }} className="flex items-center gap-1.5 bg-rose-500/10 px-2 flex items-center gap-2.5 py-1 rounded-lg border border-rose-500/20">
                                <span className="w-1.5 h-1.5 rounded-full bg-rose-500 animate-ping"></span>
                                <Zap size={12} fill="currentColor" className="text-rose-500" /> 
                                <span>Ventes Flash</span>
                            </motion.div>
                        </Link>
                    </div>

                    <div className="flex items-center gap-8 relative z-10">
                        <div className="flex items-center gap-6">
                          <Link to="/faq" className="text-[10px] font-black uppercase tracking-[0.15em] text-white/50 hover:text-white transition-all duration-300 flex items-center gap-1.5 group">
                            <HelpIcon size={13} strokeWidth={2.5} className="group-hover:rotate-12 transition-transform text-white/40 group-hover:text-primary"/> F.A.Q
                          </Link>
                          <Link to="/help" className="text-[10px] font-black uppercase tracking-[0.15em] text-white/50 hover:text-white transition-all duration-300 flex items-center gap-1.5 group">
                            <HelpCircle size={13} strokeWidth={2.5} className="group-hover:scale-110 transition-transform text-white/40 group-hover:text-primary" /> Aide
                          </Link>
                        </div>
                        
                        <div className="h-4 w-[1px] bg-white/10"></div>

                        <div className="flex items-center gap-5">
                            <button onClick={toggleTheme} className="flex items-center gap-2.5 group scale-100 active:scale-95 transition-transform">
                                <motion.div 
                                    whileHover={{ scale: 1.1 }}
                                    className={`w-7.5 h-7.5 rounded-xl flex items-center justify-center transition-all duration-500 ring-1 ${theme === 'dark' ? 'bg-primary/20 text-primary ring-primary/20' : 'bg-orange-500/20 text-orange-400 ring-orange-400/20'}`}
                                >
                                    {theme === 'dark' ? <Sun size={13} strokeWidth={3} /> : <Moon size={13} strokeWidth={3} />}
                                </motion.div>
                                <span className="text-[9px] font-black uppercase tracking-[0.15em] text-white/50 group-hover:text-white transition-colors">{theme === 'dark' ? 'Clair' : 'Sombre'}</span>
                            </button>
                            <button onClick={() => setLang(lang === 'fr' ? 'en' : 'fr')} className="flex items-center gap-2 text-[9px] font-black uppercase tracking-[0.15em] text-white hover:bg-white/10 border border-white/20 px-3 py-1.5 rounded-xl transition-all active:scale-95 bg-transparent shadow-sm">
                                <Globe size={13} strokeWidth={2.5} className="text-white/60" /> {lang.toUpperCase()}
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        )}

      <header className="bg-white/95 dark:bg-[#070708]/95 backdrop-blur-md border-b border-slate-100 dark:border-[#121217] transition-all duration-500 shadow-sm relative z-[100] rounded-none">
        <div className="max-w-[1280px] mx-auto pl-0 pr-2.5 md:pl-0 md:pr-10 h-[52px] md:h-[88px] flex items-center justify-between gap-1 sm:gap-4 md:gap-10">
          
          {/* LOGO */}
          <div className="flex items-center shrink-0">
            <Link to={isCourier ? "/dashboard/courier" : "/"} className="flex items-center outline-none md:-ml-2">
              <div className="relative z-10 flex items-center">
                 {/* Mobile: Compact logo with brand text */}
                 <div className="md:hidden mt-0.5">
                    <MalibaLogo variant="primary" size={54} showText={true} />
                 </div>
                 {/* Desktop: Full logo */}
                 <div className="hidden md:block mt-2">
                    <MalibaLogo variant="primary" size={110} showText={true} />
                 </div>
              </div>
            </Link>
          </div>

          {/* SEARCH (Desktop Only) */}
          {!isCourier && (
            <>
              {/* Desktop Search */}
              <div className="hidden md:flex flex-1 max-w-2xl px-4 group">
                  <div className="w-full relative transition-all duration-500 focus-within:scale-[1.01]">
                      <div className="absolute -inset-1 bg-gradient-to-r from-primary/20 to-orange-500/20 rounded-2xl opacity-0 group-focus-within:opacity-100 blur transition-all duration-500"></div>
                      <div className="relative">
                          <IntelligentSearch />
                      </div>
                  </div>
              </div>
            </>
          )}
          
          {/* ACTIONS */}
          <div className="flex items-center justify-end gap-1.5 md:gap-5 shrink-0">
            {!isCourier && (
              <>
                {/* SEARCH BUTTON (Mobile Only) */}
                <button 
                  onClick={() => setIsSearchOpen(true)}
                  className="md:hidden relative w-9 h-9 flex items-center justify-center transition-all bg-transparent border-none rounded-full active:scale-95 text-gray-700 dark:text-gray-300"
                >
                  <Search size={18} strokeWidth={2.5} />
                </button>

                {/* NOTIFICATION (Mobile & Desktop) */}
                <div className="scale-90 md:scale-100">
                  <NotificationBell />
                </div>
                
                {/* CART ICON */}
                <Link 
                  to="/cart"
                  id="header-cart-icon"
                  className={`relative w-9 h-9 md:w-14 md:h-14 flex items-center justify-center transition-all group outline-none active:scale-95 ${isBouncing ? 'animate-bounce' : ''}`}
                >
                    <div className="absolute inset-0 bg-transparent border-none rounded-full md:rounded-2xl transition-all duration-300 md:group-hover:scale-110"></div>
                    <div className="md:hidden flex items-center justify-center relative z-10">
                        <ShoppingCart size={18} strokeWidth={2.5} className={`text-gray-750 group-hover:text-primary transition-all duration-300 ${isBouncing ? 'scale-110' : ''}`} />
                    </div>
                    <div className="hidden md:flex items-center justify-center relative z-10">
                        <ShoppingCart size={24} strokeWidth={2.5} className={`text-gray-450 group-hover:text-primary transition-all duration-300 ${isBouncing ? 'scale-110' : ''}`} />
                    </div>
                    {cartCount > 0 && (
                      <span className="absolute top-0 right-0 md:-top-1 md:-right-0.5 bg-rose-500 text-white text-[7px] md:text-[9px] font-black w-[13px] h-[13px] md:w-5 md:h-5 rounded-full flex items-center justify-center ring-1 md:ring-2 ring-white dark:ring-[#070708] shadow-sm transform group-hover:-translate-y-0.5 transition-all">
                        {cartCount}
                      </span>
                    )}
                </Link>
              </>
            )}
            
            <div className="hidden sm:block h-6 w-[1px] bg-slate-200 dark:bg-slate-800 mx-1"></div>

            {/* USER PROFILE/ICON */}
            <button 
              className="relative min-w-[36px] md:min-w-[48px] h-9 md:h-14 flex items-center justify-center md:justify-start gap-3 md:px-2 rounded-full md:rounded-2xl transition-all duration-300 group outline-none active:scale-95" 
              onClick={() => setIsMobileMenuOpen(true)}
            >
                <div className="absolute inset-0 bg-transparent rounded-full md:rounded-2xl border-none transition-all duration-300"></div>
                
                <div className="relative">
                    {user?.user_metadata?.avatar_url && user.user_metadata.avatar_url.trim() !== '' ? (
                        <div className="relative z-10 w-7 h-7 md:w-10 md:h-10 rounded-full md:rounded-xl overflow-hidden ring-1 ring-gray-100 dark:ring-white/10 group-hover:ring-primary transition-all duration-300 group-hover:scale-105">
                            <img src={user.user_metadata.avatar_url} className="w-full h-full object-cover" />
                        </div>
                    ) : (
                        <div className="relative z-10 w-full h-full flex items-center justify-center md:w-10 md:h-10 transition-all duration-300 group-hover:scale-105">
                            <div className="md:hidden">
                                <User size={18} strokeWidth={2.5} className="text-gray-400 group-hover:text-primary transition-all" />
                            </div>
                            <div className="hidden md:block">
                                <User size={22} strokeWidth={2.5} className="text-gray-400 group-hover:text-primary transition-all" />
                            </div>
                        </div>
                    )}
                    {unreadNotifs > 0 && (
                        <span className="absolute top-0 right-0 w-2 h-2 bg-rose-500 rounded-full ring-1 ring-white dark:ring-[#070708] shadow-sm animate-pulse"></span>
                    )}
                </div>
                
                <div className="hidden md:flex flex-col items-start relative z-10">
                    <span className="text-[10px] font-black text-slate-800 dark:text-neutral-100 uppercase tracking-tight truncate max-w-[80px] group-hover:text-primary transition-colors">
                        {user ? (user.user_metadata?.first_name || user.email?.split('@')[0]) : 'Profil'}
                    </span>
                </div>
            </button>
          </div>
        </div>


      </header>
      </div>

      {isSearchOpen && !isCourier && (
        <div className="fixed inset-0 z-[10000] bg-white dark:bg-black p-4 flex flex-col animate-fade-in">
          <div className="flex items-center justify-between mb-8"><MalibaLogo variant="primary" size={32} /><button onClick={() => setIsSearchOpen(false)} className="p-3 bg-gray-100 dark:bg-gray-800 rounded-full text-gray-600 dark:text-gray-200"><X size={24} strokeWidth={3}/></button></div>
          <IntelligentSearch isMobile={true} onClose={() => setIsSearchOpen(false)} />
        </div>
      )}

      {isMobileMenuOpen && (
        <div className="fixed inset-0 z-[10000] flex justify-end overflow-hidden">
            <div className="absolute inset-0 bg-black/40 backdrop-blur-md animate-fade-in transition-all" onClick={() => setIsMobileMenuOpen(false)} />
            <aside className="relative w-[85%] max-w-[340px] h-full bg-white dark:bg-[#0a0a0a] shadow-2xl flex flex-col animate-slide-in-right overflow-y-auto border-l border-gray-100 dark:border-white/10 no-scrollbar">
                <div className="p-4 border-b border-gray-50 dark:border-white/5 flex items-center justify-between bg-white/80 dark:bg-black/80 backdrop-blur-md sticky top-0 z-30">
                    <MalibaLogo variant="primary" size={32} />
                    <button 
                        onClick={() => setIsMobileMenuOpen(false)} 
                        className="p-2.5 bg-gray-100 dark:bg-white/10 rounded-full text-gray-400 hover:text-red-500 transition-all active:scale-90"
                    >
                        <X size={20} strokeWidth={3}/>
                    </button>
                </div>
                
                <div className="flex-1 p-5 space-y-6">
                    {/* PROFILE / WELCOME SECTION */}
                    <div className="p-6 bg-gradient-to-br from-blue-50 to-blue-100/30 dark:from-white/5 dark:to-white/[0.02] rounded-[2.5rem] border border-blue-100/50 dark:border-white/5 relative overflow-hidden group">
                        <div className="absolute top-[-20%] right-[-10%] w-32 h-32 bg-primary/5 rounded-full blur-3xl pointer-events-none group-hover:bg-primary/10 transition-colors duration-700"></div>
                        
                        {user ? (
                            <div className="flex flex-col items-center text-center gap-3">
                                <div className="w-20 h-20 rounded-full bg-white dark:bg-black p-1.5 shadow-xl border border-blue-50 dark:border-white/10 relative">
                                    <div className="w-full h-full rounded-full overflow-hidden bg-gray-100 dark:bg-gray-800 flex items-center justify-center text-primary font-black text-2xl">
                                        {user.user_metadata?.avatar_url ? (
                                            <img src={user.user_metadata.avatar_url} className="w-full h-full object-cover" />
                                        ) : (
                                            <User size={32} strokeWidth={2.5} className="opacity-40" />
                                        )}
                                    </div>
                                    <div className="absolute bottom-1 right-1 w-5 h-5 bg-green-500 border-2 border-white dark:border-black rounded-full shadow-sm"></div>
                                </div>
                                <div className="min-w-0">
                                    <h3 className="font-black text-xl text-gray-900 dark:text-white uppercase italic tracking-tighter leading-tight truncate px-2">
                                        {user.user_metadata?.full_name || 'Utilisateur'}
                                    </h3>
                                    <p className="text-[9px] text-primary/70 font-black uppercase tracking-[0.2em] mt-1 italic">
                                        {userRole === 'vendor' ? 'Vendeur Certifié' : (userRole === 'courier' ? 'Livreur Maliba' : 'Membre Communauté')}
                                    </p>
                                </div>
                                <div className="w-full h-px bg-blue-200/30 dark:bg-white/5 my-1"></div>
                                <Link to={isVendor ? "/dashboard/vendor" : isCourier ? "/dashboard/courier" : "/dashboard/client"} onClick={() => setIsMobileMenuOpen(false)} className="text-[10px] font-black uppercase text-primary hover:underline italic tracking-widest">
                                    Voir mon tableau de bord
                                </Link>
                            </div>
                        ) : (
                            <div className="flex flex-col items-center gap-6 py-2">
                                <div className="w-20 h-20 rounded-full bg-white dark:bg-white/5 flex items-center justify-center shadow-lg border border-blue-50 dark:border-white/10 text-gray-300 dark:text-gray-600 transition-transform group-hover:scale-105 duration-500">
                                    <User size={40} strokeWidth={1} />
                                </div>
                                <div className="text-center space-y-1">
                                    <h3 className="font-black text-2xl text-gray-900 dark:text-white uppercase italic tracking-tighter leading-none">Bienvenue !</h3>
                                    <p className="text-[9px] text-gray-400 font-bold uppercase tracking-[0.1em]">Rejoignez la communauté Maliba</p>
                                </div>
                                <div className="w-full space-y-2">
                                    <Link 
                                        to="/login" 
                                        onClick={() => setIsMobileMenuOpen(false)} 
                                        className="block w-full bg-[#0a1a2f] text-white py-4 rounded-2xl font-black uppercase text-[11px] tracking-[0.15em] text-center shadow-lg shadow-[#0a1a2f]/10 active:scale-[0.98] transition-all hover:brightness-125"
                                    >
                                        Connexion
                                    </Link>
                                    <Link 
                                        to="/register" 
                                        onClick={() => setIsMobileMenuOpen(false)} 
                                        className="block w-full bg-primary text-white py-4 rounded-2xl font-black uppercase text-[11px] tracking-[0.15em] text-center shadow-lg shadow-primary/20 active:scale-[0.98] transition-all hover:brightness-110"
                                    >
                                        Créer un compte
                                    </Link>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* NAVIGATION SECTION */}
                    <div className="space-y-4">
                        <p className="px-2 text-[10px] font-black text-gray-400 uppercase tracking-[0.25em] opacity-80 flex items-center gap-2">
                             Menu Principal
                        </p>
                        <div className="bg-white dark:bg-white/[0.02] border border-gray-50 dark:border-white/5 rounded-[2rem] overflow-hidden">
                            {[
                                { label: 'Accueil', icon: <Home size={20}/>, path: '/' },
                                { label: 'Catégories', icon: <Grid size={20}/>, path: '/categories' },
                                { label: 'Boutiques', icon: <Store size={20}/>, path: '/shops' },
                                { label: 'Promotions', icon: <Tag size={20}/>, path: '/products?promo=true' },
                                { label: 'Vendre sur Maliba', icon: <Briefcase size={20}/>, path: '/sell' },
                            ].map((link, idx, arr) => (
                                <Link 
                                    key={link.path} 
                                    to={link.path} 
                                    onClick={() => setIsMobileMenuOpen(false)} 
                                    className={`flex items-center justify-between p-4 hover:bg-gray-50 dark:hover:bg-white/5 transition-all group ${idx !== arr.length - 1 ? 'border-b border-gray-50 dark:border-white/5' : ''}`}
                                >
                                    <div className="flex items-center gap-4">
                                        <div className="text-primary transition-transform group-hover:scale-110 duration-300">
                                            {React.cloneElement(link.icon as React.ReactElement<any>, { size: 22, strokeWidth: 2.2 })}
                                        </div>
                                        <span className="font-black text-[12px] text-gray-800 dark:text-gray-100 uppercase tracking-tight italic">{link.label}</span>
                                    </div>
                                    <ChevronRight size={14} className="text-gray-300 group-hover:text-primary transition-all group-hover:translate-x-1" strokeWidth={3} />
                                </Link>
                            ))}
                        </div>
                    </div>

                    {/* DASHBOARD SECTION */}
                    <div className="space-y-4">
                        <p className="px-2 text-[10px] font-black text-gray-400 uppercase tracking-[0.25em] opacity-80 flex items-center gap-2">
                             Mon Espace Client
                        </p>
                        <div className="bg-white dark:bg-white/[0.02] border border-gray-50 dark:border-white/5 rounded-[2rem] overflow-hidden">
                            {profileLinks.map((link, idx) => (
                                <Link 
                                    key={link.path} 
                                    to={link.path} 
                                    onClick={() => setIsMobileMenuOpen(false)} 
                                    className={`flex items-center justify-between p-4 md:p-5 hover:bg-gray-50 dark:hover:bg-white/5 transition-all group ${idx !== profileLinks.length - 1 ? 'border-b border-gray-50 dark:border-white/5' : ''}`}
                                >
                                    <div className="flex items-center gap-4">
                                        <div className="text-primary transition-transform group-hover:scale-110 duration-300">
                                            {React.cloneElement(link.icon as React.ReactElement<any>, { size: 22, strokeWidth: 2.2 })}
                                        </div>
                                        <span className="font-black text-[12px] md:text-[13px] text-gray-800 dark:text-gray-100 uppercase tracking-tight italic">{link.label}</span>
                                    </div>
                                    <ChevronRight size={14} className="text-gray-300 group-hover:text-primary transition-all group-hover:translate-x-1" strokeWidth={3} />
                                </Link>
                            ))}
                        </div>
                    </div>

                    {/* PREFERENCES SECTION */}
                    <div className="space-y-4">
                        <p className="px-2 text-[10px] font-black text-gray-400 uppercase tracking-[0.25em] opacity-80">Préférences</p>
                        <div 
                            onClick={toggleTheme}
                             className="flex items-center justify-between bg-white dark:bg-white/5 border border-gray-50 dark:border-white/5 p-4 md:p-5 rounded-[2rem] cursor-pointer hover:bg-gray-50 dark:hover:bg-white/10 transition-all group shadow-sm"
                        >
                            <div className="flex items-center gap-4">
                                <div className={`p-2 rounded-xl transition-all duration-500 ${theme === 'dark' ? 'bg-primary/20 text-primary scale-110' : 'bg-orange-50 text-orange-400'}`}>
                                    {theme === 'dark' ? <Moon size={18} /> : <Sun size={18} />}
                                </div>
                                <span className="font-black text-[11px] md:text-[12px] text-gray-800 dark:text-gray-100 uppercase tracking-tight italic">Mode Sombre</span>
                            </div>
                            <div className={`relative inline-flex h-6 w-10 items-center rounded-full transition-all duration-500 focus:outline-none ${theme === 'dark' ? 'bg-primary' : 'bg-gray-200'}`}>
                                <span className={`inline-block h-4 w-4 transform rounded-full bg-white shadow-md transition-all duration-500 ${theme === 'dark' ? 'translate-x-5' : 'translate-x-1'}`}/>
                            </div>
                        </div>
                    </div>

                    {/* INFO & HELP SECTION */}
                    <div className="space-y-4">
                        <p className="px-2 text-[10px] font-black text-gray-400 uppercase tracking-[0.25em] opacity-80">Informations & Aide</p>
                        <div className="grid grid-cols-2 gap-3">
                            {[
                                { label: 'Aide & FAQ', icon: <HelpCircle size={18} />, path: '/faq' },
                                { label: 'Livraison', icon: <Truck size={18} />, path: '/shipping' },
                                { label: 'Retours', icon: <RefreshCw size={18} />, path: '/returns' },
                                { label: 'Confidentialité', icon: <Shield size={18} />, path: '/privacy-policy' },
                                { label: 'Cookies', icon: <Lock size={18} />, path: '/cookies' },
                                { label: 'Conditions', icon: <FileText size={18} />, path: '/terms-of-service' },
                                { label: 'Mentions Légales', icon: <Info size={18} />, path: '/mentions-legales' },
                                { label: 'Contact', icon: <Mail size={18} />, path: '/contact' }
                            ].map((item) => (
                                <Link 
                                    key={item.label} 
                                    to={item.path} 
                                    onClick={() => setIsMobileMenuOpen(false)}
                                    className="flex flex-col items-center gap-2 p-4 md:p-5 bg-gray-50/50 dark:bg-white/[0.03] hover:bg-white dark:hover:bg-white/[0.08] border border-gray-100 dark:border-white/5 rounded-3xl transition-all shadow-sm active:scale-[0.98] group"
                                >
                                    <div className="text-gray-400 dark:text-gray-500 group-hover:text-primary transition-colors duration-300">
                                        {React.cloneElement(item.icon as React.ReactElement<any>, { size: 16 })}
                                    </div>
                                    <span className="text-[9px] md:text-[10px] font-black text-gray-600 dark:text-gray-400 uppercase tracking-tighter group-hover:text-gray-900 dark:group-hover:text-white transition-colors">
                                        {item.label}
                                    </span>
                                </Link>
                            ))}
                        </div>
                    </div>

                    {/* LOGOUT BUTTON */}
                    {user && (
                      <button 
                         onClick={async () => { await signOut(); setIsMobileMenuOpen(false); navigate('/login'); }} 
                         className="flex items-center justify-center gap-2.5 w-full p-4 md:p-5 rounded-[2rem] text-[11px] md:text-[12px] font-black uppercase tracking-[0.1em] text-red-500 bg-red-50/50 dark:bg-red-950/20 border border-red-100/50 dark:border-red-900/10 hover:bg-red-100 dark:hover:bg-red-900/40 transition-all active:scale-[0.98]"
                       >
                         <LogOut size={18}/> Se déconnecter
                       </button>
                     )}

                     {/* SOCIAL FOOTER */}
                     <div className="pt-8 flex flex-col items-center gap-6">
                        <div className="flex items-center gap-8 px-4 py-3 bg-gray-50 dark:bg-white/5 rounded-full border border-gray-100 dark:border-white/5">
                            <a href="https://www.facebook.com/profile.php?id=61589395991783" className="p-2 text-blue-600 hover:text-blue-700 transition-all hover:scale-125 hover:rotate-6 active:scale-90" target="_blank" rel="noopener noreferrer"><Facebook size={24} /></a>
                            <a href="https://www.instagram.com/maliba01?igsh=MXQwNDJwdGRxdjZrdg%3D%3D&utm_source=qr" className="p-2 text-pink-600 hover:text-pink-700 transition-all hover:scale-125 hover:-rotate-6 active:scale-90" target="_blank" rel="noopener noreferrer"><Instagram size={24} /></a>
                            <a href="https://www.tiktok.com/@maliba.sn?_r=1&_t=ZS-96R6kRZsn6z" className="p-2 text-gray-900 dark:text-white hover:text-primary transition-all hover:scale-125 hover:rotate-12 active:scale-90" target="_blank" rel="noopener noreferrer">
                               <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="drop-shadow-sm"><path d="M9 12a4 4 0 1 0 4 4V4a5 5 0 0 0 5 5"/></svg>
                            </a>
                        </div>
                        <div className="text-[10px] text-gray-400 font-black uppercase tracking-[0.4em] italic mb-10 opacity-60">
                            Maliba Sénégal &copy; {new Date().getFullYear()}
                        </div>
                     </div>
                </div>
            </aside>
        </div>
      )}

      {!location.pathname.startsWith('/product/') && (
        <nav className="md:hidden fixed bottom-0 left-0 right-0 z-[1000] bg-white dark:bg-[#070708] border-t border-gray-100 dark:border-white/10 shadow-[0_-4px_20px_rgba(0,0,0,0.05)] overflow-hidden transition-all duration-300 w-full" style={{ WebkitTapHighlightColor: 'transparent' }}>
          <div className="flex items-center justify-around h-14 px-1.5 relative">
              {isCourier ? (
                  [
                      { label: 'Accueil', icon: <Home size={22} strokeWidth={2.5} />, path: '/dashboard/courier' },
                      { label: 'Missions', icon: <ShoppingBag size={22} strokeWidth={2.5} />, path: '/dashboard/courier/missions' },
                      { label: 'Moi', icon: <User size={22} strokeWidth={2.5} />, path: null, onClick: () => setIsMobileMenuOpen(true) }
                  ].map((item, i) => {
                      const isActive = item.path ? (location.pathname === item.path || (location.pathname.startsWith(item.path) && item.path !== '/dashboard/courier')) : isMobileMenuOpen;
                      const content = (
                          <motion.div 
                              whileTap={{ scale: 0.90 }}
                              className="relative flex flex-col items-center justify-center w-full h-full py-2.5 transition-all duration-200"
                          >
                              <span className="relative z-10 w-9 h-7 flex items-center justify-center mb-0.5">
                                  {isActive && (
                                      <motion.span 
                                          layoutId="courierActiveNav"
                                          className="absolute inset-0 bg-primary/10 dark:bg-primary/20 border border-primary/10 rounded-xl"
                                          transition={{ type: 'spring', bounce: 0.18, duration: 0.4 }}
                                      />
                                  )}
                                  <div className={`relative z-10 transition-transform duration-300 ${isActive ? 'text-primary scale-110' : 'text-gray-400 dark:text-gray-500'}`}>
                                      {React.cloneElement(item.icon as React.ReactElement<any>, { size: 18 })}
                                  </div>
                              </span>
                              <span className={`text-[8.5px] uppercase tracking-wider transition-all duration-300 text-center select-none font-bold ${isActive ? 'text-primary dark:text-primary font-black' : 'text-gray-400 dark:text-gray-500 font-bold'}`}>
                                  {item.label}
                              </span>
                          </motion.div>
                      );
                      return item.path ? (
                          <Link key={i} to={item.path} className="flex-1 h-full flex flex-col items-center justify-center outline-none">{content}</Link> 
                      ) : (
                          <button key={i} onClick={item.onClick} className="flex-1 h-full flex flex-col items-center justify-center outline-none">{content}</button>
                      );
                  })
              ) : (
                  [
                      { label: 'Accueil', icon: <Home size={22} strokeWidth={2.5} />, path: '/' },
                      { label: 'Catégories', icon: <List size={22} strokeWidth={2.5} />, path: '/categories' },
                      { label: 'Panier', icon: (<div className="relative" id="mobile-cart-icon"><ShoppingCart size={22} strokeWidth={2.5} className={isBouncing ? 'animate-bounce text-primary' : ''} />{cartCount > 0 && <span className="absolute -top-1.5 -right-2 bg-red-500 text-white text-[9px] font-black w-[18px] h-[18px] rounded-full flex items-center justify-center border-2 border-white dark:border-black shadow-sm">{cartCount}</span>}</div>), path: '/cart' },
                      { label: 'Favoris', icon: (<div className="relative"><Heart size={22} strokeWidth={2.5} />{wishlist.length > 0 && <span className="absolute -top-1.5 -right-2 bg-red-500 text-white text-[9px] font-black w-[18px] h-[18px] rounded-full flex items-center justify-center border-2 border-white dark:border-black animate-pulse shadow-sm">{wishlist.length}</span>}</div>), path: '/dashboard/client/favorites' },
                      { label: 'Moi', icon: (<div className="relative"><User size={22} strokeWidth={2.5} />{unreadNotifs > 0 && <span className="absolute -top-1.5 -right-1.5 bg-red-500 text-white text-[9px] font-black w-4 h-4 rounded-full flex items-center justify-center border-2 border-white dark:border-black animate-pulse shadow-sm">{unreadNotifs > 9 ? '!' : unreadNotifs}</span>}</div>), path: null, onClick: () => setIsMobileMenuOpen(true) }
                  ].map((item, i) => {
                      const isActive = item.path ? (location.pathname === item.path || (location.pathname.startsWith(item.path) && item.path !== '/')) : isMobileMenuOpen;
                      const content = (
                          <motion.div 
                              whileTap={{ scale: 0.90 }}
                              className="relative flex flex-col items-center justify-center w-full h-full py-2.5 transition-all duration-200"
                          >
                              <span className="relative z-10 w-9 h-7 flex items-center justify-center mb-0.5">
                                  {isActive && (
                                      <motion.span 
                                          layoutId="publicActiveNav"
                                          className="absolute inset-0 bg-primary/10 dark:bg-primary/20 border border-primary/10 rounded-xl"
                                          transition={{ type: 'spring', bounce: 0.18, duration: 0.4 }}
                                      />
                                  )}
                                  <div className={`relative z-10 transition-transform duration-300 ${isActive ? 'text-primary scale-110' : 'text-gray-400 dark:text-gray-500'}`}>
                                      {React.cloneElement(item.icon as React.ReactElement<any>, { size: 18 })}
                                  </div>
                              </span>
                              <span className={`text-[8.5px] uppercase tracking-wider transition-all duration-300 text-center select-none font-bold ${isActive ? 'text-primary dark:text-primary font-black' : 'text-gray-400 dark:text-gray-500 font-bold'}`}>
                                  {item.label}
                              </span>
                          </motion.div>
                      );
   
                       return item.path ? (
                           <Link key={i} to={item.path} className="flex-1 h-full flex flex-col items-center justify-center outline-none">{content}</Link>
                       ) : (
                           <button key={i} onClick={item.onClick} className="flex-1 h-full flex flex-col items-center justify-center outline-none">{content}</button>
                       );
                   })
               )}
           </div>
         </nav>
      )}
    </>
  );
};

export const PublicLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  return (
    <div className="min-h-screen bg-transparent text-gray-900 dark:text-white font-sans transition-colors duration-300 selection:bg-primary/20">
      <GlobalNotificationHandler />
      <Header />
      <GlobalBackButton />
<main className="relative w-full bg-transparent min-h-screen">

        <ErrorBoundary>{children}</ErrorBoundary>

      </main>
      <Footer />
      <CartNotification />
      <ChatBot />
    </div>
  );
};

const DashboardBackButton = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const rootPaths = [
    '/client', '/vendor', '/admin', '/client/', '/vendor/', '/admin/',
    '/dashboard/client', '/dashboard/vendor', '/dashboard/admin',
    '/dashboard/client/', '/dashboard/vendor/', '/dashboard/admin/'
  ];
  if (rootPaths.includes(location.pathname)) return null;
  return (
    <button
      onClick={() => navigate(-1)}
      className="fixed top-20 left-4 z-40 flex items-center gap-1.5 bg-white/90 dark:bg-black/90 backdrop-blur-sm border border-gray-200 dark:border-white/10 text-gray-600 dark:text-gray-300 hover:text-orange-500 hover:border-orange-300 px-3 py-1.5 rounded-full shadow-sm text-sm font-medium transition-all duration-200 md:left-72"
    >
      <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
      </svg>
      Retour
    </button>
  );
};

export const DashboardLayout: React.FC<{ children: React.ReactNode, role: 'client' | 'vendor' | 'courier' }> = ({ children, role }) => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  return (
    <div className="flex h-screen bg-transparent text-gray-900 dark:text-white font-sans overflow-hidden transition-colors duration-300 selection:bg-primary/20">
      <GlobalNotificationHandler />
      <CartNotification />
      <DashboardSidebar role={role} isOpen={isSidebarOpen} setIsOpen={setIsSidebarOpen} />
      <DashboardBackButton />
      
      <div className="flex-1 flex flex-col min-w-0 h-full overflow-hidden relative">
        {/* Header Mobile pour Dashboard */}
      <header className="md:hidden sticky top-0 h-16 bg-white dark:bg-dark-lighter border-b border-gray-100 dark:border-white/5 flex items-center justify-between px-4 shrink-0 z-[1000]">
            <button onClick={() => setIsSidebarOpen(true)} className="p-2 -ml-2 text-gray-600 dark:text-gray-300">
                <Menu size={24} />
            </button>
            <Link to="/"><MalibaLogo size={28} variant="primary" showText={true} /></Link>
            <div className="w-10 flex justify-end">
                <div className="scale-75 origin-right"><NotificationBell forceRole={role} /></div>
            </div>
        </header>

        <main className="flex-1 overflow-y-auto p-4 md:p-6 lg:p-8 scroll-smooth custom-scrollbar relative">
            <div className="max-w-[1280px] mx-auto w-full pb-20 md:pb-0">
                {children}
            </div>
        </main>
      </div>
    </div>
  );
};
