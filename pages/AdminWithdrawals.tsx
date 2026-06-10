
import React, { useState, useEffect } from 'react';
import { 
  CheckCircle, XCircle, Clock, Loader, 
  Smartphone, CreditCard, Wallet, Info
} from 'lucide-react';
import { supabase } from '../lib/supabaseClient';
import { useAuth } from '../contexts/AuthContext';
import { WithdrawalRequest } from '../types';
import { logAuditEvent } from '../lib/auditLogger';

const formatCurrency = (amount: number) => amount.toLocaleString('fr-FR') + ' FCFA';

export const AdminWithdrawals: React.FC = () => {
  const { user } = useAuth();
  const [requests, setRequests] = useState<(WithdrawalRequest & { shop_name?: string })[]>([]);
  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] = useState<string | null>(null);
  
  // Action Modal State
  const [actionType, setActionType] = useState<'approve' | 'reject' | null>(null);
  const [selectedReq, setSelectedReq] = useState<(WithdrawalRequest & { shop_name?: string }) | null>(null);
  const [adminComment, setAdminComment] = useState('');

  // Filters
  const [filterStatus, setFilterStatus] = useState('pending');

  const showToast = (msg: string, _type = 'success') => {
    const el = document.createElement('div');
    el.style.cssText = 'position:fixed;bottom:1rem;right:1rem;z-index:9999;padding:.75rem 1rem;border-radius:.75rem;background:#22c55e;color:white;font-size:.875rem;box-shadow:0 4px 6px rgba(0,0,0,.15)';
    el.textContent = msg;
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 3000);
  };
  useEffect(() => {
    fetchRequests();
    
    const sub = supabase.channel('admin_withdrawals')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'withdrawal_requests' }, () => {
        fetchRequests();
      })
      .subscribe();

    return () => { supabase.removeChannel(sub); };
  }, [filterStatus]);

  const fetchRequests = async () => {
    setLoading(true);
    try {
      let query = supabase
        .from('withdrawal_requests')
        .select('*')
        .order('requested_at', { ascending: false });

      if (filterStatus !== 'all') {
        query = query.eq('status', filterStatus);
      }

      const { data, error } = await query;
      if (error) throw error;

      if (data) {
        const sellerIds = [...new Set(data.map((r: unknown) => r.seller_id))];
        const { data: shops } = await supabase.from('shops').select('owner_id, name').in('owner_id', sellerIds);
        
        const enriched = data.map((r: unknown) => {
            const shop = shops?.find((s: unknown) => s.owner_id === r.seller_id);
            return { ...r, shop_name: shop?.name || 'Vendeur inconnu' };
        });
        
        setRequests(enriched);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleActionClick = (req: WithdrawalRequest & { shop_name?: string }, type: 'approve' | 'reject') => {
      setSelectedReq(req);
      setActionType(type);
      setAdminComment('');
  };

  const confirmAction = async () => {
      if (!selectedReq || !actionType) return;
      
      setProcessingId(selectedReq.id);
      try {
          const statusVal: 'approved' | 'rejected' = actionType === 'approve' ? 'approved' : 'rejected';
          const updates = {
              status: statusVal,
              processed_at: new Date().toISOString(),
              admin_comment: adminComment
          };

          const { error } = await supabase
            .from('withdrawal_requests')
            .update(updates)
            .eq('id', selectedReq.id);

          if (error) throw error;
          
          if (user) {
              await logAuditEvent(supabase, user.id, actionType === 'approve' ? 'APPROVE_WITHDRAWAL' : 'REJECT_WITHDRAWAL', 'withdrawal', selectedReq.id, { comment: adminComment, status: statusVal });
          }

          setRequests(prev => prev.map(r => r.id === selectedReq.id ? { ...r, ...updates } : r));
          setActionType(null);
          setSelectedReq(null);

      } catch (err: any) {
          showToast("Erreur: " + err.message, "error");
      } finally {
          setProcessingId(null);
      }
  };

  const totalPending = requests.filter(r => r.status === 'pending').reduce((acc, r) => acc + (r.amount_gross || r.amount), 0);

  return (
    <div className="space-y-6 animate-fade-in pb-20">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold dark:text-white flex items-center gap-2"><Wallet className="text-primary"/> Gestion des Retraits</h1>
          <p className="text-sm text-gray-500">Validez les demandes de virement des vendeurs.</p>
        </div>
        
        <div className="bg-white dark:bg-dark-lighter px-4 py-2 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm flex items-center gap-3">
            <div className="p-2 bg-yellow-100 text-yellow-700 rounded-lg"><Clock size={20}/></div>
            <div>
                <p className="text-xs text-gray-500 uppercase font-bold">Total en attente</p>
                <p className="font-bold text-lg dark:text-white">{formatCurrency(totalPending)}</p>
            </div>
        </div>
      </div>

      <div className="flex gap-2 bg-white dark:bg-dark-lighter p-1 rounded-xl border border-gray-200 dark:border-gray-700 w-fit">
          {['pending', 'approved', 'rejected', 'all'].map(s => (
              <button
                key={s}
                onClick={() => setFilterStatus(s)}
                className={`px-4 py-2 rounded-lg text-xs font-bold capitalize transition ${filterStatus === s ? 'bg-gray-900 text-white dark:bg-white dark:text-black' : 'text-gray-500 hover:bg-gray-50 dark:hover:bg-gray-800'}`}
              >
                  {s === 'all' ? 'Tous' : s === 'pending' ? 'En attente' : s}
              </button>
          ))}
      </div>

      <div className="bg-white dark:bg-dark-lighter rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden">
          {loading ? (
              <div className="p-12 text-center"><Loader className="animate-spin mx-auto text-primary"/></div>
          ) : requests.length === 0 ? (
              <div className="p-12 text-center text-gray-400">Aucune demande trouvée.</div>
          ) : (
              <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                      <thead className="bg-gray-50 dark:bg-gray-800 text-gray-500 font-bold uppercase text-xs">
                          <tr>
                              <th className="p-4">Date</th>
                              <th className="p-4">Vendeur</th>
                              <th className="p-4">Méthode</th>
                              <th className="p-4">Brut</th>
                              <th className="p-4">Commission</th>
                              <th className="p-4">Net à Payer</th>
                              <th className="p-4">Statut</th>
                              <th className="p-4 text-right">Actions</th>
                          </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
                          {requests.map(req => (
                              <tr key={req.id} className="hover:bg-gray-50 dark:hover:bg-gray-800 transition">
                                  <td className="p-4 text-gray-600 dark:text-gray-300">
                                      {new Date(req.requested_at).toLocaleDateString()}
                                      <div className="text-[10px] text-gray-400">{new Date(req.requested_at).toLocaleTimeString([], {hour:'2-digit', minute:'2-digit'})}</div>
                                  </td>
                                  <td className="p-4 font-bold dark:text-white">
                                      {req.shop_name}
                                  </td>
                                  <td className="p-4">
                                      <div className="flex items-center gap-2">
                                          {req.method.includes('orange') ? <Smartphone size={16} className="text-orange-500"/> : 
                                           req.method.includes('wave') ? <Smartphone size={16} className="text-blue-500"/> : 
                                           <CreditCard size={16} className="text-purple-500"/>}
                                          <span className="capitalize">{req.method.replace('_', ' ')}</span>
                                      </div>
                                      {req.comment && (
                                          <div className="text-xs text-gray-500 bg-gray-100 dark:bg-gray-800 p-1.5 rounded mt-1 max-w-[200px] truncate" title={req.comment}>
                                              {req.comment}
                                          </div>
                                      )}
                                  </td>
                                  <td className="p-4 font-medium text-gray-600">
                                      {formatCurrency(req.amount_gross || req.amount)}
                                  </td>
                                  <td className="p-4 text-red-500 font-bold text-xs">
                                      -{formatCurrency(req.commission_amount || 0)}
                                  </td>
                                  <td className="p-4 font-black text-primary text-base">
                                      {formatCurrency(req.amount_net || req.amount)}
                                  </td>
                                  <td className="p-4">
                                      <span className={`px-2 py-1 rounded text-xs font-bold uppercase ${
                                          req.status === 'pending' ? 'bg-yellow-100 text-yellow-700' :
                                          req.status === 'approved' ? 'bg-green-100 text-green-700' :
                                          'bg-red-100 text-red-700'
                                      }`}>
                                          {req.status}
                                      </span>
                                  </td>
                                  <td className="p-4 text-right">
                                      {req.status === 'pending' && (
                                          <div className="flex justify-end gap-2">
                                              <button 
                                                onClick={() => handleActionClick(req, 'approve')}
                                                className="p-2 bg-green-100 text-green-600 rounded-lg hover:bg-green-200 transition"
                                                title="Valider"
                                              >
                                                  <CheckCircle size={18}/>
                                              </button>
                                              <button 
                                                onClick={() => handleActionClick(req, 'reject')}
                                                className="p-2 bg-red-100 text-red-600 rounded-lg hover:bg-red-200 transition"
                                                title="Rejeter"
                                              >
                                                  <XCircle size={18}/>
                                              </button>
                                          </div>
                                      )}
                                      {req.admin_comment && (
                                          <div className="text-xs text-gray-400 mt-1 italic">Note: {req.admin_comment}</div>
                                      )}
                                  </td>
                              </tr>
                          ))}
                      </tbody>
                  </table>
              </div>
          )}
      </div>

      {/* ACTION MODAL */}
      {actionType && selectedReq && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-fade-in">
              <div className="bg-white dark:bg-dark-lighter w-full max-w-md rounded-2xl p-6 shadow-xl">
                  <h3 className={`text-xl font-bold mb-4 flex items-center gap-2 ${actionType === 'approve' ? 'text-green-600' : 'text-red-600'}`}>
                      {actionType === 'approve' ? <CheckCircle/> : <XCircle/>}
                      {actionType === 'approve' ? 'Valider le virement' : 'Rejeter la demande'}
                  </h3>
                  
                  <div className="bg-gray-50 dark:bg-gray-800 p-4 rounded-xl mb-4">
                      <div className="flex justify-between mb-2">
                          <span className="text-sm text-gray-500">Montant Brut</span>
                          <span className="font-bold">{formatCurrency(selectedReq.amount_gross || selectedReq.amount)}</span>
                      </div>
                      <div className="flex justify-between mb-2">
                          <span className="text-sm text-gray-500">Commission</span>
                          <span className="font-bold text-red-500">-{formatCurrency(selectedReq.commission_amount || 0)}</span>
                      </div>
                      <div className="border-t pt-2 mt-2 flex justify-between">
                          <span className="font-black text-gray-900 dark:text-white uppercase text-xs tracking-widest">NET À PAYER</span>
                          <span className="font-black text-xl text-primary">{formatCurrency(selectedReq.amount_net || selectedReq.amount)}</span>
                      </div>
                      <p className="text-xs text-gray-400 mt-2 text-center bg-white dark:bg-dark p-2 rounded border border-gray-100 dark:border-gray-700">
                          {selectedReq.method} • {selectedReq.comment}
                      </p>
                  </div>

                  <div className="mb-6">
                      <label className="block text-xs font-bold text-gray-500 uppercase mb-2">
                          Note pour le vendeur (Optionnel)
                      </label>
                      <textarea 
                          rows={3}
                          className="w-full border border-gray-200 dark:border-gray-600 rounded-xl p-3 bg-white dark:bg-dark text-sm outline-none focus:ring-2 focus:ring-primary dark:text-white"
                          placeholder={actionType === 'reject' ? "Raison du rejet..." : "Référence de transaction..."}
                          value={adminComment}
                          onChange={(e) => setAdminComment(e.target.value)}
                      />
                  </div>

                  <div className="flex gap-3">
                      <button onClick={() => setActionType(null)} className="flex-1 py-3 border border-gray-200 dark:border-gray-600 rounded-xl font-bold text-gray-500 hover:bg-gray-50 dark:hover:bg-gray-800 transition">Annuler</button>
                      <button 
                        onClick={confirmAction} 
                        disabled={processingId === selectedReq.id}
                        className={`flex-1 py-3 rounded-xl font-bold text-white shadow-lg transition flex items-center justify-center gap-2 ${actionType === 'approve' ? 'bg-green-600 hover:bg-green-700' : 'bg-red-600 hover:bg-red-700'}`}
                      >
                          {processingId === selectedReq.id ? <Loader className="animate-spin" size={18}/> : (actionType === 'approve' ? 'Payer & Fermer' : 'Rejeter')}
                      </button>
                  </div>
              </div>
          </div>
      )}
    </div>
  );
};
