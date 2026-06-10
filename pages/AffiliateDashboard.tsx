import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabaseClient';
import { Link, Navigate, Routes, Route, useLocation, useNavigate } from 'react-router-dom';
import { 
  Users, Copy, CheckCircle, TrendingUp, DollarSign, MousePointerClick, 
  RefreshCw, AlertCircle, ShoppingCart, Activity, ArrowUpRight, ArrowDownRight, 
  Wallet, Award, Clock, Link as LinkIcon, Image, Sparkles, Trophy, Menu, X, ArrowLeft,
  QrCode, ExternalLink
} from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area } from 'recharts';
import { QRCodeCanvas } from 'qrcode.react';

// Helper for SEO Slugs
const slugify = (text: string) => {
  return text
    .toString()
    .toLowerCase()
    .trim()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9 -]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
};

export const AffiliateDashboard: React.FC = () => {
  const { user, loading: authLoading } = useAuth();
  const [affiliate, setAffiliate] = useState<unknown>(null);
  const [loading, setLoading] = useState(true);
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    if (!user) return;
    const fetchAffiliate = async () => {
      try {
        // Try searching by user_id first (v2 schema) then by id (v1 schema)
        let { data: aff, error } = await supabase
          .from('affiliates')
          .select('*')
          .eq('user_id', user.id)
          .maybeSingle();

        if (!aff || error) {
          const { data: affById } = await supabase
            .from('affiliates')
            .select('*')
            .eq('id', user.id)
            .maybeSingle();
          if (affById) aff = affById;
        }

        setAffiliate(aff);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchAffiliate();
  }, [user]);

  if (authLoading || loading) return (
    <div className="min-h-screen bg-gray-50 dark:bg-[#030712] flex items-center justify-center">
      <div className="relative">
        <div className="w-16 h-16 border-4 border-[#5B21B6]/30 border-t-[#5B21B6] rounded-full animate-spin"></div>
        <div className="absolute inset-0 flex items-center justify-center">
          <RefreshCw className="text-[#5B21B6] animate-pulse" size={20} />
        </div>
      </div>
    </div>
  );

  if (!user) return <Navigate to="/login" replace />;

  if (!affiliate) {
    return (
      <div className="bg-gray-50 dark:bg-[#030712] min-h-screen text-gray-900 dark:text-gray-300 font-sans pt-32 pb-20">
        <div className="container mx-auto px-4 max-w-2xl text-center">
          <AlertCircle size={60} className="text-[#5B21B6] mx-auto mb-6" />
          <h1 className="text-4xl font-black text-gray-900 dark:text-white uppercase italic tracking-tighter mb-4">
            REJOIGNEZ LE PROGRAMME
          </h1>
          <p className="text-gray-600 dark:text-gray-400 mb-8 text-lg">
            Devenez partenaire MALIBA. Créez un revenu passif dès aujourd'hui en rejoignant l'élite des affiliés africains.
          </p>
          <Link to="/devenir-affilie" className="inline-flex items-center justify-center bg-gradient-to-r from-[#5B21B6] to-[#4338CA] hover:scale-105 transform text-white px-8 py-4 rounded-2xl font-bold transition-all duration-300 shadow-xl shadow-indigo-500/20">
            Devenir Affilié MALIBA
          </Link>
        </div>
      </div>
    );
  }

  const navLinks = [
    { name: 'Dashboard', path: '', icon: <TrendingUp size={18} /> },
    { name: 'Liens & Trackers', path: '/links', icon: <LinkIcon size={18} /> },
    { name: 'Kit Marketing', path: '/marketing', icon: <Image size={18} /> },
    { name: 'IA Assistant', path: '/ai', icon: <Sparkles size={18} /> },
    { name: 'Leaderboard', path: '/leaderboard', icon: <Trophy size={18} /> },
  ];

  return (
    <div className="bg-gray-50 dark:bg-[#030712] min-h-screen text-gray-900 dark:text-gray-300 font-sans pb-10 selection:bg-[#5B21B6]/30">
      
      {/* Premium Header */}
      <div className="sticky top-0 z-40 bg-white/90 dark:bg-[#030712]/90 backdrop-blur-2xl border-b border-gray-200 dark:border-white/5 pt-20 pb-0">
        <div className="container mx-auto px-4 max-w-7xl">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-6">
            <div className="flex items-center gap-4">
               <Link to="/" className="w-10 h-10 bg-gray-100 dark:bg-white/5 hover:bg-gray-200 dark:hover:bg-white/10 rounded-xl flex items-center justify-center transition border border-gray-200 dark:border-white/5">
                 <ArrowLeft size={18} className="text-gray-500 dark:text-gray-400" />
               </Link>
               <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="w-6 h-6 rounded-md bg-gradient-to-br from-[#5B21B6] to-[#3B82F6] flex items-center justify-center shadow-lg">
                      <TrendingUp size={12} className="text-white" />
                    </span>
                    <span className="text-[#3B82F6] font-bold tracking-widest text-xs uppercase">Espace Affilié PRO</span>
                  </div>
                  <h1 className="text-2xl md:text-3xl font-black text-gray-900 dark:text-white uppercase tracking-tighter">
                    MALIBA <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#3B82F6] to-[#8B5CF6]">Partner Hub</span>
                  </h1>
               </div>
            </div>

            <div className="hidden md:flex bg-gray-100 dark:bg-white/5 backdrop-blur-md border border-gray-200 dark:border-white/10 p-1 rounded-full shadow-lg dark:shadow-2xl">
              {navLinks.map((link) => {
                 const isActive = link.path === '' ? location.pathname === '/mon-espace-affilie' || location.pathname === '/mon-espace-affilie/' : location.pathname.includes(link.path);
                 return (
                   <Link 
                     key={link.path}
                     to={`/mon-espace-affilie${link.path}`}
                     className={`flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-bold transition-all ${
                       isActive ? 'bg-[#5B21B6] text-white shadow-lg' : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white hover:bg-gray-200 dark:hover:bg-white/5'
                     }`}
                   >
                     {link.icon} {link.name}
                   </Link>
                 )
              })}
            </div>

            {/* Mobile Menu Toggle */}
            <div className="md:hidden absolute right-4 top-24">
              <button 
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="w-10 h-10 bg-gray-200 dark:bg-white/10 rounded-lg flex items-center justify-center text-gray-900 dark:text-white"
              >
                {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
              </button>
            </div>
          </div>

          {/* Mobile Menu Dropdown */}
          {mobileMenuOpen && (
            <div className="md:hidden bg-white/90 dark:bg-[#111827]/90 backdrop-blur-xl border border-gray-200 dark:border-white/10 rounded-2xl mb-6 p-2 space-y-1">
               {navLinks.map((link) => {
                 const isActive = link.path === '' ? location.pathname === '/mon-espace-affilie' || location.pathname === '/mon-espace-affilie/' : location.pathname.includes(link.path);
                 return (
                   <Link 
                     key={link.path}
                     to={`/mon-espace-affilie${link.path}`}
                     onClick={() => setMobileMenuOpen(false)}
                     className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold transition-all ${
                       isActive ? 'bg-[#5B21B6] text-white' : 'text-gray-600 dark:text-gray-400'
                     }`}
                   >
                     {link.icon} {link.name}
                   </Link>
                 )
              })}
            </div>
          )}
        </div>
      </div>

      <div className="container mx-auto px-4 max-w-7xl mt-8">
        {/* Verification Alert */}
        {affiliate.status === 'pending' && (
          <div className="bg-amber-500/10 border border-amber-500/20 rounded-2xl p-4 flex gap-4 items-start shadow-xl mb-8 animate-fade-in">
            <AlertCircle className="text-amber-500 shrink-0 mt-1" size={24} />
            <div>
              <h3 className="text-white font-bold mb-1">Compte en attente de vérification</h3>
              <p className="text-sm text-amber-500/80">
                Vous pouvez déjà partager votre lien et générer des clics, mais vos paiements seront débloqués une fois votre profil validé par MALIBA.
              </p>
            </div>
          </div>
        )}

        <Routes>
          <Route path="/" element={<AffiliateOverview affiliate={affiliate} />} />
          <Route path="/links" element={<AffiliateLinksGenerator affiliate={affiliate} />} />
          <Route path="/marketing" element={<AffiliateMarketingKit affiliate={affiliate} />} />
          <Route path="/ai" element={<AffiliateAIAssistant affiliate={affiliate} />} />
          <Route path="/leaderboard" element={<AffiliateLeaderboard />} />
          <Route path="*" element={<Navigate to="" replace />} />
        </Routes>
      </div>
    </div>
  );
};

/* ==============================================================================
   PHASE 1: Vue d'Ensemble
   ============================================================================== */
const AffiliateOverview = ({ affiliate }: { affiliate: unknown }) => {
  const [stats, setStats] = useState({ clicks: 0, conversions: 0, totalEarned: 0, pendingBalance: 0, conversionRate: 0, ordersValidated: 0, ordersCancelled: 0 });
  const [recentCommissions, setRecentCommissions] = useState<unknown[]>([]);
  const [chartData, setChartData] = useState<unknown[]>([]);
  const [timeRange, setTimeRange] = useState('week');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    fetchDashboardData();
  }, [timeRange]);

  const fetchDashboardData = async () => {
    try {
      let dateFrom = new Date();
      if (timeRange === 'today') dateFrom.setDate(dateFrom.getDate() - 1);
      else if (timeRange === 'week') dateFrom.setDate(dateFrom.getDate() - 7);
      else if (timeRange === 'month') dateFrom.setMonth(dateFrom.getMonth() - 1);
      const dateIso = dateFrom.toISOString();

      const { data: clicksData, count: clicksCount } = await supabase
        .from('affiliate_clicks')
        .select('created_at', { count: 'exact' })
        .eq('affiliate_id', affiliate.id)
        .gte('created_at', dateIso);

      const { data: commissions } = await supabase
        .from('affiliate_commissions')
        .select('amount:commission_amount, status, created_at')
        .eq('affiliate_id', affiliate.id)
        .gte('created_at', dateIso);

      let totalEarned = 0; let pendingBalance = 0; let validated = 0; let cancelled = 0;

      // Group data for chart
      const chartMap = new Map();
      const days = timeRange === 'today' ? 24 : timeRange === 'week' ? 7 : 30;
      
      for(let i = days - 1; i >= 0; i--) {
        const d = new Date();
        let key = '';
        if(timeRange === 'today') {
           d.setHours(d.getHours() - i);
           key = `${d.getHours()}h`;
        } else {
           d.setDate(d.getDate() - i);
           key = d.toLocaleDateString('fr-FR', {day:'2-digit', month:'short'});
        }
        chartMap.set(key, { name: key, revenus: 0, clics: 0 });
      }

      clicksData?.forEach(click => {
         const d = new Date(click.created_at);
         let key = timeRange === 'today' ? `${d.getHours()}h` : d.toLocaleDateString('fr-FR', {day:'2-digit', month:'short'});
         if(chartMap.has(key)) chartMap.get(key).clics += 1;
      });

      commissions?.forEach(comm => {
        const d = new Date(comm.created_at);
        let key = timeRange === 'today' ? `${d.getHours()}h` : d.toLocaleDateString('fr-FR', {day:'2-digit', month:'short'});
        
        if (comm.status === 'paid' || comm.status === 'approved') { 
            totalEarned += comm.amount || 0; 
            validated++; 
            if(chartMap.has(key)) chartMap.get(key).revenus += (comm.amount || 0);
        }
        if (comm.status === 'pending') { pendingBalance += comm.amount || 0; }
        if (comm.status === 'cancelled' || comm.status === 'rejected') { cancelled++; }
      });

      setChartData(Array.from(chartMap.values()));

      const conversionRate = clicksCount ? ((validated || 0) / clicksCount) * 100 : 0;
      setStats({
        clicks: clicksCount || 0, conversions: validated || 0,
        totalEarned: totalEarned, pendingBalance: pendingBalance,
        conversionRate, ordersValidated: validated, ordersCancelled: cancelled
      });

      const { data: recent } = await supabase.from('affiliate_commissions').select('*, conversion:orders(total_amount)').eq('affiliate_id', affiliate.id).order('created_at', { ascending: false }).limit(5);
      setRecentCommissions(recent || []);
    } catch (error) { console.error(error); }
  };

  const copyLink = () => {
    const link = `https://maliba.sn/?ref=${affiliate.referral_code}`;
    navigator.clipboard.writeText(link);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const formatMoney = (amount: number) => amount.toLocaleString('fr-FR') + ' FCFA';

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Top Banner specific to Dashboard */}
      <div className="bg-gradient-to-r from-indigo-900 to-purple-900 border border-indigo-500/30 rounded-3xl p-6 md:p-8 flex flex-col md:flex-row items-center justify-between gap-6 shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-purple-500/20 rounded-full blur-3xl mix-blend-screen"></div>
        <div className="relative z-10 w-full md:w-auto">
          <h2 className="text-2xl font-black text-white mb-2">Votre tableau de bord</h2>
          <p className="text-indigo-200 text-sm max-w-md">Découvrez vos performances, analysez votre trafic et maximisez vos revenus avec les outils exclusifs MALIBA Affiliate PRO.</p>
        </div>
        <div className="relative z-10 w-full md:w-auto bg-black/40 backdrop-blur-md border border-white/10 p-2 pl-4 rounded-2xl flex items-center justify-between gap-4 shadow-2xl">
          <div className="flex items-center gap-3 overflow-hidden ml-2">
            <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
            <div className="text-white/80 text-sm font-bold tracking-tight truncate max-w-[150px] md:max-w-[250px]">
              {`maliba.sn/?ref=${affiliate?.referral_code}`}
            </div>
          </div>
          <button onClick={copyLink} className="bg-gradient-to-r from-[#5B21B6] to-[#4338CA] hover:brightness-110 text-white px-6 py-3 rounded-xl transition-all shrink-0 flex items-center gap-2 font-bold text-sm shadow-lg">
            {copied ? <><CheckCircle size={16} /> Copié</> : <><Copy size={16} /> Copier</>}
          </button>
        </div>
      </div>

      <div className="flex bg-gray-100 dark:bg-white/5 border border-gray-200 dark:border-white/5 rounded-xl p-1 w-full md:w-max mx-auto md:mx-0">
        <button onClick={() => setTimeRange('today')} className={`flex-1 md:px-6 py-2 rounded-lg text-sm font-bold transition-all ${timeRange === 'today' ? 'bg-[#5B21B6] text-white shadow-lg' : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'}`}>Aujourd'hui</button>
        <button onClick={() => setTimeRange('week')} className={`flex-1 md:px-6 py-2 rounded-lg text-sm font-bold transition-all ${timeRange === 'week' ? 'bg-[#5B21B6] text-white shadow-lg' : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'}`}>Cette Semaine</button>
        <button onClick={() => setTimeRange('month')} className={`flex-1 md:px-6 py-2 rounded-lg text-sm font-bold transition-all ${timeRange === 'month' ? 'bg-[#5B21B6] text-white shadow-lg' : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'}`}>Ce Mois</button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <MetricCard title="Gains Estimés" value={formatMoney(stats.totalEarned)} icon={<DollarSign size={20} />} color="text-[#10B981]" bgColor="bg-[#10B981]/10" trend="+12%" />
        <MetricCard title="Clics Générés" value={stats.clicks.toString()} icon={<MousePointerClick size={20} />} color="text-[#3B82F6]" bgColor="bg-[#3B82F6]/10" trend="+5.4%" />
        <MetricCard title="Ventes Réalisées" value={stats.ordersValidated.toString()} icon={<ShoppingCart size={20} />} color="text-[#8B5CF6]" bgColor="bg-[#8B5CF6]/10" trend="+2.1%" />
        <MetricCard title="Taux de Conversion" value={`${stats.conversionRate.toFixed(2)}%`} icon={<Activity size={20} />} color="text-[#F59E0B]" bgColor="bg-[#F59E0B]/10" trend="-0.5%" negative />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white dark:bg-[#111827]/50 backdrop-blur-xl border border-gray-200 dark:border-white/5 rounded-3xl p-6 shadow-2xl transition-all duration-300 hover:shadow-xl hover:border-indigo-500/30">
          <div className="flex justify-between items-center mb-6">
             <h3 className="text-xl font-bold text-gray-900 dark:text-white flex items-center gap-2"><Activity size={20} className="text-[#3B82F6]"/> Evolution des Performances</h3>
          </div>
          <div className="h-[300px] w-full min-w-0 min-h-0" style={{ minWidth: 0, minHeight: 0 }}>
            {chartData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%" minWidth={1} minHeight={1}>
                <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorRevenus" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#10B981" stopOpacity={0.3}/><stop offset="95%" stopColor="#10B981" stopOpacity={0}/></linearGradient>
                    <linearGradient id="colorClics" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#3B82F6" stopOpacity={0.3}/><stop offset="95%" stopColor="#3B82F6" stopOpacity={0}/></linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                  <XAxis dataKey="name" stroke="rgba(255,255,255,0.2)" fontSize={12} tickMargin={10} axisLine={false} tickLine={false} />
                  <YAxis stroke="rgba(255,255,255,0.2)" fontSize={12} axisLine={false} tickLine={false} tickFormatter={(val) => val > 1000 ? `${(val/1000).toFixed(1)}k` : val} />
                  <Tooltip contentStyle={{ backgroundColor: '#1F2937', borderColor: 'rgba(255,255,255,0.1)', borderRadius: '12px', color: '#fff' }} itemStyle={{ color: '#fff' }} />
                  <Area type="monotone" dataKey="revenus" stroke="#10B981" strokeWidth={3} fillOpacity={1} fill="url(#colorRevenus)" />
                  <Area type="monotone" dataKey="clics" stroke="#3B82F6" strokeWidth={3} fillOpacity={1} fill="url(#colorClics)" />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
                <div className="h-full flex items-center justify-center text-gray-500">Pas de données</div>
            )}
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-gradient-to-br from-[#1E1B4B] to-[#312E81] border border-indigo-500/30 rounded-3xl p-6 shadow-2xl relative overflow-hidden">
             <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/20 rounded-full blur-3xl"></div>
             <h3 className="text-indigo-200 font-bold mb-1 text-sm uppercase tracking-widest flex items-center gap-2"><Wallet size={16}/> Mon Portefeuille</h3>
             <div className={`text-4xl font-black tracking-tighter mb-4 ${stats.pendingBalance > 0 ? 'text-green-400' : 'text-white'}`}>{formatMoney(stats.pendingBalance)}</div>
             <p className="text-sm text-indigo-200/80 mb-6 border-b border-indigo-500/20 pb-6">Solde disponible prêt à être retiré.</p>
             <button onClick={() => showToast("Portail de retrait en cours de maintenance.")} disabled={stats.pendingBalance < 10000} className="w-full bg-white text-indigo-900 font-black py-4 rounded-xl hover:bg-gray-100 transition shadow-xl disabled:opacity-50 disabled:cursor-not-allowed">Retirer mes fonds</button>
          </div>

          <div className="bg-white dark:bg-[#111827]/50 backdrop-blur-xl border border-gray-200 dark:border-white/5 rounded-3xl p-6 flex items-center gap-4 transition-all duration-300 hover:shadow-xl hover:-translate-y-1 hover:border-amber-500/30">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center shadow-lg shadow-orange-500/20 shrink-0"><Award size={32} className="text-white" /></div>
            <div>
              <div className="text-xs text-gray-500 dark:text-gray-400 uppercase font-bold tracking-widest mb-1">Niveau Actuel</div>
              <div className="text-xl font-black text-gray-900 dark:text-white">Affilié GOLD</div>
              <div className="text-xs text-amber-600 dark:text-amber-500 font-medium mt-1">Gagnez 10% de commission</div>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white dark:bg-[#111827]/50 backdrop-blur-xl border border-gray-200 dark:border-white/5 rounded-3xl overflow-hidden shadow-2xl">
        <div className="p-6 border-b border-gray-200 dark:border-white/5 flex justify-between items-center bg-gray-50/50 dark:bg-white/[0.02]">
          <h3 className="text-lg font-bold text-gray-900 dark:text-white flex items-center gap-2"><Clock size={18}/> Historique des Commissions</h3>
          <button className="text-sm text-[#3B82F6] hover:text-[#2563EB] dark:hover:text-white transition font-medium">Voir tout</button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="text-gray-500 text-xs uppercase tracking-widest border-b border-gray-200 dark:border-white/5">
                <th className="p-5 font-bold">Client / Vente</th><th className="p-5 font-bold">Montant Achat</th><th className="p-5 font-bold text-right">Commission Gagniée</th><th className="p-5 font-bold">Statut</th>
              </tr>
            </thead>
            <tbody className="text-sm">
              {recentCommissions.map(comm => (
                <tr key={comm.id} className="border-b border-gray-200 dark:border-white/5 hover:bg-gray-50 dark:hover:bg-white/[0.02] transition-colors group">
                  <td className="p-5"><div className="font-bold text-gray-900 dark:text-white mb-1">Cde #{comm.order_id?.substring(0,6) || "XXX"}</div><div className="text-xs text-gray-500">{new Date(comm.created_at).toLocaleString('fr-FR')}</div></td>
                  <td className="p-5 text-gray-600 dark:text-gray-400 font-medium">{formatMoney(comm.conversion?.total_amount || 0)}</td>
                  <td className="p-5 text-right"><span className={`font-black ${comm.status === 'paid' ? 'text-[#10B981]' : comm.status === 'rejected' ? 'text-red-500' : 'text-amber-500'}`}>+{formatMoney(comm.amount)}</span></td>
                  <td className="p-5"><span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest ${comm.status === 'paid' ? 'bg-green-100 dark:bg-[#10B981]/10 text-green-700 dark:text-[#10B981] border border-green-200 dark:border-[#10B981]/20' : comm.status === 'rejected' ? 'bg-red-100 dark:bg-red-500/10 text-red-700 dark:text-red-500 border border-red-200 dark:border-red-500/20' : 'bg-amber-100 dark:bg-amber-500/10 text-amber-700 dark:text-amber-500 border border-amber-200 dark:border-amber-500/20'}`}>{comm.status === 'paid' ? 'Débloqué' : comm.status === 'rejected' ? 'Annulé' : 'En Attente'}</span></td>
                </tr>
              ))}
              {recentCommissions.length === 0 && (
                <tr><td colSpan={4} className="p-12 text-center text-gray-500"><div className="w-16 h-16 bg-gray-100 dark:bg-white/5 rounded-full flex items-center justify-center mx-auto mb-4"><DollarSign size={24} className="text-gray-400 dark:text-gray-600" /></div><p className="font-medium text-lg text-gray-900 dark:text-white mb-1">Aucune vente enregistrée</p><p className="text-sm">Partagez votre lien pour générer vos premières commissions !</p></td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

/* ==============================================================================
   PHASE 3: Générateur de Liens
   ============================================================================== */
const AffiliateLinksGenerator = ({ affiliate }: { affiliate: unknown }) => {
  const [targetUrl, setTargetUrl] = useState('');
  const [campaignName, setCampaignName] = useState('');
  const [generatedLink, setGeneratedLink] = useState('');
  const [professionalLink, setProfessionalLink] = useState('');
  const [loading, setLoading] = useState(false);
  const [linksHistory, setLinksHistory] = useState<unknown[]>([]);

  useEffect(() => {
    fetchLinks();
  }, []);

  const fetchLinks = async () => {
    try {
      // First attempt with join
      const { data, error } = await supabase
        .from('affiliate_links')
        .select('*, product:public.products(name, slug)')
        .eq('affiliate_id', affiliate.id)
        .order('created_at', { ascending: false });
      
      if (error) {
        // Fallback if joined column doesn't exist
        console.warn("Retrying fetch without join...");
        const { data: minimalData } = await supabase
          .from('affiliate_links')
          .select('*')
          .eq('affiliate_id', affiliate.id)
          .order('created_at', { ascending: false });
        if (minimalData) setLinksHistory(minimalData);
      } else if(data) {
        setLinksHistory(data);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const generateLink = async (e: React.FormEvent) => {
    e.preventDefault();
    if(!targetUrl) return;

    setLoading(true);
    try {
      let finalTarget = targetUrl;
      if (!targetUrl.startsWith('http')) finalTarget = 'https://' + targetUrl;

      // Extract product ID or info if it's a MALIBA URL
      let productId = null;
      let productSlug = '';
      
      // Basic check if it's a product link
      if (finalTarget.includes('/products/') || finalTarget.includes('/product/')) {
        const separator = finalTarget.includes('/products/') ? '/products/' : '/product/';
        const parts = finalTarget.split(separator);
        const idOrSlug = parts[1]?.split('?')[0]?.split('/')[0];
        if (idOrSlug) {
           // Try to find product by ID or Slug
           const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(idOrSlug);
           const { data: product } = await supabase
             .from('products')
             .select('id, name, slug')
             .or(`id.eq.${isUuid ? idOrSlug : '00000000-0000-0000-0000-000000000000'},slug.eq.${idOrSlug}`)
             .maybeSingle();
           
           if (product) {
             productId = product.id;
             productSlug = product.slug || slugify(product.name);
           }
        }
      }

      // Generate a short code
      const shortCode = Math.random().toString(36).substring(2, 8).toUpperCase();
      const campaignSlug = campaignName ? slugify(campaignName) : shortCode;
      
      // Try to insert with all columns
      const insertPayload: unknown = {
        affiliate_id: affiliate.id,
        target_url: finalTarget,
        short_code: shortCode,
        campaign_name: campaignName || null,
        campaign_slug: campaignSlug,
        product_id: productId
      };

      let { data, error } = await supabase.from('affiliate_links').insert([insertPayload]).select().single();

      // If it fails because of missing columns, try minimal insert
      if (error && (error.message.includes('column') || error.code === '42703')) {
        console.warn("New columns missing in DB, falling back to minimal insert...");
        const minimalPayload = {
          affiliate_id: affiliate.id,
          target_url: finalTarget,
          short_code: shortCode,
          campaign_name: campaignName || null
        };
        const fallback = await supabase.from('affiliate_links').insert([minimalPayload]).select().single();
        data = fallback.data;
        error = fallback.error;
      }

      if(data) {
         const affCode = affiliate.referral_code;
         const campaignParam = `&campaign=${campaignSlug}`;
         
         let profUrl = '';
         if (productSlug) {
           profUrl = `https://maliba.sn/product/${productSlug}?ref=${affCode}${campaignParam}`;
         } else {
           profUrl = `https://maliba.sn/shop?ref=${affCode}${campaignParam}`;
         }

         setProfessionalLink(profUrl);
         setGeneratedLink(`${window.location.origin}/?ref=${affCode}&campaign=${shortCode}`);
         fetchLinks();
         setTargetUrl('');
         setCampaignName('');
      } else if (error) {
         console.error(error);
         showToast(`Erreur : ${error.message}. Assurez-vous d'avoir exécuté les scripts SQL de mise à jour.`);
      }
    } catch(err) {
      console.error(err);
      showToast("Une erreur inattendue est survenue.");
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    showToast("Lien professionnel copié ! 🚀");
  };

  return (
    <div className="animate-fade-in space-y-8">
      <div className="bg-gradient-to-r from-indigo-900 to-purple-900 border border-indigo-500/30 rounded-3xl p-6 md:p-8 relative overflow-hidden shadow-2xl">
         <div className="absolute top-0 right-0 w-64 h-64 bg-purple-500/20 rounded-full blur-3xl mix-blend-screen"></div>
         <div className="relative z-10 w-full md:w-2/3">
           <h2 className="text-2xl font-black text-white mb-2 flex items-center gap-2"><LinkIcon size={24} /> Générateur de Liens Pro</h2>
           <p className="text-indigo-200 text-sm">Créez des URLs courtes, professionnelles et optimisées pour le SEO. Vos clients auront confiance et vos ventes augmenteront.</p>
         </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-white dark:bg-[#111827]/50 backdrop-blur-xl border border-gray-200 dark:border-white/5 rounded-3xl p-6 shadow-xl space-y-6">
           <h3 className="text-lg font-bold text-gray-900 dark:text-white uppercase tracking-widest text-xs">Nouveau Lien Affilié</h3>
           <form onSubmit={generateLink} className="space-y-4">
              <div>
                 <label className="block text-xs font-bold text-gray-600 dark:text-gray-400 uppercase tracking-widest mb-2">URL Cible (Ex: Produit ou Boutique)</label>
                 <div className="relative">
                    <LinkIcon className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                    <input 
                      required 
                      value={targetUrl} 
                      onChange={(e) => setTargetUrl(e.target.value)} 
                      placeholder="Collez le lien du produit MALIBA..." 
                      className="w-full bg-gray-50 dark:bg-black/40 border border-gray-200 dark:border-white/10 rounded-xl pl-12 pr-4 py-4 text-gray-900 dark:text-white focus:outline-none focus:border-[#5B21B6] transition"
                    />
                 </div>
              </div>
              <div>
                 <label className="block text-xs font-bold text-gray-600 dark:text-gray-400 uppercase tracking-widest mb-2">Nom de la Campagne</label>
                 <input 
                   value={campaignName} 
                   onChange={(e) => setCampaignName(e.target.value)} 
                   placeholder="Ex: Noel 2024, TikTok, Promo Hiver..." 
                   className="w-full bg-gray-50 dark:bg-black/40 border border-gray-200 dark:border-white/10 rounded-xl px-4 py-4 text-gray-900 dark:text-white focus:outline-none focus:border-[#5B21B6] transition"
                 />
              </div>
              <button 
                type="submit" 
                disabled={loading}
                className="w-full bg-[#5B21B6] hover:bg-[#4338CA] text-white font-black py-4 rounded-xl transition-all shadow-xl shadow-indigo-500/20 disabled:opacity-50"
              >
                 {loading ? <RefreshCw className="animate-spin" size={18} /> : "Générer mon lien professionnel"}
              </button>
           </form>

           {professionalLink && (
             <div className="p-6 bg-gradient-to-br from-indigo-500/5 to-purple-500/5 border border-indigo-500/20 rounded-2xl animate-fade-in space-y-4">
                <div className="flex justify-between items-center">
                   <span className="text-xs font-bold text-indigo-500 uppercase tracking-widest">LIEN GÉNÉRÉ !</span>
                   <button onClick={() => setProfessionalLink('')} className="text-gray-400 hover:text-gray-600 transition"><X size={16}/></button>
                </div>
                
                <div className="flex flex-col md:flex-row gap-6 items-center">
                   <div className="bg-white p-2 rounded-xl shadow-lg shrink-0">
                      <QRCodeCanvas value={professionalLink} size={100} level="H" />
                      <div className="text-[8px] text-center font-bold text-gray-400 mt-1 uppercase tracking-tighter">QR CODE MALIBA</div>
                   </div>
                   
                   <div className="flex-1 space-y-3 w-full">
                      <div className="bg-white dark:bg-black/40 border border-indigo-500/10 rounded-xl p-3 text-sm font-medium text-indigo-600 dark:text-indigo-400 break-all">
                        {professionalLink}
                      </div>
                      <div className="flex gap-2 w-full">
                        <button onClick={() => copyToClipboard(professionalLink)} className="flex-1 bg-[#5B21B6] text-white py-3 rounded-lg font-bold flex items-center justify-center gap-2 transition hover:bg-opacity-90">
                           <Copy size={16}/> Copier
                        </button>
                        <a href={generatedLink} target="_blank" rel="noreferrer" className="p-3 bg-gray-100 dark:bg-white/5 text-gray-600 dark:text-gray-400 rounded-lg hover:bg-gray-200 dark:hover:bg-white/10 transition">
                           <ExternalLink size={18}/>
                        </a>
                      </div>
                   </div>
                </div>
             </div>
           )}
        </div>

        <div className="bg-white dark:bg-[#111827]/50 backdrop-blur-xl border border-gray-200 dark:border-white/5 rounded-3xl p-6 shadow-xl flex flex-col">
           <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-6 uppercase tracking-widest text-xs flex items-center gap-2"><Clock size={16} /> Mes Liens Récents</h3>
           <div className="flex-1 overflow-y-auto max-h-[500px] pr-2 space-y-4 no-scrollbar">
              {linksHistory.length === 0 ? (
                <div className="text-center text-gray-400 dark:text-gray-500 py-12">
                  <div className="w-16 h-16 bg-gray-100 dark:bg-white/5 rounded-full flex items-center justify-center mx-auto mb-4">
                    <LinkIcon className="opacity-30" size={32}/>
                  </div>
                  <p className="text-sm">Aucun lien généré pour le moment.</p>
                </div>
              ) : (
                linksHistory.map((link) => {
                  const productSlug = link.product?.slug || (link.product?.name ? slugify(link.product.name) : '');
                  const currentProfLink = productSlug 
                    ? `https://maliba.sn/product/${productSlug}?ref=${affiliate.referral_code}&campaign=${link.campaign_name ? slugify(link.campaign_name) : link.short_code}`
                    : `https://maliba.sn/?ref=${affiliate.referral_code}&campaign=${link.short_code}`;

                  return (
                    <div key={link.id} className="bg-gray-50 dark:bg-white/5 border border-gray-200 dark:border-white/5 rounded-2xl p-5 hover:border-indigo-500/30 transition-all group relative">
                       <div className="flex justify-between items-start mb-3">
                         <div className="min-w-0 flex-1 pr-4">
                           <div className="font-bold text-gray-900 dark:text-white text-sm truncate mb-1">
                             {link.campaign_name || (link.product?.name || 'Lien standard')}
                           </div>
                           <div className="text-[10px] text-indigo-500 font-bold uppercase tracking-tight truncate">
                             {currentProfLink.replace('https://', '')}
                           </div>
                         </div>
                         <div className="flex gap-1 shrink-0">
                           <button onClick={() => copyToClipboard(currentProfLink)} className="p-2 bg-white dark:bg-white/5 text-gray-400 hover:text-[#5B21B6] rounded-lg border border-gray-100 dark:border-white/5 transition" title="Copier le lien">
                             <Copy size={14}/>
                           </button>
                           <button onClick={() => {
                             // Toggle QR code in history or similar (simplified here)
                             showToast("QR Code disponible dans le générateur principal.");
                           }} className="p-2 bg-white dark:bg-white/5 text-gray-400 hover:text-[#3B82F6] rounded-lg border border-gray-100 dark:border-white/5 transition">
                             <QrCode size={14}/>
                           </button>
                         </div>
                       </div>
                       
                       <div className="flex items-center gap-4 text-[10px] font-bold uppercase tracking-widest pt-3 border-t border-gray-200 dark:border-white/5">
                          <div className="flex items-center gap-1.5 text-blue-500">
                             <MousePointerClick size={12}/> {link.clicks || 0} CLICS
                          </div>
                          <div className="flex items-center gap-1.5 text-green-500">
                             <CheckCircle size={12}/> {link.conversions || 0} VENTES
                          </div>
                          <div className="ml-auto text-gray-400 font-medium">
                            {new Date(link.created_at).toLocaleDateString()}
                          </div>
                       </div>
                    </div>
                  );
                })
              )}
           </div>
        </div>
      </div>
    </div>
  );
};

/* ==============================================================================
   PHASE 4: Kit Marketing
   ============================================================================== */
const AffiliateMarketingKit = ({ affiliate }: { affiliate: unknown }) => {
  const [activeTab, setActiveTab] = useState('images');

  const assets = {
    images: [
      { id: 1, title: 'Promo Flash -50%', category: 'Solde Hiver', url: 'https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?auto=format&fit=crop&q=80&w=600' },
      { id: 2, title: 'Collection Homme 2024', category: 'Mode', url: 'https://images.unsplash.com/photo-1617137984095-74e4e5e3613f?auto=format&fit=crop&q=80&w=600' },
      { id: 3, title: 'Bannière Cosmétiques', category: 'Beauté', url: 'https://images.unsplash.com/photo-1596462502278-27bfdc403348?auto=format&fit=crop&q=80&w=600' },
    ],
    scripts: [
      { id: 1, title: 'Unboxing Produit Tech (TikTok)', hook: '"Je viens de recevoir le gadget le plus sous-coté de l\'année..."', content: "Mettez en avant le design et 3 fonctionnalités clés en moins de 15 sec. Terminez avec un appel à l'action vers votre lien MALIBA en bio." },
      { id: 2, title: 'Story Instagram Beauté', hook: '"Mon secret pour une peau parfaite ce matin ? ✨"', content: "Montrez l'application du produit. Mettez le lien en sticker 'SHOP NOW' avec votre code de réduction implicite." },
    ]
  };

  return (
    <div className="animate-fade-in space-y-8">
      {/* Header */}
      <div className="bg-gradient-to-r from-emerald-900 to-teal-900 border border-emerald-500/30 rounded-3xl p-6 md:p-8 relative overflow-hidden shadow-2xl">
         <div className="absolute top-0 right-0 w-64 h-64 bg-teal-500/20 rounded-full blur-3xl mix-blend-screen"></div>
         <div className="relative z-10 w-full md:w-2/3">
           <h2 className="text-2xl font-black text-white mb-2 flex items-center gap-2"><Image size={24} /> Kit Marketing Exclusif</h2>
           <p className="text-emerald-200 text-sm">Téléchargez nos bannières, vidéos et scripts ultra-performants prêts à poster sur vos réseaux. Conçus par nos experts pour maximiser vos revenus.</p>
         </div>
      </div>

      <div className="flex bg-gray-100 dark:bg-white/5 border border-gray-200 dark:border-white/5 rounded-xl p-1 w-full md:w-max mx-auto md:mx-0">
        <button onClick={() => setActiveTab('images')} className={`flex-1 md:px-6 py-2 rounded-lg text-sm font-bold transition-all ${activeTab === 'images' ? 'bg-[#5B21B6] text-white shadow-lg' : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'}`}>Bannières & Images</button>
        <button onClick={() => setActiveTab('scripts')} className={`flex-1 md:px-6 py-2 rounded-lg text-sm font-bold transition-all ${activeTab === 'scripts' ? 'bg-[#5B21B6] text-white shadow-lg' : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'}`}>Scripts TikTok / Reels</button>
      </div>

      {activeTab === 'images' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-fade-in">
          {assets.images.map(asset => (
             <div key={asset.id} className="bg-white dark:bg-[#111827]/50 backdrop-blur-xl border border-gray-200 dark:border-white/5 rounded-3xl overflow-hidden group shadow-xl hover:border-[#5B21B6]/30 dark:hover:border-white/10 transition-all duration-300 hover:shadow-2xl hover:-translate-y-1">
                <div className="relative h-48 overflow-hidden">
                   <div className="absolute inset-0 bg-gradient-to-t from-gray-900 dark:from-[#111827] to-transparent z-10 opacity-60"></div>
                   <img src={asset.url} alt={asset.title} className="w-full h-full object-cover transition duration-700 group-hover:scale-110" />
                   <div className="absolute top-4 left-4 z-20 px-3 py-1 bg-black/60 backdrop-blur-sm rounded-full text-[10px] font-black text-white uppercase tracking-widest">{asset.category}</div>
                </div>
                <div className="p-5 flex justify-between items-center bg-gray-50/50 dark:bg-white/[0.02]">
                   <div>
                      <h4 className="text-sm font-bold text-gray-900 dark:text-white uppercase tracking-tighter">{asset.title}</h4>
                      <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">1080x1080 HD</p>
                   </div>
                   <button className="p-3 bg-gray-100 dark:bg-white/5 hover:bg-gray-200 dark:hover:bg-white/10 text-gray-900 dark:text-white rounded-xl transition shadow-sm" title="Télécharger">
                      <ArrowDownRight size={18} />
                   </button>
                </div>
             </div>
          ))}
        </div>
      )}

      {activeTab === 'scripts' && (
         <div className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-fade-in">
            {assets.scripts.map(script => (
               <div key={script.id} className="bg-white dark:bg-[#111827]/50 backdrop-blur-xl border border-gray-200 dark:border-white/5 rounded-3xl p-6 shadow-xl hover:border-[#5B21B6]/30 dark:hover:border-white/10 transition-all duration-300 hover:shadow-2xl hover:-translate-y-1 relative overflow-hidden group">
                  <div className="absolute -right-16 -top-16 w-32 h-32 bg-[#5B21B6]/10 dark:bg-[#5B21B6]/20 rounded-full blur-3xl group-hover:bg-[#5B21B6]/20 dark:group-hover:bg-[#5B21B6]/40 transition duration-700"></div>
                  <h4 className="text-lg font-black text-gray-900 dark:text-white uppercase tracking-tighter mb-4 relative z-10">{script.title}</h4>
                  
                  <div className="mb-4 relative z-10">
                     <span className="text-[10px] font-bold text-[#3B82F6] uppercase tracking-widest block mb-1">Hook d'accroche (0-3s)</span>
                     <p className="bg-blue-50 dark:bg-blue-500/10 border border-blue-200 dark:border-blue-500/20 text-blue-700 dark:text-blue-200 text-sm font-bold italic px-4 py-3 rounded-xl">
                       {script.hook}
                     </p>
                  </div>
                  
                  <div className="relative z-10">
                     <span className="text-[10px] font-bold text-gray-500 dark:text-gray-400 uppercase tracking-widest block mb-1">Corps de la vidéo</span>
                     <p className="text-gray-700 dark:text-gray-300 text-sm leading-relaxed p-4 bg-gray-50 dark:bg-white/5 rounded-xl border border-gray-200 dark:border-white/5">
                        {script.content}
                     </p>
                  </div>

                  <button className="mt-6 w-full py-3 bg-gray-100 dark:bg-white/10 hover:bg-gray-200 dark:hover:bg-white/20 text-gray-900 dark:text-white font-bold text-sm uppercase tracking-widest rounded-xl transition flex items-center justify-center gap-2 relative z-10">
                     <Copy size={16}/> Copier le script complet
                  </button>
               </div>
            ))}
         </div>
      )}
    </div>
  );
};

/* ==============================================================================
   PHASE 5: IA Assistant
   ============================================================================== */
const AffiliateAIAssistant = ({ affiliate }: { affiliate: unknown }) => {
  const [productType, setProductType] = useState('');
  const [targetAudience, setTargetAudience] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [result, setResult] = useState('');

  const handleGenerate = (e: React.FormEvent) => {
     e.preventDefault();
     if(!productType || !targetAudience) return;
     
     setIsGenerating(true);
     setResult('');
     
     setTimeout(() => {
        setResult(`**HOOK POUR TIKTOK** 🎣\n"Vous avez ${targetAudience} et vous en avez marre de chercher le bon produit ? J'ai testé ce ${productType} de chez MALIBA et honnêtement... ça change la donne."\n\n**CALL TO ACTION** 🚀\n"Clique on lien dans ma bio pour l'avoir en promo avant la rupture de stock !" \n\n**TAGS RECOMMANDÉS** 🏷️\n#MalibaSN #Astuce${targetAudience.replace(/ /g, '')} #MustHave`);
        setIsGenerating(false);
     }, 2000);
  };

  return (
    <div className="animate-fade-in space-y-8">
      <div className="bg-gradient-to-r from-blue-900 to-indigo-900 border border-blue-500/30 rounded-3xl p-6 md:p-8 relative overflow-hidden shadow-2xl">
         <div className="absolute top-0 right-0 w-64 h-64 bg-blue-500/20 rounded-full blur-3xl mix-blend-screen"></div>
         <div className="relative z-10 w-full md:w-2/3">
           <h2 className="text-2xl font-black text-white mb-2 flex items-center gap-2"><Sparkles size={24} className="text-blue-400" /> MALIBA Affiliate AI</h2>
           <p className="text-blue-200 text-sm">Votre assistant IA personnel pour rédiger des hooks, des descriptions YouTube et des posts Instagram percutants. Maximisez vos conversions avec des mots qui vendent.</p>
         </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
         <div className="bg-white dark:bg-[#111827]/50 backdrop-blur-xl border border-gray-200 dark:border-white/5 rounded-3xl p-6 shadow-xl transition-all duration-300 hover:shadow-2xl relative overflow-hidden">
            <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-6 uppercase tracking-widest text-xs">Générateur de Posts</h3>
            <form onSubmit={handleGenerate} className="space-y-4">
              <div>
                 <label className="block text-xs font-bold text-gray-600 dark:text-gray-400 uppercase tracking-widest mb-2">Que vendez-vous ? (Produit complet)</label>
                 <input 
                   required 
                   value={productType} 
                   onChange={(e) => setProductType(e.target.value)} 
                   placeholder="ex: Montre Connectée X Pro, Savon Noir..." 
                   className="w-full bg-gray-50 dark:bg-black/40 border border-gray-200 dark:border-white/10 rounded-xl px-4 py-3 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-600 focus:outline-none focus:border-blue-500 transition"
                 />
              </div>
              <div>
                 <label className="block text-xs font-bold text-gray-600 dark:text-gray-400 uppercase tracking-widest mb-2">Qui est votre cible ?</label>
                 <input 
                   required
                   value={targetAudience} 
                   onChange={(e) => setTargetAudience(e.target.value)} 
                   placeholder="ex: les femmes de Dakar, les étudiants tech..." 
                   className="w-full bg-gray-50 dark:bg-black/40 border border-gray-200 dark:border-white/10 rounded-xl px-4 py-3 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-600 focus:outline-none focus:border-blue-500 transition"
                 />
              </div>
              <button 
                type="submit" 
                disabled={isGenerating}
                className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:brightness-110 text-white font-black py-4 rounded-xl transition-all flex items-center justify-center gap-2 shadow-xl shadow-blue-500/20 disabled:opacity-50 mt-4 relative overflow-hidden group"
              >
                 <div className="absolute inset-0 w-full h-full bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-[100%] group-hover:translate-x-[100%] transition-transform duration-1000"></div>
                 {isGenerating ? <RefreshCw className="animate-spin text-white" size={18} /> : <Sparkles size={18} />} 
                 {isGenerating ? "Génération en cours..." : "Générer avec l'IA"}
              </button>
            </form>
         </div>

         <div className="bg-white dark:bg-[#111827]/50 backdrop-blur-xl border border-gray-200 dark:border-white/5 rounded-3xl p-6 shadow-xl flex flex-col min-h-[300px] transition-all duration-300 hover:shadow-2xl">
             <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-6 uppercase tracking-widest text-xs flex items-center gap-2">Résultat IA</h3>
             {isGenerating ? (
                <div className="flex-1 flex flex-col items-center justify-center text-gray-500 space-y-4">
                   <div className="w-12 h-12 border-4 border-blue-500/30 border-t-blue-500 rounded-full animate-spin"></div>
                   <p className="text-sm font-bold uppercase tracking-widest animate-pulse">Analyse neuro-marketing en cours...</p>
                </div>
             ) : result ? (
                <div className="flex-1">
                   <div className="bg-gray-50 dark:bg-black/40 p-5 rounded-2xl border border-blue-200 dark:border-blue-500/20 text-blue-900 dark:text-blue-100/90 whitespace-pre-wrap font-medium text-sm leading-relaxed mb-4">
                      {result}
                   </div>
                   <button onClick={() => {
                        navigator.clipboard.writeText(result);
                        showToast("Texte copié !");
                   }} className="w-full py-3 bg-gray-100 dark:bg-white/10 hover:bg-gray-200 dark:hover:bg-white/20 text-gray-900 dark:text-white font-bold text-sm uppercase tracking-widest rounded-xl transition flex items-center justify-center gap-2">
                       <Copy size={16}/> Copier le texte
                   </button>
                </div>
             ) : (
                <div className="flex-1 flex flex-col items-center justify-center text-gray-400 dark:text-gray-600 text-center px-4">
                   <Sparkles size={40} className="opacity-20 mb-3" />
                   <p className="text-sm">Remplissez le formulaire à gauche pour générer un contenu sur-mesure ultra convertissant pour votre prochaine vidéo.</p>
                </div>
             )}
         </div>
      </div>
    </div>
  );
};

/* ==============================================================================
   PHASE 6: Leaderboard
   ============================================================================== */
const AffiliateLeaderboard = () => {
  const [leaders, setLeaders] = useState<unknown[]>([]);
  const [loading, setLoading] = useState(true);
  const [adToast, setAdToast] = useState<{msg:string,type:string}|null>(null);
  const showToast = (msg: string, type = 'success') => { setAdToast({msg, type}); setTimeout(() => setAdToast(null), 3000); };

  useEffect(() => {
    fetchLeaderboard();
  }, []);

  const fetchLeaderboard = async () => {
    try {
      // Pour avoir le leaderboard, on regroupe les commissions 'paid' par affiliate_id
      // Cependant, sans RPC avancée on va simuler en récupérant les top affiliates 
      // classés par 'total_earnings' si cette colonne existe, sinon on le calcule
      const { data, error } = await supabase
        .from('affiliates')
        .select(`
          id,
          total_earnings,
          profiles:user_id ( full_name, avatar_url )
        `)
        .order('total_earnings', { ascending: false })
        .limit(5);

      if (data) {
        setLeaders(data.map((aff, index) => ({
          rank: index + 1,
          // @ts-ignore
          name: aff.profiles?.full_name || "Utilisateur MALIBA",
          amount: aff.total_earnings || 0,
          level: index === 0 ? "Platinum" : index <= 2 ? "Gold" : "Silver",
          avatar: index === 0 ? "👑" : index === 1 ? "🔥" : index === 2 ? "⭐" : "🔹",
          // @ts-ignore
          avatar_url: aff.profiles?.avatar_url
        })));
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="animate-fade-in space-y-8">
      <div className="bg-gradient-to-r from-amber-600 to-orange-700 border border-amber-500/30 rounded-3xl p-6 md:p-8 relative overflow-hidden shadow-2xl">
         <div className="absolute top-0 right-0 w-64 h-64 bg-yellow-500/20 rounded-full blur-3xl mix-blend-screen"></div>
         <div className="relative z-10 w-full md:w-2/3">
           <h2 className="text-2xl font-black text-white mb-2 flex items-center gap-2"><Trophy size={24} className="text-amber-300" /> Le Classement (Top 5)</h2>
           <p className="text-amber-100 text-sm">Découvrez les meilleurs vendeurs affiliés MALIBA du mois. Surpassez-les pour débloquer des bonus exceptionnels et des voyages !</p>
         </div>
      </div>

      <div className="bg-white dark:bg-[#111827]/50 backdrop-blur-xl border border-gray-200 dark:border-white/5 rounded-3xl overflow-hidden shadow-2xl">
         <div className="p-6 border-b border-gray-200 dark:border-white/5 flex justify-between items-center bg-gray-50/50 dark:bg-white/[0.02]">
           <h3 className="text-lg font-bold text-gray-900 dark:text-white flex items-center gap-2">Classement Global</h3>
         </div>
         <div className="p-6 space-y-4">
            {loading ? (
              <div className="flex justify-center p-8">
                <RefreshCw className="animate-spin text-[#5B21B6]" size={24} />
              </div>
            ) : leaders.length === 0 ? (
              <div className="text-center text-gray-400 py-8">Aucun leader pour le moment.</div>
            ) : leaders.map((leader) => (
               <div key={leader.rank} className={`flex items-center justify-between p-4 rounded-2xl border transition-all duration-300 hover:scale-[1.01] hover:shadow-lg ${leader.rank === 1 ? 'bg-amber-50 dark:bg-amber-500/10 border-amber-300 dark:border-amber-500/30 shadow-md shadow-amber-500/10' : leader.rank === 2 ? 'bg-gray-50 dark:bg-gray-300/10 border-gray-300 dark:border-gray-400/30' : leader.rank === 3 ? 'bg-orange-50 dark:bg-orange-800/20 border-orange-300 dark:border-orange-700/30' : 'bg-white dark:bg-black/20 border-gray-100 dark:border-white/5 hover:border-[#5B21B6]/30 dark:hover:border-[#5B21B6]/30'}`}>
                  <div className="flex items-center gap-4">
                     <div className={`w-10 h-10 flex items-center justify-center font-black text-lg rounded-full shadow-sm ${leader.rank === 1 ? 'bg-amber-500 text-white' : leader.rank === 2 ? 'bg-gray-300 text-gray-800' : leader.rank === 3 ? 'bg-orange-700 text-white' : 'bg-gray-100 dark:bg-white/5 text-gray-500'}`}>
                        #{leader.rank}
                     </div>
                     <div className="w-12 h-12 hidden sm:flex items-center justify-center bg-gray-100 dark:bg-white/5 rounded-full overflow-hidden text-2xl border border-gray-200 dark:border-white/10 shrink-0">
                        {leader.avatar_url ? <img src={leader.avatar_url} alt="avatar" className="w-full h-full object-cover"/> : leader.avatar}
                     </div>
                     <div>
                        <h4 className={`font-black uppercase tracking-tighter ${leader.rank <= 3 ? 'text-gray-900 dark:text-white' : 'text-gray-700 dark:text-gray-300'}`}>{leader.name}</h4>
                        <span className={`text-[10px] font-bold uppercase tracking-widest px-2 py-0.5 rounded-full ${leader.level === 'Platinum' ? 'bg-cyan-100 dark:bg-cyan-500/20 text-cyan-600 dark:text-cyan-400' : leader.level === 'Gold' ? 'bg-amber-100 dark:bg-amber-500/20 text-amber-600 dark:text-amber-400' : 'bg-gray-200 dark:bg-gray-500/20 text-gray-600 dark:text-gray-400'}`}>
                           Niveau {leader.level}
                        </span>
                     </div>
                  </div>
                  <div className="text-right">
                     <div className="text-xs text-gray-500 dark:text-gray-400 font-bold uppercase tracking-widest mb-1">Gains estimés</div>
                     <div className={`text-xl font-black ${leader.rank <= 3 ? 'text-green-600 dark:text-green-400' : 'text-gray-800 dark:text-white'}`}>{leader.amount.toLocaleString('fr-FR')} FCFA</div>
                  </div>
               </div>
            ))}
         </div>
      </div>
    </div>
  );
};

const MetricCard = ({ title, value, icon, color, bgColor, trend, negative = false }: unknown) => (
  <div className="bg-white dark:bg-[#111827]/50 backdrop-blur-xl border border-gray-200 dark:border-white/5 rounded-3xl p-6 shadow-xl relative overflow-hidden group hover:border-[#5B21B6]/30 dark:hover:border-white/10 transition-all duration-300 hover:shadow-2xl hover:-translate-y-1">
    <div className="flex justify-between items-start mb-4">
      <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${bgColor} ${color}`}>
        {icon}
      </div>
      <div className={`flex items-center gap-1 text-xs font-bold px-2 py-1 rounded-full ${negative ? 'bg-red-100 dark:bg-red-500/10 text-red-600 dark:text-red-500' : 'bg-green-100 dark:bg-green-500/10 text-green-600 dark:text-green-500'}`}>
        {negative ? <ArrowDownRight size={12} /> : <ArrowUpRight size={12} />}
        {trend}
      </div>
    </div>
    <div className="text-3xl font-black text-gray-900 dark:text-white tracking-tighter mb-1 relative z-10">{value}</div>
    <div className="text-xs font-bold text-gray-500 dark:text-gray-400 tracking-widest uppercase relative z-10">{title}</div>
    <div className={`absolute -bottom-8 -right-8 w-24 h-24 ${bgColor} rounded-full blur-2xl opacity-0 group-hover:opacity-100 transition duration-500`}></div>
    {adToast && (
        <div className={`fixed bottom-4 right-4 z-50 px-4 py-3 rounded-xl text-white text-sm shadow-lg ${adToast.type === 'error' ? 'bg-red-500' : 'bg-green-500'}`}>
            {adToast.msg}
        </div>
    )}
  </div>
);

