
import React, { useState, useEffect } from 'react';
import { 
  ShoppingBag, Heart, Bell, Wallet, ArrowRight, Package, 
  Clock, CheckCircle, AlertCircle, TrendingUp, MessageSquare, Zap, Store
} from 'lucide-react';
import { supabase } from '../../lib/supabaseClient';
import { useAuth } from '../../contexts/AuthContext';
import { useUI } from '../../contexts/UIContext';
import { Link } from 'react-router-dom';
import { formatCurrency, StatusBadge } from '../../components/VendorUI';

export const ClientOverview: React.FC = () => {
    const { user } = useAuth();
    const { wishlist } = useUI();
    const [stats, setStats] = useState({
        ordersCount: 0,
        pendingOrders: 0,
        unreadNotifs: 0,
        totalSpent: 0,
        followedShopsCount: 0
    });
    const [recentOrders, setRecentOrders] = useState<unknown[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        setStats({ ordersCount: 0, activeOrders: 0, favoritesCount: 0, unreadMessages: 0, followedShops: 0 });
        if (!user) return;

        const fetchData = async () => {
            setLoading(true);
            try {
                // 1. Commandes & Dépenses
                const { data: orders, error: ordersError } = await supabase
                    .from('orders')
                    .select('id, total_amount, status, date, items')
                    .eq('user_id', user.id)
                    .order('date', { ascending: false });

                if (ordersError) throw ordersError;

                const allOrders = orders || [];
                const totalSpent = allOrders
                    .filter(o => o.status !== 'cancelled' && o.status !== 'refunded')
                    .reduce((acc, o) => acc + (Number(o.total_amount) || 0), 0);
                
                const pending = allOrders.filter(o => ['pending', 'processing', 'shipped'].includes(o.status)).length;

                // 2. Notifications non lues
                const { count: notifCount } = await supabase
                    .from('notifications')
                    .select('*', { count: 'exact', head: true })
                    .eq('user_id', user.id)
                    .eq('read', false);

                // 3. Boutiques suivies
                const { count: shopsCount } = await supabase
                    .from('shop_followers')
                    .select('*', { count: 'exact', head: true })
                    .eq('user_id', user.id);

                setStats({
                    ordersCount: allOrders.length,
                    pendingOrders: pending,
                    unreadNotifs: notifCount || 0,
                    totalSpent,
                    followedShopsCount: shopsCount || 0
                });

                setRecentOrders(allOrders.slice(0, 5));

            } catch (error) {
                console.error("Erreur chargement dashboard client:", error);
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, [user]);

    if (loading) {
        return (
            <div className="space-y-8 animate-pulse">
                <div className="h-10 bg-gray-100 dark:bg-gray-800 rounded-xl w-1/3"></div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    {[1, 2, 3, 4].map(i => <div key={i} className="h-32 bg-gray-100 dark:bg-gray-800 rounded-2xl"></div>)}
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-4 animate-fade-in pb-10">
            {/* Welcome Banner */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <h1 className="text-2xl md:text-3xl font-black text-gray-900 dark:text-white font-display uppercase italic tracking-tighter">
                        Salaam, {user?.user_metadata?.full_name?.split(' ')[0] || 'Client'} 👋
                    </h1>
                    <p className="text-sm text-gray-500 dark:text-gray-400 font-medium">Heureux de vous revoir dans votre espace MALIBA Sénégal.</p>
                </div>
                <Link to="/products" className="bg-primary text-white px-8 py-3.5 rounded-2xl font-black uppercase text-[10px] tracking-widest shadow-xl shadow-purple-100 dark:shadow-none hover:bg-purple-700 transition flex items-center gap-2 active:scale-95 transform">
                    <ShoppingBag size={18}/> Nouvelle commande
                </Link>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <Link to="/dashboard/client/orders" className="bg-white dark:bg-dark-lighter p-6 rounded-[2rem] border border-gray-100 dark:border-gray-800 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all group">
                    <div className="flex justify-between items-start mb-4">
                        <div className="p-3 bg-blue-50 dark:bg-blue-900/20 text-blue-600 rounded-2xl group-hover:rotate-12 transition-transform">
                            <Package size={24}/>
                        </div>
                        {stats.pendingOrders > 0 && (
                            <span className="bg-orange-100 text-orange-700 text-[10px] font-black uppercase px-2 py-1 rounded-full animate-pulse">
                                {stats.pendingOrders} en cours
                            </span>
                        )}
                    </div>
                    <p className="text-gray-400 text-[10px] font-black uppercase tracking-widest">Mes Commandes</p>
                    <h3 className="text-3xl font-black text-gray-900 dark:text-white mt-1 italic">{stats.ordersCount}</h3>
                </Link>

                <Link to="/dashboard/client/shops" className="bg-white dark:bg-dark-lighter p-6 rounded-[2rem] border border-gray-100 dark:border-gray-800 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all group">
                    <div className="flex justify-between items-start mb-4">
                        <div className="p-3 bg-orange-50 dark:bg-orange-900/20 text-orange-600 rounded-2xl group-hover:rotate-12 transition-transform">
                            <Store size={24}/>
                        </div>
                    </div>
                    <p className="text-gray-400 text-[10px] font-black uppercase tracking-widest">Boutiques Suivies</p>
                    <h3 className="text-3xl font-black text-gray-900 dark:text-white mt-1 italic">{stats.followedShopsCount}</h3>
                </Link>

                <Link to="/dashboard/client/favorites" className="bg-white dark:bg-dark-lighter p-6 rounded-[2rem] border border-gray-100 dark:border-gray-800 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all group">
                    <div className="flex justify-between items-start mb-4">
                        <div className="p-3 bg-pink-50 dark:bg-pink-900/20 text-pink-500 rounded-2xl group-hover:rotate-12 transition-transform">
                            <Heart size={24}/>
                        </div>
                    </div>
                    <p className="text-gray-400 text-[10px] font-black uppercase tracking-widest">Mes Favoris</p>
                    <h3 className="text-3xl font-black text-gray-900 dark:text-white mt-1 italic">{wishlist.length}</h3>
                </Link>

                <Link to="/dashboard/client/notifications" className="bg-white dark:bg-dark-lighter p-6 rounded-[2rem] border border-gray-100 dark:border-gray-800 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all group">
                    <div className="flex justify-between items-start mb-4">
                        <div className="p-3 bg-purple-50 dark:bg-purple-900/20 text-primary rounded-2xl group-hover:rotate-12 transition-transform">
                            <Bell size={24}/>
                        </div>
                        {stats.unreadNotifs > 0 && (
                            <span className="bg-red-500 text-white text-[10px] font-black px-2 py-1 rounded-full animate-pulse">
                                {stats.unreadNotifs}
                            </span>
                        )}
                    </div>
                    <p className="text-gray-400 text-[10px] font-black uppercase tracking-widest">Alertes</p>
                    <h3 className="text-3xl font-black text-gray-900 dark:text-white mt-1 italic">{stats.unreadNotifs > 0 ? `${stats.unreadNotifs} nouvelles` : 'À jour'}</h3>
                </Link>
            </div>

            {/* Main Content Area */}
            <div className="grid lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2 bg-white dark:bg-dark-lighter rounded-[2.5rem] border border-gray-100 dark:border-gray-800 shadow-sm overflow-hidden">
                    <div className="p-6 border-b border-gray-50 dark:border-gray-800 flex justify-between items-center">
                        <h3 className="font-black text-xl text-gray-900 dark:text-white uppercase italic tracking-tighter flex items-center gap-3">
                            <Clock size={20} className="text-primary"/> Achats Récents
                        </h3>
                        <Link to="/dashboard/client/orders" className="text-[10px] font-black text-primary uppercase border-b-2 border-primary/20 hover:border-primary transition tracking-widest pb-1">Voir tout</Link>
                    </div>
                    
                    {recentOrders.length > 0 ? (
                        <div className="divide-y divide-gray-50 dark:divide-gray-800">
                            {recentOrders.map(order => (
                                <Link key={order.id} to="/dashboard/client/orders" className="p-6 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition flex items-center justify-between gap-4">
                                    <div className="flex items-center gap-4">
                                        <div className="w-14 h-14 bg-gray-50 dark:bg-gray-800 rounded-2xl flex items-center justify-center font-black text-gray-400 border border-gray-100 dark:border-gray-700 shadow-inner">
                                            #{order.id.slice(0,4)}
                                        </div>
                                        <div>
                                            <p className="font-black text-sm text-gray-900 dark:text-white uppercase">{new Date(order.date).toLocaleDateString('fr-FR', {day:'numeric', month:'long'})}</p>
                                            <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider mt-1">{order.items?.length || 0} article(s) • <span className="text-primary">{formatCurrency(order.total_amount)}</span></p>
                                        </div>
                                    </div>
                                    <StatusBadge status={order.status} />
                                </Link>
                            ))}
                        </div>
                    ) : (
                        <div className="p-20 text-center flex flex-col items-center">
                            <div className="w-20 h-20 bg-gray-50 dark:bg-gray-800 rounded-full flex items-center justify-center mb-6 text-gray-200">
                                <ShoppingBag size={40} />
                            </div>
                            <p className="text-gray-400 font-black uppercase text-[10px] tracking-[0.2em]">Aucune commande récente</p>
                        </div>
                    )}
                </div>

                {/* Side Cards */}
                <div className="space-y-4">
                    <div className="bg-gradient-to-br from-indigo-900 to-purple-800 rounded-[2.5rem] p-10 text-white shadow-xl relative overflow-hidden group">
                        <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:scale-125 transition-transform duration-1000"><Zap size={120}/></div>
                        <h3 className="font-black text-2xl mb-4 flex items-center gap-3 uppercase italic tracking-tighter">
                            <TrendingUp size={24}/> Exclusivités
                        </h3>
                        <p className="text-purple-100 text-sm mb-8 leading-relaxed font-medium">
                            Découvrez les ventes flash des boutiques que vous suivez. Jusqu'à -50% pour nos membres.
                        </p>
                        <Link to="/flash-sales" className="block w-full text-center py-4 bg-white text-indigo-900 font-black uppercase text-[10px] tracking-[0.2em] rounded-2xl hover:bg-indigo-50 transition shadow-lg active:scale-95 transform">
                            Profiter des offres
                        </Link>
                    </div>

                    <div className="bg-white dark:bg-dark-lighter rounded-[2.5rem] border border-gray-100 dark:border-gray-800 p-8 shadow-sm">
                        <h3 className="font-black text-gray-900 dark:text-white mb-6 uppercase italic tracking-tighter border-b border-gray-100 dark:border-gray-800 pb-4">Assistance Rapide</h3>
                        <div className="space-y-4">
                            <Link to="/contact" className="flex items-center gap-4 p-4 rounded-2xl bg-gray-50 dark:bg-gray-800 hover:bg-primary/5 transition group border border-transparent hover:border-primary/10">
                                <div className="p-2.5 bg-white dark:bg-gray-700 rounded-xl shadow-sm text-blue-600 group-hover:bg-primary group-hover:text-white transition-colors"><MessageSquare size={18}/></div>
                                <span className="text-xs font-black uppercase tracking-widest text-gray-700 dark:text-gray-300">Contacter le support</span>
                            </Link>
                            <Link to="/faq" className="flex items-center gap-4 p-4 rounded-2xl bg-gray-50 dark:bg-gray-800 hover:bg-primary/5 transition group border border-transparent hover:border-primary/10">
                                <div className="p-2.5 bg-white dark:bg-gray-700 rounded-xl shadow-sm text-orange-600 group-hover:bg-primary group-hover:text-white transition-colors"><AlertCircle size={18}/></div>
                                <span className="text-xs font-black uppercase tracking-widest text-gray-700 dark:text-gray-300">Signaler un retard</span>
                            </Link>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};
