
import React, { useState, useEffect } from 'react';
import { Store, Heart, Search, Loader, X, ShoppingBag, ArrowRight, Star, Users, MapPin } from 'lucide-react';
import { supabase, getOptimizedImageUrl } from '../../lib/supabaseClient';
import { useAuth } from '../../contexts/AuthContext';
import { Shop } from '../../types';
import { SectionHeader } from '../../components/UI';
import { Link } from 'react-router-dom';

export const ClientShops: React.FC = () => {
    const { user } = useAuth();
    const [followedShops, setFollowedShops] = useState<unknown[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [unfollowShopId, setUnfollowShopId] = useState<string | null>(null);

    useEffect(() => {
        setFollowedShops([]);
        if (user) fetchFollowedShops();
    }, [user]);

    const fetchFollowedShops = async () => {
        setLoading(true);
        try {
            // 1. Récupérer les IDs des boutiques suivies
            const { data: follows, error: followError } = await supabase
                .from('shop_followers')
                .select('shop_id')
                .eq('user_id', user?.id);

            if (followError) throw followError;

            if (follows && follows.length > 0) {
                const shopIds = follows.map(f => f.shop_id);
                
                // 2. Récupérer les détails des boutiques avec comptage des abonnés
                // Correction critique : Exclusion des boutiques suspendues ou rejetées
                const { data: shops, error: shopError } = await supabase
                    .from('shops')
                    .select('*, shop_followers(count)')
                    .in('id', shopIds)
                    .in('status', ['active', 'Validated']); // Filtre strict pour ne pas afficher les boutiques bannies

                if (shopError) throw shopError;
                if (shops) {
                    const formatted = shops.map((s: unknown) => ({
                        ...s,
                        followers_count: s.shop_followers?.[0]?.count || 0
                    }));
                    setFollowedShops(formatted);
                }
            } else {
                setFollowedShops([]);
            }
        } catch (err) {
            console.error("Erreur chargement boutiques suivies:", err);
        } finally {
            setLoading(false);
        }
    };

    const handleUnfollow = (e: React.MouseEvent, shopId: string) => {
        e.preventDefault();
        setUnfollowShopId(shopId);
    };

    const executeUnfollow = async () => {
        if (!unfollowShopId) return;
        const shopId = unfollowShopId;
        setUnfollowShopId(null);
        try {
            const { error } = await supabase
                .from('shop_followers')
                .delete()
                .eq('shop_id', shopId)
                .eq('user_id', user?.id);
            if (error) throw error;
            setFollowedShops(prev => prev.filter(s => s.id !== shopId));
        } catch (err) {
            console.error("Erreur unfollow:", err);
        }
    };

    const filteredShops = followedShops.filter(s => 
        s.name.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="space-y-8 animate-fade-in pb-24">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <SectionHeader 
                    title="Mes Boutiques Préférées" 
                    subtitle="Retrouvez ici les marques que vous suivez." 
                    icon={<Store size={24} className="text-primary" />} 
                />
                
                {followedShops.length > 0 && (
                    <div className="relative w-full md:w-80">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18}/>
                        <input 
                            type="text" 
                            placeholder="Rechercher parmi mes abonnements..." 
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full pl-12 pr-4 py-3 bg-white dark:bg-dark-lighter border border-gray-100 dark:border-gray-800 rounded-2xl text-sm font-bold focus:ring-2 focus:ring-primary/20 outline-none dark:text-white transition-all shadow-sm"
                        />
                    </div>
                )}
            </div>

            {loading ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
                    {[1,2,3].map(i => (
                        <div key={i} className="h-64 bg-gray-100 dark:bg-gray-800 rounded-[2.5rem] animate-pulse"></div>
                    ))}
                </div>
            ) : filteredShops.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-24 bg-white dark:bg-dark-lighter rounded-[3rem] border border-gray-100 dark:border-gray-800 border-dashed text-center px-4">
                    <div className="w-24 h-24 bg-orange-50 dark:bg-orange-900/20 rounded-full flex items-center justify-center mb-6 shadow-inner text-orange-500">
                        <Store size={48} />
                    </div>
                    <h3 className="text-2xl font-black text-gray-900 dark:text-white uppercase italic tracking-tighter">Aucun abonnement</h3>
                    <p className="text-gray-500 dark:text-gray-400 max-w-md mt-2 mb-8 font-medium">
                        Abonnez-vous à vos vendeurs préférés pour ne rien rater de leurs nouveautés et promotions exclusives au Sénégal.
                    </p>
                    <Link to="/shops" className="bg-primary text-white px-10 py-4 rounded-2xl font-black uppercase text-xs tracking-widest shadow-xl shadow-purple-200 hover:bg-purple-700 transition transform hover:-translate-y-1 flex items-center gap-3">
                        <ShoppingBag size={20}/> Explorer les boutiques
                    </Link>
                </div>
            ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-3 gap-8">
                    {filteredShops.map(shop => (
                        <div key={shop.id} className="group relative bg-white dark:bg-dark-lighter border border-gray-100 dark:border-gray-800 rounded-[2.5rem] overflow-hidden shadow-sm hover:shadow-2xl transition-all duration-500">
                            {/* Bannière miniature */}
                            <div className="h-24 bg-gray-100 dark:bg-gray-900 relative overflow-hidden">
                                <img src={getOptimizedImageUrl(shop.banner || '', 600)} className="w-full h-full object-cover opacity-60 group-hover:scale-110 transition-transform duration-700" alt={shop.name} />
                                <div className="absolute inset-0 bg-gradient-to-t from-white dark:from-dark-lighter to-transparent"></div>
                                <button 
                                    onClick={(e) => handleUnfollow(e, shop.id)}
                                    className="absolute top-4 right-4 p-2.5 bg-white/90 dark:bg-dark/90 text-red-500 rounded-full shadow-lg hover:bg-red-500 hover:text-white transition-all z-20 transform hover:rotate-12"
                                    title="Ne plus suivre"
                                >
                                    <Heart size={18} fill="currentColor" />
                                </button>
                            </div>

                            <div className="px-6 pb-6 -mt-8 relative z-10 flex flex-col">
                                <div className="w-20 h-20 border-4 border-white dark:border-dark-lighter bg-white rounded-3xl overflow-hidden mb-3 shadow-xl flex items-center justify-center p-2 group-hover:rotate-3 transition-transform">
                                    <img src={getOptimizedImageUrl(shop.logo || '', 200)} className="w-full h-full object-contain" alt={shop.name} />
                                </div>
                                
                                <h3 className="font-black text-xl text-gray-900 dark:text-white mb-1 uppercase italic tracking-tighter flex items-center gap-2">
                                    {shop.name}
                                    {shop.is_verified && <BadgeCheck size={18} fill="#00b4ff" className="text-white" />}
                                </h3>
                                
                                <div className="flex items-center gap-4 mb-6">
                                    <div className="flex items-center gap-1.5 text-gray-400 text-[10px] font-black uppercase">
                                        <Users size={12} className="text-primary"/> {shop.followers_count.toLocaleString()} abonnés
                                    </div>
                                    <div className="flex items-center gap-1.5 text-gray-400 text-[10px] font-black uppercase">
                                        <Star size={12} className="text-accent fill-accent"/> {shop.rating || '5.0'}
                                    </div>
                                </div>

                                <div className="flex gap-2">
                                    <Link 
                                        to={`/shops/${shop.id}`}
                                        className="flex-1 bg-gray-900 dark:bg-white text-white dark:text-black py-4 rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] hover:bg-primary hover:text-white transition-all text-center flex items-center justify-center gap-2"
                                    >
                                        Visiter <ArrowRight size={14}/>
                                    </Link>
                                    <Link 
                                        to={`/dashboard/client/messages?conversation_id=new&recipient=${shop.owner_id}`}
                                        className="p-4 bg-gray-100 dark:bg-white/5 text-gray-500 hover:text-primary rounded-2xl transition-all"
                                        title="Envoyer un message"
                                    >
                                        <MessageSquare size={18}/>
                                    </Link>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        {unfollowShopId && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
                <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 max-w-sm w-full shadow-2xl">
                    <h3 className="text-base font-semibold text-gray-900 dark:text-white mb-2">Confirmer</h3>
                    <p className="text-sm text-gray-600 dark:text-gray-300 mb-5">
                        Voulez-vous ne plus suivre cette boutique ?
                    </p>
                    <div className="flex gap-3 justify-end">
                        <button onClick={() => setUnfollowShopId(null)}
                            className="px-4 py-2 text-sm rounded-lg border border-gray-300 hover:bg-gray-50 dark:border-gray-600 dark:hover:bg-gray-700">
                            Annuler
                        </button>
                        <button onClick={executeUnfollow}
                            className="px-4 py-2 text-sm rounded-lg bg-red-500 text-white hover:bg-red-600">
                            Ne plus suivre
                        </button>
                    </div>
                </div>
            </div>
        )}
        </div>
    );
};

// Mini icon component missing from imports
const MessageSquare = ({size}: {size:number}) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>
);

const BadgeCheck = ({size, fill, className}: {size:number, fill:string, className?:string}) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill={fill} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4" stroke="white"/></svg>
);
