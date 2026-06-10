
import React, { useState, useEffect } from 'react';
import { Banknote, Wallet, ArrowUpRight, Loader, TrendingUp, Clock, Tag, List, CheckCircle, Info, Lock, Calendar } from 'lucide-react';
import { supabase } from '../../lib/supabaseClient';
import { useAuth } from '../../contexts/AuthContext';
import { usePlatformConfig } from '../../contexts/PlatformConfigContext';
import { Order } from '../../types';
import { formatCurrency } from '../../components/VendorUI';
import { useNavigate } from 'react-router-dom';

export const VendorFinances: React.FC = () => {
    const { user } = useAuth();
    const navigate = useNavigate();
    const { config: platformConfig } = usePlatformConfig();
    const commissionRate = platformConfig?.merchantCommission ?? 12;
    const minPayout = platformConfig?.minPayout ?? 5000;

    const [orders, setOrders] = useState<Order[]>([]);
    const [loading, setLoading] = useState(true);
    const [period, setPeriod] = useState<'7d' | '30d' | '90d'>('30d');
    const [forecast, setForecast] = useState<{ date: string, amount: number }[]>([]);

    // Config Financière (Source de vérité: Politique Amina)
    const [config, setConfig] = useState({
        hold_days: 7
    });

    const [financials, setFinancials] = useState({
        grossRevenue: 0,
        pendingBalance: 0,
        availableBalance: 0,
        totalCommission: 0 // Commission théorique pour info seulement
    });

    // 1. Charger la Config Officielle
    useEffect(() => {
        const fetchConfig = async () => {
            try {
                const { data, error } = await supabase.from('platform_config').select('*').eq('key', 'payment_rules').maybeSingle();
                if (!error && data) {
                    const rules = data.value || data;
                    setConfig({
                        hold_days: Number(rules.hold_period_days) || 7
                    });
                }
            } catch (e) {
            }
        };
        fetchConfig();
    }, []);

    // 2. Calculer les Soldes (Logique Amina: 100% Brut affiché, Commission au retrait)
    useEffect(() => {
        setOrders([]);
        setFinancials({ grossRevenue: 0, pendingBalance: 0, availableBalance: 0, totalCommission: 0 });
        if (!user) return;

        const fetchFinancialData = async () => {
            setLoading(true);
            try {
                const { data: shop } = await supabase.from('shops').select('id').eq('owner_id', user.id).maybeSingle();
                if (!shop) { setLoading(false); return; }

                // Statuts officiels pour le solde (Politique Amina: Uniquement livré)
                const officiallyDelivered = ['delivered', 'completed'];

                // 2. Calculer le solde REEL via la RPC (Source de vérité unique)
                const { data: serverBalance } = await supabase.rpc('get_vendor_balance');
                const availableFinal = Number(serverBalance) || 0;

                const { data: allOrders } = await supabase
                    .from('orders')
                    .select('id, total_amount, status, date, created_at')
                    .eq('shop_id', shop.id)
                    .in('status', ['paid', 'confirmed', 'processing', 'shipped', 'delivered', 'completed']) // On garde tout pour l'historique
                    .order('date', { ascending: false });

                // --- LOGIQUE PENDING (Livré mais < 7 jours) ---
                const now = new Date();
                const holdLimitDate = new Date();
                holdLimitDate.setDate(now.getDate() - config.hold_days);

                let pending = 0;
                let revenuePeriod = 0;
                const forecastMap = new Map<string, number>();

                // Filtre Période pour les stats
                let startPeriod = new Date();
                if (period === '7d') startPeriod.setDate(now.getDate() - 7);
                else if (period === '30d') startPeriod.setDate(now.getDate() - 30);
                else if (period === '90d') startPeriod.setDate(now.getDate() - 90);
                startPeriod.setHours(0, 0, 0, 0);

                (allOrders || []).forEach((o: any) => {
                    const txDate = new Date(o.date || o.created_at);
                    const amount = o.total_amount || 0;

                    // 1. Calcul du Solde En Attente (Livré mais dans le délai de 7j)
                    if (officiallyDelivered.includes(o.status) && txDate > holdLimitDate) {
                        pending += amount;

                        const unlockDate = new Date(txDate);
                        unlockDate.setDate(unlockDate.getDate() + config.hold_days);
                        const dateKey = unlockDate.toLocaleDateString('fr-FR');
                        forecastMap.set(dateKey, (forecastMap.get(dateKey) || 0) + amount);
                    }

                    // 2. Stats Période (Toutes ventes validées)
                    if (txDate >= startPeriod) {
                        revenuePeriod += amount;
                    }
                });

                setFinancials({
                    pendingBalance: pending,
                    availableBalance: availableFinal,
                    grossRevenue: revenuePeriod,
                    totalCommission: revenuePeriod * (commissionRate / 100)
                });

                // Convertir la map de prévision en tableau trié
                const forecastArray = Array.from(forecastMap.entries())
                    .map(([date, amount]) => ({ date, amount }))
                    .sort((a, b) => {
                        const [d1, m1, y1] = a.date.split('/').map(Number);
                        const [d2, m2, y2] = b.date.split('/').map(Number);
                        return new Date(y1, m1 - 1, d1).getTime() - new Date(y2, m2 - 1, d2).getTime();
                    })
                    .slice(0, 5);

                setForecast(forecastArray);
                setOrders(allOrders as unknown);

            } catch (e) {
                console.error(e);
            } finally {
                setLoading(false);
            }
        };

        fetchFinancialData();
    }, [user, period, config.hold_days, commissionRate]);

    return (
        <div className="space-y-8 pb-24 animate-fade-in">

            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <h1 className="text-2xl font-bold dark:text-white flex items-center gap-2"><Banknote className="text-primary" /> Finances & Revenus</h1>
                    <p className="text-sm text-gray-500 dark:text-gray-400">Transparence totale selon la politique de paiement ({config.hold_days} jours).</p>
                </div>
                <div className="flex flex-wrap items-center gap-2 bg-white dark:bg-dark-lighter p-1 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm">
                    {(['7d', '30d', '90d'] as const).map(p => (<button key={p} onClick={() => setPeriod(p)} className={`px-4 py-2 rounded-lg text-xs font-bold transition ${period === p ? 'bg-primary text-white shadow-md' : 'text-gray-500 hover:bg-gray-50 dark:hover:bg-gray-800 dark:text-gray-300'}`}> {p === '7d' ? 'Semaine' : p === '30d' ? 'Mois' : 'Trimestre'} </button>))}
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {/* CHIFFRE D'AFFAIRES (PÉRIODE) */}
                <div className="bg-white dark:bg-dark-lighter p-6 rounded-2xl border border-blue-100 dark:border-blue-900 shadow-sm relative overflow-hidden group">
                    <div className="p-3 bg-blue-50 text-blue-600 rounded-xl w-fit mb-3"><TrendingUp size={24} /></div>
                    <p className="text-gray-500 text-xs font-bold uppercase mb-1">Chiffre d'Affaires ({period === '7d' ? 'Semaine' : period === '30d' ? 'Mois' : '90 jours'})</p>
                    <h3 className="text-2xl font-bold dark:text-white">{loading ? '...' : formatCurrency(financials.grossRevenue)}</h3>
                    <p className="text-[10px] text-gray-400 mt-2 italic">Total des ventes validées sur la période</p>
                </div>

                {/* SOLDE DISPONIBLE (L'ARGENT DES PRODUITS LIVRÉS) */}
                <div className="bg-gradient-to-br from-green-600 to-emerald-800 rounded-2xl p-6 text-white shadow-xl shadow-green-900/20 relative overflow-hidden group">
                    <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:scale-110 transition duration-500"><Wallet size={64} /></div>
                    <p className="text-green-100 text-[10px] font-black uppercase tracking-widest mb-2 flex items-center gap-1">
                        <CheckCircle size={12} /> Solde Retirable (Livraisons Débloquées)
                    </p>
                    <h3 className="text-3xl font-bold mb-4">{loading ? <Loader className="animate-spin" /> : formatCurrency(financials.availableBalance)}</h3>

                    {financials.availableBalance >= minPayout ? (
                        <button
                            onClick={() => navigate('/dashboard/vendor/withdrawals')}
                            className="bg-white text-green-700 px-4 py-2 rounded-lg text-[10px] font-black uppercase tracking-widest shadow-sm hover:bg-green-50 transition flex items-center gap-1 w-fit group/btn"
                        >
                            Retirer le Solde Disponible <ArrowUpRight size={14} className="group-hover/btn:translate-x-0.5 group-hover/btn:-translate-y-0.5 transition-transform" />
                        </button>
                    ) : (
                        <div className="bg-black/20 px-3 py-2 rounded-lg text-[10px] font-medium flex items-center gap-2">
                            <Lock size={12} /> Seuil de {minPayout.toLocaleString('fr-FR')} FCFA requis
                        </div>
                    )}
                </div>

                {/* SOLDE EN ATTENTE */}
                <div className="bg-white dark:bg-dark-lighter p-6 rounded-2xl border border-yellow-200 dark:border-yellow-900/30 shadow-sm relative overflow-hidden">
                    <div className="p-3 bg-yellow-50 text-yellow-600 rounded-xl w-fit mb-3"><Clock size={24} /></div>
                    <p className="text-gray-500 text-xs font-bold uppercase mb-1">En attente ({config.hold_days}j)</p>
                    <h3 className="text-2xl font-bold dark:text-white">{loading ? '...' : formatCurrency(financials.pendingBalance)}</h3>
                    <div className="mt-2 flex items-center gap-1 text-[10px] text-gray-400 bg-gray-50 dark:bg-gray-800 px-2 py-1 rounded w-fit">
                        <Lock size={10} /> Vérification sécurité (Amina)
                    </div>
                </div>

                {/* COMMISSION INFO (RELEVANT FOR CALCULATION) */}
                <div className="bg-white dark:bg-dark-lighter p-6 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm relative overflow-hidden">
                    <div className="p-3 bg-purple-50 text-purple-600 rounded-xl w-fit mb-3"><Tag size={24} /></div>
                    <p className="text-gray-500 text-xs font-bold uppercase mb-1">Commission Prévue</p>
                    <h3 className="text-2xl font-bold dark:text-white">{loading ? '...' : formatCurrency(financials.totalCommission)}</h3>
                    <p className="text-[10px] text-purple-600 mt-2 font-black uppercase italic tracking-tighter">Prélevée au retrait ({commissionRate}%)</p>
                </div>
            </div>

            <div className="grid lg:grid-cols-3 gap-6">
                {/* CALENDRIER DE DÉBLOCAGE */}
                <div className="lg:col-span-1 bg-white dark:bg-dark-lighter p-6 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm">
                    <h4 className="font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                        <Calendar size={18} className="text-primary" /> Prochains Déblocages
                    </h4>
                    {forecast.length > 0 ? (
                        <div className="space-y-3">
                            {forecast.map((item) => (
                                <div key={item.date} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800 rounded-xl border border-gray-100 dark:border-gray-700">
                                    <div className="flex items-center gap-3">
                                        <div className="w-10 h-10 rounded-lg bg-green-100 text-green-600 flex items-center justify-center font-bold text-xs flex-col leading-none">
                                            <span>{item.date.split('/')[0]}</span>
                                            <span className="text-[8px] opacity-70">/ {item.date.split('/')[1]}</span>
                                        </div>
                                        <div>
                                            <p className="text-xs font-bold dark:text-white">Fonds disponibles</p>
                                            <p className="text-[10px] text-gray-500">Auto-déblocage</p>
                                        </div>
                                    </div>
                                    <span className="font-bold text-green-600">{formatCurrency(item.amount)}</span>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="text-center py-8 text-gray-400">
                            <Clock size={32} className="mx-auto mb-2 opacity-50" />
                            <p className="text-xs">Aucun fonds en attente de déblocage.</p>
                        </div>
                    )}
                </div>

                {/* HISTORIQUE TRANSACTIONS */}
                <div className="lg:col-span-2 bg-white dark:bg-dark-lighter rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden">
                    <div className="p-6 border-b border-gray-100 dark:border-gray-700 flex justify-between items-center">
                        <h3 className="font-bold text-lg dark:text-white flex items-center gap-2"><List size={20} /> Dernières Ventes Validées</h3>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm">
                            <thead className="bg-gray-50 dark:bg-gray-800 text-gray-500 font-bold uppercase text-xs border-b border-gray-100 dark:border-gray-700">
                                <tr>
                                    <th className="p-4">Date Vente</th>
                                    <th className="p-4">Statut</th>
                                    <th className="p-4">Disponibilité</th>
                                    <th className="p-4">Montant Brut</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
                                {orders.slice(0, 5).map((tx) => {
                                    const txDate = new Date(tx.date || (tx as unknown).created_at);
                                    const isPending = txDate > new Date(Date.now() - (config.hold_days * 24 * 60 * 60 * 1000));
                                    const unlockDate = new Date(txDate);
                                    unlockDate.setDate(unlockDate.getDate() + config.hold_days);

                                    return (
                                        <tr key={tx.id}>
                                            <td className="p-4 text-gray-600 dark:text-gray-400">{txDate.toLocaleDateString()}</td>
                                            <td className="p-4">
                                                <span className="bg-gray-100 text-gray-700 px-2 py-1 rounded text-[10px] font-bold uppercase">{tx.status}</span>
                                            </td>
                                            <td className="p-4">
                                                {isPending ? (
                                                    <div className="flex flex-col">
                                                        <span className="text-yellow-600 font-bold text-xs flex items-center gap-1"><Lock size={10} /> En attente</span>
                                                        <span className="text-[9px] text-gray-400">Dispo le {unlockDate.toLocaleDateString()}</span>
                                                    </div>
                                                ) : (
                                                    <span className="text-green-600 font-bold text-xs flex items-center gap-1"><CheckCircle size={10} /> Disponible</span>
                                                )}
                                            </td>
                                            <td className="p-4 font-black dark:text-white">{formatCurrency(tx.total_amount)}</td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>

            <div className="bg-blue-50 dark:bg-blue-900/10 p-6 rounded-2xl border border-blue-100 dark:border-blue-900 flex items-start gap-4">
                <Info className="text-blue-600 shrink-0 mt-1" size={24} />
                <div>
                    <h4 className="font-bold text-blue-800 dark:text-blue-300 text-sm uppercase tracking-widest mb-1">Politique de Paiement MALIBA (Modèle "Amina")</h4>
                    <p className="text-xs text-blue-700 dark:text-blue-400 leading-relaxed space-y-1">
                        <span className="block">1. <strong>Délai de sécurité :</strong> Les fonds sont bloqués {config.hold_days} jours après la vente pour gérer les éventuels retours.</span>
                        <span className="block">2. <strong>Seuil de retrait :</strong> Le solde disponible doit atteindre {minPayout.toLocaleString('fr-FR')} FCFA pour débloquer le virement.</span>
                        <span className="block">3. <strong>Commission au retrait :</strong> MALIBA prélève {commissionRate}% uniquement lors de votre demande de virement. Le solde affiché ici est 100% Brut.</span>
                    </p>
                </div>
            </div>
        </div>
    );
};
