
import React, { useState, useEffect, useRef } from 'react';
import { 
  Send, ArrowLeft, MoreVertical, Trash2, Ban, 
  Archive, Paperclip, Smile, CheckCheck, X, User, 
  Search, Phone, MapPin, Calendar, Flag, Info,
  Clock, CheckCircle, AlertCircle, Loader, ShieldCheck, Mail, ShoppingBag, Wallet,
  MessageSquare, Users, TrendingUp, PhoneCall, Image as ImageIcon, FileText, Download
} from 'lucide-react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabaseClient';
import { formatCurrency } from '../components/VendorUI';

// --- CONSTANTES ---
const QUICK_REPLIES_VENDOR = ["Bonjour !", "Colis expédié", "En stock", "Merci !"];
const EMOJIS = ["😊", "👍", "❤️", "🔥", "🙌", "📦", "💰", "✨", "🤝", "🙏", "✅", "📍"];

interface MessagesProps {
    viewMode?: 'clients' | 'support' | 'all';
    role?: 'client' | 'vendor';
}

export const Messages: React.FC<MessagesProps> = ({ role = 'client' }) => {
  const { user } = useAuth();
  const [searchParams] = useSearchParams();
  const conversationIdFromUrl = searchParams.get('conversation_id');
  
  const [activeConversation, setActiveConversation] = useState<string | null>(conversationIdFromUrl);
  const [conversations, setConversations] = useState<unknown[]>([]);
  const [messages, setMessages] = useState<unknown[]>([]);
  const [inputMessage, setInputMessage] = useState("");
  const [showProfile, setShowProfile] = useState(false); 
  const [showOptionsMenu, setShowOptionsMenu] = useState(false);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [filePreview, setFilePreview] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [clientProfile, setClientProfile] = useState<unknown>(null);
  const [loadingClient, setLoadingClient] = useState(false);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [upToast, setUpToast] = useState<{msg:string,type:string}|null>(null);
  const showToast = (msg: string, type = 'success') => { setUpToast({msg, type}); setTimeout(() => setUpToast(null), 3000); };
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const optionsRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (optionsRef.current && !optionsRef.current.contains(event.target as Node)) {
        setShowOptionsMenu(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
      if (!user) return;
      const fetchConversations = async () => {
          try {
              // Restriction stricte : l'utilisateur ne voit que ses propres conversations
              const query = supabase.from('conversations')
                .select('*')
                .or(`client_id.eq.${user.id},vendor_id.eq.${user.id}`)
                .order('last_message_time', { ascending: false });

              const { data, error } = await query;
              if (error) throw error;

              const enriched = await Promise.all((data || []).map(async (conv: unknown) => {
                  const isUserClient = conv.client_id === user.id;
                  const otherUserId = isUserClient ? conv.vendor_id : conv.client_id;
                  let name = "Utilisateur", avatar = null;
                  
                  if (isUserClient) {
                      const { data: shop } = await supabase.from('shops').select('name, logo').eq('owner_id', otherUserId).maybeSingle();
                      name = shop?.name || "Vendeur"; avatar = shop?.logo;
                  } else {
                      const { data: profile } = await supabase.from('profiles').select('full_name, avatar_url').eq('id', otherUserId).maybeSingle();
                      name = profile?.full_name || `Client #${otherUserId.slice(0, 4)}`; avatar = profile?.avatar_url;
                  }
                  
                  const { count } = await supabase.from('messages').select('*', { count: 'exact', head: true }).eq('conversation_id', conv.id).neq('sender_id', user.id).eq('is_read', false);
                  return { ...conv, name, avatar, otherUserId, unreadCount: count || 0 };
              }));
              setConversations(enriched);
          } catch (error) { console.error(error); } finally { setLoading(false); }
      };
      fetchConversations();
  }, [user, role]);

  useEffect(() => {
      if (!activeConversation || !user) return;
      const loadData = async () => {
          const { data } = await supabase.from('messages').select('*').eq('conversation_id', activeConversation).order('created_at', { ascending: true });
          if (data) {
              setMessages((data || []).map((m: unknown) => ({ ...m, sender: m.sender_id === user.id ? 'me' : 'other' })));
              await supabase.from('messages').update({ is_read: true }).eq('conversation_id', activeConversation).neq('sender_id', user.id);
          }
          if (role === 'vendor') {
              const conv = (conversations || []).find(c => c.id === activeConversation);
              if (conv) {
                  setLoadingClient(true);
                  try {
                      const { data: profile } = await supabase.from('profiles').select('*').eq('id', conv.otherUserId).maybeSingle();
                      const { data: shop } = await supabase.from('shops').select('id').eq('owner_id', user.id).maybeSingle();
                      if (shop) {
                          const { data: orders } = await supabase.from('orders').select('total_amount, status, date').eq('user_id', conv.otherUserId).eq('shop_id', shop.id).neq('status', 'cancelled');
                          const totalSpent = orders?.reduce((acc, o) => acc + (o.total_amount || 0), 0) || 0;
                          setClientProfile({ ...(profile || {}), totalSpent, orderCount: orders?.length || 0, lastOrderDate: orders?.[0]?.date, full_name: profile?.full_name || conv.name, avatar_url: profile?.avatar_url || conv.avatar });
                      }
                  } catch (e) { console.error(e); } finally { setLoadingClient(false); }
              }
          }
      };
      loadData();
      const sub = supabase.channel(`chat:${activeConversation}`).on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'messages', filter: `conversation_id=eq.${activeConversation}` }, (payload) => {
          if (payload.new.sender_id !== user.id) setMessages(prev => [...prev, { ...payload.new, sender: 'other' }]);
      }).subscribe();
      return () => { supabase.removeChannel(sub); };
  }, [activeConversation, user, role, (conversations || []).length]);

  useEffect(() => { messagesEndRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages]);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) {
          setSelectedFile(file);
          if (file.type.startsWith('image/')) setFilePreview(URL.createObjectURL(file));
          else setFilePreview(null);
      }
  };

  const handleSendMessage = async (e: React.FormEvent) => {
      e.preventDefault();
      if ((!inputMessage.trim() && !selectedFile) || !activeConversation || !user) return;
      
      setUploading(true);
      let mediaUrl = null;
      let messageType = 'text';

      try {
          if (selectedFile) {
              const fileExt = selectedFile.name.split('.').pop();
              const fileName = `chat/${Date.now()}.${fileExt}`;
              const { error: uploadError } = await supabase.storage.from('products').upload(fileName, selectedFile);
              if (uploadError) throw uploadError;
              const { data } = supabase.storage.from('products').getPublicUrl(fileName);
              mediaUrl = data.publicUrl;
              messageType = selectedFile.type.startsWith('image/') ? 'image' : 'file';
          }

          const { error } = await supabase.from('messages').insert([{ 
              conversation_id: activeConversation, 
              sender_id: user.id, 
              content: inputMessage, 
              media_url: mediaUrl,
              type: messageType 
          }]);
          if (error) throw error;

          // --- TRIGGER NOTIFICATION MESSAGE ---
          const currentConv = (conversations || []).find(c => c.id === activeConversation);
          if (currentConv) {
              const isMeVendor = currentConv.vendor_id === user.id;
              const { data: myShop } = isMeVendor ? await supabase.from('shops').select('logo').eq('owner_id', user.id).single() : { data: null };

              await supabase.from('notifications').insert([{
                  user_id: currentConv.otherUserId,
                  title: 'Nouveau message',
                  message: `${user.user_metadata?.full_name || 'Un utilisateur'} vous a envoyé un message : "${inputMessage.substring(0, 30)}..."`,
                  type: 'message',
                  link: isMeVendor ? `/dashboard/client/messages?conversation_id=${activeConversation}` : `/dashboard/vendor/messages?conversation_id=${activeConversation}`,
                  shop_logo: myShop?.logo || null
              }]);
          }
          
          setMessages(prev => [...prev, { content: inputMessage, media_url: mediaUrl, type: messageType, sender: 'me', created_at: new Date().toISOString() }]);
          setInputMessage(""); setSelectedFile(null); setFilePreview(null); setShowEmojiPicker(false);
      } catch (err) { showToast("Erreur d'envoi"); } finally { setUploading(false); }
  };

  const currentConv = (conversations || []).find(c => c.id === activeConversation);

  return (
    <div className="max-w-6xl mx-auto w-full px-0 md:px-4 py-0 md:py-2 h-[calc(100vh-140px)] animate-fade-in overflow-hidden">
      <div className="flex h-full bg-white dark:bg-dark-lighter rounded-none md:rounded-3xl border-0 md:border border-gray-100 dark:border-gray-800 overflow-hidden relative shadow-none">
          <div className={`${activeConversation ? 'hidden md:flex' : 'flex'} w-full md:w-72 lg:w-80 border-r border-gray-100 dark:border-gray-800 flex-col bg-white dark:bg-dark-lighter shrink-0 z-10`}>
              <div className="p-4 border-b border-gray-50 dark:border-gray-800">
                  <div className="relative group">
                      <Search className="absolute left-3 top-2.5 text-gray-400 group-focus-within:text-primary transition-colors" size={16}/>
                      <input 
                          type="text" placeholder="Rechercher..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)}
                          className="w-full pl-9 pr-4 py-2 bg-gray-50 dark:bg-gray-800 rounded-xl text-xs font-bold outline-none border border-transparent focus:ring-2 focus:ring-primary/20 dark:text-white transition-all"
                      />
                  </div>
              </div>
              <div className="flex-1 overflow-y-auto custom-scrollbar p-2 space-y-1 overflow-x-hidden">
                  {(conversations || []).map(conv => (
                      <div 
                          key={conv.id} onClick={() => setActiveConversation(conv.id)}
                          className={`p-3 cursor-pointer rounded-2xl flex items-center gap-3 transition-all ${activeConversation === conv.id ? 'bg-primary/10 text-primary border border-primary/20' : 'hover:bg-gray-50 dark:hover:bg-gray-800 border border-transparent'}`}
                      >
                          <div className="w-10 h-10 rounded-full bg-gray-100 dark:bg-gray-700 overflow-hidden shrink-0 relative">
                              {conv.avatar ? <img src={conv.avatar} className="w-full h-full object-cover" /> : <div className="w-full h-full flex items-center justify-center font-black text-primary uppercase text-sm">{conv.name?.charAt(0)}</div>}
                              <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-green-500 rounded-full border-2 border-white dark:border-dark-lighter"></span>
                          </div>
                          <div className="flex-1 min-w-0">
                              <p className={`font-black text-xs truncate uppercase tracking-tighter ${activeConversation === conv.id ? 'text-primary' : 'text-gray-900 dark:text-white'}`}>{conv.name}</p>
                              <p className="text-[10px] font-bold truncate mt-0.5 text-gray-400">{conv.last_message || 'Nouvelle discussion'}</p>
                          </div>
                      </div>
                  ))}
              </div>
          </div>

          <div className={`${activeConversation ? 'flex' : 'hidden md:flex'} flex-1 min-w-0 flex-col bg-white dark:bg-dark relative z-0 overflow-hidden`}>
              {activeConversation ? (
                  <>
                      <div className="p-3 md:p-4 border-b border-gray-100 dark:border-gray-800 bg-white dark:bg-dark-lighter flex items-center justify-between h-14 md:h-16 shrink-0">
                          <div className="flex items-center gap-3 min-w-0">
                             <button onClick={() => setActiveConversation(null)} className="md:hidden p-2 text-gray-400 shrink-0"><ArrowLeft size={20}/></button>
                             <div className="w-8 h-8 md:w-9 md:h-9 rounded-full bg-primary/10 flex items-center justify-center text-primary font-black shrink-0 overflow-hidden">
                                {currentConv?.avatar ? <img src={currentConv.avatar} className="w-full h-full object-cover"/> : currentConv?.name?.charAt(0)}
                             </div>
                             <div className="min-w-0">
                                 <h3 className="font-black text-[11px] md:text-xs text-gray-900 dark:text-white uppercase italic tracking-tighter truncate leading-tight">{currentConv?.name}</h3>
                                 <p className="text-[9px] font-black text-green-500 uppercase flex items-center gap-1"><span className="w-1 h-1 bg-green-500 rounded-full"></span> En ligne</p>
                             </div>
                          </div>
                          <div className="flex items-center gap-1 md:gap-2 shrink-0">
                               {role === 'vendor' && <button onClick={() => setShowProfile(!showProfile)} className={`p-2 rounded-lg transition-all ${showProfile ? 'bg-primary text-white' : 'text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800'}`}><User size={18}/></button>}
                               <div className="relative" ref={optionsRef}>
                                   <button onClick={() => setShowOptionsMenu(!showOptionsMenu)} className={`p-2 rounded-lg transition-all ${showOptionsMenu ? 'bg-gray-100 dark:bg-gray-800 text-primary' : 'text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800'}`}><MoreVertical size={18}/></button>
                                   {showOptionsMenu && (
                                       <div className="absolute right-0 mt-2 w-48 bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-xl shadow-xl z-[100] py-1 animate-fade-in">
                                          <button onClick={() => {showToast("Discussion archivée"); setShowOptionsMenu(false);}} className="w-full px-4 py-2 text-left text-[11px] font-bold text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 flex items-center gap-2"><Archive size={14}/> Archiver</button>
                                          <button onClick={() => {showToast("Utilisateur bloqué"); setShowOptionsMenu(false);}} className="w-full px-4 py-2 text-left text-[11px] font-bold text-red-500 hover:bg-red-50 dark:hover:bg-red-900/10 flex items-center gap-2"><Ban size={14}/> Bloquer l'utilisateur</button>
                                       </div>
                                   )}
                               </div>
                          </div>
                      </div>
                      <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-4 custom-scrollbar bg-gray-50/20 dark:bg-dark/20 overflow-x-hidden">
                          {(messages || []).map((m, i) => (
                              <div key={i} className={`flex ${m.sender === 'me' ? 'justify-end' : 'justify-start'} animate-fade-in w-full`}>
                                  <div className={`max-w-[85%] md:max-w-[70%] p-3 rounded-2xl text-[12px] md:text-[13px] font-medium break-words overflow-wrap-anywhere shadow-sm ${m.sender === 'me' ? 'bg-primary text-white rounded-br-none' : 'bg-white dark:bg-gray-800 dark:text-white rounded-bl-none border border-gray-100 dark:border-gray-700'}`}>
                                      {m.type === 'image' && m.media_url && <img src={m.media_url} className="rounded-xl mb-2 max-h-60 w-full object-cover cursor-pointer hover:opacity-90" onClick={() => window.open(m.media_url)} />}
                                      {m.type === 'file' && m.media_url && (
                                          <a href={m.media_url} target="_blank" className="flex items-center gap-2 p-2 bg-white/10 rounded-lg mb-2 border border-white/20">
                                              <FileText size={20}/> <span className="text-[10px] font-bold truncate">Télécharger fichier</span> <Download size={14} className="ml-auto"/>
                                          </a>
                                      )}
                                      {m.content}
                                      <div className={`text-[8px] mt-1 text-right opacity-60 font-bold ${m.sender === 'me' ? 'text-white' : 'text-gray-400'}`}>{new Date(m.created_at).toLocaleTimeString([], {hour:'2-digit', minute:'2-digit'})}</div>
                                  </div>
                              </div>
                          ))}
                          <div ref={messagesEndRef} />
                      </div>
                      <div className="px-4 py-3 bg-white dark:bg-dark border-t border-gray-50 dark:border-gray-800 shrink-0">
                          {selectedFile && (
                              <div className="mb-3 p-2 bg-gray-50 dark:bg-gray-800 rounded-xl flex items-center gap-3 border border-dashed border-primary/30 animate-fade-in">
                                  {filePreview ? <img src={filePreview} className="w-10 h-10 rounded-lg object-cover" /> : <div className="p-2 bg-primary/10 text-primary rounded-lg"><FileText size={20}/></div>}
                                  <div className="flex-1 min-w-0"><p className="text-[10px] font-black text-gray-900 dark:text-white truncate">{selectedFile.name}</p><p className="text-[9px] text-gray-400 uppercase">Prêt à l'envoi</p></div>
                                  <button onClick={() => {setSelectedFile(null); setFilePreview(null);}} className="p-1.5 text-red-500 hover:bg-red-50 rounded-lg"><X size={16}/></button>
                              </div>
                          )}
                          <div className="flex gap-2 mb-2 overflow-x-auto no-scrollbar py-1">
                              {role === 'vendor' && QUICK_REPLIES_VENDOR.map((rep, idx) => (
                                  <button key={idx} onClick={() => setInputMessage(rep)} className="whitespace-nowrap px-3 py-1.5 bg-gray-50 dark:bg-gray-800 text-gray-600 dark:text-gray-400 rounded-lg text-[9px] font-black uppercase tracking-widest hover:bg-primary/10 hover:text-primary transition-all border border-gray-100 dark:border-gray-700">{rep}</button>
                              ))}
                          </div>
                          <div className="relative">
                            {showEmojiPicker && (
                                <div className="absolute bottom-full left-0 mb-4 bg-white dark:bg-dark-lighter border border-gray-100 dark:border-gray-700 rounded-2xl p-3 shadow-2xl z-50 grid grid-cols-6 gap-2 animate-fade-in">
                                    {(EMOJIS || []).map(e => <button key={e} onClick={() => {setInputMessage(prev => prev + e); setShowEmojiPicker(false);}} className="text-xl hover:scale-125 transition-transform p-1">{e}</button>)}
                                </div>
                            )}
                            <form onSubmit={handleSendMessage} className="bg-gray-50 dark:bg-gray-800/50 rounded-2xl p-1.5 flex items-center gap-1 border border-gray-100 dark:border-gray-700 focus-within:border-primary/30 transition-all">
                                <button type="button" onClick={() => setShowEmojiPicker(!showEmojiPicker)} className={`p-2 transition-colors ${showEmojiPicker ? 'text-primary' : 'text-gray-400 hover:text-primary'}`}><Smile size={20}/></button>
                                <button type="button" onClick={() => fileInputRef.current?.click()} className="p-2 text-gray-400 hover:text-primary shrink-0"><Paperclip size={18}/></button>
                                <input ref={fileInputRef} type="file" className="hidden" onChange={handleFileSelect} />
                                <input 
                                    value={inputMessage} onChange={(e) => setInputMessage(e.target.value)} placeholder="Message..."
                                    className="flex-1 min-w-0 bg-transparent px-2 py-1 text-xs md:text-sm font-bold outline-none dark:text-white placeholder-gray-400"
                                />
                                <button type="submit" disabled={uploading || (!inputMessage.trim() && !selectedFile)} className="bg-primary text-white w-9 h-9 md:w-10 md:h-10 rounded-xl flex items-center justify-center hover:bg-purple-700 transition disabled:opacity-50 shrink-0">
                                    {uploading ? <Loader className="animate-spin" size={18}/> : <Send size={18}/>}
                                </button>
                            </form>
                          </div>
                      </div>
                  </>
              ) : (
                  <div className="flex-1 flex flex-col items-center justify-center text-center p-8 bg-gray-50/20 dark:bg-dark/20">
                      <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mb-4"><MessageSquare size={32} className="text-primary opacity-40"/></div>
                      <h3 className="text-sm font-black text-gray-900 dark:text-white uppercase italic tracking-tighter">Messagerie</h3>
                      <p className="text-[10px] text-gray-400 max-w-xs mt-1 font-medium">Sélectionnez une discussion pour commencer.</p>
                  </div>
              )}
          </div>

          {role === 'vendor' && activeConversation && showProfile && (
              <div className="w-full md:w-64 lg:w-72 border-l border-gray-100 dark:border-gray-800 flex flex-col bg-white dark:bg-dark-lighter animate-slide-in-right absolute inset-y-0 right-0 z-50 md:static shrink-0">
                  {loadingClient ? (
                      <div className="flex-1 flex items-center justify-center flex-col gap-4 text-gray-400"><Loader className="animate-spin text-primary" size={24}/><span className="text-[9px] font-black uppercase tracking-[0.2em]">Chargement...</span></div>
                  ) : clientProfile ? (
                      <div className="flex flex-col h-full overflow-y-auto no-scrollbar overflow-x-hidden">
                          <div className="flex justify-end p-4 md:p-3"><button onClick={() => setShowProfile(false)} className="p-1.5 bg-gray-100 rounded-lg"><X size={16}/></button></div>
                          <div className="px-6 pb-6 text-center border-b border-gray-50 dark:border-gray-800">
                              <div className="relative inline-block mb-3">
                                  <div className="w-20 h-20 rounded-2xl bg-white dark:bg-gray-700 p-1 shadow-md border border-gray-100 dark:border-gray-600 overflow-hidden">{clientProfile.avatar_url ? <img src={clientProfile.avatar_url} className="w-full h-full object-cover rounded-xl" /> : <div className="w-full h-full flex items-center justify-center font-black text-primary text-3xl uppercase italic">{clientProfile.full_name?.charAt(0)}</div>}</div>
                                  <div className="absolute -bottom-1 -right-1 bg-green-500 text-white p-1 rounded-lg shadow-sm border-2 border-white dark:border-dark"><ShieldCheck size={14}/></div>
                              </div>
                              <h4 className="font-black text-gray-900 dark:text-white uppercase italic tracking-tighter text-sm leading-tight mb-1 truncate px-2">{clientProfile.full_name}</h4>
                              <span className="text-[8px] font-black text-primary uppercase tracking-widest bg-primary/10 px-2 py-0.5 rounded-full border border-primary/20">Client Actif</span>
                          </div>
                          <div className="p-5 space-y-6">
                              <div className="grid grid-cols-2 gap-2">
                                  <div className="bg-gray-50 dark:bg-gray-800/50 p-3 rounded-xl text-center border border-gray-100 dark:border-gray-700 min-w-0"><p className="text-[8px] font-bold text-gray-400 uppercase mb-1">Dépensé</p><p className="text-[11px] font-black text-gray-900 dark:text-white truncate">{formatCurrency(clientProfile.totalSpent)}</p></div>
                                  <div className="bg-gray-50 dark:bg-gray-800/50 p-3 rounded-xl text-center border border-gray-100 dark:border-gray-700 min-w-0"><p className="text-[8px] font-bold text-gray-400 uppercase mb-1">Achats</p><p className="text-[11px] font-black text-gray-900 dark:text-white">{clientProfile.orderCount}</p></div>
                              </div>
                              <div className="space-y-3">
                                  <h5 className="text-[9px] font-black text-gray-400 uppercase tracking-widest border-b pb-1">Contact</h5>
                                  <div className="flex items-center gap-2 text-xs text-gray-600 dark:text-gray-300 min-w-0"><Mail size={12} className="text-gray-400 shrink-0"/><span className="truncate">{clientProfile.email}</span></div>
                                  <div className="flex items-center gap-2 text-xs text-gray-600 dark:text-gray-300 min-w-0"><Phone size={12} className="text-gray-400 shrink-0"/><span className="truncate">{clientProfile.phone || 'Non renseigné'}</span></div>
                                  <div className="flex items-start gap-2 text-xs text-gray-600 dark:text-gray-300 min-w-0"><MapPin size={12} className="text-gray-400 mt-0.5 shrink-0"/><span className="line-clamp-2">{clientProfile.address || 'Adresse inconnue'}</span></div>
                              </div>
                              <div className="pt-2"><button onClick={() => showToast("Signalé")} className="w-full flex items-center justify-center gap-2 py-2.5 text-[9px] font-black uppercase tracking-widest text-red-500 bg-red-50 dark:bg-red-900/10 rounded-xl hover:bg-red-100 transition-all"><Flag size={12}/> Signaler / Bloquer</button></div>
                          </div>
                      </div>
                  ) : (
                      <div className="flex-1 flex flex-col items-center justify-center p-8 text-center text-gray-400 opacity-30"><AlertCircle size={32} className="mb-2"/><p className="text-[10px] font-black uppercase tracking-tighter">Profil masqué</p></div>
                  )}
              </div>
          )}
      </div>
    {upToast && (
        <div className={`fixed bottom-4 right-4 z-50 px-4 py-3 rounded-xl text-white text-sm shadow-lg ${upToast.type === 'error' ? 'bg-red-500' : 'bg-green-500'}`}>
            {upToast.msg}
        </div>
    )}
    </div>
  );
};
