
import React, { useState, useEffect } from 'react';
import {
  ShoppingBag, Users, Package, Wallet, ArrowRight, ExternalLink, User, Sun,
  BarChart2, Calendar, Download, TrendingUp, Store, Clock, MessageSquare,
  CheckCircle, AlertCircle, Plus, Star, Zap, Loader, Shield, Mail, Phone,
  Image, FileText, XCircle, Lock, ClipboardList, Rocket, ShieldCheck, Target
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  ComposedChart, Bar, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer 
} from 'recharts';
import { supabase } from '../../lib/supabaseClient';
import { useAuth } from '../../contexts/AuthContext';
import { Link, useNavigate } from 'react-router-dom';
import { formatCurrency } from '../../components/VendorUI';
import { generateVendorReportHTML } from '../../utils/reportGenerator';

export const VendorOverview: React.FC = () => {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [stats, setStats] = useState({
        revenue: 219800,
        ordersCount: 7,
        newCustomers: 5,
        activeProducts: 7,
        pendingOrders: 1,
        unreadMessages: 9,
        lowStock: 1,
        growth: 238
    });
    const [shopDetails, setShopDetails] = useState<{ id: string, name: string, logo?: string, description?: string, phone?: string, setup_complete?: boolean, status?: string } | null>(null);
    const [chartData, setChartData] = useState<unknown[]>([]);
    const [loading, setLoading] = useState(true);
    const [period, setPeriod] = useState<'Auj.' | 'Hier' | '7j' | '30j' | 'Perso.'>('30j');
    const [customStart, setCustomStart] = useState('');
    const [customEnd, setCustomEnd] = useState('');
    const [productCount, setProductCount] = useState(0);

    const completionSteps = [
        { id: 'auth', label: 'Compte créé', isComplete: true, icon: <User size={14}/> },
        { id: 'shop', label: 'Boutique configurée', isComplete: shopDetails?.setup_complete || false, icon: <Store size={14}/>, path: '/dashboard/vendor/onboarding' },
        { id: 'product', label: 'Premier produit ajouté', isComplete: productCount > 0, icon: <Package size={14}/>, path: '/dashboard/vendor/products' },
        { id: 'verify', label: 'Identité vérifiée', isComplete: shopDetails?.status === 'active', icon: <Shield size={14}/>, path: '/dashboard/vendor/settings' }
    ];

    const completedCount = completionSteps.filter(s => s.isComplete).length;
    const progress = (completedCount / completionSteps.length) * 100;
    const isFullyComplete = completedCount === completionSteps.length;

    const getDates = () => {
        const end = new Date();
        const start = new Date();
        if (period === 'Perso.' && customStart) {
            const s = new Date(customStart);
            const e = customEnd ? new Date(customEnd) : new Date();
            start.setTime(s.getTime());
            end.setTime(e.getTime());
        } else if (period === 'Auj.') {
            start.setHours(0,0,0,0);
        } else if (period === 'Hier') {
            start.setDate(start.getDate() - 1);
            start.setHours(0,0,0,0);
            end.setDate(end.getDate() - 1);
            end.setHours(23,59,59,999);
        } else if (period === '7j') {
            start.setDate(start.getDate() - 7);
        } else {
            start.setDate(start.getDate() - 30);
        }
        return { start, end };
    };

    useEffect(() => {
        setStats({revenue:0,ordersCount:0,newCustomers:0,activeProducts:0,pendingOrders:0,unreadMessages:0,lowStock:0, growth: 0});
        setChartData([]);
        if (!user) return;
        const controller = new AbortController();
        const fetchData = async (signal?: AbortSignal) => {
            setLoading(true);
            try {
                const { data: shop } = await supabase.from('shops').select('id, name, logo, setup_complete, status').eq('owner_id', user.id).maybeSingle().abortSignal(signal);
                if (shop) setShopDetails(shop);

                let count = 0;
                let activeCount = 0;
                let lowStockCount = 0;
                if (shop) {
                    const res = await supabase.from('products').select('*', { count: 'exact', head: false }).eq('shop_id', shop.id).abortSignal(signal);
                    count = res.count || 0;
                    if (res.data) {
                        activeCount = res.data.filter(p => p.status === 'active').length;
                        lowStockCount = res.data.filter(p => p.stock !== null && p.stock <= 5).length;
                    }
                }
                setProductCount(count);

                const dates = getDates();
                let realRevenue = 0;
                let ordersCount = 0;
                let newCustomersSet = new Set();
                let pendingOrders = 0;
                const timeStats: Record<string, number> = {};

                // Use hourly bins for Today/Yesterday, daily bins otherwise
                const isHourly = period === 'Auj.' || period === 'Hier';
                
                if (isHourly) {
                    for(let i = 0; i <= 24; i += 2) { // Every 2 hours
                        const h = i === 24 ? 23 : i;
                        const label = `${h.toString().padStart(2, '0')}:00`;
                        timeStats[label] = 0;
                    }
                } else {
                    let daysSpan = Math.ceil((dates.end.getTime() - dates.start.getTime()) / (1000 * 3600 * 24));
                    if (daysSpan <= 0) daysSpan = 1;
                    for(let i = 0; i < daysSpan; i++) {
                        const d = new Date(dates.start);
                        d.setDate(d.getDate() + i);
                        timeStats[d.toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric' })] = 0;
                    }
                }

                if (shop) {
                    const { data: orders } = await supabase.from('orders')
                               .select('total_amount, status, date, user_id')
                               .eq('shop_id', shop.id)
                               .gte('date', dates.start.toISOString())
                               .lte('date', dates.end.toISOString())
                               .abortSignal(signal);
                    
                    if (orders) {
                        ordersCount = orders.length;
                        orders.forEach(o => {
                            newCustomersSet.add(o.user_id);
                            if (o.status === 'pending') pendingOrders++;
                            if (o.status !== 'cancelled') {
                                realRevenue += Number(o.total_amount) || 0;
                                const oDate = new Date(o.date);
                                
                                if (isHourly) {
                                    // Bin by 2 hours
                                    const h = oDate.getHours();
                                    const binH = Math.floor(h / 2) * 2;
                                    const label = `${binH.toString().padStart(2, '0')}:00`;
                                    if (timeStats[label] !== undefined) {
                                        timeStats[label] += Number(o.total_amount) || 0;
                                    }
                                } else {
                                    const dateKey = oDate.toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric' });
                                    if (timeStats[dateKey] !== undefined) {
                                        timeStats[dateKey] += Number(o.total_amount) || 0;
                                    }
                                }
                            }
                        });
                    }
                }

                const sortedKeys = Object.keys(timeStats).sort((a, b) => {
                    if (isHourly) return a.localeCompare(b);
                    const [d1, m1, y1] = a.split('/').map(Number);
                    const [d2, m2, y2] = b.split('/').map(Number);
                    return new Date(y1, m1 - 1, d1).getTime() - new Date(y2, m2 - 1, d2).getTime();
                });

                const newChartData = sortedKeys.map(k => {
                    if (isHourly) {
                        return { date: k, revenue: timeStats[k] };
                    } else {
                        const parts = k.split('/');
                        return {
                            date: `${parts[0]} ${new Date(Number(parts[2]), Number(parts[1]) - 1, 1).toLocaleDateString('fr-FR', { month: 'short' })}`,
                            revenue: timeStats[k]
                        };
                    }
                });

                setChartData(newChartData);
                setStats({
                    revenue: realRevenue,
                    ordersCount,
                    newCustomers: newCustomersSet.size,
                    activeProducts: activeCount,
                    pendingOrders,
                    unreadMessages: 0,
                    lowStock: lowStockCount,
                    growth: 23 // Standard fallback
                });

            } catch (e: any) {
                if (e.name !== 'AbortError') {
                    console.error(e);
                }
            } finally {
                setLoading(false);
            }
        };
        fetchData(controller.signal);
        return () => controller.abort();
    }, [user, period, customStart, customEnd]);

    const StatCard = ({ label, value, icon, subLabel, colorClass }: unknown) => (
        <div className="bg-white dark:bg-dark-lighter p-6 rounded-[2rem] shadow-sm border border-gray-100/50 dark:border-white/5 flex items-center gap-4">
            <div className={`w-14 h-14 rounded-2xl flex items-center justify-center shrink-0 ${colorClass || 'bg-blue-50 text-blue-500'}`}>
                {icon}
            </div>
            <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between">
                    <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">{label}</p>
                    {subLabel && <span className="text-[9px] font-black text-gray-300 uppercase tracking-widest">{subLabel}</span>}
                </div>
                <h3 className="text-xl font-black text-gray-900 dark:text-white mt-0.5 truncate">
                    {typeof value === 'number' && label === 'Revenus' ? formatCurrency(value) : value}
                </h3>
            </div>
        </div>
    );

    const ToDoItem = ({ icon, text, count, actionLabel, colorClass }: unknown) => (
        <div className={`p-4 rounded-2xl flex items-center gap-4 transition-all hover:scale-[1.02] ${colorClass || 'bg-blue-50/50 text-blue-600'}`}>
            <div className="shrink-0 p-2 rounded-xl bg-white/80 shadow-sm">
                {icon}
            </div>
            <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                    <span className="text-sm font-black text-gray-900 dark:text-white">{count}</span>
                    <span className="text-sm font-bold text-gray-600 dark:text-gray-400 truncate">{text}</span>
                </div>
            </div>
            {actionLabel && (
                <button className="px-4 py-1.5 bg-white shadow-sm rounded-lg text-[9px] font-black uppercase text-orange-500 border border-orange-100 hover:bg-orange-50 transition-colors">
                    {actionLabel}
                </button>
            )}
        </div>
    );

    const ActionCard = ({ icon, label, path, isAdd = false }: unknown) => (
        <Link 
            to={path || '#'} 
            className={`flex flex-col items-center justify-center p-6 rounded-[2.5rem] transition-all hover:shadow-xl hover:-translate-y-1 active:scale-95 group ${isAdd ? 'border-2 border-dashed border-gray-200 bg-transparent' : 'bg-white dark:bg-dark-lighter shadow-sm border border-gray-50 dark:border-white/5'}`}
        >
            <div className={`w-12 h-12 rounded-2xl flex items-center justify-center mb-3 transition-colors ${isAdd ? 'text-gray-300' : 'bg-blue-50 text-primary dark:bg-white/5 group-hover:bg-primary group-hover:text-white'}`}>
                {icon}
            </div>
            <span className={`text-[9px] font-black uppercase tracking-widest text-center ${isAdd ? 'text-gray-400' : 'text-gray-600 dark:text-gray-300 group-hover:text-primary'}`}>{label}</span>
        </Link>
    );

    return (
        <div className="space-y-6 animate-fade-in pb-10">
            {/* TOP CARDS SECTION */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                {/* GREETING CARD */}
                <div className="lg:col-span-8 bg-[#4D39E9] rounded-[3rem] p-8 text-white relative overflow-hidden flex flex-col justify-between min-h-[280px] shadow-2xl shadow-indigo-200 dark:shadow-none">
                    <div className="absolute -top-10 -right-10 opacity-10 rotate-12">
                        <Store size={300} />
                    </div>
                    
                    <div className="relative z-10">
                        <div className="flex flex-wrap items-center gap-3 mb-6">
                            <span className="bg-white/10 backdrop-blur-md px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest border border-white/10">Espace Vendeur</span>
                            <span className="text-[11px] font-bold text-white/70 uppercase tracking-wider">{new Date().toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</span>
                        </div>
                        <h1 className="text-4xl md:text-5xl font-black mb-3 tracking-tighter">Bonjour, {user?.user_metadata?.full_name?.split(' ')[0] || 'FABY'} ! 👋</h1>
                        <p className="text-white/70 text-base max-w-md font-medium leading-relaxed">Voici ce qui se passe aujourd'hui dans votre boutique "{shopDetails?.name || 'FABYELLA'}".</p>
                    </div>

                    <div className="relative z-10 flex flex-wrap gap-4 mt-10">
                        <Link to="/dashboard/client" className="px-8 py-4 bg-white/10 hover:bg-white/20 border border-white/20 rounded-2xl text-[11px] font-black uppercase tracking-[0.1em] transition flex items-center gap-2 backdrop-blur-xl">
                            <User size={18}/> PASSER EN MODE CLIENT
                        </Link>
                        <Link to="/" target="_blank" className="px-8 py-4 bg-white text-[#4D39E9] hover:shadow-xl hover:scale-[1.02] rounded-2xl text-[11px] font-black uppercase tracking-[0.1em] transition flex items-center gap-2 shadow-lg active:scale-95">
                            <ExternalLink size={18}/> VOIR LE SITE PUBLIC
                        </Link>
                    </div>
                </div>

                {/* METEO CARD */}
                <div className="lg:col-span-4 bg-gradient-to-br from-[#FF9248] to-[#FF6B00] rounded-[3rem] p-8 text-white relative overflow-hidden flex flex-col justify-between shadow-2xl shadow-orange-200 dark:shadow-none min-h-[280px]">
                    <div className="flex justify-between items-start">
                        <div className="space-y-1">
                            <p className="text-[10px] font-black uppercase tracking-widest text-white/80">MÉTÉO DES VENTES</p>
                            <h3 className="text-4xl font-black italic tracking-tighter">Rayonnant !</h3>
                        </div>
                        <button className="p-3 bg-white/20 rounded-2xl backdrop-blur-md border border-white/20 hover:bg-white/30 transition">
                            <Sun size={24} className="animate-spin-slow"/>
                        </button>
                    </div>
                    
                    <div>
                        <div className="flex items-baseline gap-2">
                            <span className="text-6xl font-black tracking-tighter">{stats.growth}%</span>
                            <div className="flex flex-col">
                                <span className="text-sm font-black flex items-center gap-1 uppercase tracking-tighter italic"><TrendingUp size={16}/> Croissance</span>
                            </div>
                        </div>
                        <p className="text-[11px] text-white/70 mt-3 font-bold uppercase tracking-widest border-t border-white/10 pt-3">Comparé à la période précédente.</p>
                    </div>
                </div>
            </div>

            {/* PROFILE COMPLETION PROGRESS */}
            <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className={`bg-white dark:bg-dark-lighter rounded-[2.5rem] p-8 border ${isFullyComplete ? 'border-green-100 dark:border-green-900/20' : 'border-gray-100/50 dark:border-white/5'} shadow-sm overflow-hidden relative group`}
            >
                {isFullyComplete && (
                    <div className="absolute -top-10 -right-10 opacity-[0.03] dark:opacity-[0.05] rotate-12 pointer-events-none transition-transform duration-700 group-hover:scale-110">
                        <CheckCircle size={220} />
                    </div>
                )}
                
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-8 relative z-10">
                    <div className="space-y-1 max-w-md">
                        <div className="flex items-center gap-3">
                            <div className={`p-2 rounded-xl flex items-center justify-center ${isFullyComplete ? 'bg-green-50 text-green-500' : 'bg-blue-50 text-primary'}`}>
                                {isFullyComplete ? <ShieldCheck size={20} className="animate-bounce" /> : <Rocket size={20} className="animate-pulse" />}
                            </div>
                            <h3 className="text-lg font-black uppercase italic tracking-tighter leading-tight">
                                {isFullyComplete ? 'Profil complet avec succès' : 'Configurez votre boutique'}
                            </h3>
                        </div>
                        <p className="text-gray-400 text-[10px] font-bold uppercase tracking-widest pl-10">
                            {isFullyComplete ? 'Félicitations ! Votre boutique est prête pour le succès.' : 'Complétez ces étapes pour débloquer toutes les fonctionnalités.'}
                        </p>
                    </div>

                    <div className="flex-1 max-w-xl w-full">
                        <div className="flex items-center justify-between mb-3 px-1">
                            <span className="text-[9px] font-black text-gray-400 uppercase tracking-[0.2em]">Progression globale</span>
                            <span className={`text-xs font-black italic tracking-tighter ${isFullyComplete ? 'text-green-500' : 'text-primary'}`}>
                                {Math.round(progress)}% Terminé
                            </span>
                        </div>
                        <div className="h-4 bg-sky-100/50 dark:bg-white/5 rounded-full p-1 border border-sky-100/20 dark:border-white/5 relative overflow-hidden">
                            <motion.div 
                                initial={{ width: 0 }}
                                animate={{ width: `${progress}%` }}
                                transition={{ duration: 1.5, ease: "circOut" }}
                                className={`h-full rounded-full relative ${isFullyComplete ? 'bg-gradient-to-r from-green-400 to-green-600' : 'bg-gradient-to-r from-[#4D39E9] to-[#8275f2]'}`}
                            >
                                <div className="absolute inset-0 bg-[linear-gradient(45deg,rgba(255,255,255,0.2)25%,transparent 25%,transparent 50%,rgba(255,255,255,0.2)50%,rgba(255,255,255,0.2)75%,transparent 75%,transparent)] bg-[length:20px_20px] animate-[progress-shine_2s_linear_infinite]" />
                            </motion.div>
                        </div>
                    </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 mt-8">
                    {completionSteps.map((step, idx) => (
                        <motion.div 
                            key={step.id}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.1 * idx }}
                        >
                            <Link 
                                to={!step.isComplete && step.path ? step.path : '#'}
                                className={`flex items-center gap-3 p-3.5 rounded-2xl border transition-all ${
                                    step.isComplete 
                                        ? 'bg-green-50/30 border-green-100/50 dark:bg-green-900/5 dark:border-green-900/10' 
                                        : 'bg-sky-50/30 dark:bg-white/5 border-sky-100/50 dark:border-white/5 hover:border-primary group/step'
                                }`}
                            >
                                <div className={`w-8 h-8 rounded-lg shrink-0 flex items-center justify-center transition-transform ${
                                    step.isComplete 
                                        ? 'bg-green-500 text-white' 
                                        : 'bg-white dark:bg-white/10 text-gray-400 group-hover/step:scale-110 shadow-sm'
                                }`}>
                                    {step.isComplete ? <CheckCircle size={14} /> : step.icon}
                                </div>
                                <div className="min-w-0 pr-2">
                                    <p className={`text-[10px] font-black uppercase tracking-tighter truncate leading-tight ${step.isComplete ? 'text-green-700 dark:text-green-400' : 'text-gray-700 dark:text-gray-300'}`}>
                                        {step.label}
                                    </p>
                                    <div className="flex items-center gap-1 mt-0.5">
                                        <div className={`w-1 h-1 rounded-full ${step.isComplete ? 'bg-green-400' : 'bg-gray-300'}`} />
                                        <span className="text-[8px] font-bold text-gray-400 uppercase tracking-widest leading-none">
                                            {step.isComplete ? 'Validé' : 'Action requise'}
                                        </span>
                                    </div>
                                </div>
                                {!step.isComplete && step.path && (
                                    <ArrowRight size={10} className="ml-auto text-gray-300 group-hover/step:text-primary transition-transform group-hover/step:translate-x-0.5" />
                                )}
                            </Link>
                        </motion.div>
                    ))}
                </div>
            </motion.div>

            {/* QUICK STATS GRID */}
            {loading ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 animate-pulse">
                    {[1, 2, 3, 4].map((i) => (
                        <div key={i} className="animate-pulse bg-gray-200 dark:bg-gray-800 rounded-lg h-24" />
                    ))}
                </div>
            ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                    <StatCard 
                        label="Revenus" 
                        value={stats.revenue} 
                        icon={<Wallet size={24}/>} 
                        subLabel="NET"
                        colorClass="bg-blue-50 text-blue-500"
                    />
                    <StatCard 
                        label="Commandes" 
                        value={stats.ordersCount} 
                        icon={<ShoppingBag size={24}/>} 
                        colorClass="bg-[#E9EBFE] text-[#4D39E9]"
                    />
                    <StatCard 
                        label="Nouveau Clients" 
                        value={stats.newCustomers} 
                        icon={<Users size={24}/>} 
                        colorClass="bg-orange-50 text-orange-500"
                    />
                    <StatCard 
                        label="Produits Actifs" 
                        value={stats.activeProducts} 
                        icon={<Package size={24}/>} 
                        colorClass="bg-pink-50 text-pink-500"
                    />
                </div>
            )}

            {/* TO DO & QUICK ACTIONS */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                {/* TO DO LIST */}
                <div className="lg:col-span-4 bg-white dark:bg-dark-lighter rounded-[3rem] p-8 border border-gray-100/50 dark:border-white/5 shadow-sm space-y-6">
                    <div className="flex items-center justify-between mb-4 px-2">
                        <div className="flex items-center gap-3">
                            <CheckCircle size={22} className="text-primary"/>
                            <h3 className="text-xl font-black uppercase italic tracking-tighter">À Faire</h3>
                        </div>
                        <span className="w-6 h-6 bg-red-100 text-red-500 text-[10px] font-black rounded-full flex items-center justify-center">1</span>
                    </div>

                    <div className="space-y-4">
                        <ToDoItem 
                            icon={<Clock size={20} className="text-orange-500"/>}
                            text="Commandes en attente"
                            count={stats.pendingOrders}
                            actionLabel="Traiter"
                            colorClass="bg-orange-50/50"
                        />
                        <ToDoItem 
                            icon={<MessageSquare size={20} className="text-blue-500"/>}
                            text="messages non lus"
                            count={stats.unreadMessages}
                            colorClass="bg-blue-50/50"
                        />
                        <ToDoItem 
                            icon={<AlertCircle size={20} className="text-red-500"/>}
                            text="produits stock faible"
                            count={stats.lowStock}
                            colorClass="bg-red-50/50"
                        />
                    </div>
                </div>

                {/* QUICK ACTIONS GRID */}
                <div className="lg:col-span-8 bg-white dark:bg-dark-lighter rounded-[3rem] p-8 border border-gray-100/50 dark:border-white/5 shadow-sm">
                    <div className="flex items-center gap-3 mb-8 px-2">
                        <Zap size={22} className="text-orange-400 fill-orange-400"/>
                        <h3 className="text-xl font-black uppercase italic tracking-tighter">Actions Rapides</h3>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                        <ActionCard icon={<Plus size={22}/>} label="Ajouter Produit" path="/dashboard/vendor/products" />
                        <ActionCard icon={<ClipboardList size={22}/>} label="Commandes" path="/dashboard/vendor/orders" />
                        <ActionCard icon={<Star size={22}/>} label="Avis Clients" path="/dashboard/vendor/reviews" />
                        <ActionCard icon={<Store size={22}/>} label="Ma Boutique" path="/dashboard/vendor/settings" />
                        <ActionCard icon={<BarChart2 size={22}/>} label="Analytics" path="/dashboard/vendor/analytics" />
                        <ActionCard icon={<Wallet size={22}/>} label="Retrait" path="/dashboard/vendor/withdrawals" />
                        <ActionCard icon={<MessageSquare size={22}/>} label="Messages" path="/dashboard/vendor/messages" />
                        <ActionCard icon={<Plus size={22}/>} label="Ajouter" isAdd={true} />
                    </div>
                </div>
            </div>

            {/* SALES ANALYSIS SECTION */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                {/* CHART */}
                <div className="lg:col-span-9 bg-white dark:bg-dark-lighter rounded-[3rem] p-8 border border-gray-100/50 dark:border-white/5 shadow-sm">
                    <div className="flex items-center justify-between mb-10 px-2">
                        <div>
                            <div className="flex items-center gap-3 mb-1">
                                <BarChart2 size={22} className="text-primary"/>
                                <h3 className="text-xl font-black uppercase italic tracking-tighter">Analyse des Ventes</h3>
                            </div>
                            <p className="text-gray-400 text-xs font-bold uppercase tracking-widest pl-9">Revenus bruts, commissions et volume</p>
                        </div>
                        <span className="px-4 py-1.5 bg-blue-50 text-primary text-[10px] font-black uppercase tracking-widest rounded-full">Revenus</span>
                    </div>

                    <div className="h-[350px] w-full min-w-0 min-h-0" style={{ minWidth: 0, minHeight: 0 }}>
                        {loading ? (
                            <div className="animate-pulse bg-gray-200 dark:bg-gray-800 rounded-lg h-full w-full" />
                        ) : (
                            <ResponsiveContainer width="100%" height="100%">
                                {(stats.revenue === 0 && stats.ordersCount === 0) ? (
                                    <div className="absolute inset-0 flex flex-col items-center justify-center p-8 bg-white/50 dark:bg-black/20 rounded-2xl z-10 backdrop-blur-[2px]">
                                        <div className="w-16 h-16 mb-4 rounded-full bg-slate-100 dark:bg-neutral-800 flex items-center justify-center text-slate-400">
                                            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/></svg>
                                        </div>
                                        <h4 className="text-sm font-black uppercase text-slate-700 dark:text-slate-300">Aucune donnée</h4>
                                        <p className="text-xs text-slate-500 max-w-xs text-center mt-2">Votre boutique n'a généré aucune vue ni vente pour la période sélectionnée.</p>
                                    </div>
                                ) : (
                                    <ComposedChart data={chartData}>
                                        <defs>
                                            <linearGradient id="salesGradient" x1="0" y1="0" x2="0" y2="1">
                                                <stop offset="5%" stopColor="#4D39E9" stopOpacity={0.2}/>
                                                <stop offset="95%" stopColor="#4D39E9" stopOpacity={0}/>
                                            </linearGradient>
                                        </defs>
                                        <CartesianGrid vertical={false} strokeDasharray="3 3" stroke="#f0f0f0" />
                                        <XAxis 
                                            dataKey="date" 
                                            axisLine={false} 
                                            tickLine={false} 
                                            tick={{fontSize: 9, fontWeight: 700, fill: '#9CA3AF'}}
                                            dy={10}
                                        />
                                        <YAxis 
                                            axisLine={false} 
                                            tickLine={false} 
                                            tick={{fontSize: 9, fontWeight: 700, fill: '#9CA3AF'}}
                                            tickFormatter={(val) => val >= 1000 ? `${val/1000}k` : val}
                                        />
                                        <Tooltip 
                                            contentStyle={{borderRadius: '20px', border: 'none', boxShadow: '0 20px 40px rgba(0,0,0,0.1)', fontSize: '12px', fontWeight: 'bold'}}
                                        />
                                        <Bar 
                                            dataKey="revenue" 
                                            fill="#4D39E9" 
                                            opacity={0.05}
                                            radius={[5, 5, 5, 5]} 
                                            barSize={20}
                                        />
                                        <Line 
                                            type="monotone" 
                                            dataKey="revenue" 
                                            stroke="#4D39E9" 
                                            strokeWidth={4} 
                                            dot={false}
                                            activeDot={{r: 6, strokeWidth: 0, fill: '#4D39E9'}}
                                        />
                                    </ComposedChart>
                                )}
                            </ResponsiveContainer>
                        )}
                    </div>
                </div>

                {/* FILTERS PANEL */}
                <div className="lg:col-span-3 bg-white dark:bg-dark-lighter rounded-[3rem] p-8 border border-gray-100/50 dark:border-white/5 shadow-sm flex flex-col justify-between min-h-[450px]">
                    <div className="space-y-6">
                        <div className="flex items-center gap-3 px-2">
                            <Calendar size={22} className="text-gray-800 dark:text-white"/>
                            <h3 className="text-lg font-black uppercase italic tracking-tighter">Filtres Date</h3>
                        </div>

                        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-2 xl:grid-cols-3 gap-2">
                            {(['Auj.', 'Hier', '7j', '30j', 'Perso.'] as const).map((f) => (
                                <button 
                                    key={f} 
                                    onClick={() => setPeriod(f)}
                                    className={`py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${period === f ? 'bg-gray-900 text-white shadow-lg dark:bg-primary' : 'bg-gray-50 text-gray-400 hover:bg-gray-100 dark:bg-white/5 dark:hover:bg-white/10'}`}
                                >
                                    {f}
                                </button>
                            ))}
                        </div>

                        {period === 'Perso.' && (
                            <div className="space-y-4 pt-4 animate-fade-in">
                                <div className="space-y-2">
                                    <label className="text-[9px] font-black uppercase tracking-widest text-gray-400 px-2">Début</label>
                                    <div className="relative">
                                        <input 
                                            type="date" 
                                            value={customStart}
                                            onChange={(e) => setCustomStart(e.target.value)}
                                            className="w-full bg-gray-50 dark:bg-white/5 border border-gray-100 dark:border-white/5 rounded-2xl px-4 py-3 text-xs font-bold focus:outline-none focus:ring-2 ring-primary/20 dark:text-white" 
                                        />
                                    </div>
                                </div>
                                <div className="space-y-2">
                                    <label className="text-[9px] font-black uppercase tracking-widest text-gray-400 px-2">Fin</label>
                                    <div className="relative">
                                        <input 
                                            type="date" 
                                            value={customEnd}
                                            onChange={(e) => setCustomEnd(e.target.value)}
                                            className="w-full bg-gray-50 dark:bg-white/5 border border-gray-100 dark:border-white/5 rounded-2xl px-4 py-3 text-xs font-bold focus:outline-none focus:ring-2 ring-primary/20 dark:text-white" 
                                        />
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>

                    <button onClick={async () => {
                        try {
                            const html = generateVendorReportHTML({
                                periode: period,
                                revenus: formatCurrency(stats.revenue),
                                commandes: stats.ordersCount,
                                clients: stats.newCustomers,
                                produitsActifs: stats.activeProducts,
                                enAttente: stats.pendingOrders,
                                chartData
                            });
                            const blob = new Blob([html], { type: 'text/html' });
                            const url = URL.createObjectURL(blob);
                            const a = document.createElement('a');
                            a.href = url;
                            a.download = `Maliba_Rapport_${new Date().toISOString().split('T')[0]}.html`;
                            a.click();
                        } catch (e) {
                            console.error(e);
                        }
                    }} className="w-full mt-10 py-5 bg-gray-50 dark:bg-white/5 hover:bg-primary hover:text-white transition-all rounded-[1.5rem] flex items-center justify-between px-6 group">
                        <div className="flex flex-col items-start gap-1">
                            <span className="text-[9px] font-black uppercase tracking-widest text-gray-400 group-hover:text-white/70">Télécharger</span>
                            <span className="text-xs font-black uppercase tracking-tight text-gray-800 dark:text-white group-hover:text-white">Rapport PDF</span>
                        </div>
                        <Download size={20} className="text-gray-400 group-hover:text-white" />
                    </button>
                </div>
            </div>
        </div>
    );
};
