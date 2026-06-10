
import React, { useState, useEffect, useMemo } from 'react';
import { Users, Upload, FileSpreadsheet, Star, UserPlus, Activity, Search, Loader, Edit3, StickyNote, MessageCircle, X, User, Save, Heart, Trash2, Archive, CheckCircle, Mail, MoreHorizontal, ShieldCheck } from 'lucide-react';
import { supabase } from '../../lib/supabaseClient';
import { useAuth } from '../../contexts/AuthContext';
import { Order } from '../../types';
import { useNavigate } from 'react-router-dom';
import { formatCurrency, StatusBadge } from '../../components/VendorUI';

export const VendorCustomers: React.FC = () => {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [viewMode, setViewMode] = useState<'customers' | 'followers'>('customers');
    
    // Customers Data
    const [customers, setCustomers] = useState<unknown[]>([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState<'all' | 'vip' | 'active' | 'new' | 'inactive'>('all');
    const [searchTerm, setSearchTerm] = useState('');
    const [stats, setStats] = useState({ total: 0, vip: 0, new: 0, retention: 0 });
    
    // Followers Data & Actions
    const [followers, setFollowers] = useState<unknown[]>([]);
    const [loadingFollowers, setLoadingFollowers] = useState(false);
    const [selectedFollowerIds, setSelectedFollowerIds] = useState<string[]>([]);
    const [bulkActionLoading, setBulkActionLoading] = useState(false);

    // Edit & Actions State
    const [editingClient, setEditingClient] = useState<any | null>(null);
    const [isSidePanelOpen, setIsSidePanelOpen] = useState(false);
    const [isNoteModalOpen, setIsNoteModalOpen] = useState(false);
    const [currentNote, setCurrentNote] = useState("");
    const [saving, setSaving] = useState(false);
  const [showBulkDeleteConfirm, setShowBulkDeleteConfirm] = useState(false);
    
    // DB State
    const [shopId, setShopId] = useState<string | null>(null);
    const [shopSettings, setShopSettings] = useState<unknown>({});

    // 1. Fetch Customers (from Orders)
    useEffect(() => {
        setCustomers([]);
        const fetchCustomers = async () => {
            if (!user) return;
            setLoading(true);
            try {
                // 1. Récupérer la boutique ET ses paramètres
                const { data: shop } = await supabase.from('shops').select('id, settings').eq('owner_id', user.id).maybeSingle();
                
                if (!shop) {
                    setLoading(false);
                    return;
                }
                
                setShopId(shop.id);
                setShopSettings(shop.settings || {});
                const savedStatuses = shop.settings?.customer_statuses || {};

                // 2. Récupérer les commandes
                const { data: orders } = await supabase.from('orders').select('*').eq('shop_id', shop.id).neq('status', 'cancelled');
                
                if (!orders) {
                    setCustomers([]);
                    setLoading(false);
                    return;
                }

                const customerMap = new Map();
                orders.forEach((o: Order) => {
                    const email = o.customer_email || 'unknown';
                    
                    if (!customerMap.has(email)) {
                        const dbStatus = savedStatuses[email];
                        const localStatus = localStorage.getItem(`cust_status_${email}`);
                        
                        customerMap.set(email, {
                            id: o.user_id || email,
                            name: o.customer_name,
                            email: email,
                            phone: o.shipping_address?.split(',').pop()?.trim() || 'N/A',
                            address: o.shipping_address || '',
                            totalSpent: 0,
                            orderCount: 0,
                            lastOrderDate: new Date(0),
                            firstOrderDate: new Date(o.date),
                            status: dbStatus || localStatus || 'active',
                            avatar: o.customer_name.charAt(0),
                            note: o.notes || ''
                        });
                    }

                    const customer = customerMap.get(email);
                    customer.totalSpent += o.total_amount;
                    customer.orderCount += 1;
                    
                    const orderDate = new Date(o.date);
                    if (orderDate > customer.lastOrderDate) {
                        customer.lastOrderDate = orderDate;
                        customer.name = o.customer_name;
                        customer.phone = o.shipping_address?.split(',').pop()?.trim() || customer.phone;
                        customer.address = o.shipping_address || customer.address;
                        if(o.notes) customer.note = o.notes;
                    }
                    if (orderDate < customer.firstOrderDate) customer.firstOrderDate = orderDate;
                });

                let vipCount = 0;
                let newCount = 0;
                let retentionCount = 0;

                const processedCustomers = Array.from(customerMap.values()).map(c => {
                    if (c.status === 'vip') vipCount++;
                    if (c.status === 'new') newCount++;
                    if (c.orderCount > 1) retentionCount++;
                    return c;
                });

                const retentionRate = processedCustomers.length > 0 ? Math.round((retentionCount / processedCustomers.length) * 100) : 0;

                setStats({ total: processedCustomers.length, vip: vipCount, new: newCount, retention: retentionRate });
                setCustomers(processedCustomers);

            } catch (err) {
                // error logged silently
            } finally {
                setLoading(false);
            }
        };

        fetchCustomers();
    }, [user]);

    // 2. Fetch Followers (when tab active)
    useEffect(() => {
        const fetchFollowers = async () => {
            if (!shopId || viewMode !== 'followers') return;
            setLoadingFollowers(true);
            try {
                const { data, error } = await supabase
                    .from('shop_followers')
                    .select('*, follower_name, follower_email')
                    .eq('shop_id', shopId)
                    .order('created_at', { ascending: false });

                if (error) throw error;
                
                // Récupération des statuts stockés dans les settings de la boutique
                // Structure: settings.follower_statuses = { "follower_id": "vip" | "archived" | "active" }
                const savedFollowerStatuses = shopSettings.follower_statuses || {};

                const enriched = data.map((f: unknown) => ({
                    id: f.id,
                    userId: f.user_id,
                    name: f.follower_name || 'Utilisateur',
                    email: f.follower_email || 'Masqué',
                    joinDate: new Date(f.created_at).toLocaleDateString(),
                    avatar: (f.follower_name || 'U').charAt(0),
                    status: savedFollowerStatuses[f.id] || 'active'
                }));
                
                setFollowers(enriched);
            } catch (e) {
                // error logged silently
            } finally {
                setLoadingFollowers(false);
            }
        };

        fetchFollowers();
    }, [shopId, viewMode, shopSettings]); // Add shopSettings dependency to refresh on update

    // --- ACTIONS CLIENTS ---

    const handleEditClick = (client: unknown) => {
        setEditingClient({ ...client });
        setIsSidePanelOpen(true);
    };

    const handleNoteClick = (client: unknown) => {
        setEditingClient(client);
        setCurrentNote(client.note || "");
        setIsNoteModalOpen(true);
    };

    const handleSaveClient = async () => {
        if (!editingClient || !user || !shopId) return;
        setSaving(true);
        
        try {
            const { error: orderError } = await supabase
                .from('orders')
                .update({ 
                    customer_name: editingClient.name, 
                    shipping_address: editingClient.address 
                })
                .eq('customer_email', editingClient.email)
                .eq('shop_id', shopId);

            if (orderError) throw orderError;

            const currentStatuses = shopSettings.customer_statuses || {};
            const newStatuses = { ...currentStatuses, [editingClient.email]: editingClient.status };
            const newSettings = { ...shopSettings, customer_statuses: newStatuses };

            const { error: settingsError } = await supabase
                .from('shops')
                .update({ settings: newSettings })
                .eq('id', shopId);

            if (settingsError) throw settingsError;

            setShopSettings(newSettings);
            localStorage.setItem(`cust_status_${editingClient.email}`, editingClient.status);
            
            setCustomers(prev => prev.map(c => c.email === editingClient.email ? editingClient : c));
            setIsSidePanelOpen(false);
            showToast("Fiche client sauvegardée avec succès !");
            
        } catch (e) {
            // error logged silently
            showToast("Erreur sauvegarde: " + e.message);
        } finally {
            setSaving(false);
        }
    };

    const handleSaveNote = async () => {
        if (!editingClient || !user) return;
        setSaving(true);
        try {
            const { data: latestOrder } = await supabase
                .from('orders')
                .select('id')
                .eq('customer_email', editingClient.email)
                .order('date', { ascending: false })
                .limit(1)
                .single();

            if (latestOrder) {
                await supabase.from('orders').update({ notes: currentNote }).eq('id', latestOrder.id);
                setCustomers(prev => prev.map(c => c.email === editingClient.email ? { ...c, note: currentNote } : c));
                setIsNoteModalOpen(false);
            }
        } catch (e) {
            showToast('Erreur sauvegarde note : ' + (e.message || e));
        } finally {
            setSaving(false);
        }
    };

    // --- ACTIONS FOLLOWERS ---

    const handleToggleSelectFollower = (id: string) => {
        if (selectedFollowerIds.includes(id)) {
            setSelectedFollowerIds(prev => prev.filter(fid => fid !== id));
        } else {
            setSelectedFollowerIds(prev => [...prev, id]);
        }
    };

    const handleToggleSelectAllFollowers = () => {
        if (selectedFollowerIds.length === filteredFollowers.length) {
            setSelectedFollowerIds([]);
        } else {
            setSelectedFollowerIds(filteredFollowers.map(f => f.id));
        }
    };

    const handleFollowerAction = async (action: 'vip' | 'active' | 'archived' | 'delete', ids: string[] = selectedFollowerIds) => {
        if (ids.length === 0) return;
        if (!showBulkDeleteConfirm) { setShowBulkDeleteConfirm(true); return; }
        setShowBulkDeleteConfirm(false);

        setBulkActionLoading(true);
        try {
            if (action === 'delete') {
                const { error } = await supabase.from('shop_followers').delete().in('id', ids);
                if (error) throw error;
                setFollowers(prev => prev.filter(f => !ids.includes(f.id)));
                setSelectedFollowerIds([]);
                showToast("Abonné(s) supprimé(s).");
            } else {
                // Update Status via Shop Settings (JSONB)
                const currentStatuses = shopSettings.follower_statuses || {};
                const newStatuses = { ...currentStatuses };
                
                ids.forEach(id => {
                    newStatuses[id] = action;
                });

                const newSettings = { ...shopSettings, follower_statuses: newStatuses };
                
                const { error } = await supabase
                    .from('shops')
                    .update({ settings: newSettings })
                    .eq('id', shopId);

                if (error) throw error;

                setShopSettings(newSettings);
                setFollowers(prev => prev.map(f => ids.includes(f.id) ? { ...f, status: action } : f));
                setSelectedFollowerIds([]);
                // showToast(`Statut mis à jour pour ${ids.length} abonné(s).`); // Optional toaster
            }
        } catch (e) {
            showToast("Erreur action: " + e.message);
        } finally {
            setBulkActionLoading(false);
        }
    };

    const handleMessageFollower = (follower: unknown) => {
        // Redirection vers la messagerie avec le User ID
        navigate(`/messages?conversation_id=new&recipient=${follower.userId}`);
    };

    // --- FILTRAGE ---

    const filteredCustomers = useMemo(() => {
        let res = customers;
        if (searchTerm) {
            const q = searchTerm.toLowerCase();
            res = res.filter(c => c.name.toLowerCase().includes(q) || c.email.toLowerCase().includes(q) || c.phone.includes(q));
        }
        if (filter !== 'all') {
            res = res.filter(c => c.status === filter);
        }
        return res;
    }, [customers, searchTerm, filter]);

    const filteredFollowers = useMemo(() => {
        if (!searchTerm) return followers;
        const q = searchTerm.toLowerCase();
        return followers.filter(f => f.name.toLowerCase().includes(q));
    }, [followers, searchTerm]);

  const showToast = (msg: string, _type = 'success') => {
    const el = document.createElement('div');
    el.style.cssText = 'position:fixed;bottom:1rem;right:1rem;z-index:9999;padding:.75rem 1rem;border-radius:.75rem;background:#22c55e;color:white;font-size:.875rem;box-shadow:0 4px 6px rgba(0,0,0,.15)';
    el.textContent = msg;
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 3000);
  };
    return (
        <div className="space-y-6 animate-fade-in pb-24 relative">
            {/* Header */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <h1 className="text-2xl font-bold dark:text-white flex items-center gap-2"><Users className="text-primary"/> Mes Relations</h1>
                    <p className="text-sm text-gray-500">Gérez votre base client et vos abonnés.</p>
                </div>
                
                {/* View Switcher Tabs */}
                <div className="bg-white dark:bg-dark-lighter p-1 rounded-xl border border-gray-200 dark:border-gray-700 flex shadow-sm">
                    <button 
                        onClick={() => setViewMode('customers')}
                        className={`px-4 py-2 rounded-lg text-sm font-bold flex items-center gap-2 transition ${viewMode === 'customers' ? 'bg-primary text-white shadow' : 'text-gray-500 hover:text-gray-800 dark:text-gray-400 dark:hover:text-white'}`}
                    >
                        <Users size={16}/> Clients <span className="opacity-80 text-xs bg-white/20 px-1.5 py-0.5 rounded ml-1">{customers.length}</span>
                    </button>
                    <button 
                        onClick={() => setViewMode('followers')}
                        className={`px-4 py-2 rounded-lg text-sm font-bold flex items-center gap-2 transition ${viewMode === 'followers' ? 'bg-primary text-white shadow' : 'text-gray-500 hover:text-gray-800 dark:text-gray-400 dark:hover:text-white'}`}
                    >
                        <Heart size={16}/> Abonnés <span className="opacity-80 text-xs bg-white/20 px-1.5 py-0.5 rounded ml-1">{loadingFollowers ? '...' : followers.length}</span>
                    </button>
                </div>
            </div>

            {/* VUE CLIENTS (Classique) */}
            {viewMode === 'customers' && (
                <>
                    {/* Stats Cards */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                        <div className="bg-white dark:bg-dark-lighter p-4 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 flex items-center gap-4">
                            <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-full flex items-center justify-center"><Users size={24}/></div>
                            <div>
                                <p className="text-xs text-gray-500 uppercase font-bold">Total Clients</p>
                                <h3 className="text-2xl font-bold dark:text-white">{loading ? '...' : stats.total}</h3>
                            </div>
                        </div>
                        <div className="bg-white dark:bg-dark-lighter p-4 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 flex items-center gap-4">
                            <div className="w-12 h-12 bg-purple-50 text-primary rounded-full flex items-center justify-center"><Star size={24}/></div>
                            <div>
                                <p className="text-xs text-gray-500 uppercase font-bold">Clients VIP</p>
                                <h3 className="text-2xl font-bold dark:text-white">{loading ? '...' : stats.vip}</h3>
                            </div>
                        </div>
                        <div className="bg-white dark:bg-dark-lighter p-4 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 flex items-center gap-4">
                            <div className="w-12 h-12 bg-green-50 text-green-600 rounded-full flex items-center justify-center"><UserPlus size={24}/></div>
                            <div>
                                <p className="text-xs text-gray-500 uppercase font-bold">Nouveaux (30j)</p>
                                <h3 className="text-2xl font-bold dark:text-white">{loading ? '...' : stats.new}</h3>
                            </div>
                        </div>
                        <div className="bg-white dark:bg-dark-lighter p-4 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 flex items-center gap-4">
                            <div className="w-12 h-12 bg-orange-50 text-orange-600 rounded-full flex items-center justify-center"><Activity size={24}/></div>
                            <div>
                                <p className="text-xs text-gray-500 uppercase font-bold">Taux Rétention</p>
                                <h3 className="text-2xl font-bold dark:text-white">{loading ? '...' : stats.retention}%</h3>
                            </div>
                        </div>
                    </div>

                    {/* Filters & Search */}
                    <div className="bg-white dark:bg-dark-lighter p-4 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 flex flex-col md:flex-row gap-4 items-center justify-between">
                        <div className="relative w-full md:w-96">
                            <Search className="absolute left-3 top-3 text-gray-400" size={18}/>
                            <input type="text" placeholder="Rechercher (Nom, Email, Tél)" value={searchTerm} onChange={e => setSearchTerm(e.target.value)} className="w-full pl-10 pr-4 py-2.5 border border-gray-200 dark:border-gray-700 rounded-xl outline-none focus:ring-2 focus:ring-primary dark:bg-gray-800 dark:text-white text-sm" />
                        </div>
                        <div className="flex gap-2 overflow-x-auto no-scrollbar w-full md:w-auto">
                            {['all', 'vip', 'active', 'new', 'inactive'].map((f) => (
                                <button 
                                    key={f} 
                                    onClick={() => setFilter(f as unknown)}
                                    className={`px-4 py-2 rounded-lg text-xs font-bold uppercase transition whitespace-nowrap ${filter === f ? 'bg-primary text-white' : 'bg-gray-100 dark:bg-gray-800 text-gray-500 dark:text-gray-400 hover:bg-gray-200'}`}
                                >
                                    {f === 'all' ? 'Tous' : f}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Table */}
                    <div className="bg-white dark:bg-dark-lighter rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden">
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-sm">
                                <thead className="bg-gray-50 dark:bg-gray-800 text-gray-500 font-bold uppercase text-xs border-b border-gray-100 dark:border-gray-700">
                                    <tr>
                                        <th className="p-4">Client</th>
                                        <th className="p-4">Contact</th>
                                        <th className="p-4 text-center">Commandes</th>
                                        <th className="p-4">Total Dépensé</th>
                                        <th className="p-4">Dernier Achat</th>
                                        <th className="p-4">Statut</th>
                                        <th className="p-4 text-right">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
                                    {loading ? (
                                        <tr><td colSpan={7} className="p-8 text-center text-gray-400"><Loader className="animate-spin mx-auto mb-2"/> Chargement des clients...</td></tr>
                                    ) : filteredCustomers.length > 0 ? (
                                        filteredCustomers.map((c, i) => (
                                            <tr key={i} className="hover:bg-gray-50 dark:hover:bg-gray-800 transition group">
                                                <td className="p-4">
                                                    <div className="flex items-center gap-3">
                                                        <div className="w-10 h-10 rounded-full bg-blue-100 dark:bg-blue-900 text-blue-600 dark:text-blue-300 flex items-center justify-center font-bold text-lg">
                                                            {c.avatar}
                                                        </div>
                                                        <div>
                                                            <p className="font-bold text-gray-900 dark:text-white cursor-pointer hover:text-primary" onClick={() => handleEditClick(c)}>{c.name}</p>
                                                            <p className="text-xs text-gray-500">{c.email}</p>
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="p-4 text-gray-600 dark:text-gray-300 font-medium">
                                                    {c.phone}
                                                </td>
                                                <td className="p-4 text-center font-bold">
                                                    {c.orderCount}
                                                </td>
                                                <td className="p-4 font-bold text-gray-900 dark:text-white">
                                                    {formatCurrency(c.totalSpent)}
                                                </td>
                                                <td className="p-4 text-gray-500 text-xs">
                                                    {c.lastOrderDate.toLocaleDateString()}
                                                </td>
                                                <td className="p-4">
                                                    <StatusBadge status={c.status} />
                                                </td>
                                                <td className="p-4 text-right">
                                                    <div className="flex justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                                        <button onClick={() => handleEditClick(c)} className="p-2 bg-gray-100 dark:bg-gray-700 hover:bg-blue-50 hover:text-blue-600 rounded-lg transition" title="Éditer">
                                                            <Edit3 size={16}/>
                                                        </button>
                                                        <button onClick={() => handleNoteClick(c)} className="p-2 bg-gray-100 dark:bg-gray-700 hover:bg-yellow-50 hover:text-yellow-600 rounded-lg transition" title="Note interne">
                                                            <StickyNote size={16}/>
                                                        </button>
                                                        <button onClick={() => {}} className="p-2 bg-gray-100 dark:bg-gray-700 hover:bg-purple-50 hover:text-primary rounded-lg transition" title="Message">
                                                            <MessageCircle size={16}/>
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))
                                    ) : (
                                        <tr><td colSpan={7} className="p-12 text-center text-gray-400 italic">Aucun client trouvé.</td></tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </>
            )}

            {/* VUE FOLLOWERS (Abonnés) */}
            {viewMode === 'followers' && (
                <div className="animate-fade-in relative">
                    <div className="bg-gradient-to-r from-pink-500 to-rose-500 rounded-2xl p-6 text-white shadow-lg mb-6 flex flex-col md:flex-row justify-between items-center gap-4">
                        <div>
                            <h3 className="text-xl font-bold mb-1">Communauté</h3>
                            <p className="opacity-90 text-sm">Les personnes abonnées à votre boutique reçoivent vos nouveautés.</p>
                        </div>
                        <div className="text-center bg-white/10 px-6 py-2 rounded-xl backdrop-blur-sm">
                            <span className="block text-3xl font-bold">{followers.length}</span>
                            <span className="text-xs uppercase font-bold tracking-wider opacity-80">Abonnés</span>
                        </div>
                    </div>

                    {selectedFollowerIds.length > 0 && (
                        <div className="bg-gray-900 text-white p-3 rounded-xl flex items-center justify-between shadow-lg animate-fade-in sticky top-4 z-20 mb-4">
                            <div className="flex items-center gap-4 px-2">
                                <span className="font-bold text-sm bg-gray-700 px-2 py-1 rounded">{selectedFollowerIds.length} sélectionné(s)</span>
                                <div className="h-4 w-px bg-gray-700"></div>
                                <button onClick={() => setSelectedFollowerIds([])} className="text-xs text-gray-400 hover:text-white">Annuler</button>
                            </div>
                            <div className="flex items-center gap-2">
                                <button 
                                    disabled={bulkActionLoading} 
                                    onClick={() => handleFollowerAction('vip')} 
                                    className="p-2 hover:bg-gray-700 rounded-lg transition text-purple-300 flex items-center gap-2 disabled:opacity-50" 
                                    title="Mettre en VIP"
                                >
                                    {bulkActionLoading ? <Loader size={18} className="animate-spin"/> : <Star size={18}/>} <span className="hidden sm:inline text-xs font-bold">VIP</span>
                                </button>
                                <button 
                                    disabled={bulkActionLoading} 
                                    onClick={() => handleFollowerAction('archived')} 
                                    className="p-2 hover:bg-gray-700 rounded-lg transition text-gray-400 disabled:opacity-50" 
                                    title="Archiver"
                                >
                                    <Archive size={18}/> <span className="hidden sm:inline text-xs font-bold">Archiver</span>
                                </button>
                                <div className="h-4 w-px bg-gray-700 mx-1"></div>
                                <button 
                                    onClick={() => handleFollowerAction('delete')} 
                                    className="flex items-center gap-2 px-3 py-1.5 bg-red-600 hover:bg-red-700 rounded-lg font-bold text-xs transition"
                                >
                                    <Trash2 size={16}/> Supprimer
                                </button>
                            </div>
                        </div>
                    )}

                    <div className="mb-4 max-w-md">
                        <div className="relative">
                            <Search className="absolute left-3 top-3 text-gray-400" size={18}/>
                            <input 
                                type="text" 
                                placeholder="Rechercher un abonné..." 
                                value={searchTerm} 
                                onChange={e => setSearchTerm(e.target.value)} 
                                className="w-full pl-10 pr-4 py-2.5 border border-gray-200 dark:border-gray-700 rounded-xl outline-none focus:ring-2 focus:ring-primary dark:bg-gray-800 dark:text-white text-sm" 
                            />
                        </div>
                    </div>

                    <div className="bg-white dark:bg-dark-lighter rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden">
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-sm">
                                <thead className="bg-gray-50 dark:bg-gray-800 text-gray-500 font-bold uppercase text-xs border-b border-gray-100 dark:border-gray-700">
                                    <tr>
                                        <th className="p-4 w-10">
                                            <input 
                                                type="checkbox" 
                                                onChange={handleToggleSelectAllFollowers} 
                                                checked={selectedFollowerIds.length > 0 && selectedFollowerIds.length === filteredFollowers.length}
                                                className="w-4 h-4 rounded border-gray-300 text-primary focus:ring-primary"
                                            />
                                        </th>
                                        <th className="p-4">Abonné</th>
                                        <th className="p-4">Date d'abonnement</th>
                                        <th className="p-4 text-center">Statut</th>
                                        <th className="p-4 text-right">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
                                    {loadingFollowers ? (
                                        <tr><td colSpan={5} className="p-8 text-center text-gray-400"><Loader className="animate-spin mx-auto mb-2"/> Chargement...</td></tr>
                                    ) : filteredFollowers.length > 0 ? (
                                        filteredFollowers.map((f, i) => (
                                            <tr key={i} className={`hover:bg-gray-50 dark:hover:bg-gray-800 transition ${selectedFollowerIds.includes(f.id) ? 'bg-purple-50/50 dark:bg-purple-900/10' : ''}`}>
                                                <td className="p-4">
                                                    <input 
                                                        type="checkbox" 
                                                        checked={selectedFollowerIds.includes(f.id)} 
                                                        onChange={() => handleToggleSelectFollower(f.id)} 
                                                        className="w-4 h-4 rounded border-gray-300 text-primary focus:ring-primary"
                                                    />
                                                </td>
                                                <td className="p-4">
                                                    <div className="flex items-center gap-3">
                                                        <div className="w-10 h-10 rounded-full bg-pink-100 dark:bg-pink-900/30 text-pink-600 dark:text-pink-400 flex items-center justify-center font-bold text-lg">
                                                            {f.avatar}
                                                        </div>
                                                        <div>
                                                            <p className="font-bold text-gray-900 dark:text-white">{f.name}</p>
                                                            <p className="text-xs text-gray-500">Membre MALIBA</p>
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="p-4 text-gray-600 dark:text-gray-300">
                                                    {f.joinDate}
                                                </td>
                                                <td className="p-4 text-center">
                                                    {f.status === 'vip' ? (
                                                        <span className="bg-purple-100 text-purple-700 px-3 py-1 rounded-full text-xs font-bold border border-purple-200 inline-flex items-center gap-1">
                                                            <Star size={10} fill="currentColor"/> VIP
                                                        </span>
                                                    ) : f.status === 'archived' ? (
                                                        <span className="bg-gray-100 text-gray-500 px-3 py-1 rounded-full text-xs font-bold border border-gray-200 inline-flex items-center gap-1">
                                                            <Archive size={10}/> Archivé
                                                        </span>
                                                    ) : (
                                                        <span className="bg-green-100 text-green-700 px-3 py-1 rounded-full text-xs font-bold border border-green-200 inline-flex items-center gap-1">
                                                            <Heart size={10} fill="currentColor"/> Abonné
                                                        </span>
                                                    )}
                                                </td>
                                                <td className="p-4 text-right">
                                                    <div className="flex justify-end gap-2">
                                                        <button 
                                                            onClick={() => handleMessageFollower(f)} 
                                                            className="p-2 bg-gray-100 dark:bg-gray-700 hover:bg-blue-50 hover:text-blue-600 rounded-lg transition" 
                                                            title="Envoyer un message"
                                                        >
                                                            <Mail size={16}/>
                                                        </button>
                                                        
                                                        {f.status !== 'vip' ? (
                                                            <button onClick={() => handleFollowerAction('vip', [f.id])} className="p-2 bg-gray-100 dark:bg-gray-700 hover:bg-purple-50 hover:text-purple-600 rounded-lg transition" title="Mettre en VIP">
                                                                <Star size={16}/>
                                                            </button>
                                                        ) : (
                                                            <button onClick={() => handleFollowerAction('active', [f.id])} className="p-2 bg-purple-50 text-purple-600 dark:bg-purple-900/30 hover:bg-gray-100 hover:text-gray-600 rounded-lg transition" title="Retirer VIP">
                                                                <ShieldCheck size={16}/>
                                                            </button>
                                                        )}

                                                        <button 
                                                            onClick={() => handleFollowerAction('delete', [f.id])} 
                                                            className="p-2 bg-gray-100 dark:bg-gray-700 hover:bg-red-50 hover:text-red-600 rounded-lg transition" 
                                                            title="Supprimer"
                                                        >
                                                            <Trash2 size={16}/>
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))
                                    ) : (
                                        <tr><td colSpan={5} className="p-12 text-center text-gray-400 italic">Aucun abonné trouvé.</td></tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            )}

            {/* SIDEBAR EDIT (Same as before) */}
            {isSidePanelOpen && editingClient && (
                <div className="fixed inset-0 z-50 flex justify-end">
                    <div className="absolute inset-0 bg-black/50 backdrop-blur-sm transition-opacity" onClick={() => setIsSidePanelOpen(false)}></div>
                    <div className="relative w-full max-w-md bg-white dark:bg-dark-lighter h-full shadow-2xl p-6 flex flex-col animate-fade-in border-l border-gray-100 dark:border-gray-700">
                        <div className="flex justify-between items-center mb-6">
                            <h2 className="text-xl font-bold dark:text-white flex items-center gap-2"><User size={20}/> Éditer Client</h2>
                            <button onClick={() => setIsSidePanelOpen(false)} className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-full"><X size={20}/></button>
                        </div>
                        
                        <div className="flex-1 overflow-y-auto space-y-6">
                            <div className="flex items-center gap-4 p-4 bg-gray-50 dark:bg-gray-800 rounded-xl border border-gray-100 dark:border-gray-700">
                                <div className="w-16 h-16 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center font-bold text-2xl">{editingClient.avatar}</div>
                                <div>
                                    <p className="font-bold text-lg dark:text-white">{editingClient.name}</p>
                                    <p className="text-sm text-gray-500">Client depuis {new Date(editingClient.firstOrderDate).toLocaleDateString()}</p>
                                </div>
                            </div>

                            <div className="space-y-4">
                                <div>
                                    <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Nom Complet</label>
                                    <input type="text" value={editingClient.name} onChange={e => setEditingClient({...editingClient, name: e.target.value})} className="w-full p-3 border dark:border-gray-600 rounded-xl bg-white dark:bg-dark text-sm outline-none focus:ring-2 focus:ring-primary dark:text-white" />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Email</label>
                                    <input type="email" value={editingClient.email} disabled className="w-full p-3 border dark:border-gray-600 rounded-xl bg-gray-100 dark:bg-gray-900 text-gray-500 text-sm cursor-not-allowed" />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Téléphone</label>
                                    <input type="tel" value={editingClient.phone} onChange={e => setEditingClient({...editingClient, phone: e.target.value})} className="w-full p-3 border dark:border-gray-600 rounded-xl bg-white dark:bg-dark text-sm outline-none focus:ring-2 focus:ring-primary dark:text-white" />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Adresse Livraison</label>
                                    <textarea rows={3} value={editingClient.address} onChange={e => setEditingClient({...editingClient, address: e.target.value})} className="w-full p-3 border dark:border-gray-600 rounded-xl bg-white dark:bg-dark text-sm outline-none focus:ring-2 focus:ring-primary dark:text-white resize-none" />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Statut Client</label>
                                    <select 
                                        value={editingClient.status} 
                                        onChange={e => setEditingClient({...editingClient, status: e.target.value})} 
                                        className="w-full p-3 border dark:border-gray-600 rounded-xl bg-white dark:bg-dark text-sm outline-none focus:ring-2 focus:ring-primary dark:text-white cursor-pointer font-bold" 
                                    >
                                        <option value="active">Actif</option>
                                        <option value="vip">VIP</option>
                                        <option value="inactive">Inactif</option>
                                    </select>
                                    <p className="text-[10px] text-gray-400 mt-1">
                                        Modifiez le statut pour classer ce client. (Actif, VIP, Inactif)
                                    </p>
                                </div>
                            </div>
                        </div>

                        <div className="pt-6 mt-auto border-t border-gray-100 dark:border-gray-700 flex gap-3">
                            <button onClick={() => setIsSidePanelOpen(false)} className="flex-1 py-3 bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300 rounded-xl font-bold hover:bg-gray-200 transition">Annuler</button>
                            <button onClick={handleSaveClient} disabled={saving} className="flex-1 py-3 bg-primary text-white rounded-xl font-bold hover:bg-purple-700 transition flex items-center justify-center gap-2">
                                {saving ? <Loader size={18} className="animate-spin"/> : <Save size={18}/>} Sauvegarder
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* NOTE MODAL */}
            {isNoteModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
                    <div className="bg-white dark:bg-dark-lighter w-full max-w-md rounded-2xl shadow-xl p-6">
                        <div className="flex justify-between items-center mb-4">
                            <h3 className="font-bold text-lg dark:text-white flex items-center gap-2"><StickyNote className="text-yellow-500"/> Note Interne</h3>
                            <button onClick={() => setIsNoteModalOpen(false)}><X size={20}/></button>
                        </div>
                        <p className="text-xs text-gray-500 mb-4">Cette note est visible uniquement par vous et votre équipe.</p>
                        <textarea 
                            rows={5} 
                            value={currentNote} 
                            onChange={e => setCurrentNote(e.target.value)} 
                            className="w-full bg-yellow-50 dark:bg-yellow-900/10 border border-yellow-200 dark:border-yellow-900 rounded-xl p-3 text-sm focus:outline-none focus:ring-2 focus:ring-yellow-400 dark:text-white placeholder-gray-400"
                            placeholder="Ajouter une note sur ce client..."
                        />
                        <div className="flex justify-end mt-4 gap-2">
                            <button onClick={() => setIsNoteModalOpen(false)} className="px-4 py-2 text-sm text-gray-500 font-bold">Fermer</button>
                            <button onClick={handleSaveNote} disabled={saving} className="px-6 py-2 bg-yellow-500 text-white rounded-lg font-bold text-sm hover:bg-yellow-600 transition">
                                {saving ? '...' : 'Enregistrer la note'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
            {showBulkDeleteConfirm && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
                    <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 max-w-sm w-full shadow-2xl">
                        <h3 className="text-base font-semibold mb-2">Confirmer la suppression</h3>
                        <p className="text-sm text-gray-600 dark:text-gray-300 mb-5">
                            Voulez-vous supprimer les abonnés sélectionnés ?
                        </p>
                        <div className="flex gap-3 justify-end">
                            <button onClick={() => setShowBulkDeleteConfirm(false)}
                                className="px-4 py-2 text-sm rounded-lg border border-gray-300 hover:bg-gray-50">
                                Annuler
                            </button>
                            <button onClick={() => handleFollowerAction('delete')}
                                className="px-4 py-2 text-sm rounded-lg bg-red-500 text-white hover:bg-red-600">
                                Supprimer
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};
