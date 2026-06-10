import React, { useState, useEffect } from 'react';
import { X, Star, Upload, Loader, CheckCircle } from 'lucide-react';
import { supabase } from '../lib/supabaseClient';
import { useAuth } from '../contexts/AuthContext';

interface ModalProps {
    isOpen: boolean;
    onClose: () => void;
    order: unknown;
    product: unknown;
    userId: string;
}

export const ReviewModal: React.FC<ModalProps> = ({ isOpen, onClose, order, product, userId }) => {
    const { user } = useAuth();
    const [vendorRating, setVendorRating] = useState(5);
    const [productRating, setProductRating] = useState(5);
    const [comment, setComment] = useState('');
    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState(false);
    const [hasReviewed, setHasReviewed] = useState(false);

  const showToast = (msg: string, _type = 'success') => {
    const el = document.createElement('div');
    el.style.cssText = 'position:fixed;bottom:1rem;right:1rem;z-index:9999;padding:.75rem 1rem;border-radius:.75rem;background:#22c55e;color:white;font-size:.875rem;box-shadow:0 4px 6px rgba(0,0,0,.15)';
    el.textContent = msg;
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 3000);
  };
    useEffect(() => {
        if (isOpen && order && product) {
            checkExistingReview();
        }
    }, [isOpen, order, product]);

    const checkExistingReview = async () => {
        const { data, error } = await supabase
            .from('reviews')
            .select('id')
            .eq('order_id', order.id)
            .eq('product_id', product.id)
            .eq('user_id', userId)
            .single();

        if (data) {
            setHasReviewed(true);
        } else {
            setHasReviewed(false);
            setSuccess(false);
            setVendorRating(5);
            setProductRating(5);
            setComment('');
        }
    };

    if (!isOpen) return null;

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!vendorRating || !productRating) return;
        setLoading(true);

        try {
            const { error } = await supabase.from('reviews').insert({
                user_id: userId,
                user_name: user?.user_metadata?.full_name || "Client Maliba",
                user_avatar: user?.user_metadata?.avatar_url || "",
                shop_id: order.shop_id,
                product_id: product.id,
                order_id: order.id,
                vendor_rating: vendorRating,
                product_rating: productRating,
                rating: productRating, // Backwards compatibility
                comment: comment,
                status: 'approved'
            });

            if (error) {
                if (error.code === '23505') {
                    throw new Error("Vous avez déjà noté ce produit pour cette commande.");
                }
                throw error;
            }
            
            setSuccess(true);
            setTimeout(() => {
                onClose();
            }, 2000);
            
        } catch (err) {
            showToast("Erreur: " + err.message);
        } finally {
            setLoading(false);
        }
    };

    const renderStars = (rating: number, setRating: (val: number) => void) => {
        return (
            <div className="flex gap-1 justify-center">
                {[1, 2, 3, 4, 5].map((star) => (
                    <button 
                        key={star} 
                        type="button"
                        onClick={() => setRating(star)}
                        className={`transition-all transform hover:scale-110 focus:outline-none ${star <= rating ? 'text-orange-400' : 'text-gray-200 dark:text-gray-700'}`}
                    >
                        <Star size={36} fill={star <= rating ? "currentColor" : "none"} strokeWidth={1.5} />
                    </button>
                ))}
            </div>
        );
    };

    return (
        <div className="fixed inset-0 z-[9999] p-4 flex items-center justify-center animate-fade-in touch-none">
            <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={loading ? undefined : onClose}></div>
            <div className="bg-white dark:bg-black rounded-3xl w-full max-w-lg shadow-2xl relative z-10 flex flex-col max-h-[90vh] overflow-hidden border border-gray-100 dark:border-white/10 p-6 md:p-8">
                <button onClick={onClose} className="absolute top-4 right-4 p-2 bg-gray-100 dark:bg-gray-900 rounded-full text-gray-500 hover:text-gray-900 dark:hover:text-white transition">
                    <X size={20} />
                </button>
                
                {success ? (
                    <div className="py-12 flex flex-col items-center justify-center text-center animate-scale-in">
                        <div className="w-20 h-20 bg-green-100 dark:bg-green-900/30 text-green-500 rounded-full flex items-center justify-center mb-6">
                            <CheckCircle size={40} strokeWidth={2.5} />
                        </div>
                        <h2 className="text-2xl font-black text-gray-900 dark:text-white mb-2">Avis publié avec succès !</h2>
                        <p className="text-gray-500 text-sm">Merci beaucoup pour votre contribution. Votre avis aide les autres acheteurs.</p>
                    </div>
                ) : hasReviewed ? (
                     <div className="py-12 flex flex-col items-center justify-center text-center">
                        <div className="w-20 h-20 bg-orange-100 dark:bg-orange-900/30 text-orange-500 rounded-full flex items-center justify-center mb-6">
                            <Star size={40} strokeWidth={2.5} fill="currentColor" />
                        </div>
                        <h2 className="text-2xl font-black text-gray-900 dark:text-white mb-2">Déjà noté !</h2>
                        <p className="text-gray-500 text-sm">Vous avez déjà laissé un avis pour ce produit concernant cette commande.</p>
                        <button type="button" onClick={onClose} className="mt-8 px-8 py-3 bg-gray-100 dark:bg-gray-800 font-bold rounded-xl w-full">Fermer</button>
                    </div>
                ) : (
                    <form onSubmit={handleSubmit} className="flex flex-col h-full overflow-y-auto no-scrollbar">
                        <div className="text-center mb-8">
                            <h2 className="text-2xl font-black text-gray-900 dark:text-white uppercase tracking-tighter">Votre Expérience</h2>
                            <p className="text-sm text-gray-500 mt-2">Partagez votre avis sur votre achat</p>
                        </div>
                        
                        <div className="bg-gray-50 dark:bg-gray-900/50 p-4 rounded-xl flex items-center gap-4 mb-8">
                            <img src={product?.image || 'https://via.placeholder.com/150'} alt={product?.name} className="w-16 h-16 rounded-lg object-cover" />
                            <div>
                                <p className="font-bold text-gray-900 dark:text-white line-clamp-1">{product?.name}</p>
                                <p className="text-xs text-gray-500 uppercase tracking-wider mt-1">Vendeur: {order?.shop_id ? 'Boutique' : 'MALIBA'}</p>
                            </div>
                        </div>

                        <div className="space-y-8">
                            <div className="text-center">
                                <label className="block text-sm font-bold text-gray-900 dark:text-white mb-3 uppercase tracking-wider">Note Vendeur (Livraison & Service)</label>
                                {renderStars(vendorRating, setVendorRating)}
                            </div>
                            
                            <div className="text-center">
                                <label className="block text-sm font-bold text-gray-900 dark:text-white mb-3 uppercase tracking-wider">Note Produit (Qualité)</label>
                                {renderStars(productRating, setProductRating)}
                            </div>

                            <div>
                                <label className="block text-sm font-bold text-gray-900 dark:text-white mb-3 uppercase tracking-wider">Votre Commentaire (Optionnel)</label>
                                <textarea 
                                    className="w-full p-4 bg-gray-50 dark:bg-gray-900 border-none rounded-2xl resize-none h-32 focus:ring-2 focus:ring-primary/20 transition-all text-sm outline-none dark:text-white"
                                    placeholder="Qu'avez-vous pensé de cet article ? La qualité est-elle au rendez-vous ?"
                                    value={comment}
                                    onChange={(e) => setComment(e.target.value)}
                                ></textarea>
                            </div>
                        </div>

                        <div className="mt-8 pt-6 border-t border-gray-100 dark:border-white/5">
                            <button 
                                type="submit" 
                                disabled={loading}
                                className="w-full bg-primary text-white font-black uppercase text-sm tracking-widest py-4 rounded-2xl hover:bg-purple-700 transition flex justify-center items-center gap-2 shadow-xl shadow-primary/20 disabled:opacity-50"
                            >
                                {loading ? <Loader className="animate-spin" size={20} /> : 'Publier mon avis'}
                            </button>
                        </div>
                    </form>
                )}
            </div>
        </div>
    );
};
