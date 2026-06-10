
import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '../../lib/supabaseClient';
import { useAuth } from '../../contexts/AuthContext';
import { MapPin, Phone, CheckCircle, Navigation, Package, ArrowRight, Loader, ShoppingBag, UserPlus, Clock, Bike, AlertCircle, RefreshCw, Key, PhoneCall } from 'lucide-react';
import { Order } from '../../types';

export const CourierMissions: React.FC = () => {
    const { user } = useAuth();
    const [missions, setMissions] = useState<Order[]>([]);
    const [loading, setLoading] = useState(true);
    const [tab, setTab] = useState<'available' | 'active' | 'done'>('available'); 
  const [msToast, setMsToast] = useState<{msg:string,type:string}|null>(null);
  const showToast = (msg: string, type = 'success') => { setMsToast({msg, type}); setTimeout(() => setMsToast(null), 3000); };
    
    const shopIdRef = useRef<string | null>(null);

    useEffect(() => {
        if (!user) return;
        initData();

        const channel = supabase.channel('courier_missions_realtime')
            .on('postgres_changes', { event: '*', schema: 'public', table: 'orders' }, () => {
                fetchMissions(false);
            })
            .subscribe();

        return () => { supabase.removeChannel(channel); };
    }, [user, tab]);

    const initData = async () => {
        setLoading(true);
        try {
            const { data: courierData } = await supabase
                .from('couriers')
                .select('shop_id')
                .eq('id', user?.id)
                .single();

            if (courierData?.shop_id) {
                shopIdRef.current = courierData.shop_id;
                await fetchMissions(false);
            }
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const fetchMissions = async (showLoader = true) => {
        if (!shopIdRef.current) return;
        if (showLoader) setLoading(true);

        try {
            let query = supabase.from('orders')
                .select('id, customer_name, total_amount, date, status, shipping_address, payment_method, delivery_code, delivery_token, items')
                .eq('shop_id', shopIdRef.current);

            if (tab === 'available') {
                query = query.is('courier_id', null).eq('status', 'processing'); 
            } else if (tab === 'active') {
                query = query.eq('courier_id', user?.id).in('status', ['shipped', 'processing']);
            } else if (tab === 'done') {
                query = query.eq('courier_id', user?.id).in('status', ['delivered', 'completed']).limit(15);
            }

            const { data, error } = await query.order('date', { ascending: tab === 'available' });
            if (error) throw error;
            setMissions(data as Order[]);
        } catch (err) {
            console.error("Erreur fetch missions:", err);
        } finally {
            setLoading(false);
        }
    };

    const takeOrder = async (orderId: string) => {
        try {
            // FIX: Génération d'un token et d'un code si inexistants
            const newToken = Date.now().toString(36) + Math.random().toString(36).substr(2);
            const newCode = Math.floor(1000 + Math.random() * 9000).toString();

            const { error, count } = await supabase
                .from('orders')
                .update({ 
                    courier_id: user?.id, 
                    status: 'shipped',
                    delivery_token: newToken,
                    delivery_code: newCode,
                    delivery_step: 'transit'
                })
                .eq('id', orderId)
                .is('courier_id', null)
                .select(); 

            if (error) throw error;
            if (count === 0) {
                showToast("Désolé, un autre livreur a déjà pris cette course !");
            } else {
                setTab('active');
            }
            fetchMissions(false);
        } catch (e) {
            showToast("Erreur réseau lors de l'acceptation.");
        }
    };

    return (
        <div className="space-y-6 pb-24 animate-fade-in max-w-lg mx-auto px-4 pt-4">
            <div className="flex justify-between items-center">
                <h1 className="text-2xl font-black dark:text-white uppercase italic tracking-tighter">Mes Missions</h1>
                <button onClick={() => fetchMissions(true)} className="p-2 bg-white dark:bg-gray-800 rounded-full text-primary shadow-sm border border-gray-100 dark:border-gray-700">
                    <RefreshCw size={18} className={loading ? 'animate-spin' : ''}/>
                </button>
            </div>

            <div className="bg-white dark:bg-dark-lighter p-1 rounded-2xl flex border border-gray-100 dark:border-gray-700 shadow-sm sticky top-2 z-10">
                {(['available', 'active', 'done'] as const).map((t) => (
                    <button 
                        key={t}
                        onClick={() => setTab(t)}
                        className={`flex-1 py-3 rounded-xl text-[10px] font-black uppercase tracking-tighter transition-all ${tab === t ? 'bg-primary text-white shadow-md' : 'text-gray-400 hover:text-gray-600'}`}
                    >
                        {t === 'available' ? 'Dispo' : t === 'active' ? 'À Livrer' : 'Historique'}
                    </button>
                ))}
            </div>

            {loading && missions.length === 0 ? (
                <div className="py-20 text-center flex flex-col items-center gap-3">
                    <Loader className="animate-spin text-primary" size={32}/>
                    <p className="text-[10px] font-black uppercase text-gray-400 tracking-widest">Recherche en cours...</p>
                </div>
            ) : missions.length === 0 ? (
                <div className="text-center py-20 text-gray-400 flex flex-col items-center gap-4">
                    <div className="w-16 h-16 bg-gray-50 dark:bg-gray-800 rounded-full flex items-center justify-center">
                        <ShoppingBag size={32} className="opacity-20"/>
                    </div>
                    <p className="text-xs font-bold uppercase tracking-widest">Aucune mission pour le moment</p>
                </div>
            ) : (
                <div className="space-y-4">
                    {missions.map(order => {
                        const phone = order.shipping_address?.split(',').pop()?.trim();
                        return (
                            <div key={order.id} className="bg-white dark:bg-dark-lighter p-5 rounded-3xl shadow-sm border border-gray-100 dark:border-gray-800 relative animate-fade-in group">
                                <div className="flex justify-between items-start mb-4">
                                    <div>
                                        <div className="flex items-center gap-2">
                                            <span className="text-[9px] font-black bg-gray-100 dark:bg-gray-700 px-2 py-1 rounded text-gray-500 uppercase tracking-widest">#{order.id.slice(0,6).toUpperCase()}</span>
                                            {tab === 'active' && <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>}
                                        </div>
                                        <h3 className="font-black text-lg dark:text-white mt-1 italic tracking-tighter uppercase leading-tight">{order.customer_name}</h3>
                                        <p className="text-[10px] font-bold text-gray-400 uppercase mt-0.5">Paiement déjà reçu (En ligne)</p>
                                    </div>
                                    <div className="text-right">
                                        <p className="font-black text-xl text-primary tracking-tighter">{order.total_amount.toLocaleString()} F</p>
                                    </div>
                                </div>

                                <div className="bg-gray-50 dark:bg-gray-800 p-4 rounded-2xl mb-5 flex items-start gap-3 border border-gray-100 dark:border-gray-700">
                                    <MapPin size={20} className="text-red-500 shrink-0 mt-0.5"/>
                                    <p className="text-sm font-bold dark:text-gray-200 line-clamp-2 leading-snug">{order.shipping_address}</p>
                                </div>

                                {tab === 'available' ? (
                                    <button 
                                        onClick={() => takeOrder(order.id)} 
                                        className="w-full py-5 bg-primary text-white rounded-2xl font-black uppercase text-[11px] tracking-[0.2em] shadow-lg shadow-primary/20 active:scale-95 transition-transform"
                                    >
                                        Accepter la mission
                                    </button>
                                ) : tab === 'active' ? (
                                    <div className="space-y-3">
                                        <div className="grid grid-cols-2 gap-3">
                                            <a 
                                                href={`tel:${phone}`}
                                                className="flex items-center justify-center gap-2 py-4 bg-green-50 dark:bg-green-900/20 text-green-600 rounded-2xl font-black uppercase text-[10px] tracking-widest border border-green-100 dark:border-green-800 transition active:scale-95"
                                            >
                                                <PhoneCall size={18}/> Appeler
                                            </a>
                                            <Link 
                                                to={`/delivery/${order.delivery_token}`}
                                                className="flex items-center justify-center gap-2 py-4 bg-blue-600 text-white rounded-2xl font-black uppercase text-[10px] tracking-widest shadow-lg shadow-blue-200 dark:shadow-none transition active:scale-95"
                                            >
                                                <Key size={18}/> Saisir PIN
                                            </Link>
                                        </div>
                                        <Link 
                                            to={`/delivery/${order.delivery_token}`}
                                            className="w-full py-4 bg-gray-900 dark:bg-white text-white dark:text-black rounded-2xl font-black uppercase text-[10px] tracking-[0.1em] text-center block shadow-lg hover:opacity-90"
                                        >
                                            Gérer toute la livraison
                                        </Link>
                                    </div>
                                ) : (
                                    <div className="flex items-center justify-center gap-2 p-3 bg-gray-50 dark:bg-gray-800 rounded-xl text-green-600 font-black uppercase text-[10px] tracking-widest">
                                        <CheckCircle size={16}/> Course terminée
                                    </div>
                                )}
                            </div>
                        );
                    })}
                </div>
            )}
        {msToast && (
            <div className={`fixed bottom-4 right-4 z-50 px-4 py-3 rounded-xl text-white text-sm shadow-lg ${msToast.type === 'error' ? 'bg-red-500' : 'bg-green-500'}`}>
                {msToast.msg}
            </div>
        )}
        </div>
    );
};
