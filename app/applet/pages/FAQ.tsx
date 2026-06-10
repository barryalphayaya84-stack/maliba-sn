import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { HelpCircle, ChevronDown, Search, MessageCircle, ShoppingBag, Truck, Calendar, ArrowLeft, Send, Home, ChevronRight } from 'lucide-react';

const faqCategories = [
  { id: 'general', title: 'Général', icon: HelpCircle, color: '#5B21B6' },
  { id: 'buyers', title: 'Acheteurs', icon: ShoppingBag, color: '#D97706' },
  { id: 'sellers', title: 'Vendeurs', icon: MessageCircle, color: '#059669' },
  { id: 'payment', title: 'Paiement', icon: Search, color: '#2563EB' },
  { id: 'delivery', title: 'Livraison', icon: Truck, color: '#DC2626' },
];

const faqs = [
  { category: 'general', q: "C'est quoi MALIBA ?", a: "MALIBA est la première marketplace complète au Sénégal. Nous connectons les vendeurs locaux avec les acheteurs tout en garantissant les paiements et assurant une livraison sécurisée." },
  { category: 'general', q: "Faut-il créer un compte pour utiliser le site ?", a: "Vous pouvez visiter le site librement, mais un compte est requis pour effectuer un achat, vendre, ou suivre l'état de votre commande." },
  { category: 'general', q: "Comment contacter le service client ?", a: "Vous pouvez nous joindre par email, formuler une requête dans le portail d'assistance de votre tableau de bord, ou via WhatsApp au +221 70 353 14 31." },

  { category: 'buyers', q: "Comment passer une commande ?", a: "Parcourez nos catégories, ajoutez les articles à votre panier, cliquez sur 'Procéder au paiement' et laissez-vous guider pour saisir votre adresse et choisir votre moyen de paiement." },
  { category: 'buyers', q: "Comment puis-je annuler ma commande ?", a: "Allez dans 'Mes Commandes', ouvrez la commande concernée et cliquez sur Annuler. Ceci n'est possible que si le statut de la commande n'est pas encore 'Expédié'." },
  { category: 'buyers', q: "Que faire si je reçois un article défectueux ?", a: "Vous avez 7 jours pour le signaler. Allez dans 'Mes Commandes', faites une demande de retour et ajoutez une explication. Le vendeur sera invité à traiter le retour ou le remboursement." },

  { category: 'sellers', q: "Comment ouvrir ma boutique sur MALIBA ?", a: "Cliquez sur l'onglet correspondant pour les vendeurs, puis remplissez le formulaire avec le nom et les détails de votre boutique. L'ouverture de l'espace est quasi-immédiate." },
  { category: 'sellers', q: "L'ouverture est-elle payante ?", a: "Non, l'inscription est 100% gratuite. Une commission n'est prélevée que lorsqu'une vente expédiée et validée est effectuée." },
  { category: 'sellers', q: "Quand et comment puis-je retirer mon argent ?", a: "Les retraits se font depuis votre tableau de bord vendeur dans la section 'Finances', en demandant un virement vers votre compte Wave, Orange Money ou compte bancaire." },

  { category: 'payment', q: "Quels sont les modes de paiement supportés ?", a: "Nous acceptons Wave, Orange Money et Free Money. Le paiement cash à la livraison est également disponible pour certaines zones (sous conditions)." },
  { category: 'payment', q: "Le paiement en ligne est-il sûr ?", a: "Absolument. Nous utilisons des chiffrements de bout en bout et les passerelles de nos partenaires télécoms sont parmi les plus sécurisées du marché." },
  { category: 'payment', q: "Pourquoi mon paiement via mobile a échoué ?", a: "Cela peut se produire si le solde est insuffisant, le numéro est erroné, ou bien le plafond quotidien/mensuel a été atteint." },

  { category: 'delivery', q: "Où livrez-vous vos produits ?", a: "Nous livrons sur l'intégralité du territoire sénégalais en priorisant d'abord Dakar et sa banlieue proche, puis les régions." },
  { category: 'delivery', q: "Combien coûte la livraison standard ?", a: "Le coût débute généralement autour de 1 500 FCFA à Dakar et est dynamique en fonction du kilométrage estimé et du poids total du colis." },
  { category: 'delivery', q: "Puis-je modifier mon adresse de livraison au dernier moment ?", a: "Uniquement si le statut est encore en cours de préparation. Si la commande est prise en charge par un coursier, il faut impérativement contacter le support technique." },
];

