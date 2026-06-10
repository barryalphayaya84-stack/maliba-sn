
import React, { useState, useEffect, useMemo } from 'react';
import { Download, Star, MessageSquare, CornerUpLeft, Clock, Search, Edit3, X, Flag, Send, Loader, StickyNote, Archive, CheckCircle } from 'lucide-react';
import { supabase } from '../../lib/supabaseClient';
import { useAuth } from '../../contexts/AuthContext';
import { StatusBadge } from '../../components/VendorUI';

export const VendorReviews: React.FC = () => {
    const { user } = useAuth(); const [reviews, setReviews] = useState<unknown[]>([]); const [loading, setLoading] = useState(true); const [stats, setStats] = useState({ avg: 0, total: 0, responseRate: 0, pending: 0, breakdown: [0,0,0,0,0] }); const [filterRating, setFilterRating] = useState<number | 'all'>('all'); const [filterStatus, setFilterStatus] = useState<'all' | 'replied' | 'unreplied'>('all'); const [searchTerm, setSearchTerm] = useState(""); const [selectedReview, setSelectedReview] = useState<any | null>(null); const [isSidebarOpen, setIsSidebarOpen] = useState(false); const [replyText, setReplyText] = useState(""); const [internalNote, setInternalNote] = useState(""); const [isSaving, setIsSaving] = useState(false); const [hasProducts, setHasProducts] = useState(true); const [myShop, setMyShop] = useState<any>(null); const [vendorProductIds, setVendorProductIds] = useState<string[]>([]);

    useEffect(() => {
        setReviews([]);
        if (user) fetchReviews();
    }, [user]);

    const fetchReviews = async () => { 
        setLoading(true); 
        try { 
            const { data: shop } = await supabase.from('shops').select('id, name, logo').eq('owner_id', user?.id).maybeSingle(); 
            if (!shop) { setReviews([]); setHasProducts(false); setLoading(false); return; } 
            setMyShop(shop);
            setHasProducts(true); 
            const { data: vendorProducts } = await supabase.from('products').select('id, name, image').eq('shop_id', shop.id); 
            if (!vendorProducts || vendorProducts.length === 0) { setReviews([]); setHasProducts(false); setLoading(false); return; } 
            const productMap = new Map<string, any>(vendorProducts.map((p: unknown) => [p.id, p])); 
            const productIds = vendorProducts.map((p: any) => p.id); 
            setVendorProductIds(productIds);
            let { data: reviewsData } = await supabase.from('reviews').select('*').in('product_id', productIds).order('created_at', { ascending: false }); 
            if (reviewsData) { 
                const enriched = reviewsData.map((r: unknown) => { 
                    const product = productMap.get(r.product_id); 
                    return { ...r, userName: r.user_name || 'Client', productName: product?.name || 'Produit Inconnu', productImage: product?.image, date: new Date(r.created_at).toLocaleDateString() }; 
                }); 
                setReviews(enriched); calculateStats(enriched); 
            } 
        } catch (e) { console.warn('fetchReviews:', e?.message); } finally { setLoading(false); } 
    };

    const calculateStats = (data: unknown[]) => { const total = data.length; if (total === 0) return; const sum = data.reduce((acc, r) => acc + r.rating, 0); const replied = data.filter(r => r.reply).length; setStats({ avg: Number((sum / total).toFixed(1)), total, responseRate: Math.round((replied / total) * 100), pending: total - replied, breakdown: [0,0,0,0,0] }); };

    const handleSaveReply = async () => { 
        if (!selectedReview || vendorProductIds.length === 0) return; 
        setIsSaving(true); 
        try { 
            const updates = { reply: replyText, status: 'approved' };
            // R-1 — Error check on update
            const { error: updateError } = await supabase.from('reviews').update(updates).eq('id', selectedReview.id).in('product_id', vendorProductIds);
            if (updateError) throw updateError; 
            
            // --- TRIGGER NOTIFICATION CLIENT ---
            if (myShop) {
                await supabase.from('notifications').insert([{
                    user_id: selectedReview.user_id,
                    title: 'Réponse à votre avis',
                    message: `Le vendeur "${myShop.name}" a répondu à votre commentaire sur le produit "${selectedReview.productName}".`,
                    type: 'review',
                    link: `/dashboard/client/notifications`,
                    shop_logo: myShop.logo
                }]);
            }

            setReviews(prev => prev.map(r => r.id === selectedReview.id ? { ...r, ...updates, status: 'approved' } : r)); 
            setIsSidebarOpen(false); showToast("Réponse publiée et avis approuvé !"); 
        } catch (e) { showToast("Erreur: " + e.message); } finally { setIsSaving(false); } 
    };

    const handleUpdateStatus = async (newStatus: 'approved' | 'rejected') => {
        if (!selectedReview || vendorProductIds.length === 0) return;
        setIsSaving(true);
        try {
            const { error: updateError } = await supabase.from('reviews').update({ status: newStatus }).eq('id', selectedReview.id).in('product_id', vendorProductIds);
            if (updateError) throw updateError;
            
            setReviews(prev => prev.map(r => r.id === selectedReview.id ? { ...r, status: newStatus } : r));
            setSelectedReview(prev => prev ? { ...prev, status: newStatus } : null);
            showToast(`Statut de l'avis mis à jour : ${newStatus === 'approved' ? 'Approuvé' : 'Rejeté'}`);
        } catch (e) {
            showToast("Erreur: " + e.message);
        } finally {
            setIsSaving(false);
        }
    };

    const handleOpenReview = (review: any) => { setSelectedReview(review); setReplyText(review.reply || ""); setInternalNote(review.internal_note || ""); setIsSidebarOpen(true); };
    const filteredReviews = useMemo(() => { 
        let res = reviews; 
        if (filterRating !== 'all') res = res.filter((r: any) => r.rating === filterRating); 
        if (filterStatus === 'unreplied') res = res.filter((r: any) => !r.reply); 
        if (filterStatus === 'replied') res = res.filter((r: any) => r.reply); 
        if (searchTerm) { 
            const q = searchTerm.toLowerCase(); 
            res = res.filter((r: any) => r.userName.toLowerCase().includes(q) || r.comment.toLowerCase().includes(q)); 
        } 
        return res; 
    }, [reviews, filterRating, filterStatus, searchTerm]);

    const showToast = (msg: string, _type = 'success') => {
        const el = document.createElement('div');
        el.style.cssText = 'position:fixed;bottom:1rem;right:1rem;z-index:9999;padding:.75rem 1rem;border-radius:.75rem;background:#22c55e;color:white;font-size:.875rem;box-shadow:0 4px 6px rgba(0,0,0,.15)';
        el.textContent = msg;
        document.body.appendChild(el);
        setTimeout(() => el.remove(), 3000);
    };

    return (
        <div className="space-y-6 pb-24 animate-fade-in relative">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-2xl font-bold dark:text-white">Avis Clients & Modération</h1>
                    <p className="text-sm text-gray-500">Gérez votre réputation et modérez les avis reçus.</p>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="bg-white dark:bg-dark-lighter p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 flex items-center gap-4">
                    <div className="w-16 h-16 rounded-full border-4 border-green-100 flex items-center justify-center text-2xl font-bold text-green-600 bg-white">
                        {stats.avg}
                    </div>
                    <div>
                        <p className="text-xs font-bold text-gray-500 uppercase">Note Moyenne</p>
                        <div className="flex text-yellow-400 text-xs mt-1">
                            {[1, 2, 3, 4, 5].map(i => (
                                <Star key={i} size={12} fill={i <= Math.round(stats.avg) ? "currentColor" : "none"} />
                            ))}
                        </div>
                    </div>
                </div>

                <div className="bg-white dark:bg-dark-lighter p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700">
                    <div className="p-3 bg-blue-50 text-blue-600 w-fit rounded-xl mb-3"><MessageSquare size={24} /></div>
                    <p className="text-xs font-bold text-gray-500 uppercase">Total Avis</p>
                    <h3 className="text-2xl font-bold dark:text-white">{stats.total}</h3>
                </div>

                <div className="bg-white dark:bg-dark-lighter p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700">
                    <div className="p-3 bg-purple-50 text-primary w-fit rounded-xl mb-3"><CornerUpLeft size={24} /></div>
                    <p className="text-xs font-bold text-gray-500 uppercase">Réponses</p>
                    <h3 className="text-2xl font-bold dark:text-white">{stats.responseRate}%</h3>
                </div>

                <div className="bg-white dark:bg-dark-lighter p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700">
                    <div className="p-3 bg-orange-50 text-orange-600 w-fit rounded-xl mb-3"><Clock size={24} /></div>
                    <p className="text-xs font-bold text-gray-500 uppercase">À traiter</p>
                    <h3 className="text-2xl font-bold dark:text-white">{stats.pending}</h3>
                </div>
            </div>

            {/* Barre de recherche et filtres de base */}
            <div className="flex flex-col sm:flex-row gap-3">
                <div className="relative flex-1">
                    <Search className="absolute left-3 top-3.5 text-gray-400" size={18} />
                    <input 
                        type="text" 
                        placeholder="Rechercher par client ou commentaire..." 
                        value={searchTerm} 
                        onChange={e => setSearchTerm(e.target.value)} 
                        className="w-full pl-10 pr-4 py-3 bg-white dark:bg-dark-lighter border dark:border-gray-700 rounded-xl text-sm focus:ring-2 focus:ring-primary outline-none"
                    />
                </div>
                <div className="flex gap-3">
                    <select 
                        value={filterRating} 
                        onChange={e => setFilterRating(e.target.value === 'all' ? 'all' : Number(e.target.value))}
                        className="p-3 bg-white dark:bg-dark-lighter border dark:border-gray-700 rounded-xl text-sm focus:ring-2 focus:ring-primary outline-none cursor-pointer"
                    >
                        <option value="all">Toutes les notes</option>
                        <option value="5">5 Étoiles</option>
                        <option value="4">4 Étoiles</option>
                        <option value="3">3 Étoiles</option>
                        <option value="2">2 Étoiles</option>
                        <option value="1">1 Étoile</option>
                    </select>
                    <select 
                        value={filterStatus} 
                        onChange={e => setFilterStatus(e.target.value as any)}
                        className="p-3 bg-white dark:bg-dark-lighter border dark:border-gray-700 rounded-xl text-sm focus:ring-2 focus:ring-primary outline-none cursor-pointer"
                    >
                        <option value="all">Tous les statuts de réponse</option>
                        <option value="replied">Répondu</option>
                        <option value="unreplied">Non répondu</option>
                    </select>
                </div>
            </div>

            <div className="bg-white dark:bg-dark-lighter rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                        <thead className="bg-gray-50 dark:bg-gray-800 text-gray-500 font-bold uppercase text-xs border-b border-gray-100 dark:border-gray-700">
                            <tr>
                                <th className="p-4">Client</th>
                                <th className="p-4">Produit</th>
                                <th className="p-4">Note</th>
                                <th className="p-4">Commentaire</th>
                                <th className="p-4">Statut de Modération</th>
                                <th className="p-4 text-right">Action</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
                            {loading ? (
                                <tr>
                                    <td colSpan={6} className="p-8 text-center text-gray-400">
                                        <Loader className="animate-spin mx-auto" />
                                    </td>
                                </tr>
                            ) : filteredReviews.length === 0 ? (
                                <tr>
                                    <td colSpan={6} className="p-8 text-center text-gray-400">
                                        Aucun avis trouvé.
                                    </td>
                                </tr>
                            ) : (
                                filteredReviews.map((review: any) => (
                                    <tr 
                                        key={review.id} 
                                        className="hover:bg-gray-50 dark:hover:bg-gray-800 transition cursor-pointer" 
                                        onClick={() => handleOpenReview(review)}
                                    >
                                        <td className="p-4"><p className="font-bold">{review.userName}</p></td>
                                        <td className="p-4"><p className="text-xs">{review.productName}</p></td>
                                        <td className="p-4">
                                            <div className="flex text-yellow-400">
                                                {[...Array(5)].map((_, i) => (
                                                    <Star key={i} size={12} fill={i < review.rating ? "currentColor" : "none"} />
                                                ))}
                                            </div>
                                        </td>
                                        <td className="p-4"><p className="text-xs line-clamp-1">{review.comment}</p></td>
                                        <td className="p-4">
                                            <span className={`px-2.5 py-1 rounded-full text-xs font-semibold uppercase tracking-wider ${
                                                review.status === 'approved' ? 'bg-green-100 text-green-800' : 
                                                review.status === 'rejected' ? 'bg-red-100 text-red-800' : 'bg-yellow-100 text-yellow-800'
                                            }`}>
                                                {review.status || 'pending'}
                                            </span>
                                        </td>
                                        <td className="p-4 text-right">
                                            <button className="p-2 text-gray-400 hover:text-primary">
                                                <Edit3 size={16} />
                                            </button>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {isSidebarOpen && selectedReview && (
                <div className="fixed inset-0 z-50 flex justify-end">
                    <div className="absolute inset-0 bg-black/50" onClick={() => setIsSidebarOpen(false)}></div>
                    <div className="relative w-full max-w-md bg-white dark:bg-dark-lighter h-full shadow-2xl p-6 flex flex-col animate-fade-in border-l border-gray-100 dark:border-gray-700">
                        <div className="flex justify-between items-center mb-6">
                            <h2 className="text-xl font-bold dark:text-white">Détails de l'Avis</h2>
                            <button onClick={() => setIsSidebarOpen(false)}><X /></button>
                        </div>
                        <div className="space-y-6 flex-1 overflow-y-auto">
                            <div className="bg-gray-50 dark:bg-gray-800 p-4 rounded-xl">
                                <p className="font-bold text-sm mb-1">{selectedReview.userName} ({selectedReview.rating}/5)</p>
                                <p className="text-sm italic text-gray-600 dark:text-gray-300">"{selectedReview.comment}"</p>
                            </div>

                            {/* Section Modération */}
                            <div className="p-4 bg-gray-50 dark:bg-gray-800 rounded-xl space-y-3">
                                <h4 className="font-bold text-sm">Modérer l'avis</h4>
                                <p className="text-xs text-gray-500">Un avis en attente ("pending") ne s'affiche pas publiquement sur le site.</p>
                                <div className="flex gap-2">
                                    <button 
                                        onClick={() => handleUpdateStatus('approved')}
                                        disabled={isSaving}
                                        className={`flex-1 py-2.5 rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 transition ${
                                            selectedReview.status === 'approved' 
                                                ? 'bg-green-700 text-white cursor-default' 
                                                : 'bg-green-600 text-white hover:bg-green-700'
                                        }`}
                                    >
                                        <CheckCircle size={14} /> Approuver
                                    </button>
                                    <button 
                                        onClick={() => handleUpdateStatus('rejected')}
                                        disabled={isSaving}
                                        className={`flex-1 py-2.5 rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 transition ${
                                            selectedReview.status === 'rejected' 
                                                ? 'bg-red-700 text-white cursor-default' 
                                                : 'bg-red-600 text-white hover:bg-red-700'
                                        }`}
                                    >
                                        <X size={14} /> Rejeter
                                    </button>
                                </div>
                            </div>

                            <div className="space-y-2">
                                <h4 className="font-bold text-sm">Votre Réponse</h4>
                                <p className="text-xs text-gray-400">Publier une réponse passe automatiquement le statut en "approuvé".</p>
                                <textarea rows={4} value={replyText} onChange={e => setReplyText(e.target.value)} placeholder="Écrivez une réponse publique..." className="w-full border dark:border-gray-600 rounded-xl p-3 text-sm focus:ring-2 focus:ring-primary outline-none dark:bg-gray-800 dark:text-white" />
                                <button onClick={handleSaveReply} disabled={isSaving} className="w-full bg-primary text-white py-3 rounded-xl font-bold flex items-center justify-center gap-2">
                                    {isSaving ? <Loader className="animate-spin" size={18} /> : <Send size={18} />}
                                    Publier Réponse
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};
