
import React, { useState, useEffect } from 'react';
// Fixed: Added AlertCircle to the imports from lucide-react
import { Megaphone, Plus, Ticket, Loader, X, Trash2, Zap, CheckCircle, AlertTriangle, Calendar, Wallet, TrendingUp, Edit3, ArrowLeft, AlertOctagon, Info, Clock, Star, RefreshCw, AlertCircle } from 'lucide-react';
import { supabase } from '../../lib/supabaseClient';
import { useAuth } from '../../contexts/AuthContext';
import { Coupon } from '../../types';
import { formatCurrency, StatusBadge } from '../../components/VendorUI';
import { logAuditEvent } from '../../lib/auditLogger';

export const VendorMarketing: React.FC = () => {
    const { user } = useAuth();
    const [activeTab, setActiveTab] = useState<'coupons' | 'sponsoring'>('sponsoring');
    const [loading, setLoading] = useState(true);
    const [shopId, setShopId] = useState<string | null>(null);
    
    // --- STATE UI NAVIGATION ---
    const [viewMode, setViewMode] = useState<'list' | 'delete_confirm'>('list');
    const [targetCoupon, setTargetCoupon] = useState<Coupon | null>(null);

    // --- STATE COUPONS ---
    const [coupons, setCoupons] = useState<Coupon[]>([]);
    const [showModal, setShowModal] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [editingId, setEditingId] = useState<string | null>(null);
    
    // Form Fields
    const [code, setCode] = useState('');
    const [value, setValue] = useState<number>(10);
    const [type, setType] = useState<'percent' | 'fixed'>('percent');
    const [minPurchase, setMinPurchase] = useState<number>(0);
    const [limit, setLimit] = useState<number>(100);

    // --- STATE SPONSORING ---
    const [products, setProducts] = useState<unknown[]>([]);
    const [selectedProductIds, setSelectedProductIds] = useState<string[]>([]);
    const [duration, setDuration] = useState(3); // Jours
    const [realBalance, setRealBalance] = useState(0);
    const [activating, setActivating] = useState(false);
    const [campaignHistory, setCampaignHistory] = useState<unknown[]>([]);
  const [showActivateConfirm, setShowActivateConfirm] = useState(false);
  const [vmToast, setVmToast] = useState<{msg:string,type:string}|null>(null);
  const showToast = (msg: string, type = 'success') => { setVmToast({msg, type}); setTimeout(() => setVmToast(null), 3000); };
    
    // CORRECTION : Nouveau tarif diminué
    const COST_PER_DAY = 100; 

    useEffect(() => {
        setCoupons([]);
        setProducts([]);
        setCampaignHistory([]);
        setRealBalance(0);
        setShopId(null);
        if (user) initData();
    }, [user]);

    const initData = async () => {
        setLoading(true);
        try {
            const { data: shop, error: shopError } = await supabase.from('shops').select('id').eq('owner_id', user?.id).maybeSingle();
            
            if (shopError) // shop error — handled by empty state
            if (!shop) { 
                setLoading(false); 
                return; 
            }
            setShopId(shop.id);

            const { data: couponData } = await supabase.from('coupons').select('*').eq('shop_id', shop.id).order('created_at', {ascending: false});
            if (couponData) setCoupons(couponData as unknown);

            const { data: prodData } = await supabase.from('products').select('id, name, image, price, is_sponsored, sale_end, boost_start_date, boost_end_date').eq('shop_id', shop.id).eq('status', 'active');
            if (prodData) setProducts(prodData);

            const { data: history } = await supabase.from('marketing_campaigns').select('*').eq('shop_id', shop.id).order('created_at', {ascending: false}).limit(5);
            if (history) setCampaignHistory(history);

            // NEW: Fetch balance from the vendors table for total consistency
            const { data: vendorData } = await supabase.from('vendors').select('available_balance').eq('seller_id', user!.id).maybeSingle();
            if (vendorData) {
                setRealBalance(Number(vendorData.available_balance || 0));
            } else {
                // Fallback (should not happen after migration)
                setRealBalance(0);
            }

        } catch (e) { console.warn('VendorMarketing:', e?.message); }
        finally { setLoading(false); }
    };

    // --- LOGIC: SPONSORING ---
    const toggleProductSelection = (id: string) => {
        if (selectedProductIds.includes(id)) {
            setSelectedProductIds(prev => prev.filter(pId => pId !== id));
        } else {
            setSelectedProductIds(prev => [...prev, id]);
        }
    };

    // AMÉLIORATION : Renouvellement rapide pour les expirés
    const handleRenewExpiried = (id: string) => {
        setSelectedProductIds([id]);
        // Scroll vers la configuration pour mobile
        const configElement = document.getElementById('sponsoring-config');
        if (configElement) configElement.scrollIntoView({ behavior: 'smooth' });
    };

    const totalCost = selectedProductIds.length * duration * COST_PER_DAY;

    const handleActivateCampaign = async () => {
        if (!user || !shopId || selectedProductIds.length === 0) {
            return;
        }
        
        // Final sanity check
        if (realBalance < totalCost) {
            showToast(`Solde insuffisant. Vous avez besoin de ${formatCurrency(totalCost)}.`);
            return;
        }

        if (!showActivateConfirm) { setShowActivateConfirm(true); return; }
        setShowActivateConfirm(false);
        setActivating(true);
        try {
            // APPEL SECURISE AU BACKEND (RPC)
            // Toute la logique de transaction, vérification du prix et du solde se fait côté serveur.
            // Cela empêche toute manipulation du montant ou du solde côté client.
            const { data, error } = await supabase.rpc('activate_product_boost', {
                p_product_ids: selectedProductIds,
                p_duration: duration
            });

            if (error) throw error;

            if (data && data.success) {
                // Mise à jour locale du State pour un feedback instantané
                const endDateStr = data.end_date;
                setProducts(prev => prev.map(p => 
                    selectedProductIds.includes(p.id) 
                    ? { ...p, is_sponsored: true, boost_end_date: endDateStr } 
                    : p
                ));
                
                setRealBalance(data.new_balance);
                
                // Track actions
                if (user) {
                    for (const pid of selectedProductIds) {
                        await logAuditEvent(supabase, user.id, 'TOGGLE_BOOST', 'product', pid, { duration, end_date: endDateStr, is_sponsored: true });
                    }
                }

                setSelectedProductIds([]);
                
                showToast(data.message || "Félicitations ! Vos produits sont maintenant sponsorisés.");
            } else {
                // Message d'erreur contrôlé par le serveur (ex: "Solde insuffisant", "Produits invalides")
                showToast(data?.message || "Échec de l'activation. Veuillez réessayer.");
                // Rafraîchir les données en cas d'erreur de désynchronisation
                initData();
            }

        } catch (e) {
            console.error("Marketing Security Error:", e);
            showToast("Erreur système : Impossible de traiter l'opération. " + (e.message || ""));
            initData();
        } finally {
            setActivating(false);
        }
    };

    // --- LOGIC: COUPONS ---
    const openCreateModal = () => {
        setEditingId(null); setCode(''); setValue(10); setType('percent'); setMinPurchase(0); setLimit(100); setShowModal(true);
    };

    const openEditModal = (coupon: Coupon) => {
        setEditingId(coupon.id); setCode(coupon.code); setValue(coupon.value); setType(coupon.type); setMinPurchase(coupon.min_purchase || 0); setLimit(coupon.usage_limit || 100); setShowModal(true);
    };

    const handleSaveCoupon = async (e: React.FormEvent) => {
        // MK-1 — Validation code coupon
        const cleanCode = code.trim().toUpperCase();
        if (!cleanCode || cleanCode.length < 3) { showToast('Le code coupon doit contenir au moins 3 caractères.'); return; }
        if (!/^[A-Z0-9_-]+$/.test(cleanCode)) { showToast('Le code ne peut contenir que des lettres, chiffres, - et _.'); return; }
        if (value <= 0) { showToast('La valeur du coupon doit être supérieure à 0.'); return; }
        if (type === 'percent' && value > 100) { showToast('Une réduction en pourcentage ne peut pas dépasser 100%.'); return; }
        e.preventDefault();
        if (!shopId) return;
        setSubmitting(true);
        try {
            const payload = { shop_id: shopId, code: code.toUpperCase(), value, type, min_purchase: minPurchase, usage_limit: limit, status: 'active' };
            if (editingId) { await supabase.from('coupons').update(payload).eq('id', editingId); } 
            else { await supabase.from('coupons').insert([payload]); }
            setShowModal(false); initData();
        } catch (e) { showToast("Erreur: " + e.message); } finally { setSubmitting(false); }
    };

    const handleDeleteClick = (coupon: Coupon) => { setTargetCoupon(coupon); setViewMode('delete_confirm'); };
    const confirmDelete = async () => { 
        if (!targetCoupon) return; 
        setSubmitting(true); 
        try { 
            await supabase.from('coupons').delete().eq('id', targetCoupon.id); 
            setCoupons(prev => prev.filter(c => c.id !== targetCoupon!.id)); 
            setViewMode('list'); setTargetCoupon(null); 
        } catch (e) { showToast("Erreur: " + e.message); } 
        finally { setSubmitting(false); } 
    };

    // --- DERIVED DATA ---
    const now = new Date();
    const sponsoredList = products.filter(p => p.is_sponsored && (!p.boost_end_date || new Date(p.boost_end_date) > now));
    const expiredSponsoredList = products.filter(p => p.is_sponsored && p.boost_end_date && new Date(p.boost_end_date) <= now);
    const availableList = products.filter(p => !p.is_sponsored || (p.boost_end_date && new Date(p.boost_end_date) <= now));

    if (viewMode === 'delete_confirm' && targetCoupon) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[60vh] text-center animate-fade-in space-y-6 max-w-lg mx-auto py-12 px-4">
                <div className="w-20 h-20 bg-red-100 dark:bg-red-900/30 rounded-full flex items-center justify-center text-red-500 mb-2 shadow-lg"><Trash2 size={40} /></div>
                <div><h1 className="font-bold text-2xl dark:text-white mb-2">Supprimer ce coupon ?</h1><p className="text-gray-500 dark:text-gray-400">Le code <span className="font-mono font-bold text-gray-900 dark:text-white">{targetCoupon.code}</span> ne sera plus utilisable.</p></div>
                <div className="flex gap-4 w-full"><button onClick={() => setViewMode('list')} className="flex-1 py-3 border border-gray-200 dark:border-gray-700 rounded-xl font-bold text-gray-500">Annuler</button><button onClick={confirmDelete} disabled={submitting} className="flex-1 py-3 bg-red-600 text-white rounded-xl font-bold">{submitting ? <Loader size={18} className="animate-spin"/> : "Supprimer"}</button></div>
            </div>
        );
    }

    return (
        <div className="space-y-6 pb-24 animate-fade-in">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div><h1 className="text-2xl font-bold dark:text-white flex items-center gap-2"><Megaphone className="text-primary"/> Marketing & Promotions</h1><p className="text-sm text-gray-500">Optimisez vos ventes au meilleur prix.</p></div>
                <div className="overflow-x-auto scrollbar-hide -mx-4 px-4 md:mx-0 md:px-0 w-full md:w-auto shrink-0">
                    <div className="flex gap-2 min-w-max md:min-w-0 md:flex-wrap bg-white dark:bg-dark-lighter p-1 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm">
                        <button onClick={() => setActiveTab('sponsoring')} className={`px-4 py-2 rounded-lg text-sm font-bold flex items-center gap-2 transition ${activeTab === 'sponsoring' ? 'bg-primary text-white shadow-md' : 'text-gray-500 hover:bg-gray-50 dark:hover:bg-gray-800'}`}><Zap size={16}/> Booster Produits</button>
                        <button onClick={() => setActiveTab('coupons')} className={`px-4 py-2 rounded-lg text-sm font-bold flex items-center gap-2 transition ${activeTab === 'coupons' ? 'bg-primary text-white shadow-md' : 'text-gray-500 hover:bg-gray-50 dark:hover:bg-gray-800'}`}><Ticket size={16}/> Coupons</button>
                    </div>
                </div>
            </div>

            {activeTab === 'sponsoring' && (
                <div className="grid lg:grid-cols-3 gap-6">
                    <div className="lg:col-span-2 space-y-6">
                        {/* BANNER AVEC NOUVEAU TARIF */}
                        <div className="bg-gradient-to-br from-primary to-blue-700 rounded-[2rem] p-8 text-white shadow-xl relative overflow-hidden">
                            <div className="absolute top-0 right-0 p-4 opacity-10"><Zap size={120}/></div>
                            <div className="relative z-10">
                                <div className="inline-flex items-center gap-2 bg-white/20 backdrop-blur-md px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest mb-4 border border-white/20">Tarif réduit</div>
                                <h3 className="text-3xl font-black mb-2 uppercase italic tracking-tighter leading-none">Ventes Flash <br/>à seulement <span className="text-yellow-300">100 F</span>/jour</h3>
                                <p className="text-blue-100 max-w-sm mb-6 text-sm">Multipliez vos vues par 4 et videz vos stocks plus rapidement avec notre nouveau tarif ultra-compétitif.</p>
                                <div className="flex flex-wrap items-center gap-4 text-[10px] font-black uppercase tracking-widest">
                                    <span className="flex items-center gap-1.5"><CheckCircle size={14}/> Visibilité Home</span>
                                    <span className="flex items-center gap-1.5"><CheckCircle size={14}/> Badge Urgent</span>
                                </div>
                            </div>
                        </div>

                        {/* PRODUITS ACTIFS */}
                        {sponsoredList.length > 0 && (
                            <div className="bg-white dark:bg-dark-lighter rounded-2xl shadow-sm border border-orange-200 dark:border-orange-900 overflow-hidden animate-fade-in">
                                <div className="p-4 border-b border-gray-100 dark:border-gray-700 bg-orange-50 dark:bg-orange-900/10 flex justify-between items-center">
                                    <h3 className="font-bold text-sm text-orange-800 dark:text-orange-400 flex items-center gap-2">
                                        <Zap size={16} fill="currentColor"/> Boosts en cours ({sponsoredList.length})
                                    </h3>
                                </div>
                                <div className="p-4 grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-[300px] overflow-y-auto custom-scrollbar">
                                    {sponsoredList.map(product => (
                                        <div key={product.id} className="flex items-center gap-3 p-3 rounded-xl border border-orange-100 dark:border-orange-900/30 bg-orange-50/30 dark:bg-orange-900/5">
                                            <img src={product.image} className="w-12 h-12 rounded-lg object-cover bg-gray-100"/>
                                            <div className="flex-1 min-w-0">
                                                <p className="font-bold text-sm dark:text-white truncate">{product.name}</p>
                                                <div className="flex items-center gap-1 text-[10px] text-orange-600 font-bold uppercase tracking-tighter">
                                                    <Clock size={12}/> Fin : {new Date(product.boost_end_date).toLocaleDateString()}
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* IMPROVED: PRODUITS EXPIRÉS AVEC RENOUVELLEMENT RAPIDE */}
                        {expiredSponsoredList.length > 0 && (
                            <div className="bg-white dark:bg-dark-lighter rounded-2xl shadow-sm border border-red-100 dark:border-red-900/30 overflow-hidden animate-fade-in">
                                <div className="p-4 border-b border-gray-100 dark:border-gray-700 bg-red-50/50 dark:bg-red-900/10 flex justify-between items-center">
                                    <h3 className="font-bold text-sm text-red-700 dark:text-red-400 flex items-center gap-2">
                                        <AlertCircle size={16}/> Boosts Expirés ({expiredSponsoredList.length})
                                    </h3>
                                    <span className="text-[10px] font-black text-red-500 uppercase tracking-widest">Renouvellement conseillé</span>
                                </div>
                                <div className="p-4 grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-[250px] overflow-y-auto custom-scrollbar">
                                    {expiredSponsoredList.map(product => (
                                        <div key={product.id} className="flex items-center gap-3 p-3 rounded-xl border border-gray-100 dark:border-gray-800 group hover:border-red-200 transition-colors">
                                            <div className="relative">
                                                <img src={product.image} className="w-12 h-12 rounded-lg object-cover bg-gray-100 opacity-60"/>
                                                <div className="absolute inset-0 flex items-center justify-center"><X size={16} className="text-red-500 opacity-50"/></div>
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <p className="font-bold text-xs text-gray-500 dark:text-gray-400 truncate">{product.name}</p>
                                                <p className="text-[9px] text-red-400 font-bold uppercase">Terminé le {new Date(product.boost_end_date).toLocaleDateString()}</p>
                                            </div>
                                            <button 
                                                onClick={() => handleRenewExpiried(product.id)}
                                                className="p-2 bg-primary/10 text-primary rounded-lg hover:bg-primary hover:text-white transition-all shadow-sm"
                                                title="Renouveler immédiatement"
                                            >
                                                <RefreshCw size={14}/>
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* LISTE GLOBALE POUR BOOST */}
                        <div className="bg-white dark:bg-dark-lighter rounded-[2rem] shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden">
                            <div className="p-6 border-b border-gray-100 dark:border-gray-700">
                                <h3 className="font-bold text-lg dark:text-white flex items-center gap-2"><Plus size={18} className="text-primary"/> Nouveau Boost</h3>
                                <p className="text-xs text-gray-500">Sélectionnez les articles à propulser.</p>
                            </div>
                            <div className="max-h-[500px] overflow-y-auto custom-scrollbar p-3">
                                {availableList.length > 0 ? (
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                        {availableList.map(product => (
                                            <div key={product.id} onClick={() => toggleProductSelection(product.id)} className={`flex items-center gap-3 p-3 rounded-2xl border-2 cursor-pointer transition relative overflow-hidden ${selectedProductIds.includes(product.id) ? 'border-primary bg-primary/5' : 'border-transparent bg-gray-50 dark:bg-gray-800/50 hover:bg-gray-100 dark:hover:bg-gray-800'}`}>
                                                <img src={product.image} className="w-12 h-12 rounded-xl object-cover bg-white"/>
                                                <div className="flex-1 min-w-0">
                                                    <p className="font-bold text-sm text-gray-900 dark:text-white truncate">{product.name}</p>
                                                    <p className="text-[10px] text-gray-500 font-bold uppercase">{formatCurrency(product.price)}</p>
                                                </div>
                                                {selectedProductIds.includes(product.id) && <div className="bg-primary text-white p-1 rounded-full shadow-lg"><CheckCircle size={14}/></div>}
                                            </div>
                                        ))}
                                    </div>
                                ) : <div className="p-12 text-center text-gray-400 italic">Tous vos produits sont déjà boostés !</div>}
                            </div>
                        </div>
                    </div>
                    
                    {/* CONFIGURATION SIDEBAR */}
                    <div id="sponsoring-config" className="space-y-6">
                        <div className="bg-white dark:bg-dark-lighter p-6 rounded-3xl shadow-sm border border-gray-100 dark:border-gray-700 sticky top-4">
                            <div className="flex justify-between items-center mb-6">
                                <h3 className="font-bold text-gray-900 dark:text-white">Configuration</h3>
                                <div className="text-right">
                                    <p className="text-[9px] text-gray-400 uppercase font-black tracking-widest">Solde</p>
                                    <p className={`font-bold text-sm ${realBalance < totalCost ? 'text-red-500' : 'text-green-600'}`}>{formatCurrency(realBalance)}</p>
                                    <p className="text-[9px] text-gray-500 uppercase font-bold tracking-widest mt-1">Solde après boost : <span className={realBalance - totalCost < 0 ? 'text-red-500' : 'text-gray-900 dark:text-gray-100'}>{formatCurrency(Math.max(0, realBalance - totalCost))}</span></p>
                                </div>
                            </div>

                            <div className="space-y-6">
                                <div>
                                    <label className="text-xs font-bold text-gray-500 uppercase mb-3 block flex justify-between">
                                        <span>Durée</span>
                                        <span className="text-primary">{duration} Jours</span>
                                    </label>
                                    <input type="range" min="1" max="30" value={duration} onChange={(e) => setDuration(parseInt(e.target.value))} className="w-full accent-primary h-1.5 bg-gray-100 rounded-lg appearance-none cursor-pointer"/>
                                    <div className="flex justify-between text-[10px] text-gray-400 mt-2 font-bold"><span>1 jour</span><span>30 jours</span></div>
                                </div>

                                <div className="bg-gray-50 dark:bg-gray-800 p-4 rounded-2xl space-y-3 border border-gray-100 dark:border-gray-700">
                                    <div className="flex justify-between text-xs text-gray-500"><span>Produits sélectionnés</span><span className="font-bold dark:text-white">{selectedProductIds.length}</span></div>
                                    <div className="flex justify-between text-xs text-gray-500"><span>Coût journalier / prod.</span><span className="font-bold text-green-600">{COST_PER_DAY} F</span></div>
                                    <div className="border-t border-gray-200 dark:border-gray-700 pt-3 flex justify-between items-center">
                                        <span className="font-black text-[10px] text-gray-900 dark:text-white uppercase tracking-widest">Total Net</span>
                                        <span className="font-black text-2xl text-primary tracking-tighter">{formatCurrency(totalCost)}</span>
                                    </div>
                                </div>

                                <div className="p-4 bg-amber-50 dark:bg-amber-900/10 border-l-4 border-amber-500 rounded-lg text-amber-800 dark:text-amber-300 text-[11px] font-medium leading-relaxed">
                                    ⚠️ Le Boost de visibilité augmente votre exposition mais n'applique pas de réduction automatique. Pensez à ajuster votre prix manuellement pour offrir une vraie promotion.
                                </div>

                                <button 
                                    onClick={handleActivateCampaign} 
                                    disabled={activating || selectedProductIds.length === 0 || realBalance < totalCost} 
                                    className="w-full py-4 bg-primary text-white rounded-2xl font-black uppercase text-xs tracking-[0.2em] hover:bg-blue-700 transition shadow-xl shadow-primary/20 disabled:opacity-50 flex items-center justify-center gap-3 active:scale-95 transform"
                                >
                                    {activating ? <Loader className="animate-spin" size={20}/> : <Zap size={18} fill="currentColor"/>} 
                                    {realBalance < totalCost ? 'Solde Insuffisant' : 'Activer Maintenant'}
                                </button>
                                <p className="text-center text-[9px] text-gray-400 font-bold uppercase tracking-widest">Paiement sécurisé par MALIBA</p>
                            </div>
                        </div>

                        {/* HISTORIQUE DES TRANSACTIONS MARKETING */}
                        {campaignHistory.length > 0 && (
                            <div className="bg-white dark:bg-dark-lighter p-6 rounded-3xl shadow-sm border border-gray-100 dark:border-gray-700 animate-fade-in">
                                <h3 className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-4 flex items-center gap-2 italic">
                                    <Clock size={12}/> Historique Marketing
                                </h3>
                                <div className="space-y-4">
                                    {campaignHistory.map(camp => (
                                        <div key={camp.id} className="flex justify-between items-center text-xs border-b border-gray-50 dark:border-gray-800 pb-3 last:border-0 last:pb-0">
                                            <div className="min-w-0 pr-2">
                                                <p className="font-bold dark:text-white uppercase tracking-tighter truncate">{camp.name}</p>
                                                <p className="text-[9px] text-gray-400 font-bold uppercase">{new Date(camp.created_at).toLocaleDateString()}</p>
                                            </div>
                                            <div className="text-right shrink-0">
                                                <p className="font-black text-primary">-{formatCurrency(camp.budget)}</p>
                                                <div className="flex items-center gap-1 justify-end">
                                                    <span className="w-1 h-1 bg-green-500 rounded-full animate-pulse"></span>
                                                    <span className="text-[8px] text-green-600 dark:text-green-400 font-black uppercase tracking-widest">{camp.status}</span>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            )}

            {/* --- ONGLET COUPONS --- */}
            {activeTab === 'coupons' && (
                <>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        <div className="bg-gradient-to-br from-rose-500 to-pink-600 rounded-3xl p-6 text-white shadow-lg relative overflow-hidden">
                            <div className="absolute top-0 right-0 p-4 opacity-20"><Ticket size={64}/></div>
                            <p className="text-white/80 text-[10px] font-black uppercase tracking-widest mb-1">Coupons actifs</p>
                            <h3 className="text-4xl font-black italic tracking-tighter">{coupons.filter(c => c.status === 'active').length}</h3>
                        </div>
                        <div onClick={openCreateModal} className="bg-white dark:bg-dark-lighter p-6 rounded-3xl shadow-sm border border-gray-100 dark:border-gray-700 flex flex-col justify-center items-center text-center cursor-pointer hover:bg-gray-50 transition group">
                            <div className="w-14 h-14 bg-primary/10 text-primary rounded-2xl flex items-center justify-center mb-3 group-hover:scale-110 transition-transform shadow-inner"><Plus size={28}/></div>
                            <h3 className="font-bold text-gray-900 dark:text-white uppercase italic tracking-tighter">Créer un Coupon</h3>
                            <p className="text-xs text-gray-400">Boostez le taux de conversion</p>
                        </div>
                    </div>
                    
                    <div className="bg-white dark:bg-dark-lighter rounded-[2rem] shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden">
                        <div className="p-6 border-b border-gray-100 dark:border-gray-700"><h3 className="font-black text-lg dark:text-white uppercase italic tracking-tighter">Mes Codes Promotionnels</h3></div>
                        {loading ? <div className="p-12 text-center"><Loader className="animate-spin mx-auto text-primary" size={32}/></div> : coupons.length === 0 ? <div className="p-20 text-center text-gray-400 italic">Aucun coupon actif.</div> : (
                            <div className="overflow-x-auto">
                                <table className="w-full text-left text-sm">
                                    <thead className="bg-gray-50 dark:bg-gray-800 text-gray-500 font-black uppercase text-[10px] tracking-widest border-b dark:border-gray-700">
                                        <tr><th className="p-5">Code</th><th className="p-5">Réduction</th><th className="p-5">Utilisations</th><th className="p-5">Min. Achat</th><th className="p-5">Statut</th><th className="p-5 text-right">Actions</th></tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
                                        {coupons.map(c => (
                                            <tr key={c.id} className="hover:bg-gray-50 dark:hover:bg-gray-800 transition">
                                                <td className="p-5 font-mono font-black text-primary text-base">{c.code}</td>
                                                <td className="p-5 font-black dark:text-white">{c.type === 'percent' ? `-${c.value}%` : `-${c.value} F`}</td>
                                                <td className="p-5 text-gray-600 dark:text-gray-300 font-bold">{c.used_count} / {c.usage_limit}</td>
                                                <td className="p-5 text-gray-500 font-bold">{formatCurrency(c.min_purchase || 0)}</td>
                                                <td className="p-5"><StatusBadge status={c.status}/></td>
                                                <td className="p-5 text-right"><div className="flex justify-end gap-2"><button onClick={() => openEditModal(c)} className="p-2.5 bg-gray-100 dark:bg-gray-700 text-blue-500 rounded-xl hover:shadow-md transition"><Edit3 size={16}/></button><button onClick={() => handleDeleteClick(c)} className="p-2.5 bg-gray-100 dark:bg-gray-700 text-red-500 rounded-xl hover:shadow-md transition"><Trash2 size={16}/></button></div></td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </div>
                </>
            )}

            {showModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-md animate-fade-in">
                    <div className="bg-white dark:bg-dark-lighter w-full max-w-md rounded-[2.5rem] shadow-2xl p-8 border border-white/10 relative overflow-hidden">
                        <div className="flex justify-between items-center mb-8">
                            <h3 className="text-xl font-black dark:text-white uppercase italic tracking-tighter">{editingId ? "Éditer Coupon" : "Nouveau Coupon"}</h3>
                            <button onClick={() => setShowModal(false)} className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-full transition"><X size={24}/></button>
                        </div>
                        <form onSubmit={handleSaveCoupon} className="space-y-5">
                            <div><label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1 mb-1 block">Code (Ex: SOLDES24)</label><input required type="text" value={code} onChange={e => setCode(e.target.value.toUpperCase())} className="w-full border-2 border-gray-100 dark:border-gray-700 rounded-xl p-3.5 font-mono font-black uppercase text-lg focus:border-primary outline-none dark:bg-dark dark:text-white" /></div>
                            <div className="grid grid-cols-2 gap-4">
                                <div><label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1 mb-1 block">Type</label><select value={type} onChange={e => setType(e.target.value as unknown)} className="w-full border-2 border-gray-100 dark:border-gray-700 rounded-xl p-3.5 font-bold dark:bg-dark dark:text-white cursor-pointer"><option value="percent">%</option><option value="fixed">Montant fixe</option></select></div>
                                <div><label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1 mb-1 block">Valeur</label><input required type="number" value={value} onChange={e => setValue(Number(e.target.value))} className="w-full border-2 border-gray-100 dark:border-gray-700 rounded-xl p-3.5 font-black dark:bg-dark dark:text-white" /></div>
                            </div>
                            <div><label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1 mb-1 block">Achat Minimum (FCFA)</label><input type="number" value={minPurchase} onChange={e => setMinPurchase(Number(e.target.value))} className="w-full border-2 border-gray-100 dark:border-gray-700 rounded-xl p-3.5 font-bold dark:bg-dark dark:text-white" /></div>
                            <div><label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1 mb-1 block">Usage Limité</label><input type="number" value={limit} onChange={e => setLimit(Number(e.target.value))} className="w-full border-2 border-gray-100 dark:border-gray-700 rounded-xl p-3.5 font-bold dark:bg-dark dark:text-white" /></div>
                            <button type="submit" disabled={submitting} className="w-full bg-primary text-white py-4 rounded-2xl font-black uppercase text-xs tracking-[0.2em] hover:bg-blue-700 transition shadow-xl shadow-primary/20 flex items-center justify-center gap-3">
                                {submitting ? <Loader className="animate-spin" size={18}/> : <CheckCircle size={18}/>}
                                {editingId ? "Enregistrer" : "Créer le coupon"}
                            </button>
                        </form>
                    </div>
                </div>
            )}
        {showActivateConfirm && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
                <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 max-w-sm w-full shadow-2xl">
                    <h3 className="text-base font-semibold mb-2">Activer la campagne</h3>
                    <p className="text-sm text-gray-600 dark:text-gray-300 mb-5">
                        Voulez-vous activer cette campagne marketing ?
                    </p>
                    <div className="flex gap-3 justify-end">
                        <button onClick={() => setShowActivateConfirm(false)}
                            className="px-4 py-2 text-sm rounded-lg border border-gray-300 hover:bg-gray-50">
                            Annuler
                        </button>
                        <button onClick={handleActivateCampaign}
                            className="px-4 py-2 text-sm rounded-lg bg-green-500 text-white hover:bg-green-600">
                            Activer
                        </button>
                    </div>
                </div>
            </div>
        )}
        {vmToast && (
            <div className={`fixed bottom-4 right-4 z-50 px-4 py-3 rounded-xl text-white text-sm shadow-lg transition-all ${vmToast.type === 'error' ? 'bg-red-500' : vmToast.type === 'warning' ? 'bg-amber-500' : 'bg-green-500'}`}>
                {vmToast.msg}
            </div>
        )}
        </div>
    );
};
