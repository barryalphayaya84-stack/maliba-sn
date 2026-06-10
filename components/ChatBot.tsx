import React, { useState, useRef, useEffect } from 'react';
import { MessageCircle, X, Send, Sparkles, User, Bot, Mic, ChevronRight, Edit3, ChevronUp } from 'lucide-react';
import { useLocation, useNavigate } from 'react-router-dom';
import { supabase, getOptimizedImageUrl } from '../lib/supabaseClient';
import { useAuth } from '../contexts/AuthContext';
import { Product, Order } from '../types';

// --- TYPES ---
interface ChatMessage {
  id: string;
  text: string;
  sender: 'user' | 'bot';
  timestamp: Date;
  products?: Product[];
  orders?: Order[];
  isError?: boolean;
}

export const ChatBot: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useAuth();
  
  const [isOpen, setIsOpen] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      text: "Salaam Aleikum ! Je suis Mariame, votre assistante MALIBA. Je peux rechercher des produits pour vous ou suivre vos commandes. Dites-moi ce qu'il vous faut ! 😊",
      sender: 'bot',
      timestamp: new Date()
    }
  ]);
  const [inputValue, setInputValue] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [cbToast, setCbToast] = useState<{msg:string,type:string}|null>(null);
  const showToast = (msg: string, type = 'success') => { setCbToast({msg, type}); setTimeout(() => setCbToast(null), 3000); };
  
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<any>(null);

  // --- CORE AI LOGIC (via Supabase Edge Function - clé Gemini sécurisée côté serveur) ---
  const handleSendMessage = async (e?: React.FormEvent, overrideText?: string) => {
    e?.preventDefault();
    const textToSend = overrideText || inputValue;
    if (!textToSend.trim()) return;

    setInputValue("");

    // 1. Message utilisateur
    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      text: textToSend,
      sender: 'user',
      timestamp: new Date()
    };
    setMessages(prev => [...prev, userMsg]);
    setIsLoading(true);

    try {
      // Récupérer la session active pour obtenir le JWT
      const { data: { session } } = await supabase.auth.getSession();
      const token = session?.access_token;

      // Appel au backend local
      const res = await fetch('/api/chat-ai', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { 'Authorization': `Bearer ${token}` } : {})
        },
        body: JSON.stringify({
          message: textToSend,
          history: messages.slice(-5),
          userId: user?.id || null,
        })
      });
      
      const responseData = await res.json();
      if (!res.ok) throw new Error(responseData.error || 'Erreur IA');

      // --- Cas : Gemini veut appeler une fonction ---
      if (responseData?.type === 'function_call') {
        const { name, args } = responseData.functionCall;

        let functionData: unknown = {};
        let botEnrichedMessage: ChatMessage = {
          id: (Date.now() + 1).toString(),
          text: "",
          sender: 'bot',
          timestamp: new Date()
        };

        if (name === 'searchProducts') {
          const { data: products } = await supabase
            .from('products')
            .select('id, name, price, image, category, shops(name)')
            .ilike('name', `%${args.query}%`)
            .eq('status', 'active')
            .limit(5);

          functionData = products || [];
          botEnrichedMessage.products = products as unknown as Product[];
          if (products && products.length > 0) setIsExpanded(true);

        } else if (name === 'checkOrderStatus') {
          if (!user) {
            functionData = { error: "User not logged in" };
            botEnrichedMessage.text = "Vous devez être connecté pour voir vos commandes. Cliquez sur la recherche en haut à droite ! 🔐";
          } else {
            const limit = args.limit || 3;
            const { data: orders } = await supabase
              .from('orders')
              .select('id, status, total_price, created_at, items')
              .eq('user_id', user.id)
              .order('created_at', { ascending: false })
              .limit(limit);

            functionData = orders || [];
            botEnrichedMessage.orders = orders as unknown as Order[];
          }
        }

        if (botEnrichedMessage.text) {
          setMessages(prev => [...prev, botEnrichedMessage]);
          setIsLoading(false);
          return;
        }

        const resFinal = await fetch('/api/chat-ai', {
          method: 'POST',
          headers: { 
            'Content-Type': 'application/json',
            ...(token ? { 'Authorization': `Bearer ${token}` } : {})
          },
          body: JSON.stringify({
            message: textToSend,
            history: messages.slice(-5),
            userId: user?.id || null,
            functionResult: {
              name,
              args,
              data: functionData,
            }
          })
        });
        const finalData = await resFinal.json();
        if (!resFinal.ok) throw new Error(finalData.error || 'Erreur IA final');

        botEnrichedMessage.text = finalData?.text || "Je n'ai pas pu générer une réponse.";
        setMessages(prev => [...prev, botEnrichedMessage]);

      } else {
        // --- Cas : Réponse texte directe ---
        const botMsg: ChatMessage = {
          id: (Date.now() + 1).toString(),
          text: responseData?.text || "Désolée, je n'ai pas pu répondre.",
          sender: 'bot',
          timestamp: new Date()
        };
        setMessages(prev => [...prev, botMsg]);
      }

    } catch (error) {
      console.error('ChatBot error:', error);
      const errorMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        text: "Oups ! Je rencontre un problème technique. Réessayez dans quelques instants 🙏",
        sender: 'bot',
        isError: true,
        timestamp: new Date()
      };
      setMessages(prev => [...prev, errorMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  // Scroll to top functionality
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // --- AUTO SCROLL ---
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isOpen, isLoading]);

  // --- VOICE RECOGNITION SETUP ---
  useEffect(() => {
    if ('webkitSpeechRecognition' in window) {
        const SpeechRecognition = (window as unknown).webkitSpeechRecognition;
        recognitionRef.current = new SpeechRecognition();
        recognitionRef.current.continuous = false;
        recognitionRef.current.lang = 'fr-FR';
        
        recognitionRef.current.onresult = (event: unknown) => {
            const transcript = event.results[0][0].transcript;
            setInputValue(transcript);
            handleSendMessage(undefined, transcript); // Auto-send
            setIsRecording(false);
        };

        recognitionRef.current.onerror = (event: unknown) => {
            console.error("Erreur reconnaissance vocale :", event.error);
            if (event.error === 'not-allowed') {
                showToast("L'accès au microphone a été bloqué. Veuillez autoriser le microphone dans les paramètres de votre navigateur pour utiliser la recherche vocale.");
            }
            setIsRecording(false);
        };
        recognitionRef.current.onend = () => setIsRecording(false);
    }
  }, []);

  const toggleRecording = () => {
    if (!recognitionRef.current) return showToast("La reconnaissance vocale n'est pas supportée par votre navigateur.");
    if (isRecording) {
        recognitionRef.current.stop();
    } else {
        recognitionRef.current.start();
        setIsRecording(true);
    }
  };

  const handleOpenReviews = () => {
      // Pour l'instant, on ouvre le chat avec une intention de feedback
      setIsOpen(true);
      if (messages.length === 1) {
          // Add a prompt if it's a fresh chat
          setMessages(prev => [...prev, {
              id: Date.now().toString(),
              text: "Je souhaite donner mon avis ou faire une suggestion.",
              sender: 'user',
              timestamp: new Date()
          }]);
          // Trigger AI response for review context
          setTimeout(() => {
             setMessages(prev => [...prev, {
                 id: (Date.now()+1).toString(),
                 text: "C'est noté ! Votre avis est précieux pour améliorer MALIBA. Dites-moi ce que vous pensez de notre service ou d'un produit spécifique.",
                 sender: 'bot',
                 timestamp: new Date()
             }]);
          }, 1000);
      }
  };

  // Only show on public pages (or everywhere if desired)
  if (location.pathname.startsWith('/dashboard/courier')) return null;

  return (
    <>
      {/* Floating Vertical Menu (Miniaturisé & Transparent) - CACHÉ SUR DESKTOP */}
      {!isOpen && (
        <div className="fixed bottom-[4.5rem] right-1.5 md:bottom-8 md:right-6 z-[9900] flex flex-col gap-2 items-center group touch-none md:hidden">
            <div className="bg-white/80 dark:bg-black/80 backdrop-blur-[2px] p-1 rounded-full shadow-sm border border-gray-100 dark:border-gray-800 flex flex-col gap-1 items-center opacity-30 hover:opacity-100 active:opacity-100 transition-all duration-300 scale-75 hover:scale-100 active:scale-100 origin-bottom-right w-[38px] hover:w-[44px]">
                
                {/* Bouton Messages (Mariame) */}
                <button 
                    onClick={() => setIsOpen(true)}
                    className="flex flex-col items-center justify-center p-1.5 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors w-full aspect-square"
                    title="Assistant"
                >
                    <MessageCircle size={16} className="text-primary" />
                </button>

                {/* Bouton Avis */}
                <button 
                    onClick={handleOpenReviews}
                    className="flex flex-col items-center justify-center p-1.5 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors w-full aspect-square"
                    title="Avis"
                >
                    <Edit3 size={14} className="text-gray-500 dark:text-gray-400" />
                </button>

                {/* Separator */}
                <div className="w-3 h-px bg-gray-200 dark:bg-gray-700 my-0.5"></div>

                {/* Bouton Haut */}
                <button 
                    onClick={scrollToTop}
                    className="flex flex-col items-center justify-center p-1.5 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors w-full aspect-square"
                    title="Haut"
                >
                    <ChevronUp size={16} className="text-gray-400" />
                </button>

            </div>
        </div>
      )}

      {/* Chat Window */}
      {isOpen && (
        <div className={`fixed bottom-[4.5rem] right-2 md:bottom-6 md:right-6 z-[9999] bg-white dark:bg-dark-lighter rounded-[2rem] shadow-2xl border border-gray-100 dark:border-gray-700 flex flex-col overflow-hidden animate-slide-in-up transition-all duration-300 ${isExpanded ? 'w-[92vw] md:w-[450px] h-[70vh]' : 'w-[88vw] md:w-[360px] h-[55vh]'}`}>
          
          {/* Header */}
          <div className="bg-gradient-to-r from-primary to-blue-600 p-3 flex items-center justify-between text-white shrink-0">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-white/20 rounded-full flex items-center justify-center backdrop-blur-sm border border-white/20 shadow-inner">
                <Bot size={16} />
              </div>
              <div>
                <h3 className="font-black font-display text-base leading-none">Mariame</h3>
                <p className="text-[9px] text-blue-100 font-medium flex items-center gap-1 opacity-90">
                  <span className="w-1.5 h-1.5 bg-green-400 rounded-full animate-pulse"></span> En ligne
                </p>
              </div>
            </div>
            <div className="flex items-center gap-1">
                <button onClick={() => setIsExpanded(!isExpanded)} className="p-1.5 hover:bg-white/20 rounded-lg transition" title={isExpanded ? "Réduire" : "Agrandir"}>
                    {isExpanded ? <ChevronRight size={16} className="rotate-90"/> : <ChevronRight size={16} className="-rotate-90"/>}
                </button>
                <button onClick={() => setIsOpen(false)} className="p-1.5 hover:bg-white/20 rounded-lg transition" title="Fermer">
                    <X size={18}/>
                </button>
            </div>
          </div>

          {/* Messages Area */}
          <div className="flex-1 overflow-y-auto p-3 space-y-3 bg-[#f8f9fa] dark:bg-[#050505] scroll-smooth custom-scrollbar">
            {messages.map((msg) => (
              <div key={msg.id} className={`flex flex-col ${msg.sender === 'user' ? 'items-end' : 'items-start'} animate-fade-in`}>
                
                {/* Bubble */}
                <div className={`flex items-end gap-2 max-w-[90%] ${msg.sender === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
                    <div className={`w-6 h-6 rounded-full flex-shrink-0 flex items-center justify-center shadow-sm ${msg.sender === 'user' ? 'bg-gray-100 dark:bg-gray-800' : 'bg-primary/5 text-primary'}`}>
                        {msg.sender === 'user' ? <User size={12} className="text-gray-500"/> : <Sparkles size={12} />}
                    </div>
                    <div
                    className={`p-3 rounded-2xl text-xs font-normal leading-snug shadow-sm ${
                        msg.sender === 'user'
                        ? 'bg-primary text-white rounded-br-sm'
                        : 'bg-white dark:bg-gray-800 text-gray-800 dark:text-gray-200 rounded-bl-sm border border-gray-100 dark:border-gray-700'
                    } ${msg.isError ? 'border-red-200 bg-red-50 text-red-600' : ''}`}
                    >
                        {msg.text}
                    </div>
                </div>

                {/* --- PRODUCT CARDS (RAG RESULT) --- */}
                {msg.products && msg.products.length > 0 && (
                    <div className="mt-2 ml-7 flex gap-2 overflow-x-auto pb-2 max-w-full no-scrollbar snap-x">
                        {msg.products.map(product => (
                            <div 
                                key={product.id} 
                                onClick={() => { setIsOpen(false); navigate(`/products/${product.id}`); }}
                                className="min-w-[120px] w-[120px] bg-white dark:bg-gray-800 rounded-xl border border-gray-100 dark:border-gray-700 p-2 shadow-sm cursor-pointer hover:shadow-md transition snap-start flex flex-col"
                            >
                                <div className="aspect-square rounded-lg bg-gray-50 dark:bg-gray-900 mb-2 overflow-hidden">
                                    <img src={getOptimizedImageUrl(product.image, 200)} className="w-full h-full object-cover" />
                                </div>
                                <p className="text-[9px] font-bold text-gray-900 dark:text-white line-clamp-2 leading-tight mb-1">{product.name}</p>
                                <p className="text-[10px] font-black text-primary mt-auto">{product.price.toLocaleString()} F</p>
                            </div>
                        ))}
                    </div>
                )}

                {/* --- ORDER CARDS (RAG RESULT) --- */}
                {msg.orders && msg.orders.length > 0 && (
                    <div className="mt-2 ml-7 space-y-1.5 w-full max-w-[260px]">
                        {msg.orders.map(order => (
                            <div key={order.id} className="bg-white dark:bg-gray-800 p-2 rounded-xl border border-gray-100 dark:border-gray-700 shadow-sm flex items-center justify-between">
                                <div>
                                    <p className="text-[9px] font-bold text-gray-500 uppercase">Cmd #{order.id.slice(0,4)}</p>
                                    <p className="text-[10px] font-black dark:text-white">{order.total_amount.toLocaleString()} F</p>
                                </div>
                                <div className={`px-1.5 py-0.5 rounded text-[8px] font-black uppercase ${order.status === 'delivered' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>
                                    {order.status === 'delivered' ? 'Livré' : 'En cours'}
                                </div>
                            </div>
                        ))}
                        <button onClick={() => { setIsOpen(false); navigate('/dashboard/client/orders'); }} className="w-full text-center text-[9px] font-bold text-primary hover:underline">Voir mes commandes</button>
                    </div>
                )}

              </div>
            ))}
            
            {/* Typing Indicator */}
            {isLoading && (
              <div className="flex items-center gap-2 pl-8">
                <div className="bg-white dark:bg-gray-800 px-4 py-3 rounded-2xl rounded-bl-sm border border-gray-100 dark:border-gray-700 shadow-sm flex items-center gap-1">
                  <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce"></span>
                  <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce [animation-delay:0.2s]"></span>
                  <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce [animation-delay:0.4s]"></span>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input Area */}
          <form onSubmit={(e) => handleSendMessage(e)} className="p-2 bg-white dark:bg-dark-lighter border-t border-gray-100 dark:border-gray-700 shrink-0">
            <div className="relative flex items-center bg-gray-100 dark:bg-black/20 rounded-2xl border border-transparent focus-within:border-primary/30 focus-within:bg-white dark:focus-within:bg-black transition-all">
              <input
                type="text"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                placeholder={isRecording ? "Je vous écoute..." : "Un produit ? Une commande ?"}
                className="w-full bg-transparent text-gray-800 dark:text-white pl-3 pr-10 py-3 focus:outline-none text-xs font-medium placeholder:text-gray-400"
                disabled={isLoading || isRecording}
              />
              
              <div className="absolute right-1 flex items-center gap-1">
                  {/* Voice Button */}
                  <button
                    type="button"
                    onClick={toggleRecording}
                    className={`p-1.5 rounded-xl transition-all ${isRecording ? 'bg-red-500 text-white animate-pulse' : 'text-gray-400 hover:text-primary hover:bg-gray-200 dark:hover:bg-gray-700'}`}
                    title="Parler"
                  >
                    <Mic size={16} />
                  </button>

                  {/* Send Button */}
                  {inputValue.trim() && (
                      <button
                        type="submit"
                        disabled={isLoading}
                        className="p-1.5 bg-primary text-white rounded-xl shadow-md hover:bg-blue-600 transition-all active:scale-95 animate-fade-in"
                      >
                        <Send size={14} />
                      </button>
                  )}
              </div>
            </div>
            <div className="mt-1 text-center">
                <p className="text-[8px] text-gray-300 font-medium">IA Maliba</p>
            </div>
          </form>
        </div>
      )}
    {cbToast && (
        <div className={`fixed bottom-[calc(80px+env(safe-area-inset-bottom))] sm:bottom-4 right-4 z-50 px-4 py-3 rounded-xl text-white text-sm shadow-lg ${cbToast.type === 'error' ? 'bg-red-500' : 'bg-green-500'}`}>
            {cbToast.msg}
        </div>
    )}
    </>
  );
};
