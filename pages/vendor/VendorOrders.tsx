
import React, { useState, useEffect, useMemo } from 'react';
import { createPortal } from 'react-dom';
import { ShoppingBag, FileSpreadsheet, Clock, Loader, CheckCircle, AlertTriangle, Wallet, Search, RefreshCw, ArrowRight, Printer, Copy, X, List, Sliders, Zap, Split, User, MessageCircle, Phone, MapPin, StickyNote, Calendar as CalendarIcon, Banknote, Truck, Package, QrCode, ExternalLink } from 'lucide-react';
import { supabase } from '../../lib/supabaseClient';
import { EmptyState } from './components/EmptyState';
import { useAuth } from '../../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import { Order } from '../../types';
import { formatCurrency, StatusBadge } from '../../components/VendorUI';
import { openInvoice } from '../../utils/invoiceGenerator';
import { logAuditEvent } from '../../lib/auditLogger';

interface VendorOrder extends Order {
  isUrgent?: boolean;
}

type MobileTab = 'commande' | 'client' | 'actions';

export const VendorOrders: React.FC = () => {
    const { user } = useAuth();
    const [orders, setOrders] = useState<VendorOrder[]>([]);
    const [shopId, setShopId] = useState<string | null>(null);
    const [loading, setLoading] = useState(true);
    const [selectedOrder, setSelectedOrder] = useState<VendorOrder | null>(null);
    const navigate = useNavigate();

    const [searchTerm, setSearchTerm] = useState('');
    const [filterStatus, setFilterStatus] = useState('all');
    const [filterDate, setFilterDate] = useState('all');
    const [filterPayment, setFilterPayment] = useState('all');
    const [filterUrgency, setFilterUrgency] = useState(false);

    const [orderStats, setOrderStats] = useState({ today: 0, pending: 0, delivered: 0, cancelledRate: 0, revenue: 0, urgent: 0 });
    const [internalNote, setInternalNote] = useState('');

    const [showDeliveryModal, setShowDeliveryModal] = useState(false);
    const [deliveryLink, setDeliveryLink] = useState('');
    const [generatingPass, setGeneratingPass] = useState(false);

    const [dbError, setDbError] = useState(false);
    const [mobileTab, setMobileTab] = useState<MobileTab>('commande');
    const [toast, setToast] = useState<{ msg: string; type: 'success' | 'error' } | null>(null);

    const showToast = (msg: string, type: 'success' | 'error' = 'success') => {
        setToast({ msg, type });
        setTimeout(() => setToast(null), 3000);
    };

    useEffect(() => {
        setOrders([]);
        if (user) fetchOrders();
        const sub = supabase.channel('vendor_orders_refresh').on('postgres_changes', { event: '*', schema: 'public', table: 'orders' }, () => { fetchOrders(); }).subscribe();
        return () => { supabase.removeChannel(sub); };
    }, [user]);

    const fetchOrders = async () => {
        setLoading(true);
        const { data: shop } = await supabase.from('shops').select('id').eq('owner_id', user?.id).maybeSingle();
        if (shop) {
            setShopId(shop.id);
            const { data } = await supabase.from('orders').select('*').eq('shop_id', shop.id).order('date', { ascending: false });
            if (data) {
                const enriched = data.map((o: unknown) => ({ ...o, isUrgent: o.status === 'pending' && (new Date().getTime() - new Date(o.date).getTime()) > 86400000 }));
                setOrders(enriched as VendorOrder[]);
                calculateStats(enriched);
                if (selectedOrder) { const freshSelected = enriched.find((o: unknown) => o.id === selectedOrder.id); if (freshSelected) setSelectedOrder(freshSelected); }
            }
        }
        setLoading(false);
    };

    const calculateStats = (data: unknown[]) => {
        const today = new Date().toISOString().slice(0, 10);
        const total = (data || []).length;
        const cancelled = (data || []).filter((o: unknown) => o.status === 'cancelled').length;
        setOrderStats({ today: (data || []).filter((o: unknown) => o.date.startsWith(today)).length, pending: (data || []).filter((o: unknown) => o.status === 'pending').length, delivered: (data || []).filter((o: unknown) => o.status === 'delivered').length, cancelledRate: total > 0 ? Math.round((cancelled / total) * 100) : 0, revenue: (data || []).filter((o: unknown) => o.status !== 'cancelled').reduce((acc: number, o: unknown) => acc + o.total_amount, 0), urgent: (data || []).filter((o: unknown) => o.isUrgent).length });
    };

    const updateStatus = async (status: string) => {
        if (!selectedOrder || !shopId) return;
        const { error } = await supabase.from('orders').update({ status }).eq('id', selectedOrder.id).eq('shop_id', shopId);
        if (error) {
            showToast('Erreur: ' + error.message, 'error');
            return;
        }

        if (user) {
            await logAuditEvent(supabase, user.id, 'UPDATE_ORDER_STATUS', 'order', selectedOrder.id, { 
                old_status: selectedOrder.status, 
                new_status: status 
            });
        }

        const updatedOrders = orders.map(o => o.id === selectedOrder.id ? { ...o, status: status as unknown } : o);
        setOrders(updatedOrders);
        setSelectedOrder({ ...selectedOrder, status: status as unknown });
        calculateStats(updatedOrders);
        showToast('Statut mis à jour');
    };

    const handleSaveNote = async () => {
        if (!selectedOrder || !shopId) return;
        await supabase.from('orders').update({ notes: internalNote }).eq('id', selectedOrder.id).eq('shop_id', shopId);
        const updatedOrders = orders.map(o => o.id === selectedOrder.id ? { ...o, notes: internalNote } : o);
        setOrders(updatedOrders);
        setSelectedOrder({ ...selectedOrder, notes: internalNote });
        showToast('Note sauvegardée');
    };

    const handleGenerateDeliveryPass = async () => {
        if (!selectedOrder || !shopId) return;
        setGeneratingPass(true);
        setDbError(false);
        try {
            const token = Date.now().toString(36) + Math.random().toString(36).substr(2);
            const code = Math.floor(1000 + Math.random() * 9000).toString();
            const currentUrl = window.location.href;
            const baseUrl = currentUrl.split('#')[0].replace(/\/$/, '');
            const fullLink = `${baseUrl}/#/delivery/${token}`;
            const { error } = await supabase.from('orders').update({ status: 'shipped', delivery_token: token, delivery_code: code, delivery_step: 'pickup' }).eq('id', selectedOrder.id).eq('shop_id', shopId);
            if (error) throw error;
            
            if (user) {
                await logAuditEvent(supabase, user.id, 'UPDATE_ORDER_STATUS', 'order', selectedOrder.id, { 
                    old_status: selectedOrder.status, 
                    new_status: 'shipped' 
                });
            }

            const updated = { ...selectedOrder, status: 'shipped' as const, delivery_token: token, delivery_code: code, delivery_step: 'pickup' as const };
            setOrders(prev => (prev || []).map(o => o.id === selectedOrder.id ? updated : o));
            setSelectedOrder(updated);
            setDeliveryLink(fullLink);
            setShowDeliveryModal(true);
        } catch (e) {
            if (e.message?.includes("column") || e.code === '42703') {
                setDbError(true);
                showToast('Erreur BDD : Colonnes manquantes', 'error');
            } else {
                showToast('Erreur: ' + e.message, 'error');
            }
        } finally {
            setGeneratingPass(false);
        }
    };

    const handleCloneOrder = async () => {
        if (!selectedOrder || !user) return;
        const newOrder = { ...selectedOrder, id: undefined, created_at: new Date().toISOString(), date: new Date().toISOString(), status: 'pending', checkout_group_id: 'manual-clone-' + Date.now() };
        const { data, error } = await supabase.from('orders').insert([newOrder]).select().single();
        if (!error && data) { setOrders([data as VendorOrder, ...orders]); showToast('Commande clonée'); }
    };

    const handleContactClient = () => { if (!selectedOrder) return; navigate(`/messages?client=${selectedOrder.customer_email}`); };

    const filteredOrders = useMemo(() => {
        let res = orders || [];
        if (searchTerm) { const q = searchTerm.toLowerCase(); res = res.filter(o => o.id.toLowerCase().includes(q) || o.customer_name.toLowerCase().includes(q) || o.customer_email.toLowerCase().includes(q) || o.total_amount.toString().includes(q) || (o.items || []).some((i: unknown) => i.name.toLowerCase().includes(q))); }
        if (filterStatus !== 'all') { res = res.filter(o => o.status === filterStatus); }
        if (filterPayment !== 'all') { res = res.filter(o => o.payment_method === filterPayment); }
        if (filterUrgency) { res = res.filter(o => o.isUrgent); }
        if (filterDate !== 'all') {
            const now = new Date();
            const todayStr = now.toDateString();
            const weekAgo = new Date();
            weekAgo.setDate(now.getDate() - 7);
            const monthAgo = new Date();
            monthAgo.setDate(now.getDate() - 30);

            res = res.filter(o => {
                const d = new Date(o.date);
                if (filterDate === 'today') return d.toDateString() === todayStr;
                if (filterDate === 'week') return d > weekAgo;
                if (filterDate === 'month') return d > monthAgo;
                return true;
            });
        }
        return res;
    }, [orders, searchTerm, filterStatus, filterUrgency, filterDate, filterPayment]);

    const paymentLabel = (method: string) => {
        if (method === 'orange_money' || method === 'om') return { label: 'Orange Money', icon: 'OM', bg: 'bg-orange-100', color: 'text-orange-600' };
        if (method === 'wave') return { label: 'Wave', icon: 'WV', bg: 'bg-blue-100', color: 'text-blue-600' };
        if (method === 'free_money') return { label: 'Free Money', icon: 'FM', bg: 'bg-red-100', color: 'text-red-600' };
        if (method === 'card') return { label: 'Carte Bancaire', icon: 'CB', bg: 'bg-indigo-100', color: 'text-indigo-600' };
        return { label: method, icon: '💳', bg: 'bg-gray-100', color: 'text-gray-600' };
    };

    return (
        <div className="space-y-6 pb-24 animate-fade-in">

            {/* TOAST */}
            {toast && (
                <div className={`fixed bottom-6 left-1/2 -translate-x-1/2 z-[100] px-5 py-3 rounded-2xl shadow-xl font-bold text-sm flex items-center gap-2 animate-fade-in ${toast.type === 'success' ? 'bg-green-600 text-white' : 'bg-red-600 text-white'}`}>
                    {toast.type === 'success' ? <CheckCircle size={16}/> : <AlertTriangle size={16}/>} {toast.msg}
                </div>
            )}

            {dbError && (
                <div className="bg-red-50 border-2 border-red-500 rounded-xl p-4 text-red-700">
                    <p className="font-bold">Erreur SQL : Colonnes manquantes.</p>
                    <p className="text-sm">Exécutez le script de réparation dans Admin Settings.</p>
                </div>
            )}

            {/* HEADER */}
            <div className="flex flex-col gap-6">
                <div className="flex justify-between items-center">
                    <div>
                        <h1 className="text-2xl font-bold dark:text-white flex items-center gap-2"><ShoppingBag className="text-primary"/> Gestion des Commandes</h1>
                        <p className="text-sm text-gray-500 dark:text-gray-400">Suivez et gérez vos livraisons en temps réel.</p>
                    </div>
                    <button className="bg-white dark:bg-dark-lighter border border-gray-200 dark:border-gray-700 px-4 py-2 rounded-xl text-sm font-bold flex items-center gap-2 hover:bg-gray-50 transition shadow-sm dark:text-white">
                        <FileSpreadsheet size={16}/> Exporter
                    </button>
                </div>

                {/* KPIs */}
                <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
                    {[
                        { icon: <Clock size={18}/>, label: "Aujourd'hui", value: orderStats.today, color: 'blue' },
                        { icon: <Loader size={18}/>, label: 'En attente', value: orderStats.pending, color: 'orange' },
                        { icon: <CheckCircle size={18}/>, label: 'Livrées', value: orderStats.delivered, color: 'green' },
                        { icon: <AlertTriangle size={18}/>, label: 'Urgentes', value: orderStats.urgent, color: 'red' },
                    ].map((kpi, i) => (
                        <div key={i} className="bg-white dark:bg-dark-lighter p-4 rounded-xl border border-gray-100 dark:border-gray-700 shadow-sm">
                            <span className={`p-2 bg-${kpi.color}-50 text-${kpi.color}-600 rounded-lg inline-block mb-2`}>{kpi.icon}</span>
                            <p className="text-[10px] text-gray-500 uppercase font-bold">{kpi.label}</p>
                            <h3 className={`text-xl font-bold ${kpi.color !== 'blue' ? `text-${kpi.color}-600` : 'dark:text-white'}`}>{kpi.value}</h3>
                        </div>
                    ))}
                    <div className="bg-white dark:bg-dark-lighter p-4 rounded-xl border border-gray-100 dark:border-gray-700 shadow-sm">
                        <span className="p-2 bg-purple-50 text-primary rounded-lg inline-block mb-2"><Wallet size={18}/></span>
                        <p className="text-[10px] text-gray-500 uppercase font-bold">CA Période</p>
                        <h3 className="text-lg font-bold dark:text-white truncate">{formatCurrency(orderStats.revenue)}</h3>
                    </div>
                </div>
            </div>

            {/* FILTERS */}
            <div className="bg-white dark:bg-dark-lighter p-4 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 flex flex-col xl:flex-row gap-3 items-center">
                <div className="relative flex-1 w-full">
                    <input type="text" placeholder="Rechercher (ID, Client, Produit...)" value={searchTerm} onChange={e => setSearchTerm(e.target.value)} className="w-full pl-10 pr-4 py-2.5 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl outline-none focus:ring-2 focus:ring-primary dark:text-white text-sm transition" />
                    <Search className="absolute left-3 top-3 text-gray-400" size={16}/>
                </div>
                <div className="flex flex-wrap gap-2 w-full xl:w-auto">
                    <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)} className="px-3 py-2.5 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-sm font-bold outline-none cursor-pointer dark:text-white">
                        <option value="all">Tous statuts</option>
                        <option value="pending">En attente</option>
                        <option value="processing">En préparation</option>
                        <option value="shipped">Expédiée</option>
                        <option value="delivered">Livrée</option>
                        <option value="cancelled">Annulée</option>
                        <option value="refunded">Remboursée</option>
                    </select>
                    <select value={filterPayment} onChange={e => setFilterPayment(e.target.value)} className="px-3 py-2.5 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-sm font-bold outline-none cursor-pointer dark:text-white">
                        <option value="all">Tout paiement</option>
                        <option value="orange_money">Orange Money</option>
                        <option value="wave">Wave</option>
                        <option value="free_money">Free Money</option>
                        <option value="card">Carte</option>
                    </select>
                    <select value={filterDate} onChange={e => setFilterDate(e.target.value)} className="px-3 py-2.5 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-sm font-bold outline-none cursor-pointer dark:text-white">
                        <option value="all">Toute date</option>
                        <option value="today">Aujourd'hui</option>
                        <option value="week">Cette semaine</option>
                        <option value="month">Ce mois</option>
                    </select>
                    <button onClick={() => { setSearchTerm(''); setFilterStatus('all'); setFilterDate('all'); setFilterPayment('all'); setFilterUrgency(false); }} className="p-2.5 bg-gray-100 dark:bg-gray-800 rounded-xl text-gray-500 hover:bg-gray-200 transition" title="Réinitialiser">
                        <RefreshCw size={18}/>
                    </button>
                </div>
            </div>

            {/* TABLE */}
            <div className="bg-white dark:bg-dark-lighter rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden">
                {orders.length === 0 ? (
                    <EmptyState type="orders" />
                ) : (
                <div className="w-full overflow-x-auto rounded-lg">
                    <table className="w-full text-left text-sm"><thead className="bg-gray-50 dark:bg-gray-800 text-gray-500 font-bold uppercase text-xs border-b border-gray-100 dark:border-gray-700"><tr><th className="p-4">Réf & Date</th><th className="p-4">Client</th><th className="p-4">Panier</th><th className="p-4">Paiement</th><th className="p-4">Total</th><th className="p-4">Statut</th><th className="p-4 text-right">Action</th></tr></thead>
                        <tbody className="divide-y divide-gray-100 dark:divide-gray-700">{filteredOrders.map(o => (<tr key={o.id} className={`hover:bg-gray-50 dark:hover:bg-gray-800 transition cursor-pointer ${o.isUrgent ? 'bg-red-50/30 dark:bg-red-900/10' : ''}`} onClick={() => { setSelectedOrder(o); setInternalNote(o.notes || ''); setMobileTab('commande'); }}><td className="p-4"><div className="flex flex-col gap-0.5"><span className="font-mono font-bold text-primary text-xs">#{o.id.slice(0, 8).toUpperCase()}</span><span className="text-[10px] text-gray-500">{new Date(o.date).toLocaleDateString('fr-FR')} {new Date(o.date).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}</span>{o.isUrgent && <span className="bg-red-100 text-red-600 text-[9px] font-bold px-1.5 py-0.5 rounded w-fit animate-pulse">⚡ URGENT</span>}</div></td><td className="p-4"><div className="flex flex-col gap-0.5"><span className="font-bold text-gray-900 dark:text-white text-sm">{o.customer_name}</span><span className="text-xs text-gray-400">{o.shipping_address?.split(',')[0] || '—'}</span></div></td><td className="p-4"><div className="flex -space-x-2">{(o.items || []).slice(0, 3).map((item, i) => (<div key={i} className="w-8 h-8 rounded-full border-2 border-white dark:border-gray-700 bg-gray-100 overflow-hidden" title={`${item.qty}x ${item.name}`}><img src={item.image || undefined} className="w-full h-full object-cover"/></div>))}{(o.items || []).length > 3 && <div className="w-8 h-8 rounded-full border-2 border-white bg-gray-200 flex items-center justify-center text-[9px] font-bold text-gray-600">+{(o.items || []).length - 3}</div>}</div><p className="text-[10px] text-gray-400 mt-1">{(o.items || []).length} article(s)</p></td><td className="p-4"><span className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-bold ${paymentLabel(o.payment_method).bg} ${paymentLabel(o.payment_method).color}`}>{paymentLabel(o.payment_method).icon}</span></td><td className="p-4 font-bold text-gray-900 dark:text-white whitespace-nowrap">{formatCurrency(o.total_amount)}</td><td className="p-4"><StatusBadge status={o.status}/></td><td className="p-4 text-right"><button className="px-3 py-1.5 bg-primary text-white text-xs font-bold rounded-lg hover:bg-purple-700 transition shadow-sm flex items-center gap-1 ml-auto" onClick={e => { e.stopPropagation(); setSelectedOrder(o); setInternalNote(o.notes || ''); setMobileTab('commande'); }}>Gérer <ArrowRight size={12}/></button></td></tr>))}{filteredOrders.length === 0 && (<tr><td colSpan={7} className="p-12 text-center text-gray-400">Aucune commande ne correspond aux filtres.</td></tr>)}</tbody>
                    </table>
                </div>
                )}
            </div>

            {/* ===================== ORDER DETAIL MODAL ===================== */}
            {selectedOrder && createPortal(
                <div className="fixed inset-0 bg-black/60 z-[100] flex items-end lg:items-center justify-center p-4 backdrop-blur-sm animate-fade-in">
                    <div className="bg-white dark:bg-dark-lighter w-full max-w-5xl rounded-t-3xl lg:rounded-3xl shadow-2xl flex flex-col h-[88vh] lg:h-[85vh] max-h-[720px] overflow-hidden">

                        {/* MODAL HEADER */}
                        <div className="shrink-0 px-4 pt-4 pb-0 lg:px-6 lg:pt-6 bg-gradient-to-br from-primary/5 via-purple-50/50 to-white dark:from-primary/10 dark:via-gray-900 dark:to-dark-lighter border-b border-gray-100 dark:border-gray-700">
                            {/* Drag handle (mobile) */}
                            <div className="w-10 h-1 bg-gray-200 dark:bg-gray-600 rounded-full mx-auto mb-4 lg:hidden"/>

                            <div className="flex justify-between items-start gap-3 mb-4">
                                <div className="flex-1 min-w-0">
                                    <div className="flex flex-wrap items-center gap-2">
                                        <span className="font-mono font-black text-primary text-base lg:text-xl tracking-wide">#{selectedOrder.id.slice(0, 8).toUpperCase()}</span>
                                        <StatusBadge status={selectedOrder.status}/>
                                        {selectedOrder.isUrgent && <span className="bg-red-100 text-red-600 text-xs font-bold px-2 py-0.5 rounded-full animate-pulse">⚡ Urgent</span>}
                                    </div>
                                    <p className="text-xs text-gray-400 mt-1">
                                        {new Date(selectedOrder.date).toLocaleString('fr-FR')} · <span className="font-bold text-gray-600 dark:text-gray-300">{formatCurrency(selectedOrder.total_amount)}</span>
                                    </p>
                                </div>
                                <div className="flex items-center gap-1.5 shrink-0">
                                    <button onClick={() => openInvoice(selectedOrder, "MALIBA Shop")} className="p-2 bg-white/80 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-xl hover:bg-gray-50 text-gray-600 dark:text-gray-300 transition" title="Facture">
                                        <Printer size={16}/>
                                    </button>
                                    <button onClick={handleCloneOrder} className="p-2 bg-white/80 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-xl hover:bg-gray-50 text-gray-600 dark:text-gray-300 transition" title="Cloner">
                                        <Copy size={16}/>
                                    </button>
                                    <button onClick={() => setSelectedOrder(null)} className="p-2 bg-red-50 hover:bg-red-100 text-red-500 rounded-xl transition">
                                        <X size={18}/>
                                    </button>
                                </div>
                            </div>

                            {/* MOBILE TABS */}
                            <div className="flex lg:hidden gap-1 bg-gray-100 dark:bg-gray-800 rounded-2xl p-1 mb-4">
                                {([
                                    { id: 'commande', label: '📦 Commande' },
                                    { id: 'client', label: '👤 Client' },
                                    { id: 'actions', label: '⚡ Actions' },
                                ] as const).map(tab => (
                                    <button
                                        key={tab.id}
                                        onClick={() => setMobileTab(tab.id)}
                                        className={`flex-1 py-2.5 text-xs font-black rounded-xl transition-all ${mobileTab === tab.id ? 'bg-white dark:bg-gray-700 text-primary shadow-sm' : 'text-gray-500 dark:text-gray-400'}`}
                                    >
                                        {tab.label}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* MODAL BODY */}
                        <div className="flex-1 overflow-y-auto custom-scrollbar">
                            <div className="grid lg:grid-cols-3 gap-6 p-6">

                                {/* COL GAUCHE (Commande) */}
                                <div className={`lg:col-span-2 space-y-4 min-w-0 ${mobileTab !== 'commande' ? 'hidden lg:block' : ''}`}>

                                    {/* ARTICLES */}
                                    <div className="bg-white dark:bg-dark-lighter rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm overflow-hidden">
                                        <div className="px-4 py-3 border-b border-gray-100 dark:border-gray-700 flex items-center justify-between">
                                            <h3 className="font-bold text-sm dark:text-white flex items-center gap-2">
                                                <Package size={16} className="text-primary"/> Articles
                                            </h3>
                                            <span className="text-xs bg-primary/10 text-primary font-bold px-2 py-0.5 rounded-full">{(selectedOrder.items || []).length} produit(s)</span>
                                        </div>
                                        <div className="divide-y divide-gray-50 dark:divide-gray-700/50">
                                            {(selectedOrder.items || []).map((item, i) => (
                                                <div key={i} className="flex items-center gap-3 p-4">
                                                    <img src={item.image || 'https://via.placeholder.com/56'} className="w-14 h-14 rounded-xl object-cover bg-gray-100 shrink-0 shadow-sm border border-gray-100 dark:border-gray-700"/>
                                                    <div className="flex-1 min-w-0">
                                                        <p className="font-bold text-sm dark:text-white line-clamp-2 leading-tight">{item.name}</p>
                                                        <p className="text-xs text-gray-400 mt-0.5">SKU: MAL-{1000 + i}</p>
                                                        <div className="flex items-center gap-2 mt-2 flex-wrap">
                                                            <span className="bg-primary/10 text-primary text-[10px] font-black px-2 py-0.5 rounded-full">
                                                                {item.qty} unité{item.qty > 1 ? 's' : ''}
                                                            </span>
                                                            <span className="text-xs text-gray-400">@ {formatCurrency(item.price)}</span>
                                                        </div>
                                                    </div>
                                                    <span className="font-black text-sm text-gray-900 dark:text-white shrink-0 text-right">
                                                        {formatCurrency(item.price * item.qty)}
                                                    </span>
                                                </div>
                                            ))}
                                        </div>
                                        {/* TOTAUX */}
                                        <div className="bg-gray-50 dark:bg-gray-800/50 px-4 py-3 space-y-1.5 border-t border-gray-100 dark:border-gray-700">
                                            <div className="flex justify-between text-xs text-gray-500 dark:text-gray-400">
                                                <span>Sous-total</span>
                                                <span>{formatCurrency(selectedOrder.total_amount - (selectedOrder.shipping_cost || 0))}</span>
                                            </div>
                                            <div className="flex justify-between text-xs text-gray-500 dark:text-gray-400">
                                                <span>Livraison</span>
                                                <span>{formatCurrency(selectedOrder.shipping_cost || 0)}</span>
                                            </div>
                                            <div className="flex justify-between font-black text-base text-primary pt-2 border-t border-gray-200 dark:border-gray-700">
                                                <span>Total</span>
                                                <span>{formatCurrency(selectedOrder.total_amount)}</span>
                                            </div>
                                        </div>
                                    </div>

                                    {/* PAIEMENT */}
                                    <div className="bg-white dark:bg-dark-lighter rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm p-4">
                                        <h3 className="font-bold text-sm dark:text-white mb-3 flex items-center gap-2">
                                            <Banknote size={16} className="text-green-600"/> Paiement
                                        </h3>
                                        <div className="flex items-center gap-3">
                                            <div className={`w-11 h-11 rounded-xl flex items-center justify-center font-black text-xs shrink-0 ${paymentLabel(selectedOrder.payment_method).bg} ${paymentLabel(selectedOrder.payment_method).color}`}>
                                                {paymentLabel(selectedOrder.payment_method).icon}
                                            </div>
                                            <div>
                                                <p className="font-bold text-sm dark:text-white">{paymentLabel(selectedOrder.payment_method).label}</p>
                                                <p className="text-xs text-gray-400">Méthode de paiement</p>
                                            </div>
                                        </div>
                                    </div>

                                    {/* HISTORIQUE */}
                                    <div className="bg-white dark:bg-dark-lighter rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm p-4">
                                        <h3 className="font-bold text-sm dark:text-white mb-4 flex items-center gap-2">
                                            <Clock size={16} className="text-blue-500"/> Historique
                                        </h3>
                                        <div className="space-y-4 relative pl-5 border-l-2 border-dashed border-gray-200 dark:border-gray-700">
                                            <div className="relative">
                                                <div className="absolute -left-[22px] top-1 w-3 h-3 bg-green-500 rounded-full border-2 border-white dark:border-gray-800 shadow-sm"/>
                                                <p className="text-[10px] text-gray-400 font-medium">{new Date(selectedOrder.date).toLocaleString('fr-FR')}</p>
                                                <p className="text-xs font-bold dark:text-white">Commande passée</p>
                                            </div>
                                            {selectedOrder.status !== 'pending' && (
                                                <div className="relative">
                                                    <div className="absolute -left-[22px] top-1 w-3 h-3 bg-primary rounded-full border-2 border-white dark:border-gray-800 shadow-sm"/>
                                                    <p className="text-[10px] text-gray-400 font-medium">Récemment mis à jour</p>
                                                    <p className="text-xs font-bold dark:text-white">Statut → <span className="text-primary capitalize">{selectedOrder.status}</span></p>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </div>

                                {/* COL DROITE (Actions + Client + Note) */}
                                <div className="space-y-4 min-w-0">

                                    {/* STATUT */}
                                    <div className={`bg-white dark:bg-dark-lighter rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm p-4 ${mobileTab !== 'actions' ? 'hidden lg:block' : ''}`}>
                                        <h3 className="font-bold text-sm dark:text-white mb-3 flex items-center gap-2">
                                            <Sliders size={16} className="text-primary"/> Modifier statut
                                        </h3>
                                        {selectedOrder.status === 'delivered' ? (
                                            <div className="w-full py-3 bg-green-50 dark:bg-green-900/20 text-green-600 dark:text-green-400 rounded-xl font-black text-sm text-center flex items-center justify-center gap-2 border border-green-200 dark:border-green-800">
                                                <CheckCircle size={18}/> Commande Livrée
                                            </div>
                                        ) : (
                                            <>
                                                {selectedOrder.status === 'pending' && (
                                                    <button onClick={() => updateStatus('processing')} className="w-full py-3.5 bg-green-600 text-white rounded-xl font-black text-sm hover:bg-green-700 active:scale-95 transition flex items-center justify-center gap-2 shadow-lg mb-3">
                                                        <CheckCircle size={18}/> Valider & Préparer
                                                    </button>
                                                )}
                                                <select
                                                    value={selectedOrder.status}
                                                    onChange={e => updateStatus(e.target.value)}
                                                    className="w-full p-3 rounded-xl border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-800 text-sm font-bold cursor-pointer outline-none focus:ring-2 focus:ring-primary dark:text-white"
                                                >
                                                    <option value="pending">⏳ En attente</option>
                                                    <option value="processing">🔧 En préparation</option>
                                                    <option value="shipped">🚚 Expédiée</option>
                                                    <option value="cancelled">❌ Annulée</option>
                                                    <option value="refunded">↩️ Remboursée</option>
                                                </select>
                                            </>
                                        )}
                                    </div>

                                    {/* FLOTTE MALIBA */}
                                    <div className={`bg-white dark:bg-dark-lighter rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm p-4 ${mobileTab !== 'actions' ? 'hidden lg:block' : ''}`}>
                                        <h3 className="font-bold text-sm dark:text-white mb-1 flex items-center gap-2">
                                            <Truck size={16} className="text-gray-700 dark:text-gray-200"/> Livraison
                                        </h3>
                                        <p className="text-[10px] text-gray-400 mb-3">Sécurisez l'expédition via le réseau certifié MALIBA.</p>

                                        <button
                                            onClick={handleGenerateDeliveryPass}
                                            disabled={generatingPass}
                                            className="w-full py-3.5 bg-gray-900 dark:bg-white text-white dark:text-black rounded-xl font-black text-sm hover:opacity-90 active:scale-95 transition flex items-center justify-center gap-2 shadow-lg disabled:opacity-60 mb-3"
                                        >
                                            {generatingPass ? <Loader size={18} className="animate-spin"/> : <QrCode size={18}/>}
                                            Flotte MALIBA
                                        </button>

                                        <div className="grid grid-cols-2 gap-2">
                                            <button
                                                onClick={() => showToast('Fonctionnalité Express à venir')}
                                                className="py-3 bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-300 rounded-xl font-bold text-xs hover:bg-blue-100 active:scale-95 transition flex items-center justify-center gap-1.5"
                                            >
                                                <Zap size={14}/> Express
                                            </button>
                                            <button
                                                onClick={() => showToast('Division de commande à venir')}
                                                className="py-3 bg-gray-50 dark:bg-gray-800 text-gray-600 dark:text-gray-300 rounded-xl font-bold text-xs hover:bg-gray-100 active:scale-95 transition flex items-center justify-center gap-1.5"
                                            >
                                                <Split size={14}/> Split
                                            </button>
                                        </div>
                                    </div>

                                    {/* CLIENT */}
                                    <div className={`bg-white dark:bg-dark-lighter rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm p-4 ${mobileTab !== 'client' ? 'hidden lg:block' : ''}`}>
                                        <div className="flex justify-between items-center mb-4">
                                            <h3 className="font-bold text-sm dark:text-white flex items-center gap-2">
                                                <User size={16} className="text-primary"/> Client
                                            </h3>
                                            <button onClick={handleContactClient} className="text-xs bg-primary/10 text-primary px-3 py-1.5 rounded-xl hover:bg-primary hover:text-white transition font-bold flex items-center gap-1">
                                                <MessageCircle size={12}/> Message
                                            </button>
                                        </div>
                                        <div className="space-y-4">
                                            <div className="flex items-center gap-3">
                                                <div className="w-11 h-11 bg-gradient-to-br from-primary/20 to-purple-200 rounded-full flex items-center justify-center font-black text-primary text-base shrink-0">
                                                    {selectedOrder.customer_name.charAt(0).toUpperCase()}
                                                </div>
                                                <div className="min-w-0">
                                                    <p className="font-bold text-sm dark:text-white truncate">{selectedOrder.customer_name}</p>
                                                    <p className="text-xs text-gray-400 truncate">{selectedOrder.customer_email}</p>
                                                </div>
                                            </div>
                                            <div className="pt-3 border-t border-gray-100 dark:border-gray-700 space-y-2.5">
                                                <div className="flex items-start gap-2 text-sm text-gray-600 dark:text-gray-300">
                                                    <Phone size={14} className="mt-0.5 shrink-0 text-gray-400"/>
                                                    <span className="text-xs">{selectedOrder.shipping_address?.split(',').pop()?.trim() || '—'}</span>
                                                </div>
                                                <div className="flex items-start gap-2 text-sm text-gray-600 dark:text-gray-300">
                                                    <MapPin size={14} className="mt-0.5 shrink-0 text-gray-400"/>
                                                    <span className="text-xs leading-relaxed">{selectedOrder.shipping_address || '—'}</span>
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    {/* NOTE INTERNE */}
                                    <div className={`bg-white dark:bg-dark-lighter rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm p-4 ${mobileTab !== 'actions' ? 'hidden lg:block' : ''}`}>
                                        <h3 className="font-bold text-sm dark:text-white mb-1 flex items-center gap-2">
                                            <StickyNote size={16} className="text-yellow-500"/> Note interne
                                        </h3>
                                        <p className="text-[10px] text-gray-400 mb-3">Visible uniquement par vous.</p>
                                        <textarea
                                            rows={3}
                                            value={internalNote}
                                            onChange={e => setInternalNote(e.target.value)}
                                            placeholder="Ajouter une note..."
                                            className="w-full bg-yellow-50 dark:bg-yellow-900/10 border border-yellow-200 dark:border-yellow-800 rounded-xl p-3 text-xs focus:outline-none focus:ring-2 focus:ring-yellow-400 dark:text-yellow-100 placeholder-yellow-300/50 resize-none"
                                        />
                                        <button onClick={handleSaveNote} className="w-full mt-2 bg-yellow-400 hover:bg-yellow-500 active:scale-95 text-yellow-900 font-black py-2.5 rounded-xl text-xs transition flex items-center justify-center gap-1.5">
                                            💾 Sauvegarder la note
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* STICKY BOTTOM BAR (mobile/tablet fallback) */}
                        <div className="lg:hidden shrink-0 p-4 bg-white dark:bg-dark-lighter border-t border-gray-100 dark:border-gray-700">
                            {selectedOrder.status === 'pending' ? (
                                <button onClick={() => { updateStatus('processing'); setMobileTab('actions'); }} className="w-full py-3.5 bg-green-600 text-white rounded-2xl font-black text-sm flex items-center justify-center gap-2 shadow-lg active:scale-95 transition">
                                    <CheckCircle size={18}/> Valider & Préparer
                                </button>
                            ) : (
                                <button onClick={handleGenerateDeliveryPass} disabled={generatingPass} className="w-full py-3.5 bg-gray-900 text-white rounded-2xl font-black text-sm flex items-center justify-center gap-2 shadow-lg active:scale-95 transition disabled:opacity-60">
                                    {generatingPass ? <Loader size={18} className="animate-spin"/> : <QrCode size={18}/>}
                                    Flotte MALIBA
                                </button>
                            )}
                        </div>
                    </div>
                </div>
            , document.body)}

            {/* ===================== DELIVERY PASS MODAL ===================== */}
            {showDeliveryModal && selectedOrder && createPortal(
                <div className="fixed inset-0 bg-black/80 z-[110] flex items-end sm:items-center justify-center sm:p-4 backdrop-blur-md animate-fade-in">
                    <div className="bg-white w-full sm:max-w-sm rounded-t-3xl sm:rounded-3xl p-6 sm:p-8 text-center relative shadow-2xl">
                        <div className="w-10 h-1 bg-gray-200 rounded-full mx-auto mb-5 sm:hidden"/>
                        <button onClick={() => setShowDeliveryModal(false)} className="absolute top-4 right-4 p-2 bg-gray-100 rounded-full hover:bg-gray-200 transition">
                            <X size={18}/>
                        </button>

                        <h2 className="text-xl font-black mb-1 uppercase tracking-wide text-gray-900">Pass Flotte MALIBA</h2>
                        <p className="text-gray-400 text-xs mb-5">Transmettez ce code au coursier pour sécuriser l'envoi.</p>

                        <div className="bg-gray-900 p-4 rounded-2xl inline-block mb-5 shadow-xl">
                            <img src={`https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(deliveryLink)}`} alt="QR Code Livraison" className="w-44 h-44 rounded-xl"/>
                        </div>

                        <div className="bg-gray-100 dark:bg-gray-800 p-4 rounded-2xl mb-3 text-left">
                            <p className="text-[10px] font-bold text-gray-400 uppercase mb-1">Lien scannable</p>
                            <a href={deliveryLink} target="_blank" className="text-xs text-blue-600 break-all hover:underline block">{deliveryLink}</a>
                        </div>

                        <div className="bg-primary/5 border border-primary/20 p-4 rounded-2xl mb-5">
                            <p className="text-xs font-bold text-primary uppercase mb-2">Code Secret Client</p>
                            <div className="text-4xl font-mono font-black text-gray-900 tracking-[0.5em]">{selectedOrder.delivery_code}</div>
                            <p className="text-[10px] text-gray-400 mt-2">Le livreur demande ce code au client à la livraison.</p>
                        </div>

                        <div className="flex gap-2 justify-center">
                            <button onClick={() => navigator.share({ title: "Pass Livraison", url: deliveryLink })} className="flex items-center gap-2 bg-primary text-white px-5 py-3 rounded-xl font-bold text-sm hover:bg-purple-700 active:scale-95 transition">
                                <MessageCircle size={16}/> Partager
                            </button>
                            <a href={deliveryLink} target="_blank" className="flex items-center gap-2 bg-gray-100 text-gray-700 px-4 py-3 rounded-xl font-bold text-sm hover:bg-gray-200 transition">
                                <ExternalLink size={16}/> Ouvrir
                            </a>
                        </div>
                    </div>
                </div>
            , document.body)}
        </div>
    );
};
