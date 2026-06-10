
import React, { useState, useEffect } from 'react';
import { 
  LifeBuoy, Plus, MessageCircle, Clock, CheckCircle, 
  AlertTriangle, ArrowLeft, Send, Loader, X, FileText,
  ShieldCheck, HelpCircle, MessageSquare, Info, Lock
} from 'lucide-react';
import { supabase } from '../../lib/supabaseClient';
import { useAuth } from '../../contexts/AuthContext';
import { SupportTicket } from '../../types';
import { useNavigate } from 'react-router-dom';
import { SUPPORT_ADMIN_ID } from '../../constants';

interface UserSupportProps {
    role: 'client' | 'vendor';
}

export const UserSupport: React.FC<UserSupportProps> = ({ role }) => {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [view, setView] = useState<'list' | 'create'>('list');
    const [tickets, setTickets] = useState<SupportTicket[]>([]);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    
    // Form State
    const [formData, setFormData] = useState({
        title: '',
        description: '',
        priority: 'medium' as unknown
    });

    useEffect(() => {
        setTickets([]);
        if (!user) return;
        
        fetchTickets();

        // --- ECOUTE TEMPS RÉEL INTELLIGENTE ---
        const channel = supabase.channel('tickets_updates')
            .on('postgres_changes', { 
                event: 'UPDATE', 
                schema: 'public', 
                table: 'support_tickets', 
                filter: `user_id=eq.${user.id}` 
            }, async (payload) => {
                const updatedTicket = payload.new as SupportTicket;
                
                // 1. Mise à jour visuelle immédiate
                setTickets(prev => prev.map(t => t.id === updatedTicket.id ? updatedTicket : t));

                // 2. LOGIQUE : RE-OUVERTURE CONVERSATION UNIQUE
                // Si l'admin vient de valider (statut 'approved' OU 'open')
                if (['approved', 'open'].includes(updatedTicket.status)) {
                    // Notification sonore
                    try {
                        const audio = new Audio('https://assets.mixkit.co/active_storage/sfx/2869/2869-preview.mp3');
                        audio.volume = 0.5;
                        audio.play().catch(() => {});
                    } catch(e) {}

                    // On s'assure d'avoir l'ID de conversation (Unique)
                    if (!updatedTicket.conversation_id) {
                        try {
                            // A. Recherche d'une conversation EXISTANTE avec le support
                            const { data: existingConv } = await supabase.from('conversations')
                                .select('id')
                                .or(`and(client_id.eq.${user.id},vendor_id.eq.${SUPPORT_ADMIN_ID}),and(client_id.eq.${SUPPORT_ADMIN_ID},vendor_id.eq.${user.id})`)
                                .maybeSingle();

                            let targetConvId = existingConv?.id;

                            // B. Si pas de conversation, on la crée (une seule fois)
                            if (!targetConvId) {
                                const { data: newConv, error: createError } = await supabase.from('conversations').insert([{
                                    client_id: user.id,
                                    vendor_id: SUPPORT_ADMIN_ID, // ID de l'admin Support
                                    last_message: "Ticket Validé : " + updatedTicket.title,
                                    last_message_time: new Date().toISOString()
                                }]).select().single();
                                
                                if (!createError && newConv) {
                                    targetConvId = newConv.id;
                                }
                            } else {
                                // C. Si elle existe, on la met à jour pour la faire remonter
                                await supabase.from('conversations').update({
                                    last_message: "Ticket Réouvert : " + updatedTicket.title,
                                    last_message_time: new Date().toISOString()
                                }).eq('id', targetConvId);
                            }

                            // D. On lie la conversation (nouvelle ou existante) au ticket
                            if (targetConvId) {
                                await supabase.from('support_tickets')
                                    .update({ conversation_id: targetConvId })
                                    .eq('id', updatedTicket.id);
                                
                                // Mise à jour locale
                                setTickets(prev => prev.map(t => 
                                    t.id === updatedTicket.id ? { ...updatedTicket, conversation_id: targetConvId } : t
                                ));
                            }
                        } catch (err) {
                            console.error("Erreur gestion conversation unique:", err);
                        }
                    }
                }
            })
            .subscribe();

  const showToast = (msg: string, _type = 'success') => {
    const el = document.createElement('div');
    el.style.cssText = 'position:fixed;bottom:1rem;right:1rem;z-index:9999;padding:.75rem 1rem;border-radius:.75rem;background:#22c55e;color:white;font-size:.875rem;box-shadow:0 4px 6px rgba(0,0,0,.15)';
    el.textContent = msg;
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 3000);
  };
        return () => { supabase.removeChannel(channel); };
    }, [user]);

    const fetchTickets = async () => {
        setLoading(true);
        try {
            const { data, error } = await supabase
                .from('support_tickets')
                .select('*')
                .eq('user_id', user?.id)
                .order('created_at', { ascending: false });
            
            if (error) {
                console.warn("Erreur chargement tickets:", error.message);
            }
            
            setTickets(data || []);
        } catch (e) {
            console.error("Fetch tickets error", e);
        } finally {
            setLoading(false);
        }
    };

    const handleCreateTicket = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!formData.title || !formData.description) return;
        if (!user) return showToast("Vous devez être connecté.");

        setSubmitting(true);
        try {
            const { error } = await supabase
                .from('support_tickets')
                .insert([{
                    user_id: user.id,
                    title: formData.title,
                    description: formData.description,
                    priority: formData.priority,
                    status: 'pending' // En attente de validation Admin
                }]);

            if (error) throw error;

            showToast("Votre ticket a été créé avec succès. L'administrateur doit le valider pour activer la session de chat (24h).");
            setFormData({ title: '', description: '', priority: 'medium' });
            setView('list');
            fetchTickets();
        } catch (err) {
            showToast("Erreur technique : " + (err.message || JSON.stringify(err)));
        } finally {
            setSubmitting(false);
        }
    };

    // Vérifie si le ticket est dans la fenêtre de 24h
    const isSessionActive = (ticket: SupportTicket) => {
        if (!['approved', 'open'].includes(ticket.status)) return false;
        if (!ticket.updated_at) return false;
        
        const approvalTime = new Date(ticket.updated_at).getTime();
        const now = new Date().getTime();
        const diffHours = (now - approvalTime) / (1000 * 60 * 60);
        
        return diffHours < 24;
    };

    const handleOpenChat = async (ticket: SupportTicket) => {
        if (isSessionActive(ticket)) {
            // On s'assure d'avoir la conversation
            let targetConvId = ticket.conversation_id;
            
            if (!targetConvId) {
                // Fallback: Récupérer l'ID unique conversation Admin
                 const { data: existingConv } = await supabase.from('conversations')
                    .select('id')
                    .or(`and(client_id.eq.${user?.id},vendor_id.eq.${SUPPORT_ADMIN_ID}),and(client_id.eq.${SUPPORT_ADMIN_ID},vendor_id.eq.${user?.id})`)
                    .maybeSingle();
                 targetConvId = existingConv?.id;
            }

            if (targetConvId) {
                const targetUrl = role === 'vendor' 
                    ? `/dashboard/vendor/messages?conversation_id=${targetConvId}&ticket_ref=${ticket.id}`
                    : `/dashboard/client/messages?conversation_id=${targetConvId}&ticket_ref=${ticket.id}`;
                navigate(targetUrl);
            } else {
                showToast("Erreur: Conversation introuvable. Veuillez contacter le support par email.");
            }
        } else if (ticket.status === 'pending') {
            showToast("Ce ticket est en attente de validation. Veuillez patienter.");
        } else {
            showToast("La session de chat pour ce ticket a expiré (limite de 24h). Veuillez ouvrir un nouveau ticket pour discuter à nouveau.");
        }
    };

    const StatusBadge = ({ status, ticket }: { status: string, ticket: SupportTicket }) => {
        const active = isSessionActive(ticket);
        
        if (['approved', 'open'].includes(status) && !active) {
            return (
                <span className="px-2.5 py-1 rounded-full text-[10px] font-black uppercase border bg-gray-100 text-gray-500 border-gray-200">
                    Expiré (24h)
                </span>
            );
        }

        const styles: Record<string, string> = {
            pending: 'bg-yellow-100 text-yellow-700 border-yellow-200 animate-pulse',
            open: 'bg-green-100 text-green-700 border-green-200',
            approved: 'bg-green-100 text-green-700 border-green-200',
            closed: 'bg-gray-100 text-gray-500 border-gray-200',
            rejected: 'bg-red-100 text-red-700 border-red-200'
        };
        const labels: Record<string, string> = {
            pending: 'En attente',
            open: 'Session Active',
            approved: 'Session Active',
            closed: 'Clôturé',
            rejected: 'Refusé'
        };
        return (
            <span className={`px-2.5 py-1 rounded-full text-[10px] font-black uppercase border ${styles[status] || styles.pending} transition-all duration-500`}>
                {labels[status] || status}
            </span>
        );
    };

    return (
        <div className="max-w-5xl mx-auto space-y-8 animate-fade-in pb-10">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <h1 className="text-3xl font-black text-gray-900 dark:text-white uppercase italic tracking-tighter flex items-center gap-3">
                        <LifeBuoy className="text-primary" size={32}/> Support & Aide
                    </h1>
                    <p className="text-gray-500 font-medium">Créez un ticket pour débloquer le chat (Session de 24h).</p>
                </div>
                {view === 'list' && (
                    <button 
                        onClick={() => setView('create')}
                        className="bg-primary text-white px-8 py-3 rounded-2xl font-black uppercase text-xs tracking-widest shadow-xl shadow-primary/20 hover:brightness-110 active:scale-95 transition-all flex items-center gap-2"
                    >
                        <Plus size={18}/> Nouveau Ticket
                    </button>
                )}
            </div>

            {view === 'create' ? (
                <div className="bg-white dark:bg-dark-lighter rounded-[2.5rem] border border-gray-100 dark:border-gray-800 p-8 shadow-sm animate-fade-in">
                    <div className="flex items-center gap-4 mb-8">
                        <button onClick={() => setView('list')} className="p-2 bg-gray-50 rounded-full text-gray-400 hover:text-gray-900 transition"><ArrowLeft size={20}/></button>
                        <h2 className="text-xl font-black uppercase italic tracking-tighter dark:text-white">Ouvrir un ticket</h2>
                    </div>

                    <form onSubmit={handleCreateTicket} className="space-y-6">
                        <div className="bg-blue-50 dark:bg-blue-900/10 p-4 rounded-2xl flex gap-3 border border-blue-100 dark:border-blue-900 mb-6">
                            <Info size={24} className="text-blue-600 shrink-0"/>
                            <p className="text-sm text-blue-700 dark:text-blue-300">
                                Une fois validé par l'admin, ce ticket ouvrira une <strong>session de chat de 24h</strong> avec le support. Passé ce délai, vous devrez ouvrir un nouveau ticket.
                            </p>
                        </div>

                        <div className="grid md:grid-cols-3 gap-6">
                            <div className="md:col-span-2 space-y-2">
                                <label className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] ml-1">Objet de la demande</label>
                                <input 
                                    required
                                    className="w-full bg-gray-50 dark:bg-gray-800 border-none rounded-2xl px-6 py-4 text-sm font-bold dark:text-white focus:ring-2 focus:ring-primary/20 transition-all"
                                    placeholder="Ex: Problème de commande #123..."
                                    value={formData.title}
                                    onChange={e => setFormData({...formData, title: e.target.value})}
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] ml-1">Priorité</label>
                                <select 
                                    className="w-full bg-gray-50 dark:bg-gray-800 border-none rounded-2xl px-6 py-4 text-sm font-bold dark:text-white cursor-pointer"
                                    value={formData.priority}
                                    onChange={e => setFormData({...formData, priority: e.target.value})}
                                >
                                    <option value="low">Faible</option>
                                    <option value="medium">Moyenne</option>
                                    <option value="high">Haute</option>
                                    <option value="urgent">Urgent</option>
                                </select>
                            </div>
                        </div>

                        <div className="space-y-2">
                            <label className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] ml-1">Description détaillée</label>
                            <textarea 
                                required
                                rows={6}
                                className="w-full bg-gray-50 dark:bg-gray-800 border-none rounded-3xl px-6 py-5 text-sm font-medium dark:text-white resize-none focus:ring-2 focus:ring-primary/20 transition-all"
                                placeholder="Expliquez votre problème en détail..."
                                value={formData.description}
                                onChange={e => setFormData({...formData, description: e.target.value})}
                            />
                        </div>

                        <div className="flex justify-end pt-4">
                            <button 
                                type="submit" 
                                disabled={submitting}
                                className="bg-gray-900 dark:bg-white text-white dark:text-black px-12 py-4 rounded-2xl font-black uppercase text-xs tracking-[0.2em] shadow-2xl transition-all active:scale-95 disabled:opacity-50 flex items-center gap-3"
                            >
                                {submitting ? <Loader className="animate-spin" size={18}/> : <Send size={18}/>} 
                                Soumettre le ticket
                            </button>
                        </div>
                    </form>
                </div>
            ) : (
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* List area */}
                    <div className="lg:col-span-2 space-y-4">
                        {loading ? (
                            <div className="space-y-4">
                                {[1,2,3].map(i => <div key={i} className="h-24 bg-gray-100 dark:bg-gray-800 rounded-3xl animate-pulse"></div>)}
                            </div>
                        ) : tickets.length === 0 ? (
                            <div className="bg-white dark:bg-dark-lighter rounded-[3rem] border border-gray-100 dark:border-gray-800 p-20 text-center flex flex-col items-center">
                                <div className="w-16 h-16 bg-gray-50 dark:bg-gray-800 rounded-full flex items-center justify-center text-gray-200 mb-6"><MessageSquare size={32}/></div>
                                <h3 className="font-black text-xl text-gray-900 dark:text-white uppercase italic tracking-tighter">Aucun ticket</h3>
                                <p className="text-gray-500 text-sm font-medium mt-2">Vous n'avez pas encore de demande en cours.</p>
                            </div>
                        ) : (
                            tickets.map(ticket => {
                                const active = isSessionActive(ticket);
                                return (
                                    <div 
                                        key={ticket.id}
                                        className={`bg-white dark:bg-dark-lighter p-6 rounded-[2rem] border transition-all duration-500 group flex flex-col gap-4 relative overflow-hidden ${active ? 'border-green-200 shadow-lg ring-1 ring-green-100' : 'border-gray-100 dark:border-gray-800 shadow-sm opacity-90'}`}
                                    >
                                        <div className="flex items-center justify-between">
                                            <div className="flex items-center gap-4 min-w-0">
                                                <div className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-colors shadow-inner ${active ? 'bg-green-100 text-green-600' : 'bg-gray-100 text-gray-400'}`}>
                                                    {active ? <CheckCircle size={22}/> : <Clock size={22}/>}
                                                </div>
                                                <div className="min-w-0">
                                                    <h4 className="font-black text-gray-900 dark:text-white uppercase italic tracking-tighter leading-tight truncate">{ticket.title}</h4>
                                                    <p className="text-[10px] text-gray-400 font-bold uppercase mt-1 tracking-widest">{new Date(ticket.created_at).toLocaleDateString()} • Ticket #{ticket.id.slice(0, 4)}</p>
                                                </div>
                                            </div>
                                            <StatusBadge status={ticket.status} ticket={ticket} />
                                        </div>
                                        
                                        <p className="text-sm text-gray-600 dark:text-gray-300 line-clamp-2 bg-gray-50 dark:bg-black/20 p-3 rounded-xl border border-gray-100 dark:border-white/5">
                                            {ticket.description}
                                        </p>

                                        {active ? (
                                            <button 
                                                onClick={() => handleOpenChat(ticket)}
                                                className="w-full py-3 bg-green-600 text-white rounded-xl font-black uppercase text-[10px] tracking-widest hover:bg-green-700 transition flex items-center justify-center gap-2 shadow-lg animate-pulse"
                                            >
                                                <MessageCircle size={16}/> Ouvrir le chat (Session Active)
                                            </button>
                                        ) : (
                                            <div className="w-full py-3 bg-gray-100 text-gray-400 rounded-xl font-black uppercase text-[10px] tracking-widest text-center cursor-not-allowed flex items-center justify-center gap-2">
                                                <Lock size={16}/> {['approved', 'open'].includes(ticket.status) ? 'Session Expirée (24h)' : 'En attente de validation'}
                                            </div>
                                        )}
                                    </div>
                                );
                            })
                        )}
                    </div>

                    {/* FAQ Mini Area */}
                    <div className="space-y-6">
                        <div className="bg-gradient-to-br from-primary to-blue-700 rounded-[2.5rem] p-8 text-white shadow-xl relative overflow-hidden">
                            <div className="absolute top-0 right-0 p-4 opacity-10"><HelpCircle size={100}/></div>
                            <h3 className="text-xl font-black uppercase italic tracking-tighter mb-4 relative z-10">Processus</h3>
                            <div className="space-y-4 relative z-10 text-sm">
                                <div className="flex gap-3">
                                    <div className="w-6 h-6 rounded-full bg-white/20 flex items-center justify-center font-bold text-xs">1</div>
                                    <p>Créez un ticket détaillant votre problème.</p>
                                </div>
                                <div className="flex gap-3">
                                    <div className="w-6 h-6 rounded-full bg-white/20 flex items-center justify-center font-bold text-xs">2</div>
                                    <p>L'admin valide. Le chat s'ouvre pour <strong>24h</strong>.</p>
                                </div>
                                <div className="flex gap-3">
                                    <div className="w-6 h-6 rounded-full bg-white/20 flex items-center justify-center font-bold text-xs">3</div>
                                    <p>Après 24h, le chat se ferme. Ouvrez un nouveau ticket si besoin.</p>
                                </div>
                            </div>
                        </div>

                        <div className="bg-white dark:bg-dark-lighter p-8 rounded-[2.5rem] border border-gray-100 dark:border-gray-800 shadow-sm text-center">
                            <ShieldCheck className="mx-auto text-primary mb-4" size={40}/>
                            <h3 className="font-black text-gray-900 dark:text-white uppercase italic tracking-tighter mb-2">Unique Chat</h3>
                            <p className="text-xs text-gray-500 font-medium leading-relaxed">Vous avez un fil de discussion unique avec le support qui se réactive à chaque nouveau ticket validé.</p>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};
