
import React, { useState, useEffect, useRef } from 'react';
// ... (imports inchangés)
import { 
  Search, MoreVertical, Paperclip, Send, Smile, Phone, Video, 
  Info, Check, CheckCheck, Image as ImageIcon, FileText, X, 
  ChevronLeft, Loader, MoreHorizontal, ShoppingBag, Calendar, User, Filter, ArrowLeft, MessageCircle,
  LifeBuoy, Trash2, AlertTriangle, Ban, Lock, Unlock
} from 'lucide-react';
import { Link, useSearchParams, useNavigate } from 'react-router-dom';
import { supabase } from '../../lib/supabaseClient';
import { useAuth } from '../../contexts/AuthContext';
import { formatCurrency } from '../../components/VendorUI';
import { MalibaLogo } from '../../components/UI';
import { SUPPORT_ADMIN_ID } from '../../constants';

// ... (Types inchangés) ...
interface Conversation {
  id: string;
  other_user_id: string;
  name: string;
  avatar_url: string;
  last_message: string;
  last_message_time: string;
  unread_count: number;
  online_status: boolean;
  blocked_by?: string | null; // Ajout du champ
}

interface Message {
  id: string;
  sender_id: string;
  content: string;
  type: 'text' | 'image' | 'file';
  media_url?: string;
  created_at: string;
  is_read: boolean;
}

interface ClientInfo {
  id: string;
  full_name: string;
  email: string;
  phone: string;
  avatar_url: string;
  total_spent: number;
  orders_count: number;
  last_order_date: string;
  address: string;
}

const EMOJIS = ["👋", "👍", "❤️", "😂", "😮", "😢", "😡", "📦", "🚚", "✅", "❌", "💰", "📍", "🙏", "✨"];
const QUICK_REPLIES = [
    "Bonjour 👋",
    "Votre commande est prête 📦",
    "Merci pour votre achat ! ❤️",
    "Je vérifie le stock 🔍",
    "Le livreur est en route 🚚",
    "Pouvez-vous confirmer l'adresse ? 📍"
];