export const FAQ: React.FC = () => {
  const [activeTab, setActiveTab] = useState('general');
  const [searchQuery, setSearchQuery] = useState('');
  const [openItems, setOpenItems] = useState<number[]>([]);

  useEffect(() => { window.scrollTo(0, 0); }, []);

  const toggleItem = (index: number) => {
    setOpenItems(prev => prev.includes(index) ? prev.filter(i => i !== index) : [...prev, index]);
  };

  const filteredFaqs = faqs.filter(faq => {
    const matchCategory = faq.category === activeTab;
    const matchSearch = faq.q.toLowerCase().includes(searchQuery.toLowerCase()) || faq.a.toLowerCase().includes(searchQuery.toLowerCase());
    if (searchQuery) return matchSearch;
    return matchCategory;
  });

  return (
    <div className="bg-[#030712] min-h-screen text-gray-300 font-sans pb-20">
      {/* Hero Section */}
      <div className="bg-gradient-to-r from-[#5B21B6] to-[#4338CA] pt-32 pb-28 px-4 relative overflow-hidden">
        <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10"></div>
        <div className="container mx-auto max-w-5xl relative z-10">
          
          <div className="flex items-center gap-2 text-white/70 text-sm font-medium mb-8">
            <Link to="/" className="flex items-center gap-1 hover:text-white transition-colors"><Home size={14} /> Accueil</Link>
            <ChevronRight size={14} />
            <span className="text-white">Foire aux questions</span>
          </div>

          <div className="flex flex-col md:flex-row md:items-center gap-6 mb-10">
            <div className="w-20 h-20 bg-white/10 backdrop-blur-md rounded-2xl flex items-center justify-center border border-white/20 shadow-xl shrink-0">
              <HelpCircle size={40} className="text-white" />
            </div>
            <div>
              <div className="flex items-center gap-2 mb-2">
                <span className="text-white font-black text-xl tracking-widest uppercase">MALIBA</span>
                <span className="px-2 py-0.5 bg-white/20 rounded text-[10px] text-white font-bold tracking-widest uppercase">Aide</span>
              </div>
              <h1 className="text-4xl md:text-5xl font-black text-white uppercase italic tracking-tighter leading-none mb-4">
                Foire aux <span className="text-[#D97706]">Questions</span>
              </h1>
              <p className="text-lg text-white/80 max-w-2xl font-medium">
                Trouvez rapidement des réponses claires aux questions que vous vous posez sur le fonctionnement de MALIBA.
              </p>
            </div>
          </div>
          
          {/* Search bar over hero */}
          <div className="relative max-w-2xl mt-4">
            <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none">
              <Search className="text-gray-400" size={20} />
            </div>
            <input 
              type="text" 
              placeholder="Rechercher une réponse (ex: retrait, fraude, livraison)..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-12 pr-6 py-4 bg-[#111827] border border-white/20 rounded-2xl outline-none focus:border-[#D97706] focus:ring-1 focus:ring-[#D97706] text-white font-medium shadow-2xl transition-all"
            />
          </div>

        </div>
      </div>

      {/* Content */}
      <div className="container mx-auto max-w-5xl px-4 -mt-10 relative z-20">
        
        {/* Banner Date */}
        <div className="flex justify-end mb-6">
          <div className="inline-flex items-center gap-2 bg-[#111827] border border-white/10 px-4 py-2 rounded-full shadow-lg text-sm font-bold text-gray-300">
            <Calendar size={16} className="text-[#D97706]" />
            Mis à jour: Mai 2026
          </div>
        </div>

        {/* Category Tabs */}
        {!searchQuery && (
          <div className="flex flex-wrap gap-3 mb-10 overflow-x-auto pb-2 no-scrollbar">
            {faqCategories.map(cat => {
              const Icon = cat.icon;
              const isActive = activeTab === cat.id;
              return (
                <button 
                  key={cat.id}
                  onClick={() => setActiveTab(cat.id)}
                  style={{ backgroundColor: isActive ? cat.color : '#111827', borderColor: isActive ? cat.color : 'rgba(255,255,255,0.1)' }}
                  className={`flex shrink-0 items-center gap-2 px-5 py-3 rounded-full font-bold text-sm transition-all duration-300 border shadow-lg hover:brightness-110 ${isActive ? 'text-white scale-105' : 'text-gray-400 hover:text-white'}`}
                >
                  <Icon size={18} />
                  {cat.title}
                </button>
              );
            })}
          </div>
        )}

        {/* FAQs List */}
        <div className="space-y-4">
          {filteredFaqs.length > 0 ? (
            filteredFaqs.map((faq, index) => {
              const isOpen = openItems.includes(index);
              
              // Find category color
              const catObj = faqCategories.find(c => c.id === faq.category);
              const highlightColor = catObj?.color || '#5B21B6';

              return (
                <div key={index} 
                  style={{ borderColor: isOpen ? highlightColor : 'rgba(255,255,255,0.1)' }}
                  className={`bg-[#111827] rounded-[1.5rem] border shadow-lg overflow-hidden transition-all duration-300 group`}
                >
                  <button 
                    onClick={() => toggleItem(index)}
                    className="w-full text-left p-5 md:p-6 flex justify-between items-center gap-4 focus:outline-none"
                  >
                    <span className={`font-bold text-base md:text-lg transition-colors ${isOpen ? 'text-white' : 'text-gray-300 group-hover:text-white'}`}>
                      {faq.q}
                    </span>
                    <div 
                      style={{ backgroundColor: isOpen ? `${highlightColor}20` : 'rgba(255,255,255,0.05)', color: isOpen ? highlightColor : '#9CA3AF' }}
                      className={`shrink-0 w-10 h-10 rounded-full flex items-center justify-center transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`}
                    >
                      <ChevronDown size={20} />
                    </div>
                  </button>
                  <div className={`px-5 md:px-6 overflow-hidden transition-all duration-500 ease-in-out ${isOpen ? 'max-h-96 pb-6 opacity-100' : 'max-h-0 opacity-0'}`}>
                    <div className="border-t border-white/5 pt-4">
                      <p className="text-gray-400 leading-relaxed text-sm md:text-base">
                        {faq.a}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })
          ) : (
            <div className="text-center py-16 bg-[#111827] rounded-[2rem] border border-white/10 shadow-lg">
              <div className="w-16 h-16 rounded-full bg-white/5 flex items-center justify-center mx-auto mb-4 text-gray-500">
                <Search size={30} />
              </div>
              <p className="text-gray-400 font-medium mb-4">Aucune réponse ne correspond à "{searchQuery}".</p>
              <button 
                onClick={() => setSearchQuery('')}
                className="text-[#D97706] hover:underline font-bold"
              >
                Effacer la recherche
              </button>
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="grid md:grid-cols-2 gap-6 mt-12">
            <Link to="/" className="flex items-center justify-center gap-2 bg-white/5 hover:bg-white/10 border border-white/10 text-white p-4 rounded-2xl font-bold transition-all duration-300 hover:shadow-lg">
                <ArrowLeft size={20} />
                Retour à l'accueil
            </Link>
            <a href="mailto:barryalphayaya84@gmail.com" className="flex items-center justify-center gap-2 bg-[#5B21B6] hover:bg-[#4338CA] text-white p-4 rounded-2xl font-bold transition-all duration-300 shadow-lg shadow-[#5B21B6]/30">
                <Send size={20} />
                Nous contacter
            </a>
        </div>

      </div>
    </div>
  );
};
