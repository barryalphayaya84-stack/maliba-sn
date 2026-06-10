
import React, { useState, useEffect, useMemo } from 'react';
import { 
  Bell, Check, Trash2, ShoppingBag, MessageSquare, Star, Clock, 
  Filter, AlertCircle, CheckCheck, Eye, EyeOff, MoreVertical, Search, X, ArrowRight, ShieldAlert, Loader, AlertTriangle,
  Truck
} from 'lucide-react';
import { supabase } from '../../lib/supabaseClient';
import { useAuth } from '../../contexts/AuthContext';
import { Notification } from '../../types';
import { useNavigate } from 'react-router-dom';
import { NotificationDetail } from '../../components/dashboards/NotificationDetail';

// Helper pour le temps relatif
const getRelativeTime = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);

    if (diffInSeconds < 60) return "À l'instant";
    if (diffInSeconds < 3600) return `Il y a ${Math.floor(diffInSeconds / 60)} min`;
    if (diffInSeconds < 86400) return `Il y a ${Math.floor(diffInSeconds / 3600)} h`;
    if (diffInSeconds < 172800) return "Hier";
    return date.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' });
};

export const VendorNotifications: React.FC = () => {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [notifications, setNotifications] = useState<Notification[]>([]);
    const [loading, setLoading] = useState(true);
    
    // Delete States
    const [deleteId, setDeleteId] = useState<string | null>(null);
    const [isDeleting, setIsDeleting] = useState(false);

    // Filters
    const [statusFilter, setStatusFilter] = useState<'all' | 'unread'>('all');
    const [typeFilter, setTypeFilter] = useState<'all' | 'order' | 'message' | 'review' | 'security' | 'moderation'>('all');
    const [search, setSearch] = useState('');

    useEffect(() => {
        setNotifications([]);
        if (!user) return;
        fetchNotifications();

        // Écoute sur la table vendor_notifications
        const sub = supabase.channel('vendor_notifications_page')
            .on('postgres_changes', { 
                event: '*', 
                schema: 'public', 
                table: 'vendor_notifications', 
                filter: `user_id=eq.${user.id}` 
            }, () => {
                fetchNotifications();
            })
            .subscribe();

        return () => { supabase.removeChannel(sub); };
    }, [user]);

    const fetchNotifications = async () => {
        setLoading(true);
        // Utilisation de la table vendor_notifications
        const { data } = await supabase
            .from('vendor_notifications')
            .select('*')
            .eq('user_id', user?.id)
            .order('created_at', { ascending: false });
        
        if (data) setNotifications(data as unknown);
        setLoading(false);
    };

    const handleMarkAs = async (id: string, readStatus: boolean, e?: React.MouseEvent) => {
        e?.stopPropagation();
        setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: readStatus } : n));
        await supabase.from('vendor_notifications').update({ read: readStatus }).eq('id', id);
    };

    const handleMarkAllRead = async () => {
        const unreadIds = notifications.filter(n => !n.read).map(n => n.id);
        if (unreadIds.length === 0) return;
        setNotifications(prev => prev.map(n => ({ ...n, read: true })));
        await supabase.from('vendor_notifications').update({ read: true }).in('id', unreadIds);
    };

    const handleDeleteClick = (id: string, e?: React.MouseEvent) => {
        e?.stopPropagation();
        setDeleteId(id);
    };

    const confirmDelete = async () => {
        if (!deleteId) return;
        setIsDeleting(true);
        try {
            await supabase.from('vendor_notifications').delete().eq('id', deleteId);
            setNotifications(prev => prev.filter(n => n.id !== deleteId));
            setDeleteId(null);
        } catch (error) {
            console.error("Erreur suppression:", error);
        } finally {
            setIsDeleting(false);
        }
    };

    const handleClickNotification = (notif: Notification) => {
        if (!notif.read) handleMarkAs(notif.id, true);
        if (notif.link) navigate(notif.link);
    };

    const getIcon = (notif: Notification) => {
        if (notif.shop_logo) {
            return <img src={notif.shop_logo} className="w-12 h-12 rounded-full object-cover border-2 border-white dark:border-dark-lighter shadow-sm" />;
        }
        switch (notif.type) {
            case 'order': return <div className="p-3 bg-blue-100 text-blue-600 rounded-2xl"><ShoppingBag size={24} /></div>;
            case 'shipping' as unknown: return <div className="p-3 bg-indigo-100 text-indigo-600 rounded-2xl"><Truck size={24} /></div>;
            case 'stock_alert' as unknown: return <div className="p-3 bg-orange-100 text-orange-600 rounded-2xl"><AlertTriangle size={24} /></div>;
            case 'message': return <div className="p-3 bg-purple-100 text-purple-600 rounded-2xl"><MessageSquare size={24} /></div>;
            case 'review': return <div className="p-3 bg-yellow-100 text-yellow-600 rounded-2xl"><Star size={24} /></div>;
            case 'security': return <div className="p-3 bg-red-100 text-red-600 rounded-2xl"><AlertCircle size={24} /></div>;
            case 'moderation': return <div className="p-3 bg-orange-100 text-orange-600 rounded-2xl"><ShieldAlert size={24} /></div>;
            default: return <div className="p-3 bg-gray-100 text-gray-600 rounded-2xl"><Bell size={24} /></div>;
        }
    };

    const filteredList = useMemo(() => {
        return notifications.filter(n => {
            const matchStatus = statusFilter === 'all' || (statusFilter === 'unread' && !n.read);
            const matchType = typeFilter === 'all' || n.type === typeFilter;
            const matchSearch = search === '' || n.title.toLowerCase().includes(search.toLowerCase()) || n.message.toLowerCase().includes(search.toLowerCase());
            return matchStatus && matchType && matchSearch;
        });
    }, [notifications, statusFilter, typeFilter, search]);

    const unreadCount = notifications.filter(n => !n.read).length;

    return (
        <div className="space-y-6 pb-24 animate-fade-in max-w-5xl mx-auto relative">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <h1 className="text-3xl font-black dark:text-white uppercase italic tracking-tighter flex items-center gap-3">
                        <Bell className="text-primary"/> Notifications Pro
                        {unreadCount > 0 && <span className="bg-red-500 text-white text-[10px] font-black px-2 py-0.5 rounded-lg animate-pulse">{unreadCount}</span>}
                    </h1>
                    <p className="text-sm text-gray-500 font-medium">Alertes commandes, modération et système.</p>
                </div>
                {unreadCount > 0 && (
                    <button onClick={handleMarkAllRead} className="px-5 py-2.5 text-[10px] font-black uppercase tracking-widest bg-white dark:bg-dark-lighter border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-white hover:bg-gray-50 rounded-xl transition flex items-center gap-2 shadow-sm">
                        <CheckCheck size={16}/> Tout lire
                    </button>
                )}
            </div>

            <div className="bg-white dark:bg-dark-lighter p-2 rounded-3xl border border-gray-100 dark:border-gray-800 shadow-sm flex flex-col md:flex-row gap-4 items-center justify-between">
                <div className="flex items-center gap-2 overflow-x-auto no-scrollbar w-full md:w-auto px-2">
                    {['all', 'unread'].map(s => (
                        <button key={s} onClick={() => setStatusFilter(s as unknown)} className={`px-5 py-2.5 rounded-2xl text-[10px] font-black uppercase tracking-widest whitespace-nowrap transition ${statusFilter === s ? 'bg-gray-900 text-white dark:bg-white dark:text-black shadow-lg' : 'text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800'}`}>
                            {s === 'all' ? 'Toutes' : 'Non lues'}
                        </button>
                    ))}
                    <div className="w-px h-6 bg-gray-100 dark:bg-gray-800 mx-2"></div>
                    <button onClick={() => setTypeFilter('all')} className={`px-4 py-2 text-[10px] font-black uppercase tracking-widest transition ${typeFilter === 'all' ? 'text-primary' : 'text-gray-400 hover:text-gray-600'}`}>Tout</button>
                    <button onClick={() => setTypeFilter('order')} className={`px-4 py-2 text-[10px] font-black uppercase tracking-widest transition ${typeFilter === 'order' ? 'text-blue-500' : 'text-gray-400 hover:text-blue-500'}`}>Commandes</button>
                    <button onClick={() => setTypeFilter('moderation')} className={`px-4 py-2 text-[10px] font-black uppercase tracking-widest transition ${typeFilter === 'moderation' ? 'text-orange-500' : 'text-gray-400 hover:text-orange-500'}`}>Modération</button>
                </div>
                <div className="relative w-full md:w-72 px-2 md:px-0 mr-2">
                    <Search className="absolute left-5 md:left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18}/>
                    <input type="text" placeholder="Filtrer..." value={search} onChange={(e) => setSearch(e.target.value)} className="w-full pl-12 pr-4 py-3 bg-gray-50 dark:bg-gray-800 border-none rounded-2xl text-xs font-bold outline-none focus:ring-2 focus:ring-primary/20 dark:text-white" />
                </div>
            </div>

            {loading ? (
                <div className="space-y-4">{[1,2,3,4].map(i => <div key={i} className="h-24 bg-gray-100 dark:bg-gray-800 rounded-3xl animate-pulse"></div>)}</div>
            ) : filteredList.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-24 bg-white dark:bg-dark-lighter rounded-[3rem] border border-gray-100 dark:border-gray-800 border-dashed">
                    <div className="w-24 h-24 bg-gray-50 dark:bg-gray-800 rounded-full flex items-center justify-center mb-6 text-gray-300"><Bell size={48}/></div>
                    <h3 className="font-black text-xl text-gray-900 dark:text-white uppercase italic tracking-tighter">Silence radio</h3>
                    <p className="text-gray-500 text-sm font-medium mt-1">Vous n'avez aucune notification ici.</p>
                </div>
            ) : (
                <div className="space-y-4">
                    {filteredList.map((notif) => (
                        <div 
                            key={notif.id} 
                            onClick={() => handleClickNotification(notif)}
                            className={`group relative p-5 rounded-[2.5rem] border transition-all duration-300 cursor-pointer hover:shadow-xl flex items-center gap-5
                                ${notif.read 
                                    ? 'bg-white dark:bg-dark-lighter border-gray-100 dark:border-gray-700 opacity-60 hover:opacity-100' 
                                    : 'bg-white dark:bg-dark-lighter border-l-8 border-l-primary border-y-gray-100 border-r-gray-100 dark:border-y-gray-800 dark:border-r-gray-800 shadow-lg'
                                }`}
                        >
                            <div className="shrink-0 group-hover:scale-110 transition-transform duration-500">
                                {getIcon(notif)}
                            </div>

                            <div className="flex-1 min-w-0">
                                <div className="flex justify-between items-start mb-1">
                                    <h4 className={`text-base uppercase italic tracking-tighter truncate ${notif.read ? 'font-bold text-gray-700 dark:text-gray-300' : 'font-black text-gray-900 dark:text-white'}`}>
                                        {notif.title}
                                    </h4>
                                    <span className="text-[10px] font-black text-gray-400 whitespace-nowrap ml-4 uppercase tracking-widest flex items-center gap-1">
                                        <Clock size={12}/> {getRelativeTime(notif.created_at || notif.date)}
                                    </span>
                                </div>
                                <p className={`text-sm leading-relaxed line-clamp-1 font-medium ${notif.read ? 'text-gray-500 dark:text-gray-400' : 'text-gray-700 dark:text-gray-200'}`}>
                                    {notif.message}
                                </p>

                                <NotificationDetail type={notif.type} data={(notif as unknown).data} role="vendor" />

                                <div className="flex items-center gap-4 mt-4">
                                    <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest flex items-center gap-1.5"><Clock size={12}/> {getRelativeTime(notif.created_at || notif.date)}</p>
                                    {!notif.read && <span className="bg-primary/20 text-primary text-[8px] font-black px-2 py-0.5 rounded uppercase tracking-widest">Nouveau</span>}
                                    {notif.type === 'moderation' && <span className="bg-red-100 text-red-600 text-[8px] font-black px-2 py-0.5 rounded uppercase tracking-widest flex items-center gap-1"><ShieldAlert size={10}/> Important</span>}
                                </div>
                            </div>

                            <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-all">
                                <button onClick={(e) => handleMarkAs(notif.id, !notif.read, e)} className="p-3 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-2xl text-gray-400 hover:text-primary transition shadow-sm">
                                    {notif.read ? <EyeOff size={20}/> : <Eye size={20}/>}
                                </button>
                                <button onClick={(e) => handleDeleteClick(notif.id, e)} className="p-3 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-2xl text-gray-400 hover:text-red-500 transition shadow-sm">
                                    <Trash2 size={20}/>
                                </button>
                                {notif.link && <ArrowRight size={20} className="text-primary ml-2"/>}
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* CONFIRMATION DELETE MODAL */}
            {deleteId && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
                    <div className="bg-white dark:bg-dark-lighter w-full max-w-sm rounded-3xl p-8 shadow-2xl text-center border border-white/10">
                        <div className="w-16 h-16 bg-red-100 dark:bg-red-900/30 text-red-500 rounded-full flex items-center justify-center mx-auto mb-4">
                            <AlertTriangle size={32}/>
                        </div>
                        <h3 className="text-xl font-black text-gray-900 dark:text-white uppercase italic tracking-tighter mb-2">Confirmer la suppression</h3>
                        <p className="text-sm text-gray-500 dark:text-gray-400 mb-6 font-medium">Voulez-vous vraiment supprimer cette notification ? Cette action est irréversible.</p>
                        <div className="flex gap-3">
                            <button 
                                onClick={() => setDeleteId(null)}
                                className="flex-1 py-3 bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 rounded-xl font-bold text-xs uppercase tracking-widest hover:bg-gray-200 transition"
                            >
                                Annuler
                            </button>
                            <button 
                                onClick={confirmDelete}
                                disabled={isDeleting}
                                className="flex-1 py-3 bg-red-600 text-white rounded-xl font-bold text-xs uppercase tracking-widest hover:bg-red-700 transition flex items-center justify-center gap-2"
                            >
                                {isDeleting ? <Loader size={16} className="animate-spin"/> : 'Supprimer'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};
