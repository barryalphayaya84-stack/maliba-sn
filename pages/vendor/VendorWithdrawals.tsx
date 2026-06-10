
import React, { useState, useEffect } from 'react';
import { 
  Banknote, Calendar, CheckCircle, Clock, AlertCircle, 
  ArrowRight, Loader, Wallet, XCircle, CreditCard, Send, Smartphone, AlertTriangle, Copy, Terminal,
  TrendingUp, ArrowUpRight, History, Plus, Trash2, Edit3, X, ShieldCheck, Lock, Info
} from 'lucide-react';
import { supabase } from '../../lib/supabaseClient';
import { useAuth } from '../../contexts/AuthContext';
import { usePlatformConfig } from '../../contexts/PlatformConfigContext';
import { WithdrawalRequest } from '../types';

const formatCurrency = (amount: number) => amount.toLocaleString('fr-FR') + ' FCFA';

const StatusBadge = ({ status }: { status: string }) => {
  switch (status) {
    case 'pending': return <span className="flex items-center gap-1 bg-yellow-100 text-yellow-700 px-2 py-1 rounded-full text-xs font-bold"><Clock size={12}/> En traitement</span>;
    case 'approved': return <span className="flex items-center gap-1 bg-green-100 text-green-700 px-2 py-1 rounded-full text-xs font-bold"><CheckCircle size={12}/> Payé</span>;
    case 'rejected': return <span className="flex items-center gap-1 bg-red-100 text-red-700 px-2 py-1 rounded-full text-xs font-bold"><XCircle size={12}/> Rejeté</span>;
    default: return <span className="bg-gray-100 text-gray-700 px-2 py-1 rounded-full text-xs font-bold">{status}</span>;
  }
};

interface WithdrawalAccount { id: string; type: 'wave' | 'orange_money' | 'free_money' | 'bank'; number: string; name: string; }