export const VendorMessages: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  // ... (Hooks et states inchangés jusqu'à createConversation)
  const [searchParams] = useSearchParams();
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeConvId, setActiveConvId] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [clientInfo, setClientInfo] = useState<ClientInfo | null>(null);
  const [inputMessage, setInputMessage] = useState('');
  const [loading, setLoading] = useState(true);
  
  // Responsive States
  const [showInfoPanel, setShowInfoPanel] = useState(window.innerWidth >= 1024);
  const [isMobileChatOpen, setIsMobileChatOpen] = useState(false);
  
  // Delete/Block States
  const [viewMode, setViewMode] = useState<'chat' | 'delete_confirm'>('chat');
  const [isActionLoading, setIsActionLoading] = useState(false);

  const [fileUploading, setFileUploading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState<'all' | 'unread'>('all');
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [showMenu, setShowMenu] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const emojiRef = useRef<HTMLDivElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  const recipientId = searchParams.get('recipient');
  const convIdParam = searchParams.get('conversation_id');

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
        if (emojiRef.current && !emojiRef.current.contains(event.target as Node)) {
            setShowEmojiPicker(false);
        }
        if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
            setShowMenu(false);
        }
    };
    document.addEventListener("mousedown", handleClickOutside);
  const showToast = (msg: string, _type = 'success') => {
    const el = document.createElement('div');
    el.style.cssText = 'position:fixed;bottom:1rem;right:1rem;z-index:9999;padding:.75rem 1rem;border-radius:.75rem;background:#22c55e;color:white;font-size:.875rem;box-shadow:0 4px 6px rgba(0,0,0,.15)';
    el.textContent = msg;
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 3000);
  };
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    setConversations([]);
    if (!user) return;
    fetchConversations();

    const sub = supabase.channel('vendor_conversations')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'conversations' }, () => fetchConversations())
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'messages' }, () => fetchConversations())
      .subscribe();

    return () => { supabase.removeChannel(sub); };
  }, [user]);

  // Handle URL Params
  useEffect(() => {
      if (conversations.length > 0) {
          if (convIdParam) {
              setActiveConvId(convIdParam);
              setIsMobileChatOpen(true);
              setViewMode('chat');
          } else if (recipientId) {
              const existing = conversations.find(c => c.other_user_id === recipientId);
              if (existing) {
                  setActiveConvId(existing.id);
                  setIsMobileChatOpen(true);
                  setViewMode('chat');
              } else {
                  createConversation(recipientId);
              }
          }
      }
  }, [conversations, recipientId, convIdParam]);

  const createConversation = async (targetId: string) => {
      try {
          // CORRECTION: Recherche stricte pour éviter les doublons (comme pour Client)
          const { data } = await supabase.from('conversations')
            .select('id')
            .or(`and(client_id.eq.${user?.id},vendor_id.eq.${targetId}),and(client_id.eq.${targetId},vendor_id.eq.${user?.id})`)
            .maybeSingle();

          if (data) {
             setActiveConvId(data.id);
             setIsMobileChatOpen(true);
             setViewMode('chat');
             return;
          }

          // Bloquer création directe avec le support
          if (targetId === SUPPORT_ADMIN_ID) {
              showToast("Pour contacter le support, veuillez d'abord ouvrir un ticket.");
              navigate('/dashboard/vendor/support');
              return;
          }

          const { data: newData, error } = await supabase.from('conversations').insert([{
              client_id: user?.id, // En tant que vendeur initiant, je peux être client_id dans ce contexte
              vendor_id: targetId,
              last_message: 'Nouvelle discussion',
              last_message_time: new Date().toISOString()
          }]).select().single();

          if (error) {
              console.error("Erreur création:", error);
              return;
          }

          if (newData) {
              await fetchConversations(); 
              setActiveConvId(newData.id);
              setIsMobileChatOpen(true);
              setViewMode('chat');
          }
      } catch (err) {
          console.error("Erreur création conversation:", err);
      }
  };

  // ... (Reste des fonctions fetchConversations, loadClientInfo, handleSendMessage etc. identiques)
  const fetchConversations = async () => {
    try {
      const { data: convs, error } = await supabase
        .from('conversations')
        .select('*')
        .or(`vendor_id.eq.${user?.id},client_id.eq.${user?.id}`)
        .order('last_message_time', { ascending: false });

      if (error) throw error;

      const enriched = await Promise.all((convs || []).map(async (c: unknown) => {
        const isMeClient = c.client_id === user?.id; 
        const otherId = isMeClient ? c.vendor_id : c.client_id;
        
        // Support Check
        if (otherId === SUPPORT_ADMIN_ID) {
             const { count } = await supabase.from('messages').select('*', { count: 'exact', head: true }).eq('conversation_id', c.id).neq('sender_id', user?.id).eq('is_read', false);
             return {
                id: c.id,
                other_user_id: otherId,
                name: 'Support MALIBA',
                avatar_url: 'https://ui-avatars.com/api/?name=Support&background=00b4ff&color=fff',
                last_message: c.last_message,
                last_message_time: c.last_message_time,
                unread_count: count || 0,
                online_status: true,
                blocked_by: c.blocked_by
             };
        }

        const { data: profile } = await supabase.from('profiles').select('full_name, avatar_url, role').eq('id', otherId).single();
        const { count } = await supabase.from('messages').select('*', { count: 'exact', head: true }).eq('conversation_id', c.id).neq('sender_id', user?.id).eq('is_read', false);

        return {
          id: c.id,
          other_user_id: otherId,
          name: profile?.full_name || 'Utilisateur',
          avatar_url: profile?.avatar_url,
          last_message: c.last_message,
          last_message_time: c.last_message_time,
          unread_count: count || 0,
          online_status: false,
          blocked_by: c.blocked_by
        };
      }));

      setConversations(enriched);
      setLoading(false);
    } catch (e) {
      console.error(e);
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!activeConvId) return;
    
    // Reset view mode on new conversation select
    setViewMode('chat');
    setShowMenu(false);

    const fetchMessages = async () => {
      const { data } = await supabase.from('messages').select('*').eq('conversation_id', activeConvId).order('created_at', { ascending: true });
      if (data) setMessages(data);
      await supabase.from('messages').update({ is_read: true }).eq('conversation_id', activeConvId).neq('sender_id', user?.id);
      setConversations(prev => prev.map(c => c.id === activeConvId ? { ...c, unread_count: 0 } : c));
      
      const currentConv = conversations.find(c => c.id === activeConvId);
      if (currentConv && currentConv.other_user_id !== SUPPORT_ADMIN_ID) {
        loadClientInfo(currentConv.other_user_id);
      } else {
          setClientInfo(null);
      }
    };
    fetchMessages();
    const sub = supabase.channel(`chat:${activeConvId}`)
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'messages', filter: `conversation_id=eq.${activeConvId}` }, (payload) => {
        setMessages(prev => [...prev, payload.new as Message]);
        setTimeout(() => messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' }), 100);
      })
      .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'messages', filter: `conversation_id=eq.${activeConvId}` }, (payload) => {
        setMessages(prev => prev.map(m => m.id === payload.new.id ? { ...m, ...payload.new } : m));
      })
      .subscribe();
    return () => { supabase.removeChannel(sub); };
  }, [activeConvId]);

  useEffect(() => { messagesEndRef.current?.scrollIntoView({ behavior: 'auto' }); }, [messages]);

  const loadClientInfo = async (clientId: string) => {
    try {
      const { data: profile } = await supabase.from('profiles').select('*').eq('id', clientId).single();
      const { data: shop } = await supabase.from('shops').select('id').eq('owner_id', user?.id).maybeSingle();
      let clientStats = { total: 0, count: 0, last: null as unknown };
      if (shop) {
        const { data: orders } = await supabase.from('orders').select('total_amount').eq('user_id', clientId).eq('shop_id', shop.id).neq('status', 'cancelled');
        clientStats.total = orders?.reduce((acc, o) => acc + o.total_amount, 0) || 0;
        clientStats.count = orders?.length || 0;
        const { data: lastOrder } = await supabase.from('orders').select('date, shipping_address').eq('user_id', clientId).eq('shop_id', shop.id).order('date', {ascending: false}).limit(1).maybeSingle();
        clientStats.last = lastOrder;
      }
      setClientInfo({ id: clientId, full_name: profile?.full_name || 'Utilisateur', email: profile?.email || '', phone: profile?.phone || 'Non renseigné', avatar_url: profile?.avatar_url, total_spent: clientStats.total, orders_count: clientStats.count, last_order_date: clientStats.last?.date, address: clientStats.last?.shipping_address || 'Inconnue' });
    } catch (e) {}
  };

  const handleSendMessage = async (e?: React.FormEvent, fileUrl?: string, fileType: 'image' | 'file' = 'text' as unknown) => {
    e?.preventDefault();
    if ((!inputMessage.trim() && !fileUrl) || !activeConvId || !user) return;
    
    // Vérification blocage
    const currentConv = conversations.find(c => c.id === activeConvId);
    if (currentConv?.blocked_by) return;

    const textToSend = inputMessage;
    setInputMessage(''); setShowEmojiPicker(false);
    try {
      await supabase.from('messages').insert([{ conversation_id: activeConvId, sender_id: user.id, content: textToSend || (fileType === 'image' ? '📷 Image' : '📎 Fichier'), type: fileUrl ? fileType : 'text', media_url: fileUrl, is_read: false }]);
      await supabase.from('conversations').update({ last_message: textToSend || (fileType === 'image' ? '📷 Image' : '📎 Fichier'), last_message_time: new Date().toISOString() }).eq('id', activeConvId);
    } catch (e) { console.error("Send error", e); showToast("Erreur d'envoi"); }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !user) return;

    // CORRECTION C5-F16 — Validation type/taille sur fichiers chat
    const ALLOWED_TYPES_CHAT = [
      'image/jpeg', 'image/png', 'image/webp', 'image/gif', 
      'application/pdf'
    ];
    const MAX_SIZE_CHAT = 10 * 1024 * 1024;
    if (!ALLOWED_TYPES_CHAT.includes(file.type)) {
        showToast('Format non supporté. Utilisez une image (JPG, PNG, WebP, GIF) ou un fichier PDF.');
        return;
    }
    if (file.size > MAX_SIZE_CHAT) {
        showToast('Fichier trop volumineux. Maximum 10 Mo.');
        return;
    }

    setFileUploading(true);
    try {
      const fileExt = file.name.split('.').pop();
      // CORRECTION C3-F16 — chemin avec ${user.id} au début
      const fileName = `${user.id}/${activeConvId}/${Date.now()}.${fileExt}`;
      const { error: uploadError } = await supabase.storage.from('chat').upload(fileName, file); 
      if (uploadError) throw uploadError;
      const { data } = await supabase.storage.from('chat').createSignedUrl(fileName, 315360000);
      const type = file.type.startsWith('image/') ? 'image' : 'file';
      await handleSendMessage(undefined, data?.signedUrl, type);
    } catch (e) { showToast("Erreur upload: " + e.message); } finally { setFileUploading(false); }
  };

  const handleContactSupport = () => {
      // Redirection vers la page de ticket
      navigate('/dashboard/vendor/support');
  };

  const handleDeleteConversation = async () => {
      if (!activeConvId) return;
      setIsActionLoading(true);
      try {
          await supabase.from('messages').delete().eq('conversation_id', activeConvId);
          await supabase.from('conversations').delete().eq('id', activeConvId);
          
          setConversations(prev => prev.filter(c => c.id !== activeConvId));
          setActiveConvId(null);
          setIsMobileChatOpen(false);
          setViewMode('chat');
      } catch (err) {
          console.error("Erreur suppression:", err);
          showToast("Erreur lors de la suppression.");
      } finally {
          setIsActionLoading(false);
      }
  };

  const handleToggleBlock = async () => {
      if (!activeConvId || !user) return;
      setIsActionLoading(true);
      const currentConv = conversations.find(c => c.id === activeConvId);
      
      try {
          const isCurrentlyBlocked = !!currentConv?.blocked_by;
          const newBlockedBy = isCurrentlyBlocked ? null : user.id;

          await supabase.from('conversations')
              .update({ blocked_by: newBlockedBy })
              .eq('id', activeConvId);

          setConversations(prev => prev.map(c => c.id === activeConvId ? { ...c, blocked_by: newBlockedBy } : c));
          setShowMenu(false);
      } catch (err) {
          showToast("Erreur lors du blocage/déblocage.");
      } finally {
          setIsActionLoading(false);
      }
  };

  const activeConversation = conversations.find(c => c.id === activeConvId);
  const filteredConversations = conversations.filter(c => {
      const matchesSearch = c.name.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesFilter = filterType === 'all' ? true : c.unread_count > 0;
      return matchesSearch && matchesFilter;
  });

  const groupedMessages = messages.reduce((groups: unknown, message) => {
    const date = new Date(message.created_at).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' });
    if (!groups[date]) groups[date] = [];
    groups[date].push(message);
    return groups;
  }, {});

  const isBlocked = !!activeConversation?.blocked_by;
  const blockedByMe = activeConversation?.blocked_by === user?.id;

  return (
    <div className="flex h-[calc(100vh-120px)] bg-white dark:bg-[#0c1317] rounded-2xl overflow-hidden shadow-sm border border-gray-200 dark:border-gray-800 relative">
      
      {/* --- LEFT SIDEBAR (CONVERSATIONS) --- */}
      <div className={`${isMobileChatOpen ? 'hidden' : 'flex'} md:flex flex-col w-full md:w-[320px] lg:w-[360px] bg-white dark:bg-[#111b21] border-r border-gray-200 dark:border-gray-800 z-10 h-full`}>
        
        {/* Header Sidebar */}
        <div className="h-16 bg-[#f0f2f5] dark:bg-[#202c33] flex items-center justify-between px-4 shrink-0 border-b border-gray-200 dark:border-gray-800">
          <div className="flex items-center gap-3">
             <MalibaLogo size={28} showText={false} />
             <span className="font-black text-gray-800 dark:text-white uppercase italic tracking-tighter">Messages</span>
          </div>
          <div className="w-9 h-9 rounded-full bg-gray-300 overflow-hidden border-2 border-white dark:border-gray-600">
             {user?.user_metadata?.avatar_url && <img src={user.user_metadata.avatar_url} className="w-full h-full object-cover"/>}
          </div>
        </div>

        {/* Support Button */}
        <div className="p-3 bg-[#f0f2f5] dark:bg-[#202c33]">
            <button 
                onClick={handleContactSupport}
                className="flex items-center justify-center gap-2 w-full py-3 bg-blue-600 text-white rounded-xl font-black uppercase text-xs tracking-widest shadow-md hover:bg-blue-700 transition"
            >
                <LifeBuoy size={16}/> Contacter le Support
            </button>
        </div>

        {/* Search & Filter */}
        <div className="p-2 border-b border-gray-100 dark:border-gray-800 bg-white dark:bg-[#111b21]">
           <div className="relative bg-[#f0f2f5] dark:bg-[#202c33] rounded-lg h-9 flex items-center px-4 mb-2">
              <Search size={16} className="text-gray-500 dark:text-gray-400 mr-3"/>
              <input type="text" placeholder="Rechercher..." className="bg-transparent border-none outline-none text-sm w-full dark:text-white placeholder-gray-500" value={searchTerm} onChange={e => setSearchTerm(e.target.value)} />
           </div>
           
           <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
               {['all', 'unread'].map(type => (
                   <button key={type} onClick={() => setFilterType(type as unknown)} className={`px-3 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest whitespace-nowrap transition-colors ${filterType === type ? 'bg-green-100 text-green-700 dark:bg-[#00a884]/20 dark:text-[#00a884]' : 'bg-gray-100 dark:bg-[#202c33] text-gray-500 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-[#2a3942]'}`}>
                       {type === 'all' ? 'Tous' : 'Non lus'}
                   </button>
               ))}
           </div>
        </div>

        {/* List */}
        <div className="flex-1 overflow-y-auto custom-scrollbar">
           {filteredConversations.length === 0 ? (
               <div className="p-10 text-center text-gray-400 italic">Aucune conversation.</div>
           ) : filteredConversations.map(conv => (
             <div key={conv.id} onClick={() => { setActiveConvId(conv.id); setIsMobileChatOpen(true); }} className={`flex items-center gap-3 p-3 cursor-pointer hover:bg-[#f5f6f6] dark:hover:bg-[#202c33] transition-colors relative group ${activeConvId === conv.id ? 'bg-[#f0f2f5] dark:bg-[#2a3942]' : ''}`}>
                <div className="relative shrink-0">
                    <img src={conv.avatar_url || 'https://via.placeholder.com/50'} className={`w-12 h-12 rounded-full object-cover bg-gray-200 ${conv.blocked_by ? 'grayscale opacity-70' : ''}`} />
                    {conv.online_status && !conv.blocked_by && <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 rounded-full border-2 border-white dark:border-[#111b21]"></div>}
                    {conv.blocked_by && <div className="absolute bottom-0 right-0 w-4 h-4 bg-red-500 rounded-full border-2 border-white dark:border-[#111b21] flex items-center justify-center"><Ban size={10} className="text-white"/></div>}
                </div>
                <div className="flex-1 min-w-0 border-b border-gray-100 dark:border-gray-800 pb-3 group-last:border-none h-full flex flex-col justify-center">
                    <div className="flex justify-between items-baseline">
                        <h4 className={`text-sm truncate ${conv.unread_count > 0 ? 'font-black text-gray-900 dark:text-white' : 'font-bold text-gray-700 dark:text-gray-300'}`}>{conv.name}</h4>
                        <span className={`text-[10px] ${conv.unread_count > 0 ? 'text-green-500 font-bold' : 'text-gray-400'}`}>{new Date(conv.last_message_time).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
                    </div>
                    <div className="flex justify-between items-center mt-0.5">
                        <p className={`text-xs truncate pr-2 ${conv.unread_count > 0 ? 'text-gray-900 dark:text-white font-bold' : 'text-gray-500 dark:text-gray-400 font-medium'} ${conv.blocked_by ? 'text-red-400 italic' : ''}`}>
                            {conv.blocked_by ? "Conversation bloquée" : conv.last_message}
                        </p>
                        {conv.unread_count > 0 && <div className="flex items-center gap-1"><span className="bg-green-500 text-white text-[10px] font-bold rounded-full min-w-[18px] h-[18px] flex items-center justify-center px-1">{conv.unread_count}</span></div>}
                    </div>
                </div>
             </div>
           ))}
        </div>
      </div>

      {/* --- MAIN CHAT AREA --- */}
      <div className={`${isMobileChatOpen ? 'flex' : 'hidden md:flex'} flex-1 flex-col bg-[#efeae2] dark:bg-[#0b141a] relative min-w-0`}>
        {activeConvId && activeConversation ? (
            viewMode === 'delete_confirm' ? (
                // --- VIEW: DELETE CONFIRMATION ---
                <div className="flex-1 flex flex-col items-center justify-center p-6 bg-white dark:bg-[#111b21] animate-fade-in text-center">
                    <div className="w-24 h-24 bg-red-100 dark:bg-red-900/30 rounded-full flex items-center justify-center text-red-500 mb-6 border-4 border-white dark:border-[#111b21] shadow-xl">
                        <Trash2 size={40} />
                    </div>
                    <h2 className="text-2xl font-black text-gray-900 dark:text-white uppercase italic tracking-tighter mb-2">Supprimer la conversation ?</h2>
                    <p className="text-gray-500 dark:text-gray-400 text-sm max-w-xs mb-8">
                        Attention, cette action est irréversible. Tout l'historique des messages avec <span className="font-bold text-gray-800 dark:text-white">{activeConversation.name}</span> sera effacé définitivement.
                    </p>
                    <div className="flex gap-4 w-full max-w-sm">
                        <button 
                            onClick={() => setViewMode('chat')}
                            className="flex-1 py-3 bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 rounded-xl font-bold uppercase text-xs tracking-widest hover:bg-gray-200 transition"
                        >
                            Annuler
                        </button>
                        <button 
                            onClick={handleDeleteConversation}
                            disabled={isActionLoading}
                            className="flex-1 py-3 bg-red-600 text-white rounded-xl font-bold uppercase text-xs tracking-widest hover:bg-red-700 transition shadow-lg flex items-center justify-center gap-2"
                        >
                            {isActionLoading ? <Loader size={16} className="animate-spin"/> : <Trash2 size={16}/>} Confirmer
                        </button>
                    </div>
                </div>
            ) : (
                // --- VIEW: CHAT ---
                <>
                    {/* Chat Header */}
                    <div className="h-16 bg-[#f0f2f5] dark:bg-[#202c33] flex items-center justify-between px-4 py-2 shrink-0 z-20 border-b border-gray-200 dark:border-gray-800">
                        <div className="flex items-center gap-3 cursor-pointer" onClick={() => activeConversation.other_user_id !== SUPPORT_ADMIN_ID && setShowInfoPanel(!showInfoPanel)}>
                            <button onClick={(e) => { e.stopPropagation(); setIsMobileChatOpen(false); }} className="md:hidden p-1 -ml-2 text-gray-500"><ChevronLeft size={24}/></button>
                            <img src={activeConversation.avatar_url || 'https://via.placeholder.com/50'} className="w-10 h-10 rounded-full object-cover bg-gray-200" />
                            <div>
                                <h3 className="font-bold text-gray-900 dark:text-white text-sm leading-tight">{activeConversation.name}</h3>
                                {activeConversation.other_user_id !== SUPPORT_ADMIN_ID && <p className="text-[10px] text-gray-500">cliquez pour les infos</p>}
                            </div>
                        </div>
                        <div className="flex items-center gap-2 text-gray-500 dark:text-gray-400">
                             {/* Bouton Suppression (Corbeille) - Interdit pour le Support */}
                            {activeConversation.other_user_id !== SUPPORT_ADMIN_ID && (
                                <button 
                                    onClick={() => setViewMode('delete_confirm')}
                                    className="p-2 hover:bg-red-50 hover:text-red-500 dark:hover:bg-red-900/20 rounded-full transition"
                                    title="Supprimer la conversation"
                                >
                                    <Trash2 size={20}/>
                                </button>
                            )}

                            {/* MENU DROPDOWN (Bloquer, etc.) */}
                            {activeConversation.other_user_id !== SUPPORT_ADMIN_ID && (
                                <div className="relative" ref={menuRef}>
                                    <button onClick={() => setShowMenu(!showMenu)} className={`p-2 rounded-full transition ${showMenu ? 'bg-gray-200 dark:bg-gray-700' : 'hover:bg-gray-200 dark:hover:bg-gray-700'}`}><MoreVertical size={20}/></button>
                                    
                                    {showMenu && (
                                        <div className="absolute right-0 top-full mt-2 w-48 bg-white dark:bg-[#202c33] shadow-xl rounded-xl border border-gray-100 dark:border-gray-700 z-50 overflow-hidden animate-fade-in">
                                            <button 
                                                onClick={() => setShowInfoPanel(!showInfoPanel)}
                                                className="w-full text-left px-4 py-3 text-sm hover:bg-gray-50 dark:hover:bg-[#111b21] dark:text-white flex items-center gap-2"
                                            >
                                                <Info size={16}/> Infos Contact
                                            </button>
                                            
                                            {/* Bouton Bloquer/Débloquer (Conditionnel) */}
                                            {(!isBlocked || blockedByMe) && (
                                                <button 
                                                    onClick={handleToggleBlock}
                                                    className={`w-full text-left px-4 py-3 text-sm flex items-center gap-2 border-t border-gray-100 dark:border-gray-700 ${blockedByMe ? 'text-green-600 hover:bg-green-50 dark:hover:bg-green-900/10' : 'text-red-600 hover:bg-red-50 dark:hover:bg-red-900/10'}`}
                                                    disabled={isActionLoading}
                                                >
                                                    {blockedByMe ? <Unlock size={16}/> : <Ban size={16}/>}
                                                    {blockedByMe ? "Débloquer l'utilisateur" : "Bloquer l'utilisateur"}
                                                </button>
                                            )}
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Messages List */}
                    <div className="flex-1 overflow-y-auto p-4 space-y-6 relative z-10 custom-scrollbar">
                        {Object.keys(groupedMessages).map((date) => (
                            <div key={date}>
                                <div className="flex justify-center mb-4 sticky top-2 z-10">
                                    <span className="bg-white/80 dark:bg-[#202c33] text-gray-600 dark:text-gray-300 text-[10px] font-bold px-3 py-1 rounded-lg shadow-sm backdrop-blur-sm uppercase tracking-widest">{date}</span>
                                </div>
                                <div className="space-y-1">
                                    {groupedMessages[date].map((msg: Message) => (
                                        <div key={msg.id} className={`flex ${msg.sender_id === user?.id ? 'justify-end' : 'justify-start'} group`}>
                                            <div className={`relative max-w-[85%] md:max-w-[65%] rounded-xl px-3 py-2 text-sm shadow-sm ${msg.sender_id === user?.id ? 'bg-[#d9fdd3] dark:bg-[#005c4b] text-gray-900 dark:text-white rounded-tr-none' : 'bg-white dark:bg-[#202c33] text-gray-900 dark:text-white rounded-tl-none'}`}>
                                                {msg.type === 'image' && msg.media_url && <div className="mb-2 rounded-lg overflow-hidden cursor-pointer" onClick={() => window.open(msg.media_url, '_blank')}><img src={msg.media_url} alt="Media" className="max-h-64 w-auto object-cover" /></div>}
                                                {msg.type === 'file' && msg.media_url && (
                                                    <a href={msg.media_url} target="_blank" className="flex items-center gap-3 bg-black/5 dark:bg-white/10 p-3 rounded-lg mb-2 border border-white/20">
                                                        <FileText size={24} className="text-gray-500 dark:text-gray-300"/><span className="font-medium underline truncate">Télécharger</span>
                                                    </a>
                                                )}
                                                <div className="flex flex-wrap gap-x-2 items-end"><span className="whitespace-pre-wrap leading-relaxed">{msg.content}</span><div className="flex items-center gap-1 ml-auto shrink-0 select-none h-4"><span className="text-[9px] text-gray-500 dark:text-gray-400 mt-1">{new Date(msg.created_at).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>{msg.sender_id === user?.id && <span className={`mt-1 ${msg.is_read ? 'text-[#53bdeb]' : 'text-gray-400'}`}>{msg.is_read ? <CheckCheck size={16}/> : <Check size={16}/>}</span>}</div></div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        ))}
                        <div ref={messagesEndRef} />
                    </div>

                    {/* Input Area */}
                    <div className="bg-[#f0f2f5] dark:bg-[#202c33] flex flex-col shrink-0 z-20">
                        {isBlocked ? (
                            <div className={`p-6 text-center border-t ${blockedByMe ? 'bg-red-50 dark:bg-red-900/20' : 'bg-gray-100 dark:bg-[#111b21]'}`}>
                                {blockedByMe ? (
                                    <div className="flex flex-col items-center gap-3">
                                        <div className="w-12 h-12 bg-red-100 text-red-600 rounded-full flex items-center justify-center"><Lock size={24}/></div>
                                        <p className="text-sm font-bold text-red-600">Vous avez bloqué cet utilisateur.</p>
                                        <button 
                                            onClick={handleToggleBlock} 
                                            disabled={isActionLoading}
                                            className="px-6 py-2 bg-white border border-red-200 text-red-600 rounded-xl font-bold text-xs uppercase tracking-widest shadow-sm hover:bg-red-50 transition flex items-center gap-2"
                                        >
                                            {isActionLoading ? <Loader size={16} className="animate-spin"/> : <Unlock size={16}/>} Débloquer
                                        </button>
                                    </div>
                                ) : (
                                    <div className="flex flex-col items-center gap-2 text-gray-500">
                                        <Ban size={24}/>
                                        <p className="font-medium text-sm">Vous ne pouvez plus répondre à cette conversation.</p>
                                    </div>
                                )}
                            </div>
                        ) : (
                            <>
                                <div className="px-4 py-2 flex gap-2 overflow-x-auto no-scrollbar">
                                    {QUICK_REPLIES.map(reply => (
                                        <button key={reply} onClick={() => setInputMessage(reply)} className="whitespace-nowrap px-3 py-1 bg-white dark:bg-[#2a3942] text-gray-600 dark:text-gray-300 rounded-full text-[10px] font-bold shadow-sm hover:bg-gray-100 dark:hover:bg-[#111b21] transition border border-gray-200 dark:border-gray-700">{reply}</button>
                                    ))}
                                </div>
                                <div className="px-4 py-3 flex items-end gap-2 relative">
                                    {showEmojiPicker && (
                                        <div ref={emojiRef} className="absolute bottom-16 left-4 bg-white dark:bg-[#2a3942] p-2 rounded-xl shadow-2xl border border-gray-100 dark:border-gray-700 grid grid-cols-5 gap-2 z-50 animate-fade-in w-64">
                                            {EMOJIS.map(e => <button key={e} onClick={() => { setInputMessage(prev => prev + e); setShowEmojiPicker(false); }} className="text-2xl hover:bg-gray-100 dark:hover:bg-white/10 p-1.5 rounded transition">{e}</button>)}
                                        </div>
                                    )}
                                    <button onClick={() => setShowEmojiPicker(!showEmojiPicker)} className={`p-2 transition mb-1 rounded-full ${showEmojiPicker ? 'text-primary' : 'text-gray-500 dark:text-gray-400'}`}><Smile size={24}/></button>
                                    <button onClick={() => fileInputRef.current?.click()} className="p-2 text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 transition mb-1">{fileUploading ? <Loader size={24} className="animate-spin"/> : <Paperclip size={24}/>}</button>
                                    <input type="file" ref={fileInputRef} className="hidden" onChange={handleFileUpload} />
                                    <div className="flex-1 bg-white dark:bg-[#2a3942] rounded-2xl px-4 py-3 shadow-sm border border-transparent focus-within:border-primary/50 transition-colors">
                                        <textarea rows={1} placeholder="Tapez un message" className="w-full bg-transparent border-none outline-none text-gray-900 dark:text-white resize-none max-h-32 custom-scrollbar" value={inputMessage} onChange={e => setInputMessage(e.target.value)} onKeyDown={e => { if(e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSendMessage(e); }}} style={{minHeight: '24px'}} />
                                    </div>
                                    <button onClick={handleSendMessage} disabled={!inputMessage.trim()} className="p-3 bg-[#00a884] hover:bg-[#008f6f] text-white rounded-full shadow-md transition transform active:scale-95 mb-1 disabled:opacity-50 disabled:cursor-not-allowed"><Send size={20} className="ml-0.5 mt-0.5"/></button>
                                </div>
                            </>
                        )}
                    </div>
                </>
            )
        ) : (
            <div className="flex-1 flex flex-col items-center justify-center bg-[#f0f2f5] dark:bg-[#222e35] border-b-[6px] border-[#43c4a5] text-center p-10">
                <div className="max-w-md">
                    <img src="https://cdni.iconscout.com/illustration/premium/thumb/web-chat-illustration-download-in-svg-png-gif-file-formats--chatting-online-conversation-messaging-application-business-activity-pack-people-illustrations-3694086.png" className="w-48 md:w-64 mx-auto opacity-80 mix-blend-multiply dark:mix-blend-normal mb-8"/>
                    <h1 className="text-2xl md:text-3xl font-light text-gray-700 dark:text-gray-200 mb-4">MALIBA Web</h1>
                    <p className="text-sm text-gray-500 dark:text-gray-400">Sélectionnez une discussion pour commencer à échanger avec vos clients.</p>
                </div>
            </div>
        )}
      </div>

      {/* --- RIGHT SIDEBAR (DRAWER ON MOBILE/TABLET) --- */}
      {/* Panel */}
      {showInfoPanel && activeConversation && activeConversation.other_user_id !== SUPPORT_ADMIN_ID && (
        <div className={`fixed inset-y-0 right-0 z-50 w-[85%] max-w-[350px] bg-white dark:bg-[#111b21] shadow-2xl transform transition-transform duration-300 ease-in-out border-l border-gray-200 dark:border-gray-800 lg:static lg:transform-none lg:shadow-none lg:z-0 lg:w-[350px] lg:flex lg:flex-col lg:shrink-0 ${showInfoPanel && activeConversation ? 'translate-x-0' : 'translate-x-full lg:hidden'}`}>
            <div className="flex flex-col h-full">
                <div className="h-16 bg-[#f0f2f5] dark:bg-[#202c33] flex items-center gap-4 px-6 border-b border-gray-200 dark:border-gray-800 shrink-0">
                    <button onClick={() => setShowInfoPanel(false)} className="text-gray-500"><X size={20}/></button>
                    <span className="font-medium text-gray-700 dark:text-gray-200">Infos du contact</span>
                </div>
                <div className="flex-1 overflow-y-auto custom-scrollbar p-6 space-y-6">
                    <div className="bg-white dark:bg-[#202c33] p-6 rounded-lg shadow-sm text-center relative">
                        <Link to="/dashboard/vendor/customers" className="absolute top-3 right-3 p-2 bg-gray-100 dark:bg-gray-700 rounded-full hover:bg-primary hover:text-white transition" title="Voir fiche client"><User size={16}/></Link>
                        <img src={clientInfo?.avatar_url || activeConversation.avatar_url} className="w-24 h-24 rounded-full mx-auto mb-3 object-cover border-4 border-[#f0f2f5] dark:border-[#111b21]"/>
                        <h2 className="text-xl font-medium text-gray-900 dark:text-white mb-1">{clientInfo?.full_name || activeConversation.name}</h2>
                        <p className="text-gray-500 text-sm">{clientInfo?.phone}</p>
                    </div>
                    <div className="bg-white dark:bg-[#202c33] rounded-lg shadow-sm overflow-hidden">
                        <div className="p-4 border-b border-gray-100 dark:border-gray-700">
                            <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Détails Client</h4>
                            <div className="space-y-3">
                                <div className="flex items-start gap-3"><ShoppingBag size={18} className="text-gray-400 mt-0.5"/><div><p className="text-sm font-medium dark:text-white">{clientInfo?.orders_count || 0} Commandes</p><p className="text-xs text-gray-500">Total: {formatCurrency(clientInfo?.total_spent || 0)}</p></div></div>
                                <div className="flex items-start gap-3"><Calendar size={18} className="text-gray-400 mt-0.5"/><div><p className="text-sm font-medium dark:text-white">Dernier achat</p><p className="text-xs text-gray-500">{clientInfo?.last_order_date ? new Date(clientInfo.last_order_date).toLocaleDateString() : 'Jamais'}</p></div></div>
                            </div>
                        </div>
                        <div className="p-4 bg-gray-50 dark:bg-gray-800/50"><h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Adresse Livraison</h4><p className="text-sm text-gray-600 dark:text-gray-300 leading-relaxed">{clientInfo?.address}</p></div>
                    </div>
                    <div className="space-y-2"><button className="w-full py-3 bg-red-50 hover:bg-red-100 text-red-600 rounded-lg text-sm font-bold flex items-center justify-center gap-2 transition"><X size={16}/> Bloquer {activeConversation.name}</button><button className="w-full py-3 text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg text-sm font-bold transition">Signaler un problème</button></div>
                </div>
            </div>
        </div>
      )}

    </div>
  );
};
