
import React, { useState, useEffect, useMemo } from 'react';
import { 
  Bell, CheckCheck, ShoppingBag, EyeOff, Trash2, Tag, Info, 
  AlertTriangle, MessageSquare, Clock, Filter, X, CheckCircle, ArrowRight, Star, Eye, Loader,
  ShieldCheck
} from 'lucide-react';
import { supabase } from '../../lib/supabaseClient';
import { useAuth } from '../../contexts/AuthContext';
import { Notification } from '../../types';
import { SectionHeader } from '../../components/UI';
import { Link, useNavigate } from 'react-router-dom';
import { NotificationDetail } from '../../components/dashboards/NotificationDetail';

const getRelativeTime = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);
    if (diffInSeconds < 60) return "À l'instant";
    if (diffInSeconds < 3600) return `Il y a ${Math.floor(diffInSeconds / 60)} min`;
    if (diffInSeconds < 86400) return `Il y a ${Math.floor(diffInSeconds / 3600)} h`;
    return date.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' });
};

export const ClientNotifications: React.FC = () => {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [notifications, setNotifications] = useState<Notification[]>([]);
    const [loading, setLoading] = useState(true);
    const [activeFilter, setActiveFilter] = useState<'all' | 'unread'>('all');
    
    // UI Modal States
    const [deleteId, setDeleteId] = useState<string | null>(null);
    const [isDeleting, setIsDeleting] = useState(false);
    const [showClearConfirm, setShowClearConfirm] = useState(false);

    useEffect(() => {
        setNotifications([]);
        if(!user) return;
        fetchNotifs();
        const channel = supabase.channel('client_notifications_page')
            .on('postgres_changes', { event: '*', schema: 'public', table: 'notifications', filter: `user_id=eq.${user.id}` }, () => fetchNotifs())
            .subscribe();
        return () => { supabase.removeChannel(channel); };
    }, [user]);

    const fetchNotifs = async () => {
        setLoading(true);
        const { data } = await supabase
            .from('notifications')
            .select('*')
            .eq('user_id', user!.id)
            .order('created_at', { ascending: false });
        if (data) setNotifications(data as unknown);
        setLoading(false);
    };

    const handleMarkAs = async (id: string, read: boolean, e?: React.MouseEvent) => {
        e?.stopPropagation();
        setNotifications(prev => prev.map(n => n.id === id ? { ...n, read } : n));
        await supabase.from('notifications').update({ read }).eq('id', id);
    };

    const handleDeleteClick = (id: string, e?: React.MouseEvent) => {
        e?.stopPropagation();
        setDeleteId(id);
    };

    const confirmDelete = async () => {
        if (!deleteId) return;
        setIsDeleting(true);
        try {
            await supabase.from('notifications').delete().eq('id', deleteId);
            setNotifications(prev => prev.filter(n => n.id !== deleteId));
            setDeleteId(null);
        } catch (error) {
            console.error(error);
        } finally {
            setIsDeleting(false);
        }
    };

    const confirmClearAll = async () => {
        setIsDeleting(true);
        try {
            await supabase.from('notifications').delete().eq('user_id', user!.id);
            setNotifications([]);
            setShowClearConfirm(false);
        } catch (error) {
            console.error(error);
        } finally {
            setIsDeleting(false);
        }
    };

    const markAllRead = async () => {
        const unreadIds = notifications.filter(n => !n.read).map(n => n.id);
        if (unreadIds.length === 0) return;
        setNotifications(prev => prev.map(n => ({...n, read: true})));
        await supabase.from('notifications').update({ read: true }).in('id', unreadIds);
    };

    const getIcon = (notif: Notification) => {
        if (notif.shop_logo) return <img src={notif.shop_logo} className="w-12 h-12 rounded-full object-cover border-2 border-white dark:border-dark-lighter shadow-sm" />;
        switch(notif.type) {
            case 'order': return <div className="p-3 bg-blue-100 text-blue-600 rounded-2xl"><ShoppingBag size={24} /></div>;
            case 'message': return <div className="p-3 bg-purple-100 text-purple-600 rounded-2xl"><MessageSquare size={24} /></div>;
            case 'security': return <div className="p-3 bg-red-100 text-red-600 rounded-2xl"><ShieldCheck size={24} /></div>;
            case 'promo': return <div className="p-3 bg-green-100 text-green-600 rounded-2xl"><Tag size={24} /></div>;
            default: return <div className="p-3 bg-gray-100 text-gray-600 rounded-2xl"><Bell size={24} /></div>;
        }
    };

    const filteredNotifications = useMemo(() => {
        if (activeFilter === 'unread') return notifications.filter(n => !n.read);
        return notifications;
    }, [notifications, activeFilter]);

    const unreadCount = notifications.filter(n => !n.read).length;

    return (
        <div className="space-y-8 animate-fade-in pb-24 max-w-4xl mx-auto relative">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
                <div>
                    <h1 className="text-4xl font-black dark:text-white uppercase italic tracking-tighter leading-none mb-2">Centre de Notifications</h1>
                    <p className="text-gray-500 font-medium">Restez connecté à vos activités sur MALIBA Sénégal.</p>
                </div>
                
                <div className="flex gap-2">
                    {unreadCount > 0 && (
                        <button onClick={markAllRead} className="px-5 py-2.5 text-[10px] font-black uppercase tracking-widest bg-primary/10 text-primary rounded-2xl hover:bg-primary hover:text-white transition-all flex items-center gap-2">
                            <CheckCheck size={16}/> Tout lire
                        </button>
                    )}
                    {notifications.length > 0 && (
                        <button onClick={() => setShowClearConfirm(true)} className="px-5 py-2.5 text-[10px] font-black uppercase tracking-widest bg-gray-100 dark:bg-dark-lighter text-gray-400 hover:text-red-500 rounded-2xl transition-all flex items-center gap-2">
                            <Trash2 size={16}/> Vider
                        </button>
                    )}
                </div>
            </div>

            <div className="flex gap-4 p-1.5 bg-gray-50 dark:bg-dark-lighter rounded-3xl w-fit">
                <button onClick={() => setActiveFilter('all')} className={`px-8 py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all ${activeFilter === 'all' ? 'bg-gray-900 text-white dark:bg-white dark:text-black shadow-xl' : 'text-gray-400 hover:text-gray-600'}`}>Toutes</button>
                <button onClick={() => setActiveFilter('unread')} className={`px-8 py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all relative ${activeFilter === 'unread' ? 'bg-primary text-white shadow-xl' : 'text-gray-400 hover:text-gray-600'}`}>
                    Non lues {unreadCount > 0 && <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-red-500 rounded-full animate-ping"></span>}
                </button>
            </div>
            
            {loading && notifications.length === 0 ? (
                <div className="space-y-4">{[1,2,3,4].map(i => <div key={i} className="h-28 bg-gray-100 dark:bg-gray-800 rounded-[2.5rem] animate-pulse"></div>)}</div>
            ) : filteredNotifications.length === 0 ? (
                <div className="bg-white dark:bg-dark-lighter rounded-[3rem] border border-gray-100 dark:border-gray-800 p-24 text-center flex flex-col items-center shadow-inner">
                    <div className="w-24 h-24 bg-gray-50 dark:bg-white/5 rounded-full flex items-center justify-center mb-8 text-gray-300 animate-pulse"><Bell size={48} /></div>
                    <h3 className="font-black text-2xl text-gray-900 dark:text-white uppercase italic tracking-tighter">Rien à signaler</h3>
                    <p className="text-gray-500 font-medium mt-2 max-w-xs mx-auto">Vos notifications s'afficheront ici dès qu'une action importante aura lieu sur votre compte.</p>
                </div>
            ) : (
                <div className="space-y-4">
                    {filteredNotifications.map(notif => (
                        <div 
                            key={notif.id} 
                            onClick={() => notif.link && navigate(notif.link)}
                            className={`group relative p-6 rounded-[2.5rem] border transition-all duration-500 cursor-pointer flex items-center gap-6 shadow-sm hover:shadow-2xl
                                ${notif.read 
                                    ? 'bg-white dark:bg-dark-lighter border-gray-50 dark:border-gray-800 opacity-60' 
                                    : 'bg-white dark:bg-dark-lighter border-primary/20 border-l-[12px] border-l-primary shadow-xl ring-1 ring-primary/5'
                                }`}
                        >
                            <div className="shrink-0 group-hover:rotate-12 transition-transform duration-700">
                                {getIcon(notif)}
                            </div>

                            <div className="flex-1 min-w-0 pr-12">
                                <div className="flex justify-between items-center mb-1">
                                    <h4 className={`text-lg uppercase italic tracking-tighter truncate ${notif.read ? 'font-bold text-gray-700 dark:text-gray-300' : 'font-black text-gray-900 dark:text-white'}`}>
                                        {notif.title}
                                    </h4>
                                </div>
                                <p className={`text-sm font-medium leading-relaxed ${notif.read ? 'text-gray-500 dark:text-gray-400' : 'text-gray-700 dark:text-gray-200'}`}>
                                    {notif.message}
                                </p>
                                
                                <NotificationDetail type={notif.type} data={(notif as unknown).data} role="client" />

                                <div className="flex items-center gap-4 mt-4">
                                    <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest flex items-center gap-1.5"><Clock size={12}/> {getRelativeTime(notif.created_at || notif.date)}</p>
                                    {!notif.read && <span className="bg-primary/20 text-primary text-[8px] font-black px-2 py-0.5 rounded uppercase tracking-widest">Nouveau</span>}
                                </div>
                            </div>

                            <div className="absolute right-6 top-1/2 -translate-y-1/2 flex items-center gap-3 opacity-0 group-hover:opacity-100 transition-all duration-300">
                                <button onClick={(e) => handleMarkAs(notif.id, !notif.read, e)} className="p-3 bg-gray-50 dark:bg-gray-800 text-gray-400 hover:text-primary rounded-2xl transition shadow-sm border border-gray-100 dark:border-gray-700">
                                    {notif.read ? <Eye size={22}/> : <EyeOff size={22}/>}
                                </button>
                                <button onClick={(e) => handleDeleteClick(notif.id, e)} className="p-3 bg-red-50 dark:bg-red-900/20 text-red-400 hover:text-red-600 rounded-2xl transition shadow-sm border border-red-100 dark:border-red-900">
                                    <Trash2 size={22}/>
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* CONFIRMATION DELETE SINGLE MODAL */}
            {deleteId && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
                    <div className="bg-white dark:bg-dark-lighter w-full max-w-sm rounded-3xl p-8 shadow-2xl text-center border border-white/10">
                        <div className="w-16 h-16 bg-red-100 dark:bg-red-900/30 text-red-500 rounded-full flex items-center justify-center mx-auto mb-4">
                            <AlertTriangle size={32}/>
                        </div>
                        <h3 className="text-xl font-black text-gray-900 dark:text-white uppercase italic tracking-tighter mb-2">Confirmer</h3>
                        <p className="text-sm text-gray-500 dark:text-gray-400 mb-6 font-medium">Voulez-vous supprimer cette notification ?</p>
                        <div className="flex gap-3">
                            <button onClick={() => setDeleteId(null)} className="flex-1 py-3 bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 rounded-xl font-bold text-xs uppercase tracking-widest hover:bg-gray-200 transition">Annuler</button>
                            <button onClick={confirmDelete} disabled={isDeleting} className="flex-1 py-3 bg-red-600 text-white rounded-xl font-bold text-xs uppercase tracking-widest hover:bg-red-700 transition flex items-center justify-center gap-2">{isDeleting ? <Loader size={16} className="animate-spin"/> : 'Supprimer'}</button>
                        </div>
                    </div>
                </div>
            )}

            {/* CONFIRMATION CLEAR ALL MODAL */}
            {showClearConfirm && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
                    <div className="bg-white dark:bg-dark-lighter w-full max-w-sm rounded-3xl p-8 shadow-2xl text-center border border-white/10">
                        <div className="w-16 h-16 bg-red-100 dark:bg-red-900/30 text-red-500 rounded-full flex items-center justify-center mx-auto mb-4">
                            <Trash2 size={32}/>
                        </div>
                        <h3 className="text-xl font-black text-gray-900 dark:text-white uppercase italic tracking-tighter mb-2">Tout effacer ?</h3>
                        <p className="text-sm text-gray-500 dark:text-gray-400 mb-6 font-medium">Toutes vos notifications seront supprimées définitivement.</p>
                        <div className="flex gap-3">
                            <button onClick={() => setShowClearConfirm(false)} className="flex-1 py-3 bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 rounded-xl font-bold text-xs uppercase tracking-widest hover:bg-gray-200 transition">Annuler</button>
                            <button onClick={confirmClearAll} disabled={isDeleting} className="flex-1 py-3 bg-red-600 text-white rounded-xl font-bold text-xs uppercase tracking-widest hover:bg-red-700 transition flex items-center justify-center gap-2">{isDeleting ? <Loader size={16} className="animate-spin"/> : 'Tout Vider'}</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};