export const VendorWithdrawals: React.FC = () => {
  const { user } = useAuth();
  const { config: platformConfig } = usePlatformConfig();
  const commissionRate = platformConfig?.merchantCommission ?? 12;
  const minPayout = platformConfig?.minPayout ?? 5000;

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [requests, setRequests] = useState<WithdrawalRequest[]>([]);
  const [shopId, setShopId] = useState<string | null>(null);
  const [accounts, setAccounts] = useState<WithdrawalAccount[]>([]);
  
  // Config & Solde
  const [config, setConfig] = useState({ hold_days: 7 });
  const [balance, setBalance] = useState({ available: 0, pending: 0, withdrawn: 0 });

  // UI
  const [amount, setAmount] = useState<string>('');
  const [selectedAccountId, setSelectedAccountId] = useState<string>('');
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [showAccountModal, setShowAccountModal] = useState(false);
  const [newAccount, setNewAccount] = useState<Partial<WithdrawalAccount>>({ type: 'wave', number: '', name: '' });

  useEffect(() => {
    setRequests([]);
    setAccounts([]);
    setBalance({ available: 0, pending: 0, withdrawn: 0 });
    if (!user) return;
    
    // 1. Charger Config (Source de vérité)
    supabase.from('platform_config').select('*').eq('key', 'payment_rules').maybeSingle()
      .then(({data, error}) => {
          if (!error && data) {
              const rules = data.value || data;
              if (rules) {
                  setConfig({
                      hold_days: Number(rules.hold_period_days) || 7
                  });
              }
          }
      });

    fetchData();
  }, [user]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const { data: shop } = await supabase.from('shops').select('id, settings').eq('owner_id', user!.id).maybeSingle();
      if (shop) {
          setShopId(shop.id);
          if (shop.settings?.withdrawal_accounts) setAccounts(shop.settings.withdrawal_accounts);
          
          // --- CALCUL SOLDE DISPONIBLE via la RPC sécurisée ---
          const { data: serverBalance, error: balanceError } = await supabase.rpc('get_vendor_balance');
          if (balanceError) throw balanceError;

          // Pour la partie en attente (commandes delivered de moins de 7 jours)
          const now = new Date();
          const holdDate = new Date();
          holdDate.setDate(now.getDate() - config.hold_days);

          const { data: pendingOrders } = await supabase.from('orders')
              .select('total_amount')
              .eq('shop_id', shop.id)
              .eq('status', 'delivered')
              .gte('created_at', holdDate.toISOString());
          
          const pendingAmount = (pendingOrders || []).reduce((acc, o) => acc + o.total_amount, 0);

          // Pour la partie déjà retirée (somme des demandes approuvées)
          const { data: withdrawals } = await supabase.from('withdrawal_requests')
              .select('amount_net, amount, status')
              .eq('seller_id', user!.id);
          
          const withdrawnTotalNet = (withdrawals || []).filter((w:any) => w.status === 'approved').reduce((acc, w) => acc + (w.amount_net || w.amount || 0), 0);
          
          setBalance({
              available: Number(serverBalance) || 0,
              pending: pendingAmount,
              withdrawn: withdrawnTotalNet
          });
      }

      const { data: reqs } = await supabase.from('withdrawal_requests').select('*').eq('seller_id', user!.id).order('requested_at', { ascending: false });
      if (reqs) setRequests(reqs as unknown);

    } catch (e) { console.error(e); } finally { setLoading(false); }
  };

  const handleOpenConfirm = (e: React.FormEvent) => {
      e.preventDefault();
      const numAmount = parseFloat(amount);
      
      // Règle Seuil Min (Strict)
      if (isNaN(numAmount) || numAmount < minPayout) {
          showToast(`Le montant minimum de retrait est de ${minPayout.toLocaleString('fr-FR')} FCFA.`);
          return;
      }
      // Règle Solde Dispo
      if (numAmount > balance.available) {
          showToast(`Solde insuffisant. Disponible : ${formatCurrency(balance.available)}`);
          return;
      }
      if (!selectedAccountId) {
          showToast("Veuillez sélectionner un compte de réception.");
          return;
      }
      setShowConfirmModal(true);
  };

  const confirmWithdrawal = async () => {
      setSubmitting(true);
      const numAmount = parseFloat(amount); // Montant BRUT demandé
      const account = accounts.find(a => a.id === selectedAccountId);
      const paymentDetails = {
          type: account?.type || 'wave',
          name: account?.name || '',
          number: account?.number || ''
      };

      try {
          const { data, error } = await supabase.rpc('request_withdrawal', {
              p_amount: numAmount,
              p_payment_method: account?.type || 'wave',
              p_payment_details: paymentDetails
          });

          if (error) throw error;
          
          if (data && !data.success) {
              throw new Error(data.message || "Erreur lors de la demande de retrait.");
          }
          
          showToast("Demande envoyée !");
          setShowConfirmModal(false);
          setAmount('');
          fetchData();
      } catch (e: any) {
          showToast("Erreur : " + e.message);
      } finally {
          setSubmitting(false);
      }
  };

  const handleSaveAccount = async () => {
      if (!shopId || !newAccount.number) return;
      const updated = [...accounts, { ...newAccount, id: Date.now().toString() }];
      const { data: s } = await supabase.from('shops').select('settings').eq('id', shopId).eq('owner_id', user!.id).single();
      await supabase.from('shops').update({ settings: { ...s?.settings, withdrawal_accounts: updated } }).eq('id', shopId).eq('owner_id', user!.id);
      setAccounts(updated as unknown);
      setShowAccountModal(false);
  };

  const showToast = (msg: string, _type = 'success') => {
    const el = document.createElement('div');
    el.style.cssText = 'position:fixed;bottom:1rem;right:1rem;z-index:9999;padding:.75rem 1rem;border-radius:.75rem;background:#22c55e;color:white;font-size:.875rem;box-shadow:0 4px 6px rgba(0,0,0,.15)';
    el.textContent = msg;
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 3000);
  };
  return (
    <div className="space-y-8 pb-24 animate-fade-in max-w-5xl mx-auto">
      <div className="flex justify-between items-center">
        <div>
            <h1 className="text-2xl font-black dark:text-white flex items-center gap-2"><Wallet className="text-primary"/> Mes Retraits</h1>
            <p className="text-sm text-gray-500">Demandez vos paiements (Seuil min. {minPayout.toLocaleString('fr-FR')} FCFA).</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* BALANCE CARD */}
          <div className="bg-gradient-to-br from-gray-900 to-black rounded-[2.5rem] p-8 text-white shadow-2xl relative overflow-hidden flex flex-col justify-between h-80">
              <div className="absolute top-0 right-0 p-8 opacity-10"><Banknote size={120}/></div>
              <div className="relative z-10">
                  <div className="flex items-center gap-2 mb-2">
                      <div className={`w-3 h-3 rounded-full ${balance.available >= minPayout ? 'bg-green-500 animate-pulse' : 'bg-red-500'}`}></div>
                      <p className="text-gray-400 text-xs font-bold uppercase tracking-widest">Solde Disponible (Brut)</p>
                  </div>
                  <h3 className="text-5xl font-black tracking-tighter mb-1">{formatCurrency(balance.available)}</h3>
                  {balance.available < minPayout && (
                      <p className="text-xs text-red-400 font-bold bg-red-900/30 px-2 py-1 rounded w-fit">Seuil {minPayout.toLocaleString('fr-FR')} FCFA non atteint</p>
                  )}
              </div>

              <div className="relative z-10 grid grid-cols-2 gap-4 mt-auto">
                  <div className="bg-white/10 p-3 rounded-2xl backdrop-blur-md">
                      <p className="text-[10px] text-gray-400 uppercase font-bold mb-1 flex items-center gap-1"><Lock size={10}/> En attente ({config.hold_days}j)</p>
                      <p className="font-bold text-yellow-400">{formatCurrency(balance.pending)}</p>
                  </div>
                  <div className="bg-white/10 p-3 rounded-2xl backdrop-blur-md">
                      <p className="text-[10px] text-gray-400 uppercase font-bold mb-1">Total Reçu (Net)</p>
                      <p className="font-bold text-green-400">{formatCurrency(balance.withdrawn)}</p>
                  </div>
              </div>
          </div>

          {/* REQUEST FORM */}
          <div className="bg-white dark:bg-dark-lighter p-8 rounded-[2.5rem] border border-gray-100 dark:border-gray-700 shadow-sm flex flex-col justify-center">
              <form onSubmit={handleOpenConfirm} className="space-y-6">
                  <div>
                      <label className="text-xs font-black text-gray-400 uppercase tracking-widest ml-1 mb-2 block">Montant à retirer (Brut)</label>
                      <div className="relative">
                          <input 
                              type="number" 
                              value={amount} 
                              onChange={e => setAmount(e.target.value)} 
                              className="w-full bg-gray-50 dark:bg-gray-800 border-none rounded-2xl px-6 py-4 text-xl font-black outline-none focus:ring-2 focus:ring-primary dark:text-white"
                              placeholder="0"
                          />
                          <span className="absolute right-6 top-1/2 -translate-y-1/2 font-black text-gray-400">FCFA</span>
                      </div>
                      <p className={`text-[10px] mt-2 font-bold ${balance.available < minPayout ? 'text-red-500' : 'text-gray-400'}`}>
                          Minimum requis : {minPayout.toLocaleString('fr-FR')} FCFA
                      </p>
                  </div>

                  <div>
                      <div className="flex justify-between items-center mb-2">
                          <label className="text-xs font-black text-gray-400 uppercase tracking-widest ml-1">Compte de réception</label>
                          <button type="button" onClick={() => setShowAccountModal(true)} className="text-[10px] font-black text-primary uppercase hover:underline">+ Ajouter</button>
                      </div>
                      <div className="grid grid-cols-1 gap-2 max-h-32 overflow-y-auto no-scrollbar">
                          {accounts.map(acc => (
                              <div key={acc.id} onClick={() => setSelectedAccountId(acc.id)} className={`p-3 rounded-xl border-2 cursor-pointer flex items-center gap-3 transition-all ${selectedAccountId === acc.id ? 'border-primary bg-primary/5' : 'border-gray-100 dark:border-gray-800 hover:border-gray-300'}`}>
                                  <div className={`w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold ${acc.type === 'orange_money' ? 'bg-orange-500' : 'bg-blue-500'}`}>{acc.type === 'orange_money' ? 'OM' : 'WV'}</div>
                                  <div className="flex-1"><p className="text-xs font-bold dark:text-white">{acc.name}</p><p className="text-[10px] text-gray-500">{acc.number}</p></div>
                                  {selectedAccountId === acc.id && <CheckCircle size={16} className="text-primary"/>}
                              </div>
                          ))}
                          {accounts.length === 0 && <div className="text-center p-4 text-xs text-gray-400 italic bg-gray-50 rounded-xl">Aucun compte enregistré.</div>}
                      </div>
                  </div>

                  <button 
                      type="submit" 
                      disabled={submitting || balance.available < minPayout} 
                      className="w-full bg-primary text-white py-4 rounded-2xl font-black uppercase text-xs tracking-[0.2em] shadow-xl hover:brightness-110 transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                  >
                      {submitting ? <Loader className="animate-spin" size={18}/> : <Send size={18}/>} Demander le virement
                  </button>
              </form>
          </div>
      </div>

      {/* MODAL DE TRANSPARENCE (POLITIQUE AMINA) */}
      {showConfirmModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in">
              <div className="bg-white dark:bg-dark-lighter w-full max-w-sm rounded-[2.5rem] p-8 shadow-2xl relative">
                  <button onClick={() => setShowConfirmModal(false)} className="absolute top-6 right-6 p-2 bg-gray-100 rounded-full hover:bg-gray-200"><X size={20}/></button>
                  
                  <div className="text-center mb-8">
                      <div className="w-20 h-20 bg-primary/10 text-primary rounded-full flex items-center justify-center mx-auto mb-4"><ShieldCheck size={40}/></div>
                      <h3 className="text-xl font-black uppercase italic tracking-tighter dark:text-white">Récapitulatif</h3>
                      <p className="text-xs text-gray-500 font-bold mt-1">Acceptation des conditions de retrait</p>
                  </div>

                  <div className="space-y-4 bg-gray-50 dark:bg-gray-800 p-6 rounded-3xl border border-gray-100 dark:border-gray-700 mb-8">
                      <div className="flex justify-between items-center text-sm">
                          <span className="text-gray-500 font-medium">Montant Brut</span>
                          <span className="font-bold dark:text-white">{formatCurrency(parseFloat(amount))}</span>
                      </div>
                      <div className="flex justify-between items-center text-sm">
                          <span className="text-gray-500 font-medium flex items-center gap-1">Commission MALIBA ({commissionRate}%) <Info size={12}/></span>
                          <span className="font-bold text-red-500">-{formatCurrency(parseFloat(amount) * (commissionRate / 100))}</span>
                      </div>
                      <div className="border-t border-gray-200 dark:border-gray-600 pt-3 flex justify-between items-center">
                          <span className="font-black text-gray-900 dark:text-white uppercase text-xs tracking-widest">Net versé</span>
                          <span className="font-black text-xl text-primary">{formatCurrency(parseFloat(amount) * (1 - commissionRate/100))}</span>
                      </div>
                  </div>

                  <button onClick={confirmWithdrawal} disabled={submitting} className="w-full bg-green-600 text-white py-4 rounded-2xl font-black uppercase text-xs tracking-widest shadow-xl hover:bg-green-700 transition flex items-center justify-center gap-2">
                      {submitting ? <Loader className="animate-spin" size={18}/> : <CheckCircle size={18}/>} Confirmer le retrait
                  </button>
                  <p className="text-center text-[9px] text-gray-400 mt-4 px-2 leading-tight">En confirmant, vous acceptez les CGU de MALIBA concernant les frais de commission.</p>
              </div>
          </div>
      )}

      {/* ACCOUNT MODAL */}
      {showAccountModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
              <div className="bg-white p-6 rounded-2xl w-full max-w-xs">
                  <h3 className="font-bold mb-4">Nouveau Compte</h3>
                  <div className="space-y-3">
                      <select className="w-full p-2 border rounded" onChange={e => setNewAccount({...newAccount, type: e.target.value as unknown})} value={newAccount.type}><option value="wave">Wave</option><option value="orange_money">Orange Money</option></select>
                      <input placeholder="Nom (Ex: Mon Wave)" className="w-full p-2 border rounded" onChange={e => setNewAccount({...newAccount, name: e.target.value})} />
                      <input placeholder="Numéro (+221...)" className="w-full p-2 border rounded" onChange={e => setNewAccount({...newAccount, number: e.target.value})} />
                      <button onClick={handleSaveAccount} className="w-full bg-primary text-white py-2 rounded font-bold">Enregistrer</button>
                      <button onClick={() => setShowAccountModal(false)} className="w-full py-2 text-gray-500 text-sm">Annuler</button>
                  </div>
              </div>
          </div>
      )}

      {/* HISTORY TABLE */}
      <div className="bg-white dark:bg-dark-lighter rounded-[2rem] border border-gray-100 dark:border-gray-700 overflow-hidden shadow-sm">
          <div className="p-6 border-b border-gray-100 dark:border-gray-700"><h3 className="font-bold dark:text-white flex items-center gap-2"><History size={20}/> Historique</h3></div>
          <table className="w-full text-left text-sm">
              <thead className="bg-gray-50 dark:bg-gray-800 text-gray-500 font-black uppercase text-[10px] tracking-widest">
                  <tr><th className="p-4">Date</th><th className="p-4">Montant Brut</th><th className="p-4">Commission</th><th className="p-4">Net Reçu</th><th className="p-4">Statut</th></tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
                  {requests.map(r => (
                      <tr key={r.id}>
                          <td className="p-4 text-gray-500 text-xs">{new Date(r.requested_at).toLocaleDateString()}</td>
                          <td className="p-4 font-bold dark:text-white">{formatCurrency(r.amount_gross || r.amount)}</td>
                          <td className="p-4 text-red-500 text-xs font-bold">-{formatCurrency(r.commission_amount || 0)}</td>
                          <td className="p-4 font-black text-primary">{formatCurrency(r.amount_net || r.amount)}</td>
                          <td className="p-4"><StatusBadge status={r.status}/></td>
                      </tr>
                  ))}
              </tbody>
          </table>
      </div>
    </div>
  );
};
