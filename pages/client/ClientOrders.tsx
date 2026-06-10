
import React, { useState, useEffect, useMemo } from 'react';
import { 
  Package, ShoppingBag, MapPin, Loader, CheckCircle, X, Download, 
  ChevronUp, ChevronDown, AlertCircle, Search, Truck, Clock, RefreshCw, 
  ArrowRight, FileText, Box, AlertTriangle, Key, Star
} from 'lucide-react';
import { supabase } from '../../lib/supabaseClient';
import { useAuth } from '../../contexts/AuthContext';
import { Order } from '../../types';
import { SectionHeader } from '../../components/UI';
import { Link, useNavigate } from 'react-router-dom';
import { generateInvoiceHTML } from '../../utils/invoiceGenerator';
import { ReviewModal } from '../../components/ReviewModal';

const formatCurrency = (amount: number) => amount.toLocaleString('fr-FR') + ' FCFA';

const downloadInvoice = (order: Order) => {
    const shopName = "MALIBA Shop"; 
    const printWindow = window.open('', '_blank');
    if (!printWindow) { showToast("Veuillez autoriser les pop-ups pour télécharger la facture."); return; }
    printWindow.document.write(generateInvoiceHTML(order, shopName));
    printWindow.document.close();
};

export const ClientOrders: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'all' | 'active' | 'completed' | 'cancelled'>('active');
  const [searchTerm, setSearchTerm] = useState('');
  const [expandedOrderId, setExpandedOrderId] = useState<string | null>(null);
  const [processingId, setProcessingId] = useState<string | null>(null);
  const [cancelConfirmId, setCancelConfirmId] = useState<string | null>(null);
  const [reviewOrder, setReviewOrder] = useState<Order | null>(null);
  const [reviewProduct, setReviewProduct] = useState<any | null>(null);
  const [refundModalOrder, setRefundModalOrder] = useState<Order | null>(null);
  const [refundReason, setRefundReason] = useState('');
  const [refundSubmitting, setRefundSubmitting] = useState(false);
  const [coToast, setCoToast] = useState<{msg:string,type:string}|null>(null);

  const showToast = (msg: string, type = 'success') => { setCoToast({msg, type}); setTimeout(() => setCoToast(null), 3000); };

  const fetchOrders = async () => {
      setLoading(true);
      const { data } = await supabase
          .from('orders')
          .select('*')
          .eq('user_id', user?.id)
          .order('date', {ascending: false});
      
      if (data) setOrders(data as unknown);
      setLoading(false);
  };

  useEffect(() => {
    setOrders([]);
    if (!user) return;
    fetchOrders();

    const channel = supabase.channel('client_orders_realtime')
        .on(
            'postgres_changes',
            { event: 'UPDATE', schema: 'public', table: 'orders', filter: `user_id=eq.${user.id}` },
            (payload) => {
                const updated = payload.new as Order;
                setOrders(prev => (prev || []).map(o => o.id === updated.id ? { ...o, ...updated } : o));
            }
        )
        .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, [user]);

  // --- Helpers ---

  // SIMPLIFICATION : 3 ÉTAPES (Validée, En route, Livré)
  const getStepStatus = (status: string) => {
      if (['delivered', 'completed'].includes(status)) return 3;
      if (['shipped'].includes(status)) return 2;
      return 1; // pending ou processing
  };

  const getStatusColor = (status: string) => {
      switch(status) {
          case 'delivered': case 'completed': return 'text-green-600 bg-green-100 border-green-200';
          case 'shipped': return 'text-blue-600 bg-blue-100 border-blue-200';
          case 'processing': return 'text-orange-600 bg-orange-100 border-orange-200';
          case 'cancelled': return 'text-red-600 bg-red-100 border-red-200';
          default: return 'text-gray-600 bg-gray-100 border-gray-200';
      }
  };

  const getStatusLabel = (status: string) => {
      const labels: Record<string, string> = {
          pending: 'En attente',
          processing: 'Validée',
          shipped: 'En route',
          delivered: 'Livrée',
          completed: 'Terminée',
          cancelled: 'Annulée',
          refunded: 'Remboursée'
      };
      return labels[status] || status;
  };

  // --- Actions ---

  const initiateCancel = (e: React.MouseEvent, orderId: string) => {
      e.stopPropagation();
      setCancelConfirmId(orderId);
      setExpandedOrderId(orderId); 
  };

  const confirmCancelOrder = async (orderId: string) => {
      setProcessingId(orderId);
      try {
          const { data, error } = await supabase
              .from('orders')
              .update({ status: 'cancelled' })
              .eq('id', orderId)
              .eq('user_id', user!.id)
              .select();

          if (error) throw error;
          
          setOrders(prev => (prev || []).map(o => o.id === orderId ? { ...o, status: 'cancelled' } : o));
          setCancelConfirmId(null);
          setActiveTab('all');
      } catch (e) {
          showToast("Erreur: " + (e.message || "Impossible d'annuler."));
      } finally {
          setProcessingId(null);
      }
  };

  const handleReorder = (e: React.MouseEvent, order: Order) => {
      e.stopPropagation();
      const currentCart = JSON.parse(localStorage.getItem('maliba_cart') || '[]');
      (order.items || []).forEach(item => {
          const exists = currentCart.find((i: unknown) => i.id === item.id);
          if (exists) exists.qty += item.qty;
          else currentCart.push(item);
      });
      localStorage.setItem('maliba_cart', JSON.stringify(currentCart));
      navigate('/cart');
  };

  const handleRefundSubmit = async () => {
    if (!refundModalOrder || !refundReason.trim()) return;
    setRefundSubmitting(true);
    try {
      const { error } = await supabase
        .from('support_tickets')
        .insert([{
          user_id: user?.id,
          order_id: refundModalOrder.id,
          subject: 'Demande de remboursement',
          message: refundReason,
          status: 'open',
          type: 'refund'
        }]);

      if (error) throw error;

      showToast("Votre demande a été envoyée. Notre équipe vous contactera sous 48h.");
      setRefundModalOrder(null);
      setRefundReason('');
    } catch (err) {
      showToast("Erreur: " + (err.message || "Impossible d'envoyer la demande."), 'error');
    } finally {
      setRefundSubmitting(false);
    }
  };

  const filteredOrders = useMemo(() => {
      let res = orders || [];
      if (activeTab === 'active') res = res.filter(o => ['pending', 'processing', 'shipped'].includes(o.status));
      else if (activeTab === 'completed') res = res.filter(o => ['delivered', 'completed'].includes(o.status));
      else if (activeTab === 'cancelled') res = res.filter(o => ['cancelled', 'refunded'].includes(o.status));

      if (searchTerm) {
          const q = searchTerm.toLowerCase();
          res = res.filter(o => o.id.toLowerCase().includes(q) || (o.items || []).some(i => i.name.toLowerCase().includes(q)));
      }
      return res;
  }, [orders, activeTab, searchTerm]);

  return (
    <div className="space-y-6 animate-fade-in pb-24">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <SectionHeader title="Mes Commandes" icon={<Package className="text-blue-500" />} />
            <div className="relative w-full md:w-64">
                <Search className="absolute left-3 top-3 text-gray-400" size={16}/>
                <input 
                    type="text" 
                    placeholder="N° Commande..." 
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 bg-white dark:bg-dark-lighter border border-gray-200 dark:border-gray-700 rounded-xl text-sm focus:ring-2 focus:ring-primary outline-none dark:text-white font-bold"
                />
            </div>
        </div>

        <div className="flex overflow-x-auto no-scrollbar gap-2 pb-2">
            {[
                { id: 'active', label: 'En cours', icon: <Truck size={16}/> },
                { id: 'completed', label: 'Terminées', icon: <CheckCircle size={16}/> },
                { id: 'cancelled', label: 'Annulées', icon: <X size={16}/> },
                { id: 'all', label: 'Toutes', icon: <Box size={16}/> }
            ].map(tab => (
                <button 
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id as unknown)}
                    className={`flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-bold whitespace-nowrap transition ${activeTab === tab.id ? 'bg-primary text-white shadow-md' : 'bg-white dark:bg-dark-lighter text-gray-600 dark:text-gray-300 border border-gray-200 dark:border-gray-700 hover:bg-gray-50'}`}
                >
                    {tab.icon} {tab.label}
                </button>
            ))}
        </div>
        
        {loading ? (
            <div className="space-y-4">{[1,2,3].map(i => <div key={i} className="h-40 bg-gray-100 dark:bg-gray-800 rounded-2xl animate-pulse"></div>)}</div>
        ) : filteredOrders.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 bg-white dark:bg-dark-lighter rounded-2xl border border-gray-100 dark:border-gray-700 border-dashed text-center">
                <ShoppingBag size={32} className="text-gray-300 mb-4" />
                <p className="text-gray-500 font-medium">Aucune commande trouvée.</p>
                <Link to="/products" className="mt-4 bg-primary text-white px-6 py-2.5 rounded-xl font-bold hover:bg-purple-700 transition shadow-lg">Explorer la boutique</Link>
            </div>
        ) : (
            <div className="space-y-6">
                {filteredOrders.map(order => {
                    const step = getStepStatus(order.status);
                    const isExpanded = expandedOrderId === order.id;
                    const isConfirmingCancel = cancelConfirmId === order.id;
                    const isArrived = ['delivered', 'completed'].includes(order.status);

                    return (
                        <div key={order.id} className={`bg-white dark:bg-dark-lighter rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden transition hover:shadow-md ${isConfirmingCancel ? 'ring-2 ring-red-500' : ''}`}>
                            
                            <div className="p-5 flex flex-col md:flex-row gap-6 cursor-pointer" onClick={() => setExpandedOrderId(isExpanded ? null : order.id)}>
                                <div className="flex-1">
                                    <div className="flex justify-between items-start mb-4">
                                        <div className="flex gap-3 items-center">
                                            <div className="bg-gray-100 dark:bg-gray-800 p-2 rounded-lg text-gray-500"><Box size={20}/></div>
                                            <div>
                                                <p className="font-bold text-gray-900 dark:text-white flex items-center gap-2">
                                                    Commande #{order.id.slice(0,8).toUpperCase()}
                                                    <span className="text-xs font-normal text-gray-500">• {new Date(order.date).toLocaleDateString()}</span>
                                                </p>
                                                <div className={`mt-1 inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold uppercase border ${getStatusColor(order.status)}`}>
                                                    {getStatusLabel(order.status)}
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-2">
                                        {(order.items || []).map((item, i) => (
                                            <div key={i} className="relative flex-shrink-0 w-12 h-12 rounded-lg border border-gray-100 dark:border-gray-700 overflow-hidden"><img src={item.image || undefined} className="w-full h-full object-cover"/><span className="absolute bottom-0 right-0 bg-black/50 text-white text-[8px] px-1 font-bold">x{item.qty}</span></div>
                                        ))}
                                    </div>
                                </div>
                                <div className="flex flex-col justify-between items-end gap-4 border-t md:border-t-0 md:border-l border-gray-100 dark:border-gray-700 pt-4 md:pt-0 md:pl-6 md:w-64">
                                    <div className="text-right"><p className="text-xs text-gray-500">Total</p><p className="font-black text-lg text-primary">{formatCurrency(order.total_amount)}</p></div>
                                    <button className="w-full py-2 bg-gray-900 dark:bg-white text-white dark:text-black rounded-lg text-xs font-bold transition flex items-center justify-center gap-2">
                                        {isExpanded ? 'Masquer' : 'Suivre'} {isExpanded ? <ChevronUp size={14}/> : <ChevronDown size={14}/>}
                                    </button>
                                </div>
                            </div>

                            {isConfirmingCancel && (
                                <div className="bg-red-50 dark:bg-red-900/20 p-6 border-t border-red-100 animate-fade-in text-center">
                                    <AlertTriangle className="text-red-600 mx-auto mb-3" size={32}/>
                                    <h3 className="font-bold text-red-700 mb-4">Annuler définitivement ?</h3>
                                    <div className="flex gap-4 justify-center">
                                        <button onClick={() => setCancelConfirmId(null)} className="px-6 py-2 bg-white border rounded-xl font-bold">Retour</button>
                                        <button onClick={() => confirmCancelOrder(order.id)} className="px-6 py-2 bg-red-600 text-white rounded-xl font-bold shadow-lg">Confirmer</button>
                                    </div>
                                </div>
                            )}

                            {isExpanded && !isConfirmingCancel && (
                                <div className="border-t border-gray-100 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/30 p-6 animate-fade-in">
                                    {order.status !== 'cancelled' && (
                                        <div className="mb-8 bg-white dark:bg-dark-lighter p-6 rounded-2xl border shadow-sm">
                                            {/* --- CODE PIN DE SÉCURITÉ --- */}
                                            {order.delivery_code && !isArrived && (
                                                <div className="bg-gradient-to-r from-blue-600 to-indigo-700 text-white p-5 rounded-2xl mb-8 flex flex-col md:flex-row justify-between items-center gap-4 shadow-xl">
                                                    <div className="flex items-center gap-3">
                                                        <div className="bg-white/20 p-3 rounded-full"><Key size={24}/></div>
                                                        <div className="text-left">
                                                            <p className="font-black uppercase text-[10px] tracking-widest opacity-80 mb-0.5">Code de livraison sécurisé</p>
                                                            <p className="text-sm font-medium">Ne donnez ce code au livreur qu'une fois le colis reçu.</p>
                                                        </div>
                                                    </div>
                                                    <div className="bg-white text-blue-700 px-8 py-3 rounded-xl font-mono font-black text-3xl tracking-[0.3em] shadow-inner">{order.delivery_code}</div>
                                                </div>
                                            )}

                                            {/* --- BARRE DE PROGRESSION SIMPLIFIÉE (3 ÉTAPES) --- */}
                                            <div className="relative pt-6 pb-2 px-8">
                                                <div className="absolute top-[38px] left-12 right-12 h-1 bg-gray-100 dark:bg-gray-700 rounded-full"></div>
                                                <div className="absolute top-[38px] left-12 h-1 bg-green-500 rounded-full transition-all duration-1000" style={{ width: `calc(${(step - 1) * 50}% - ${step === 1 ? 0 : 0}px)` }}></div>
                                                
                                                <div className="flex justify-between relative z-10">
                                                    <div className="flex flex-col items-center gap-2">
                                                        <div className={`w-8 h-8 rounded-full flex items-center justify-center border-4 ${step >= 1 ? 'bg-green-500 border-green-100' : 'bg-gray-100 border-white'} text-white shadow-sm`}><CheckCircle size={14}/></div>
                                                        <span className={`text-[10px] font-black uppercase ${step >= 1 ? 'text-green-600' : 'text-gray-400'}`}>Validée</span>
                                                    </div>
                                                    <div className="flex flex-col items-center gap-2">
                                                        <div className={`w-8 h-8 rounded-full flex items-center justify-center border-4 transition-colors ${step >= 2 ? 'bg-green-500 border-green-100 text-white' : 'bg-white border-gray-100 text-gray-300'}`}><Truck size={14}/></div>
                                                        <span className={`text-[10px] font-black uppercase ${step >= 2 ? 'text-green-600' : 'text-gray-400'}`}>En route</span>
                                                    </div>
                                                    <div className="flex flex-col items-center gap-2">
                                                        <div className={`w-8 h-8 rounded-full flex items-center justify-center border-4 transition-colors ${step >= 3 ? 'bg-green-500 border-green-100 text-white' : 'bg-white border-gray-100 text-gray-300'}`}><Package size={14}/></div>
                                                        <span className={`text-[10px] font-black uppercase ${step >= 3 ? 'text-green-600' : 'text-gray-400'}`}>Livré</span>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    )}

                                    <div className="grid md:grid-cols-2 gap-6 pt-4">
                                        <div className="bg-white dark:bg-dark-lighter p-5 rounded-xl border border-gray-100 dark:border-gray-700">
                                            <h4 className="font-bold text-gray-900 dark:text-white mb-3 text-sm uppercase">Livraison</h4>
                                            <p className="text-xs text-gray-500 leading-relaxed"><MapPin size={12} className="inline mr-1"/> {order.shipping_address}</p>
                                            <p className="text-xs text-gray-500 mt-2 font-bold uppercase tracking-widest">Paiement sécurisé en ligne (Déjà payé)</p>
                                        </div>
                                        <div className="bg-white dark:bg-dark-lighter p-5 rounded-xl border border-gray-100 dark:border-gray-700">
                                            <h4 className="font-bold text-gray-900 dark:text-white mb-3 text-sm uppercase">Panier</h4>
                                            <div className="space-y-2 max-h-32 overflow-y-auto no-scrollbar">
                                                {(order.items || []).map((item, idx) => (
                                                    <div key={idx} className="flex justify-between items-center text-xs border-b border-gray-50 dark:border-gray-800 pb-2">
                                                        <div className="flex items-center gap-2">
                                                            <div className="w-8 h-8 rounded overflow-hidden flex-shrink-0 bg-gray-100 dark:bg-gray-800"><img src={item.image} className="w-full h-full object-cover"/></div>
                                                            <span className="text-gray-600 dark:text-gray-400 truncate max-w-[140px]">{item.name} x{item.qty}</span>
                                                        </div>
                                                        <div className="flex flex-col items-end gap-1">
                                                            <span className="font-bold dark:text-white">{formatCurrency(item.price * item.qty)}</span>
                                                            {isArrived && (
                                                                <button onClick={(e) => { e.stopPropagation(); setReviewOrder(order); setReviewProduct(item); }} className="text-[10px] text-orange-500 hover:text-orange-600 font-bold flex items-center gap-1 uppercase tracking-widest">
                                                                    <Star size={10} fill="currentColor"/> Noter
                                                                </button>
                                                            )}
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    </div>

                                    <div className="flex justify-end gap-3 mt-8 pt-4 border-t border-gray-100 dark:border-gray-700">
                                        <button onClick={() => downloadInvoice(order)} className="px-4 py-2 border rounded-lg text-xs font-bold hover:bg-white transition flex items-center gap-2"><Download size={14}/> Facture</button>
                                        {order.status === 'pending' && <button onClick={(e) => initiateCancel(e, order.id)} className="px-4 py-2 bg-red-50 text-red-600 rounded-lg text-xs font-bold hover:bg-red-100 transition">Annuler</button>}
                                        {isArrived && (
                                            <>
                                                {new Date().getTime() - new Date(order.updated_at || order.date).getTime() < 7 * 24 * 60 * 60 * 1000 && (
                                                    <button 
                                                        onClick={() => setRefundModalOrder(order)}
                                                        className="px-4 py-2 border border-red-200 text-red-500 rounded-lg text-xs font-bold hover:bg-red-50 transition"
                                                    >
                                                        Demander un remboursement
                                                    </button>
                                                )}
                                                <button onClick={(e) => handleReorder(e, order)} className="px-4 py-2 bg-primary text-white rounded-lg text-xs font-bold hover:bg-purple-700 transition flex items-center gap-2"><RefreshCw size={14}/> Commander à nouveau</button>
                                            </>
                                        )}
                                    </div>
                                </div>
                            )}
                        </div>
                    );
                })}
            </div>
        )}

        <ReviewModal 
            isOpen={!!reviewOrder && !!reviewProduct} 
            onClose={() => { setReviewOrder(null); setReviewProduct(null); }}
            order={reviewOrder}
            product={reviewProduct}
            userId={user?.id || ''}
        />

        {refundModalOrder && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
                <div className="bg-white dark:bg-dark-lighter w-full max-w-md rounded-3xl overflow-hidden shadow-2xl">
                    <div className="p-6 border-b border-gray-100 dark:border-gray-700 flex justify-between items-center">
                        <h3 className="font-black uppercase italic tracking-tighter text-lg dark:text-white">Demande de remboursement</h3>
                        <button onClick={() => setRefundModalOrder(null)} className="text-gray-400 hover:text-gray-600 transition"><X size={24}/></button>
                    </div>
                    <div className="p-6 space-y-4">
                        <p className="text-sm text-gray-500 font-medium">Veuillez indiquer la raison de votre demande de remboursement pour la commande <span className="font-bold text-gray-900 dark:text-white">#{refundModalOrder.id.slice(0,8).toUpperCase()}</span>.</p>
                        <textarea 
                            value={refundReason}
                            onChange={(e) => setRefundReason(e.target.value)}
                            placeholder="Ex: Le produit est endommagé ou ne correspond pas à la description..."
                            className="w-full h-32 p-4 text-sm bg-gray-50 dark:bg-gray-800 border border-gray-100 dark:border-gray-700 rounded-2xl outline-none focus:ring-2 focus:ring-primary dark:text-white resize-none"
                        ></textarea>
                        <div className="flex gap-4 pt-2">
                            <button 
                                onClick={() => setRefundModalOrder(null)}
                                className="flex-1 py-3 border border-gray-100 dark:border-gray-700 rounded-xl font-bold text-gray-500 text-sm hover:bg-gray-50 transition"
                            >
                                Annuler
                            </button>
                            <button 
                                onClick={handleRefundSubmit}
                                disabled={refundSubmitting || !refundReason.trim()}
                                className="flex-1 py-3 bg-red-600 text-white rounded-xl font-bold text-sm shadow-lg hover:bg-red-700 transition disabled:opacity-50 flex items-center justify-center gap-2"
                            >
                                {refundSubmitting ? <RefreshCw className="animate-spin" size={16}/> : 'Envoyer'}
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        )}
    {coToast && (
        <div className={`fixed bottom-4 right-4 z-50 px-4 py-3 rounded-xl text-white text-sm shadow-lg ${coToast.type === 'error' ? 'bg-red-500' : 'bg-green-500'}`}>
            {coToast.msg}
        </div>
    )}
    </div>
  );
};
