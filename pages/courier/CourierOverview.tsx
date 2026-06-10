
import React, { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabaseClient';
import { useAuth } from '../../contexts/AuthContext';
import { Bike, Navigation, CheckCircle, Package, MapPin, Power, History, TrendingUp, ShoppingBag, AlertTriangle, Loader } from 'lucide-react';
import { Link } from 'react-router-dom';

export const CourierOverview: React.FC = () => {
    const { user } = useAuth();
    const [stats, setStats] = useState({ available: 0, myActive: 0, myCompleted: 0, earnings: 0 });
    const [courierStatus, setCourierStatus] = useState(false);
    const [loading, setLoading] = useState(true);
    const [shopName, setShopName] = useState('');
    const [missingInfo, setMissingInfo] = useState(false);

  const showToast = (msg: string, _type = 'success') => {
    const el = document.createElement('div');
    el.style.cssText = 'position:fixed;bottom:1rem;right:1rem;z-index:9999;padding:.75rem 1rem;border-radius:.75rem;background:#22c55e;color:white;font-size:.875rem;box-shadow:0 4px 6px rgba(0,0,0,.15)';
    el.textContent = msg;
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 3000);
  };
    useEffect(() => {
        if (!user) return;
        fetchData();

        const sub = supabase.channel('courier_overview_counter')
            .on('postgres_changes', { event: '*', schema: 'public', table: 'orders' }, () => {
                fetchData(false); // Refresh sans loader global pour la fluidité
            })
            .subscribe();

        return () => { supabase.removeChannel(sub); };
    }, [user]);

    const fetchData = async (showLoader = true) => {
        if (showLoader) setLoading(true);
        try {
            // 1. Récupération des infos du livreur
            const { data: courierData, error: courierErr } = await supabase
                .from('couriers')
                .select('shop_id, is_online, vehicle_plate, vehicle_type, shops(name)')
                .eq('id', user?.id)
                .single();

            if (courierErr || !courierData) throw courierErr;

            setCourierStatus(courierData.is_online);
            setShopName((courierData.shops as unknown)?.name || 'Boutique');
            
            if (!courierData.vehicle_plate || !courierData.vehicle_type) {
                setMissingInfo(true);
            }

            if (courierData.shop_id) {
                const shopId = courierData.shop_id;

                // 2. PARALLÉLISATION DES COMPTEURS (Gain de temps massif)
                const [availableRes, activeRes, completedRes] = await Promise.all([
                    // Disponibles
                    supabase.from('orders')
                        .select('id', { count: 'exact', head: true })
                        .eq('shop_id', shopId)
                        .is('courier_id', null)
                        .in('status', ['pending', 'paid', 'processing']),
                    // Actives
                    supabase.from('orders')
                        .select('id', { count: 'exact', head: true })
                        .eq('courier_id', user?.id)
                        .neq('status', 'delivered')
                        .neq('status', 'completed')
                        .neq('status', 'cancelled'),
                    // Terminées
                    supabase.from('orders')
                        .select('id', { count: 'exact', head: true })
                        .eq('courier_id', user?.id)
                        .in('status', ['delivered', 'completed'])
                ]);

                setStats({
                    available: availableRes.count || 0,
                    myActive: activeRes.count || 0,
                    myCompleted: completedRes.count || 0,
                    earnings: (completedRes.count || 0) * 1500 
                });
            }
        } catch (e) {
            console.error("Erreur fetch courier data", e);
        } finally {
            setLoading(false);
        }
    };

    const toggleStatus = async () => {
        if (missingInfo) {
            showToast("Veuillez compléter votre profil avant de passer en ligne.");
            return;
        }
        const newStatus = !courierStatus;
        setCourierStatus(newStatus);
        // Update asynchrone sans bloquer l'UI
        supabase.from('couriers').update({ is_online: newStatus }).eq('id', user?.id).then();
    };

    if (loading) return (
        <div className="min-h-[80vh] flex flex-col items-center justify-center text-primary gap-4">
            <Loader className="animate-spin" size={40} />
            <p className="text-[10px] font-black uppercase tracking-[0.3em]">Chargement Flotte...</p>
        </div>
    );

    return (
        <div className="space-y-6 pb-24 animate-fade-in max-w-lg mx-auto px-4 pt-4">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-black dark:text-white">Bonjour, {user?.user_metadata?.full_name?.split(' ')[0]}</h1>
                    <p className="text-sm text-gray-500">Flotte: <span className="font-bold text-primary">{shopName}</span></p>
                </div>
                <button 
                    onClick={toggleStatus}
                    className={`flex flex-col items-center justify-center w-16 h-16 rounded-2xl border-4 transition-all shadow-lg transform active:scale-95 ${courierStatus ? 'border-green-500 bg-green-50 text-green-600' : 'border-red-200 bg-red-50 text-red-400'}`}
                >
                    <Power size={24}/>
                    <span className="text-[10px] font-bold uppercase mt-1">{courierStatus ? 'ON' : 'OFF'}</span>
                </button>
            </div>

            {missingInfo && (
                <Link to="/dashboard/courier/profile" className="block bg-red-50 border border-red-200 p-4 rounded-xl flex items-start gap-3">
                    <AlertTriangle className="text-red-500 shrink-0" size={20}/>
                    <div>
                        <p className="text-sm font-bold text-red-800">Profil Incomplet</p>
                        <p className="text-xs text-red-600">Complétez vos infos véhicule pour recevoir des courses.</p>
                    </div>
                </Link>
            )}

            <Link to="/dashboard/courier/missions" className="block bg-gradient-to-r from-blue-600 to-blue-800 text-white p-6 rounded-3xl shadow-xl relative overflow-hidden group">
                <div className="absolute right-0 top-0 p-6 opacity-10 group-hover:scale-110 transition"><ShoppingBag size={80}/></div>
                <div className="relative z-10">
                    <p className="text-blue-200 text-xs font-bold uppercase tracking-wider mb-1">Opportunités</p>
                    <h2 className="text-4xl font-black mb-4">{stats.available}</h2>
                    <div className="inline-flex items-center gap-2 bg-white text-blue-900 px-4 py-2 rounded-xl font-bold text-sm">
                        <Navigation size={16}/> Voir les missions
                    </div>
                </div>
            </Link>

            <div className="bg-white dark:bg-dark-lighter p-5 rounded-3xl shadow-sm border-2 border-primary/10 flex items-center justify-between">
                 <div>
                    <p className="text-gray-500 text-xs font-bold uppercase tracking-wider mb-1">Courses en cours</p>
                    <h3 className="text-3xl font-black text-gray-900 dark:text-white">{stats.myActive}</h3>
                 </div>
                 <div className="w-14 h-14 bg-primary/10 text-primary rounded-full flex items-center justify-center"><Bike size={28}/></div>
            </div>

            <div className="grid grid-cols-2 gap-4">
                <div className="bg-white dark:bg-dark-lighter p-5 rounded-3xl shadow-sm border border-gray-100 dark:border-gray-700">
                    <div className="w-10 h-10 bg-green-100 text-green-600 rounded-full flex items-center justify-center mb-3"><CheckCircle size={20}/></div>
                    <p className="text-xs text-gray-500 font-bold uppercase">Terminées</p>
                    <h3 className="text-2xl font-black dark:text-white">{stats.myCompleted}</h3>
                </div>
                <div className="bg-white dark:bg-dark-lighter p-5 rounded-3xl shadow-sm border border-gray-100 dark:border-gray-700">
                    <div className="w-10 h-10 bg-yellow-100 text-yellow-600 rounded-full flex items-center justify-center mb-3"><TrendingUp size={20}/></div>
                    <p className="text-xs text-gray-500 font-bold uppercase">Gains Est.</p>
                    <h3 className="text-2xl font-black dark:text-white">{stats.earnings.toLocaleString()} F</h3>
                </div>
            </div>
        </div>
    );
};
