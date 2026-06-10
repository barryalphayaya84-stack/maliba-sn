import React, { useState, useEffect } from 'react';
import { 
    Bike, QrCode, Users, Trash2, Phone, MapPin, RefreshCw, 
    Copy, Search, Loader, Edit3, X, Save, Car, Truck, Power, 
    Ban, AlertTriangle, ArrowLeft, AlertOctagon, UserX, AlertCircle, 
    Calendar, Shield, ExternalLink, Mail, Check, Share2, Clipboard, ChevronRight, HelpCircle, ArrowRight
} from 'lucide-react';
import { supabase } from '../../lib/supabaseClient';
import { useAuth } from '../../contexts/AuthContext';

export const VendorCouriers: React.FC = () => {
    const { user } = useAuth();
    const [shop, setShop] = useState<any>(null);
    const [couriers, setCouriers] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState<'fleet' | 'recruit'>('fleet'); 
    const [regenerating, setRegenerating] = useState(false);
    const [copied, setCopied] = useState(false);
    const [searchQuery, setSearchQuery] = useState("");

    // --- STATES SUPPRESSION ---
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [courierToDelete, setCourierToDelete] = useState<any>(null);
    const [deleting, setDeleting] = useState(false);

    // --- STATES EDITION ---
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [editingCourier, setEditingCourier] = useState<any>(null);
    const [saving, setSaving] = useState(false);
    const [showCourierConfirm, setShowCourierConfirm] = useState(false);

    useEffect(() => {
        setCouriers([]);
        setShop(null);
        if (user) fetchData();
    }, [user]);

    const fetchData = async () => {
        setLoading(true);
        try {
            const { data: shopData } = await supabase.from('shops').select('*').eq('owner_id', user?.id).single();
            setShop(shopData);

            if (shopData) {
                const { data: couriersData } = await supabase
                    .from('couriers')
                    .select(`
                        *,
                        profiles:id (full_name, phone, avatar_url, email)
                    `)
                    .eq('shop_id', shopData.id);

                if (couriersData) {
                    setCouriers(couriersData);
                    if (couriersData.length === 0) setActiveTab('recruit');
                }
            }
        } catch (e) {
            // Error handled silently — UI shows empty state
        } finally {
            setLoading(false);
        }
    };

    const handleRegenerateTokenClick = () => {
        setShowCourierConfirm(true);
    };

    const confirmRegenerateToken = async () => {
        setShowCourierConfirm(false);
        setRegenerating(true);
        try {
            const newToken = Date.now().toString(36) + Math.random().toString(36).substr(2);
            await supabase.from('shops').update({ courier_token: newToken }).eq('id', shop.id);
            setShop({ ...shop, courier_token: newToken });
            showToast("Le jeton de recrutement a été régénéré avec succès !");
        } catch (e: any) {
            showToast("Erreur lors de la régénération: " + e.message);
        } finally {
            setRegenerating(false);
        }
    };

    const handleRemoveClick = (e: React.MouseEvent, courier: any) => {
        e.stopPropagation();
        if (courier.is_online) {
            showToast("ACTION REFUSÉE : Le livreur est actuellement EN LIGNE.\n\nVeuillez d'abord modifier son statut en 'Hors Ligne' via le bouton d'édition.");
            return;
        }
        setCourierToDelete(courier);
        setShowDeleteModal(true);
    };

    const confirmDeleteCourier = async () => {
        if (!courierToDelete) return;
        setDeleting(true);
        try {
            // Détacher des commandes en cours
            await supabase.from('orders').update({ courier_id: null }).eq('courier_id', courierToDelete.id).in('status', ['processing', 'shipped']);
            
            // Suppression
            const { error } = await supabase.from('couriers').delete().eq('id', courierToDelete.id);
            if (error) throw error;
            
            setCouriers(prev => prev.filter(c => c.id !== courierToDelete.id));
            setShowDeleteModal(false);
            setCourierToDelete(null);
            showToast("Livreur supprimé de la flotte avec succès.");
        } catch (e: any) {
            showToast("Erreur : " + e.message);
        } finally {
            setDeleting(false);
        }
    };

    const handleEditClick = (e: React.MouseEvent, courier: any) => {
        e.stopPropagation();
        setEditingCourier({
            id: courier.id,
            fullName: courier.profiles?.full_name || '',
            phone: courier.profiles?.phone || '',
            vehicleType: courier.vehicle_type || 'moto',
            vehiclePlate: courier.vehicle_plate || '',
            isOnline: courier.is_online,
            status: courier.status
        });
        setIsEditModalOpen(true);
    };

    const handleSaveCourier = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!editingCourier) return;
        
        if (!editingCourier.vehiclePlate?.trim()) {
            showToast('La plaque du véhicule est obligatoire.');
            return;
        }
        setSaving(true);
        try {
            const { error } = await supabase.from('couriers').update({
                vehicle_type: editingCourier.vehicleType,
                vehicle_plate: editingCourier.vehiclePlate,
                is_online: editingCourier.isOnline,
                status: editingCourier.status
            }).eq('id', editingCourier.id);
            
            if (error) throw error;

            setCouriers(prev => prev.map(c => c.id === editingCourier.id ? {
                ...c,
                is_online: editingCourier.isOnline,
                vehicle_type: editingCourier.vehicleType,
                vehicle_plate: editingCourier.vehiclePlate,
                status: editingCourier.status
            } : c));
            setIsEditModalOpen(false);
            showToast("Modifications enregistrées !");
        } catch (err: any) {
            showToast("Erreur : " + err.message);
        } finally {
            setSaving(false);
        }
    };

    const handleActivateCourier = async (courierId: string) => {
        setSaving(true);
        try {
            const { error } = await supabase.from('couriers').update({
                status: 'active',
                is_online: true
            }).eq('id', courierId);
            
            if (error) throw error;

            setCouriers(prev => prev.map(c => c.id === courierId ? {
                ...c,
                status: 'active',
                is_online: true
            } : c));
            showToast("Livreur activé avec succès !");
        } catch (err: any) {
            showToast("Erreur : " + err.message);
        } finally {
            setSaving(false);
        }
    };

    // --- FIX: Remplace le hashtag '/#/' par le chemin standard pour la compatibilité avec BrowserRouter ---
    const courierJoinLink = shop?.courier_token 
        ? `${window.location.origin}/courier/join?token=${shop.courier_token}` 
        : '';

    const showToast = (msg: string) => {
        const el = document.createElement('div');
        el.className = 'fixed bottom-4 right-4 z-[9999] px-5 py-3 rounded-2xl bg-neutral-900 border border-neutral-800 text-white text-xs font-bold shadow-2xl flex items-center gap-2 animate-fade-in animate-bounce';
        el.innerHTML = `
            <span class="w-2 h-2 rounded-full bg-cyan-400 animate-pulse"></span>
            <span>${msg}</span>
        `;
        document.body.appendChild(el);
        setTimeout(() => {
            el.classList.add('opacity-0', 'transition-opacity', 'duration-500');
            setTimeout(() => el.remove(), 500);
        }, 3500);
    };

    const handleCopy = () => {
        navigator.clipboard.writeText(courierJoinLink);
        setCopied(true);
        showToast("Lien de recrutement copié !");
        setTimeout(() => setCopied(false), 2000);
    };

    const activeCouriersCount = couriers.filter(c => c.status === 'active' && c.is_online).length;
    const offlineCouriersCount = couriers.filter(c => c.status === 'active' && !c.is_online).length;
    const pendingCouriersCount = couriers.filter(c => c.status === 'pending').length;
    const filteredCouriers = couriers.filter(c => 
        (c.profiles?.full_name?.toLowerCase() || '').includes(searchQuery.toLowerCase()) || 
        (c.profiles?.phone || '').includes(searchQuery)
    );

    return (
        <div className="space-y-8 pb-32 max-w-7xl mx-auto px-4 sm:px-6">
            
            {/* --- EN-TÊTE PREMIUM --- */}
            <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6 p-8 rounded-[2.5rem] bg-gradient-to-br from-white via-slate-50 to-sky-50 dark:from-dark-lighter dark:to-neutral-900 border border-slate-100/80 dark:border-white/5 shadow-xl shadow-slate-100/10 dark:shadow-none relative overflow-hidden">
                <div className="absolute top-0 right-0 w-96 h-96 bg-primary/5 rounded-full blur-[100px] pointer-events-none -mr-20 -mt-20"></div>
                <div className="relative z-10 space-y-2">
                    <div className="inline-flex items-center gap-2 px-3 py-1 bg-primary/10 text-primary dark:bg-primary/20 rounded-full text-[10px] font-black uppercase tracking-wider">
                        <Bike size={12} className="animate-pulse"/> Service de Livraison MALIBA
                    </div>
                    <h1 className="text-3xl md:text-5xl font-black dark:text-white uppercase italic tracking-tighter leading-none">
                        Gestion de Flotte
                    </h1>
                    <p className="text-sm font-medium text-slate-500 dark:text-slate-400 max-w-xl">
                        Pilotez vos livreurs partenaires, supervisez le statut de vos équipes et recrutez de nouveaux agents en temps réel.
                    </p>
                </div>
                
                {/* Switcher Tabs Premium */}
                <div className="relative z-10 flex bg-slate-100 dark:bg-black/40 p-1.5 rounded-2.5xl border border-slate-200/50 dark:border-white/5 w-full sm:w-auto shadow-inner">
                    <button 
                        onClick={() => setActiveTab('fleet')} 
                        className={`flex-1 sm:flex-initial px-6 py-3 rounded-2xl text-xs font-black uppercase tracking-wider flex items-center justify-center gap-2 transition duration-300 ${
                            activeTab === 'fleet' 
                                ? 'bg-white dark:bg-neutral-800 text-slate-900 dark:text-white shadow-md' 
                                : 'text-slate-500 hover:text-slate-900 dark:hover:text-slate-300'
                        }`}
                    >
                        <Users size={14}/> Ma Flotte
                        {couriers.length > 0 && (
                            <span className="w-5 h-5 bg-primary text-white text-[9px] font-bold rounded-full flex items-center justify-center animate-pulse">
                                {couriers.length}
                            </span>
                        )}
                    </button>
                    <button 
                        onClick={() => setActiveTab('recruit')} 
                        className={`flex-1 sm:flex-initial px-6 py-3 rounded-2xl text-xs font-black uppercase tracking-wider flex items-center justify-center gap-2 transition duration-300 ${
                            activeTab === 'recruit' 
                                ? 'bg-white dark:bg-neutral-800 text-slate-900 dark:text-white shadow-md' 
                                : 'text-slate-500 hover:text-slate-900 dark:hover:text-slate-300'
                        }`}
                    >
                        <QrCode size={14}/> Recrutement
                    </button>
                </div>
            </div>

            {loading ? (
                <div className="py-24 text-center">
                    <div className="relative inline-block">
                        <div className="w-16 h-16 border-4 border-primary/20 border-t-primary rounded-full animate-spin"></div>
                        <Bike className="absolute inset-0 m-auto text-primary animate-pulse" size={24}/>
                    </div>
                    <p className="text-xs font-black uppercase tracking-widest text-slate-400 dark:text-slate-500 mt-4">Chargement des équipes...</p>
                </div>
            ) : activeTab === 'fleet' ? (
                /* --- TAB MA FLOTTE --- */
                <div className="space-y-6">
                    {/* Fleet Stats & Search Row */}
                    {couriers.length > 0 && (
                        <div className="flex flex-col md:flex-row justify-between items-stretch md:items-center gap-4 mb-6">
                            <div className="flex gap-4">
                                <div className="bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-100 dark:border-emerald-900/50 px-4 py-3 rounded-2xl flex items-center gap-3">
                                    <div className="w-8 h-8 rounded-full bg-emerald-100 dark:bg-emerald-900 flex items-center justify-center text-emerald-600 dark:text-emerald-400">
                                        <Bike size={14} />
                                    </div>
                                    <div>
                                        <p className="text-[10px] font-black uppercase text-emerald-600/70 dark:text-emerald-400/70 tracking-widest">En Ligne</p>
                                        <p className="font-bold text-emerald-700 dark:text-emerald-300">{activeCouriersCount}</p>
                                    </div>
                                </div>
                                <div className="bg-slate-50 dark:bg-neutral-800/50 border border-slate-100 dark:border-neutral-700 px-4 py-3 rounded-2xl flex items-center gap-3">
                                    <div className="w-8 h-8 rounded-full bg-slate-200 dark:bg-neutral-700 flex items-center justify-center text-slate-500 dark:text-slate-300">
                                        <Power size={14} />
                                    </div>
                                    <div>
                                        <p className="text-[10px] font-black uppercase text-slate-500 dark:text-slate-400 tracking-widest">Hors Ligne</p>
                                        <p className="font-bold text-slate-700 dark:text-slate-200">{offlineCouriersCount}</p>
                                    </div>
                                </div>
                                {pendingCouriersCount > 0 && (
                                    <div className="bg-amber-50 dark:bg-amber-950/30 border border-amber-100 dark:border-amber-900/50 px-4 py-3 rounded-2xl flex items-center gap-3 cursor-pointer" onClick={() => setActiveTab('recruit')}>
                                        <div className="w-8 h-8 rounded-full bg-amber-100 dark:bg-amber-900 flex items-center justify-center text-amber-600 dark:text-amber-400">
                                            <Users size={14} />
                                        </div>
                                        <div>
                                            <p className="text-[10px] font-black uppercase text-amber-600/70 dark:text-amber-400/70 tracking-widest">En Attente</p>
                                            <p className="font-bold text-amber-700 dark:text-amber-300">{pendingCouriersCount}</p>
                                        </div>
                                    </div>
                                )}
                            </div>

                            <div className="relative flex-1 max-w-sm">
                                <span className="absolute inset-y-0 left-0 pl-4 flex items-center text-slate-400 pointer-events-none">
                                    <Search size={16} />
                                </span>
                                <input
                                    type="text"
                                    placeholder="Rechercher par nom ou numéro..."
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    className="w-full bg-white dark:bg-dark-lighter border border-slate-200 dark:border-neutral-700 rounded-2xl py-3 pl-11 pr-4 text-sm font-medium text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
                                />
                            </div>
                        </div>
                    )}

                    {couriers.length === 0 ? (
                        <div className="bg-white dark:bg-dark-lighter p-16 rounded-[3rem] text-center border border-slate-100 dark:border-white/5 shadow-sm max-w-2xl mx-auto space-y-6 relative overflow-hidden group">
                            <div className="absolute top-0 left-0 w-full h-1.5 bg-gradient-to-r from-cyan-400 to-primary"></div>
                            <div className="w-20 h-20 bg-slate-100 dark:bg-neutral-800/80 rounded-3xl flex items-center justify-center mx-auto shadow-inner transition-transform duration-500 group-hover:scale-110">
                                <Bike size={36} className="text-slate-400 dark:text-slate-500 animate-bounce"/>
                            </div>
                            <div className="space-y-2">
                                <h3 className="text-xl font-black uppercase italic tracking-tight text-slate-850 dark:text-white">Aucun livreur associé</h3>
                                <p className="text-sm text-slate-500 dark:text-slate-400 max-w-sm mx-auto leading-relaxed">
                                    Vous n'avez pas encore de livreurs partenaires dans votre flotte pour effectuer vos expéditions locales.
                                </p>
                            </div>
                            <button 
                                onClick={() => setActiveTab('recruit')} 
                                className="inline-flex items-center gap-2 bg-slate-900 hover:bg-primary dark:bg-white dark:text-black dark:hover:bg-primary dark:hover:text-white text-white px-8 py-4 rounded-2xl text-[10px] font-black uppercase tracking-widest shadow-lg hover:shadow-primary/20 transition-all duration-350 active:scale-95"
                            >
                                Commencer le Recrutement <ArrowRight size={14}/>
                            </button>
                        </div>
                    ) : filteredCouriers.length === 0 ? (
                        <div className="bg-white dark:bg-dark-lighter p-16 rounded-[3rem] text-center border border-slate-100 dark:border-white/5 shadow-sm max-w-2xl mx-auto space-y-6">
                            <div className="w-20 h-20 bg-slate-100 dark:bg-neutral-800/80 rounded-3xl flex items-center justify-center mx-auto shadow-inner text-slate-400">
                                <Search size={36} />
                            </div>
                            <h3 className="text-xl font-black uppercase italic tracking-tight text-slate-850 dark:text-white">Aucun résultat</h3>
                            <p className="text-sm text-slate-500 dark:text-slate-400 max-w-sm mx-auto leading-relaxed">
                                Aucun livreur ne correspond à votre recherche "{searchQuery}".
                            </p>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {filteredCouriers.map(courier => {
                                const isPending = courier.status === 'pending';
                                const isOnline = courier.is_online;
                                return (
                                    <div 
                                        key={courier.id} 
                                        className="bg-white dark:bg-dark-lighter rounded-[2.25rem] border border-slate-100 dark:border-white/5 p-6 shadow-sm hover:shadow-xl transition-all duration-300 relative overflow-hidden group flex flex-col justify-between"
                                    >
                                        {/* Background Subtle Hover Accent */}
                                        <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-bl from-primary/5 to-transparent rounded-bl-full opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none"></div>
                                        
                                        <div className="relative z-10">
                                            {/* Top Info & Avatar */}
                                            <div className="flex justify-between items-start mb-6">
                                                <div className="flex items-center gap-4">
                                                    <div className="relative">
                                                        <div className="w-14 h-14 rounded-2xl bg-slate-100 dark:bg-neutral-800 flex items-center justify-center font-black text-primary text-xl shadow-inner overflow-hidden uppercase italic border border-slate-200/40 dark:border-neutral-700">
                                                            {courier.profiles?.avatar_url ? (
                                                                <img src={courier.profiles.avatar_url} className="w-full h-full object-cover" alt="Avatar"/>
                                                            ) : (
                                                                courier.profiles?.full_name?.charAt(0) || 'L'
                                                            )}
                                                        </div>
                                                        <span className={`absolute -bottom-1 -right-1 w-4.5 h-4.5 rounded-full border-3 border-white dark:border-dark-lighter ${
                                                            isOnline ? 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.6)] animate-pulse' : 'bg-slate-350 dark:bg-neutral-600'
                                                        }`}></span>
                                                    </div>
                                                    <div className="min-w-0">
                                                        <div className="flex items-center gap-1.5 flex-wrap">
                                                            <h3 className="font-black text-slate-900 dark:text-white uppercase italic tracking-tight truncate max-w-[130px] sm:max-w-none">
                                                                {courier.profiles?.full_name || "Livreur anonyme"}
                                                            </h3>
                                                            {isPending ? (
                                                                <span className="bg-amber-100 text-amber-700 dark:bg-amber-950/40 dark:text-amber-400 text-[8px] font-black px-2 py-0.5 rounded-lg uppercase tracking-wider shadow-sm">
                                                                    En attente
                                                                </span>
                                                            ) : (
                                                                <span className={`text-[8px] font-black px-2 py-0.5 rounded-lg uppercase tracking-wider ${
                                                                    isOnline 
                                                                        ? 'bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 dark:text-emerald-400' 
                                                                        : 'bg-slate-100 dark:bg-neutral-800 text-slate-500 dark:text-slate-400'
                                                                }`}>
                                                                    {isOnline ? 'En service' : 'Inactif'}
                                                                </span>
                                                            )}
                                                        </div>
                                                        
                                                        {/* Véhicule Specs Badge */}
                                                        <div className="flex items-center gap-1.5 mt-1 text-[10px] text-slate-400 font-bold uppercase tracking-tight">
                                                            {courier.vehicle_type === 'moto' && <Bike size={11} className="text-sky-400" />}
                                                            {courier.vehicle_type === 'voiture' && <Car size={11} className="text-emerald-400" />}
                                                            {courier.vehicle_type === 'camion' && <Truck size={11} className="text-amber-400" />}
                                                            <span>{courier.vehicle_type || 'Moto'}</span>
                                                            <span className="text-slate-300 dark:text-neutral-700">•</span>
                                                            <span className="bg-slate-50 dark:bg-black/30 dark:text-slate-300 px-1.5 py-0.5 rounded text-[9px] font-mono border border-slate-100 dark:border-neutral-800">
                                                                {courier.vehicle_plate || 'SANS PLAQUE'}
                                                            </span>
                                                        </div>
                                                    </div>
                                                </div>

                                                {/* Actions */}
                                                <div className="flex gap-1">
                                                    <button 
                                                        onClick={(e) => handleEditClick(e, courier)} 
                                                        className="p-2.5 text-blue-500 bg-blue-50 hover:bg-blue-100 dark:bg-blue-900/10 dark:hover:bg-blue-900/30 rounded-xl transition duration-200"
                                                        title="Gérer le livreur"
                                                    >
                                                        <Edit3 size={15}/>
                                                    </button>
                                                    <button 
                                                        onClick={(e) => handleRemoveClick(e, courier)} 
                                                        className="p-2.5 text-red-500 bg-red-50 hover:bg-red-100 dark:bg-red-900/10 dark:hover:bg-red-900/30 rounded-xl transition duration-200"
                                                        title="Radier le livreur"
                                                    >
                                                        <Trash2 size={15}/>
                                                    </button>
                                                </div>
                                            </div>

                                            {/* Divider */}
                                            <div className="h-px bg-slate-100/80 dark:bg-neutral-800/60 my-4"></div>

                                            {/* Details Section */}
                                            <div className="space-y-2.5">
                                                <a 
                                                    href={`tel:${courier.profiles?.phone}`} 
                                                    className="flex items-center gap-2.5 text-xs font-bold text-slate-600 hover:text-primary dark:text-slate-300 dark:hover:text-primary transition-colors duration-200"
                                                >
                                                    <Phone size={13} className="text-slate-400" />
                                                    <span>{courier.profiles?.phone || "Non spécifié"}</span>
                                                </a>
                                                {courier.profiles?.email && (
                                                    <div className="flex items-center gap-2.5 text-xs font-bold text-slate-600 dark:text-slate-400">
                                                        <Mail size={13} className="text-slate-400" />
                                                        <span className="truncate max-w-[200px]">{courier.profiles.email}</span>
                                                    </div>
                                                )}
                                                <div className="flex items-center gap-2.5 text-xs font-bold text-slate-450 dark:text-slate-450">
                                                    <Calendar size={13} className="text-slate-400" />
                                                    <span>Inscrit le {courier.joined_at ? new Date(courier.joined_at).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' }) : "Récemment"}</span>
                                                </div>
                                            </div>
                                        </div>

                                        {/* Pending Action Activation */}
                                        {isPending && (
                                            <button 
                                                onClick={() => handleActivateCourier(courier.id)}
                                                disabled={saving}
                                                className="w-full mt-4 bg-gradient-to-r from-emerald-500 to-teal-600 text-white py-3 rounded-xl text-[10px] font-black uppercase tracking-widest shadow-md hover:shadow-emerald-500/15 duration-250 hover:scale-[1.01] active:scale-95 transition-all flex items-center justify-center gap-2"
                                            >
                                                <Shield size={12}/> Activer et accepter l'agent
                                            </button>
                                        )}
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>
            ) : (
                /* --- TAB RECRUTEMENT --- */
                <div className="grid lg:grid-cols-12 gap-8 items-start">
                    
                    {/* Left Column: QR & Link Sharing Panel */}
                    <div id="root:nth-of-type(1) > div:nth-of-type(1) > div:nth-of-type(1) > main:nth-of-type(1) > div:nth-of-type(1) > div:nth-of-type(1) > div:nth-of-type(2) > div:nth-of-type(1)" className="lg:col-span-7 bg-white dark:bg-dark-lighter p-8 rounded-[3rem] border border-slate-100 dark:border-white/5 shadow-xl space-y-8 relative overflow-hidden">
                        <div className="absolute top-0 right-0 w-64 h-64 bg-primary/5 rounded-full blur-[80px] pointer-events-none -mr-16 -mt-16"></div>
                        
                        <div className="space-y-2 text-center md:text-left relative z-10">
                            <h2 className="text-2xl md:text-3xl font-black uppercase italic tracking-tighter text-slate-900 dark:text-white">
                                Portail d'Affiliation QR
                            </h2>
                            <p className="text-sm font-medium text-slate-550 dark:text-slate-400">
                                Partagez ce code instantané unique ou ce lien d'inscription rapide pour attacher instantanément de nouveaux livreurs à votre structure commerciale.
                            </p>
                        </div>

                        {/* QR Code Container styled with high end scan guides */}
                        <div id="root:nth-of-type(1) > div:nth-of-type(1) > div:nth-of-type(1) > main:nth-of-type(1) > div:nth-of-type(1) > div:nth-of-type(1) > div:nth-of-type(2) > div:nth-of-type(1) > div:nth-of-type(1)" className="flex justify-center py-6 relative">
                            <div className="relative p-6 rounded-[2.5rem] bg-gradient-to-br from-slate-50 to-white dark:from-black/40 dark:to-neutral-900 border border-slate-200/60 dark:border-white/5 shadow-inner">
                                
                                {/* Neo Corner brackets */}
                                <div className="absolute top-3 left-3 w-6 h-6 border-t-3 border-l-3 border-primary rounded-tl-lg"></div>
                                <div className="absolute top-3 right-3 w-6 h-6 border-t-3 border-r-3 border-primary rounded-tr-lg"></div>
                                <div className="absolute bottom-3 left-3 w-6 h-6 border-b-3 border-l-3 border-primary rounded-bl-lg"></div>
                                <div className="absolute bottom-3 right-3 w-6 h-6 border-b-3 border-r-3 border-primary rounded-br-lg"></div>

                                {/* Animated scan guide red laser */}
                                <div className="absolute left-6 right-6 top-1/2 h-0.5 bg-gradient-to-r from-transparent via-red-500 to-transparent animate-pulse shadow-[0_0_10px_#ef4444]"></div>

                                <div className="bg-white p-4 rounded-[2rem] shadow-md border border-slate-100">
                                    <img 
                                        src={`https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=${encodeURIComponent(courierJoinLink)}`} 
                                        className="w-48 h-48 sm:w-56 sm:h-56 select-none" 
                                        alt="Recruitment QR Code"
                                        referrerPolicy="no-referrer"
                                    />
                                </div>
                            </div>
                        </div>

                        {/* URL Copy Segment underneath */}
                        <div id="root:nth-of-type(1) > div:nth-of-type(1) > div:nth-of-type(1) > main:nth-of-type(1) > div:nth-of-type(1) > div:nth-of-type(1) > div:nth-of-type(2) > div:nth-of-type(1) > div:nth-of-type(2)" className="space-y-4">
                            <label className="text-[10px] font-black uppercase text-slate-400 dark:text-neutral-500 tracking-widest pl-1">
                                Lien de recrutement direct
                            </label>
                            
                            <div className="flex flex-col sm:flex-row items-stretch gap-2.5">
                                <div className="bg-slate-50 dark:bg-black/30 px-4 py-3.5 rounded-2xl border border-slate-150 dark:border-white/5 flex-1 min-w-0 flex items-center justify-between">
                                    <code className="text-xs text-sky-500 dark:text-sky-400 font-mono truncate select-all select-none pr-3">
                                        {courierJoinLink || "Génération du lien..."}
                                    </code>
                                    <span className="text-[9px] bg-sky-100 text-sky-700 dark:bg-sky-950 dark:text-sky-300 font-bold px-2 py-0.5 rounded uppercase tracking-wider">
                                        LIEN SECURISE
                                    </span>
                                </div>
                                <button 
                                    onClick={handleCopy}
                                    className="flex items-center justify-center gap-2 bg-slate-900 hover:bg-primary text-white dark:bg-white dark:text-black dark:hover:bg-primary dark:hover:text-white px-5 rounded-2xl text-xs font-black uppercase tracking-wider transition-all duration-200 active:scale-95 py-3.5 sm:py-0 shrink-0"
                                >
                                    {copied ? <Check size={16} className="text-green-400" /> : <Clipboard size={16} />}
                                    <span>{copied ? "Copié !" : "Copier"}</span>
                                </button>
                            </div>
                        </div>

                        {/* Shared Network Quick Links */}
                        {courierJoinLink && (
                            <div className="flex flex-col sm:flex-row gap-4 pt-4 border-t border-slate-100/80 dark:border-neutral-800/60 justify-between items-center">
                                <a 
                                    href={`https://wa.me/?text=Rejoins%20ma%20flotte%2520de%2520livraison%2520sur%2520MALIBA%2520S%25C3%25A9n%25C3%25A9gal%2520%25F0%259F%259A%2584%2520!%2520Inscris-toi%2520ici%2520:%2520${encodeURIComponent(courierJoinLink)}`} 
                                    target="_blank" 
                                    rel="noopener noreferrer" 
                                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 bg-emerald-500 hover:bg-emerald-600 text-white px-5 py-3 rounded-2xl text-xs font-black uppercase tracking-wider transition duration-200 shadow-md shadow-emerald-500/10 active:scale-95"
                                >
                                    <Share2 size={14}/> Partager sur WhatsApp
                                </a>

                                <button 
                                    onClick={handleRegenerateTokenClick} 
                                    disabled={regenerating} 
                                    className="text-[10px] bg-transparent hover:bg-red-50 dark:hover:bg-red-950/20 px-4 py-2 rounded-xl font-black uppercase tracking-widest text-red-500 hover:text-red-700 transition duration-200 flex items-center gap-2 shrink-0 active:scale-95"
                                >
                                    {regenerating ? <Loader size={12} className="animate-spin"/> : <RefreshCw size={12}/>} 
                                    Régénérer mon code d'accès
                                </button>
                            </div>
                        )}
                    </div>

                    {/* Right Column: Premium Guide & Advantages */}
                    <div className="lg:col-span-5 space-y-8">
                        
                        {/* Process card step-by-step */}
                        <div className="bg-gradient-to-br from-slate-900 to-neutral-950 text-white p-8 rounded-[3rem] border border-white/5 shadow-2xl relative overflow-hidden">
                            <div className="absolute top-0 right-0 w-48 h-48 bg-primary/10 rounded-full blur-[60px] pointer-events-none"></div>
                            
                            <h3 className="text-xl font-black uppercase italic tracking-tight text-white mb-6">
                                Comment ça fonctionne ?
                            </h3>
                            
                            <div className="space-y-6 relative">
                                {/* Connective Timeline Line */}
                                <div className="absolute top-2 bottom-2 left-6 w-0.5 bg-neutral-800"></div>

                                {/* Step 1 */}
                                <div className="flex gap-4 relative z-10 group">
                                    <div className="w-12 h-12 rounded-2xl bg-neutral-800 hover:bg-primary border border-neutral-700 font-black flex items-center justify-center shrink-0 transition-colors duration-200 group-hover:text-black">
                                        01
                                    </div>
                                    <div className="space-y-1">
                                        <h4 className="font-bold text-sm text-white uppercase italic tracking-tight">Partagez l'accès</h4>
                                        <p className="text-xs text-neutral-400 font-medium leading-relaxed">
                                            Le futur livreur scanne ce code ou ouvre le lien d'enrôlement de votre flotte sur son mobile.
                                        </p>
                                    </div>
                                </div>

                                {/* Step 2 */}
                                <div className="flex gap-4 relative z-10 group">
                                    <div className="w-12 h-12 rounded-2xl bg-neutral-800 hover:bg-primary border border-neutral-700 font-black flex items-center justify-center shrink-0 transition-colors duration-200 group-hover:text-black">
                                        02
                                    </div>
                                    <div className="space-y-1">
                                        <h4 className="font-bold text-sm text-white uppercase italic tracking-tight">Formulaire Rapide</h4>
                                        <p className="text-xs text-neutral-400 font-medium leading-relaxed">
                                            L'agent remplit son profil : nom complet, contact téléphonique et informations de transport (moto, plaque).
                                        </p>
                                    </div>
                                </div>

                                {/* Step 3 */}
                                <div className="flex gap-4 relative z-10 group">
                                    <div className="w-12 h-12 rounded-2xl bg-neutral-800 hover:bg-emerald-400 border border-neutral-700 font-black flex items-center justify-center shrink-0 transition-colors duration-200 group-hover:text-black">
                                        03
                                        {couriers.some(c=>c.status==='pending') && (
                                            <span className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full animate-ping"></span>
                                        )}
                                    </div>
                                    <div className="space-y-1">
                                        <h4 className="font-bold text-sm text-white uppercase italic tracking-tight">Déblocage & Activation</h4>
                                        <p className="text-xs text-neutral-400 font-medium leading-relaxed">
                                            Approuvez sa demande d'entrée en un clic depuis l'onglet "Ma Flotte" pour lui confier de premières livraisons.
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Professional Safeguard Details */}
                        <div className="bg-slate-50 dark:bg-dark-lighter p-8 rounded-[2.5rem] border border-slate-100 dark:border-white/5 space-y-4">
                            <h4 className="font-black text-xs uppercase text-slate-400 dark:text-neutral-500 tracking-wider">
                                Avantages structurels de la flotte
                            </h4>
                            <div className="space-y-3.5">
                                <div className="flex items-start gap-3">
                                    <Shield className="text-primary mt-0.5 shrink-0" size={16}/>
                                    <p className="text-xs font-semibold text-slate-600 dark:text-slate-350 leading-relaxed">
                                        <strong>Vérification stricte</strong> : Les livreurs fournissent une preuve de plaque d'immatriculation d'autorité légale pour un suivi unifié des commandes.
                                    </p>
                                </div>
                                <div className="flex items-start gap-3">
                                    <Bike className="text-primary mt-0.5 shrink-0" size={16}/>
                                    <p className="text-xs font-semibold text-slate-600 dark:text-slate-350 leading-relaxed">
                                        <strong>Réseau Direct</strong> : Attribution de courses instantanée via le panneau de bord de pilotage dakarois.
                                    </p>
                                </div>
                                <div className="flex items-start gap-3">
                                    <Users className="text-primary mt-0.5 shrink-0" size={16}/>
                                    <p className="text-xs font-semibold text-slate-600 dark:text-slate-350 leading-relaxed">
                                        <strong>Flotte Illimitée</strong> : Aucune limite imposée sur la quantité d'équipiers reliés de manière opérationnelle à votre structure de vente.
                                    </p>
                                </div>
                            </div>
                        </div>

                    </div>
                </div>
            )}

            {/* --- MODAL CONFIRMATION RE-GENERER LE COUPLING-TOKEN --- */}
            {showCourierConfirm && (
                <div className="fixed inset-0 z-[2024] bg-black/80 backdrop-blur-md flex items-center justify-center p-4 animate-fade-in">
                    <div className="bg-white dark:bg-dark-lighter w-full max-w-md rounded-[2.5rem] shadow-2xl p-8 text-center border border-slate-100 dark:border-white/5 relative overflow-hidden animate-pop">
                        <div className="w-18 h-18 bg-red-100 dark:bg-red-950/40 text-red-650 rounded-full flex items-center justify-center mx-auto mb-6 border-4 border-white dark:border-dark shadow-md">
                            <AlertTriangle size={32} className="text-red-500 animate-pulse"/>
                        </div>
                        <h3 className="text-2xl font-black uppercase italic tracking-tighter text-slate-900 dark:text-white mb-2">
                            Régénérer Jetons ?
                        </h3>
                        <p className="text-slate-500 dark:text-slate-400 text-sm mb-8 leading-relaxed max-w-sm mx-auto">
                            Cette action révoquera immédiatement votre ancien QR code actuel. Tout livreur qui utilise l'ancien lien ne pourra plus s'affilier. Êtes-vous sûr de vouloir continuer ?
                        </p>
                        <div className="flex gap-3">
                            <button 
                                onClick={() => setShowCourierConfirm(false)} 
                                className="flex-1 py-4 bg-slate-100 dark:bg-neutral-800 text-slate-500 dark:text-slate-400 rounded-2xl font-black uppercase text-[10px] tracking-widest hover:bg-slate-200 dark:hover:bg-neutral-700 transition"
                            >
                                Annuler
                            </button>
                            <button 
                                onClick={confirmRegenerateToken} 
                                className="flex-1 py-4 bg-red-600 text-white rounded-2xl font-black uppercase text-[10px] tracking-widest shadow-xl shadow-red-200 dark:shadow-none hover:bg-red-700 transition"
                            >
                                Re-générer
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* --- MODAL RADIATION / SUPPRESSION COURIER --- */}
            {showDeleteModal && courierToDelete && (
                <div className="fixed inset-0 z-[2024] bg-black/80 backdrop-blur-md flex items-center justify-center p-4 animate-fade-in">
                    <div className="bg-white dark:bg-dark-lighter w-full max-w-md rounded-[2.5rem] shadow-2xl p-8 text-center border border-slate-100 dark:border-white/5 relative overflow-hidden animate-pop">
                        <div className="w-20 h-20 bg-red-105 dark:bg-red-950/40 text-red-600 rounded-full flex items-center justify-center mx-auto mb-6 border-4 border-white dark:border-dark shadow-md">
                            <UserX size={38} className="text-red-650 animate-pulse"/>
                        </div>
                        <h2 className="text-2xl font-black uppercase italic tracking-tighter text-red-600 mb-2">
                            Radiation d'équipage
                        </h2>
                        <p className="text-slate-500 dark:text-slate-400 text-sm mb-8 leading-relaxed">
                            Confirmez-vous le débranchement définitif de <span className="font-black text-slate-800 dark:text-white uppercase">{courierToDelete.profiles?.full_name}</span> ? Cet agent n'aura plus d'accès à vos flux.
                        </p>
                        <div className="flex gap-4">
                            <button 
                                onClick={() => setShowDeleteModal(false)}
                                className="flex-1 py-4 bg-slate-100 dark:bg-neutral-800 text-slate-500 dark:text-slate-400 rounded-2xl font-black uppercase text-[10px] tracking-widest hover:bg-slate-200 dark:hover:bg-neutral-700 transition"
                            >
                                Revenir
                            </button>
                            <button 
                                onClick={confirmDeleteCourier} 
                                disabled={deleting} 
                                className="flex-1 py-4 bg-red-600 text-white rounded-2xl font-black uppercase text-[10px] tracking-widest shadow-xl hover:bg-red-700 transition flex items-center justify-center gap-2"
                            >
                                {deleting ? <Loader size={14} className="animate-spin"/> : <Trash2 size={14}/>} Radier l'agent
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* --- MODAL EDITION COURIER --- */}
            {isEditModalOpen && editingCourier && (
                <div className="fixed inset-0 z-[2024] bg-black/80 backdrop-blur-md flex items-center justify-center p-4 animate-fade-in">
                    <div className="bg-white dark:bg-dark-lighter w-full max-w-lg rounded-[2.5rem] shadow-2xl p-8 border border-slate-100 dark:border-white/5 animate-pop">
                        <div className="flex justify-between items-center mb-8 pb-4 border-b border-slate-100 dark:border-neutral-800">
                            <h2 className="text-xl font-black uppercase italic tracking-tighter flex items-center gap-2">
                                <Edit3 className="text-primary"/> Gérer les Attributs
                            </h2>
                            <button 
                                onClick={() => setIsEditModalOpen(false)} 
                                className="p-2 hover:bg-slate-100 dark:hover:bg-neutral-800 rounded-full transition duration-150"
                            >
                                <X size={20}/>
                            </button>
                        </div>
                        
                        <form onSubmit={handleSaveCourier} className="space-y-6">
                            
                            {/* Switch active Online/Offline Service Status */}
                            <div className="bg-slate-50 dark:bg-black/30 p-5 rounded-2.5xl border border-slate-150 dark:border-white/5 flex justify-between items-center">
                                <div>
                                    <p className="text-[10px] font-black uppercase text-slate-405 dark:text-neutral-500 tracking-wider mb-0.5">
                                        Statut Service Actuel
                                    </p>
                                    <p className="font-bold text-sm dark:text-white flex items-center gap-2">
                                        <span className={`w-2.5 h-2.5 rounded-full ${editingCourier.isOnline ? 'bg-emerald-500' : 'bg-slate-400'}`}></span>
                                        {editingCourier.isOnline ? 'DISPONIBLE (LIGNE)' : 'INDISPONIBLE (REPOS)'}
                                    </p>
                                </div>
                                <button 
                                    type="button" 
                                    onClick={() => setEditingCourier({...editingCourier, isOnline: !editingCourier.isOnline})} 
                                    className={`relative w-12 h-6 rounded-full transition-colors duration-300 ${
                                        editingCourier.isOnline ? 'bg-emerald-500/90' : 'bg-slate-300 dark:bg-neutral-800'
                                    }`}
                                >
                                    <span className={`absolute top-1 left-1 w-4 h-4 bg-white rounded-full transition-transform duration-300 ${
                                        editingCourier.isOnline ? 'translate-x-6' : ''
                                    }`}></span>
                                </button>
                            </div>

                            <div className="space-y-4">
                                <div>
                                    <label className="text-[10px] font-black text-slate-400 dark:text-neutral-500 uppercase tracking-widest ml-1 mb-1 block">Nom Complet</label>
                                    <input 
                                        disabled 
                                        value={editingCourier.fullName} 
                                        className="w-full border-2 border-slate-100 dark:border-neutral-800 bg-slate-50 dark:bg-black/30 rounded-xl p-3.5 font-bold dark:text-slate-400 opacity-60 cursor-not-allowed text-xs" 
                                        title="Champs lié à l'identité propre de l'agent" 
                                    />
                                </div>
                                <div>
                                    <label className="text-[10px] font-black text-slate-400 dark:text-neutral-500 uppercase tracking-widest ml-1 mb-1 block">Numéro Téléphone</label>
                                    <input 
                                        disabled 
                                        value={editingCourier.phone} 
                                        className="w-full border-2 border-slate-100 dark:border-neutral-800 bg-slate-50 dark:bg-black/30 rounded-xl p-3.5 font-bold dark:text-slate-400 opacity-60 cursor-not-allowed text-xs" 
                                        title="Champs contrôlé par le smartphone de l'agent" 
                                    />
                                </div>
                                
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="text-[10px] font-black text-slate-400 dark:text-neutral-500 uppercase tracking-widest ml-1 mb-1 block">Véhicule</label>
                                        <select 
                                            value={editingCourier.vehicleType} 
                                            onChange={e => setEditingCourier({...editingCourier, vehicleType: e.target.value})} 
                                            className="w-full border-2 border-slate-150 dark:border-neutral-800 rounded-xl p-3.5 font-bold dark:bg-neutral-900 dark:text-white cursor-pointer text-xs focus:border-primary outline-none"
                                        >
                                            <option value="moto">Moto</option>
                                            <option value="voiture">Voiture</option>
                                            <option value="camion">Camion</option>
                                        </select>
                                    </div>
                                    <div>
                                        <label className="text-[10px] font-black text-slate-400 dark:text-neutral-500 uppercase tracking-widest ml-1 mb-1 block">Immatriculation</label>
                                        <input 
                                            value={editingCourier.vehiclePlate} 
                                            placeholder="Ex: DK-1234-A"
                                            onChange={e => setEditingCourier({...editingCourier, vehiclePlate: e.target.value.toUpperCase()})} 
                                            className="w-full border-2 border-slate-150 dark:border-neutral-800 rounded-xl p-3.5 font-mono font-bold dark:bg-neutral-900 dark:text-white uppercase text-xs focus:border-primary outline-none" 
                                        />
                                    </div>
                                </div>
                            </div>

                            <button 
                                type="submit" 
                                disabled={saving} 
                                className="w-full py-4.5 bg-primary text-white rounded-2xl font-black uppercase text-xs tracking-widest shadow-xl shadow-primary/20 hover:scale-[1.01] active:scale-95 transition-all duration-200 flex items-center justify-center gap-2"
                            >
                                {saving ? <Loader size={16} className="animate-spin"/> : <Save size={16}/>} Enregistrer l'affectation
                            </button>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};
