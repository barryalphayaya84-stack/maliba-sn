
import React, { useState, useEffect, useMemo } from 'react';
import { Heart, Trash2, ShoppingCart, Filter, ArrowRight, AlertCircle, Loader } from 'lucide-react';
import { supabase } from '../../lib/supabaseClient';
import { useAuth } from '../../contexts/AuthContext';
import { useUI } from '../../contexts/UIContext';
import { Product } from '../../types';
import { ProductCard, SectionHeader } from '../../components/UI';
import { Link } from 'react-router-dom';

export const ClientFavorites: React.FC = () => {
    const { user } = useAuth();
    const { wishlist, toggleWishlist } = useUI(); // Utilisation du contexte global pour la source de vérité
    const [favoritesProducts, setFavoritesProducts] = useState<Product[]>([]);
    const [loading, setLoading] = useState(true);
    const [sortOption, setSortOption] = useState('date');
    const [clearing, setClearing] = useState(false);
    const [showClearFavsConfirm, setShowClearFavsConfirm] = useState(false);

    useEffect(() => {
        const fetchFavoriteProducts = async () => {
            setLoading(true);
            
            // Si la wishlist est vide dans le contexte, on vide la liste locale et on arrête
            if (wishlist.length === 0) {
                setFavoritesProducts([]);
                setLoading(false);
                return;
            }

            try {
                // Récupération des détails des produits basés sur les IDs du contexte
                const { data: productsData, error } = await supabase
                    .from('products')
                    .select('*')
                    .in('id', wishlist);

                if (error) throw error;

                if (productsData) {
                    const mapped = productsData.map((p: unknown) => ({
                        ...p,
                        discountPrice: p.discount_price,
                        sale_start: p.sale_start,
                        sale_end: p.sale_end,
                        images: p.images
                    }));
                    setFavoritesProducts(mapped);
                }
            } catch (err) {
                console.error("Erreur chargement produits favoris:", err);
            } finally {
                setLoading(false);
            }
        };

        fetchFavoriteProducts();
    }, [wishlist]); // Se recharge automatiquement quand la wishlist change (ajout/retrait ailleurs)

    const handleClearAll = async () => {
        if (!showClearFavsConfirm) { setShowClearFavsConfirm(true); return; }
        setShowClearFavsConfirm(false);
        setClearing(true);
        
        // Suppression un par un via le contexte pour assurer la synchro DB/Local
        // Note: Pour une grosse liste, une méthode batch dans le context serait mieux, mais ceci est acceptable pour < 50 items
        for (const id of wishlist) {
            await toggleWishlist(id);
        }
        setClearing(false);
    };

    const sortedFavorites = useMemo(() => {
        let sorted = [...favoritesProducts];
        if (sortOption === 'price_asc') sorted.sort((a, b) => a.price - b.price);
        else if (sortOption === 'price_desc') sorted.sort((a, b) => b.price - a.price);
        else if (sortOption === 'name') sorted.sort((a, b) => a.name.localeCompare(b.name));
        // 'date' (défaut) utilise l'ordre d'ajout implicite ou l'ordre renvoyé par la DB. 
        // Pour un tri par date d'ajout précis, il faudrait stocker le timestamp dans le contexte/DB pivot, 
        // ici on garde l'ordre par défaut.
        return sorted;
    }, [favoritesProducts, sortOption]);

    return (
        <div className="space-y-6 animate-fade-in pb-24">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <SectionHeader title="Mes Favoris" subtitle={`${favoritesProducts.length} articles sauvegardés`} icon={<Heart size={24} className="text-pink-500" fill="currentColor"/>} />
                
                {favoritesProducts.length > 0 && (
                    <div className="flex items-center gap-3 w-full md:w-auto">
                        <div className="relative flex-1 md:flex-none">
                            <select 
                                value={sortOption} 
                                onChange={(e) => setSortOption(e.target.value)}
                                className="w-full md:w-48 appearance-none bg-white dark:bg-dark-lighter border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-200 py-2.5 pl-4 pr-10 rounded-xl text-sm font-bold focus:outline-none focus:ring-2 focus:ring-primary/20 cursor-pointer"
                            >
                                <option value="date">Ajout récent</option>
                                <option value="price_asc">Prix croissant</option>
                                <option value="price_desc">Prix décroissant</option>
                                <option value="name">Nom (A-Z)</option>
                            </select>
                            <Filter size={16} className="absolute right-3 top-3 text-gray-400 pointer-events-none"/>
                        </div>
                        <button 
                            onClick={handleClearAll} 
                            disabled={clearing}
                            className="flex items-center gap-2 px-4 py-2.5 bg-red-50 text-red-600 dark:bg-red-900/20 dark:text-red-300 rounded-xl text-sm font-bold hover:bg-red-100 transition whitespace-nowrap disabled:opacity-50"
                        >
                            {clearing ? <Loader size={16} className="animate-spin"/> : <Trash2 size={16}/>}
                            <span className="hidden sm:inline">Tout effacer</span>
                        </button>
                    </div>
                )}
            </div>

            {loading ? (
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
                    {[1,2,3,4,5].map(i => <div key={i} className="h-80 bg-gray-100 dark:bg-gray-800 rounded-2xl animate-pulse"></div>)}
                </div>
            ) : sortedFavorites.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-24 bg-white dark:bg-dark-lighter rounded-3xl border border-gray-100 dark:border-gray-700 border-dashed text-center px-4">
                    <div className="w-20 h-20 bg-pink-50 dark:bg-pink-900/20 rounded-full flex items-center justify-center mb-6 animate-bounce-slow">
                        <Heart size={40} className="text-pink-400" />
                    </div>
                    <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">Votre liste est vide</h3>
                    <p className="text-gray-500 dark:text-gray-400 max-w-md mb-8">
                        Vous n'avez pas encore ajouté de produits à vos favoris. Explorez la boutique et cliquez sur le cœur pour sauvegarder ce qui vous plaît !
                    </p>
                    <Link to="/products" className="bg-primary text-white px-8 py-3 rounded-xl font-bold shadow-lg shadow-purple-200 hover:bg-purple-700 transition transform hover:-translate-y-1 flex items-center gap-2">
                        <ShoppingCart size={18}/> Découvrir des produits
                    </Link>
                </div>
            ) : (
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
                    {sortedFavorites.map(product => (
                        <div key={product.id} className="relative group">
                            <ProductCard product={product} />
                            {/* Overlay suppression rapide sur mobile/desktop */}
                            <button 
                                onClick={(e) => { e.preventDefault(); toggleWishlist(product.id); }}
                                className="absolute top-2 right-2 p-2 bg-white/90 text-red-500 rounded-full shadow-sm hover:bg-red-500 hover:text-white transition z-30 opacity-0 group-hover:opacity-100 focus:opacity-100"
                                title="Retirer des favoris"
                            >
                                <X size={16} />
                            </button>
                        </div>
                    ))}
                </div>
            )}
            
            {sortedFavorites.length > 0 && (
                <div className="mt-12 p-6 bg-blue-50 dark:bg-blue-900/10 rounded-2xl flex items-start gap-4 border border-blue-100 dark:border-blue-900">
                    <AlertCircle className="text-blue-600 shrink-0 mt-1" size={24}/>
                    <div>
                        <h4 className="font-bold text-blue-800 dark:text-blue-300 text-lg mb-1">Astuce MALIBA</h4>
                        <p className="text-blue-600 dark:text-blue-400 text-sm leading-relaxed">
                            Les produits dans vos favoris ne sont pas réservés. Si un article vous plaît vraiment et que le stock est limité, nous vous conseillons de l'ajouter au panier rapidement !
                        </p>
                    </div>
                </div>
            )}
        {showClearFavsConfirm && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
                <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 max-w-sm w-full shadow-2xl">
                    <h3 className="text-base font-semibold text-gray-900 dark:text-white mb-2">Confirmer</h3>
                    <p className="text-sm text-gray-600 dark:text-gray-300 mb-5">
                        Voulez-vous vider tous vos favoris ?
                    </p>
                    <div className="flex gap-3 justify-end">
                        <button onClick={() => setShowClearFavsConfirm(false)}
                            className="px-4 py-2 text-sm rounded-lg border border-gray-300 hover:bg-gray-50 dark:border-gray-600 dark:hover:bg-gray-700">
                            Annuler
                        </button>
                        <button onClick={handleClearAll}
                            className="px-4 py-2 text-sm rounded-lg bg-red-500 text-white hover:bg-red-600">
                            Vider les favoris
                        </button>
                    </div>
                </div>
            </div>
        )}
        </div>
    );
};

// Simple X icon component for internal usage if needed locally, though ProductCard handles the heart toggle.
const X = ({size, className}: {size: number, className?: string}) => (
    <svg 
        xmlns="http://www.w3.org/2000/svg" 
        width={size} 
        height={size} 
        viewBox="0 0 24 24" 
        fill="none" 
        stroke="currentColor" 
        strokeWidth="2" 
        strokeLinecap="round" 
        strokeLinejoin="round" 
        className={className}
    >
        <line x1="18" y1="6" x2="6" y2="18"></line>
        <line x1="6" y1="6" x2="18" y2="18"></line>
    </svg>
);
