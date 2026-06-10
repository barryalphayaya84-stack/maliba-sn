import React, { useState, useEffect } from 'react';
import { HelpCircle, ChevronDown, ChevronUp, Search } from 'lucide-react';

const faqCategories = [
  { id: 'general', title: 'Général' },
  { id: 'buyers', title: 'Acheteurs' },
  { id: 'sellers', title: 'Vendeurs' },
  { id: 'payment', title: 'Paiement' },
  { id: 'delivery', title: 'Livraison' },
];

const faqs = [
  // Général
  { category: 'general', q: "C'est quoi MALIBA ?", a: "MALIBA est la première marketplace complète au Sénégal. Nous connectons les vendeurs locaux avec les acheteurs tout en garantissant les paiements et assurant une livraison sécurisée." },
  { category: 'general', q: "Faut-il créer un compte pour utiliser le site ?", a: "Vous pouvez visiter le site librement, mais un compte est requis pour effectuer un achat, vendre, ou suivre l'état de votre commande." },
  { category: 'general', q: "Comment contacter le service client ?", a: "Vous pouvez nous joindre par email via l'adresse indiquée en bas de page, par ticket de support dans votre tableau de bord, ou par WhatsApp (+221 70 353 14 31)." },

  // Acheteurs
  { category: 'buyers', q: "Comment passer une commande ?", a: "Parcourez nos catégories, ajoutez les articles à votre panier, cliquez sur 'Procéder au paiement' et laissez-vous guider pour saisir votre adresse et choisir votre paiement." },
  { category: 'buyers', q: "Comment puis-je annuler ma commande ?", a: "Allez dans 'Mes Commandes', ouvrez la commande concernée et cliquez sur Annuler. Ceci n'est possible que si le statut de la commande n'est pas encore 'Expédié'." },
  { category: 'buyers', q: "Que faire si je reçois un article défectueux ?", a: "Vous avez 7 jours pour le signaler. Allez dans 'Mes Commandes', faites une demande de retour et ajoutez une explication. Le vendeur sera notifié pour l'échange ou le remboursement." },

  // Vendeurs
  { category: 'sellers', q: "Comment ouvrir ma boutique sur MALIBA ?", a: "Cliquez sur 'Devenir vendeur' ou 'Vendre sur Maliba', remplissez le formulaire avec le nom de votre boutique. L'ouverture est immédiate." },
  { category: 'sellers', q: "L'ouverture est-elle payante ?", a: "Non, l'inscription est 100% gratuite. Une commission n'est prise que lorsqu'une vente est validée." },
  { category: 'sellers', q: "Quand et comment puis-je retirer mon argent ?", a: "Les retraits se font depuis votre tableau de bord vendeur dans la section 'Finances', vers votre compte Wave, Orange Money ou compte bancaire." },

  // Paiement
  { category: 'payment', q: "Quels sont les modes de paiement ?", a: "Nous acceptons Wave, Orange Money, Free Money. Le paiement cash à la livraison est disponible pour quelques zones, sous réserves." },
  { category: 'payment', q: "Le paiement en ligne est-il sûr ?", a: "Absolument. Nous utilisons des verrous technologiques (SSL 256 bits) et nos prestataires de paiement mobiles sont certifiés pour lutter contre la fraude." },
  { category: 'payment', q: "Pourquoi mon paiement via mobile a échoué ?", a: "Cela arrive si le solde est insuffisant, si le numéro fourni est incorrect ou si l'API du partenaire (Wave/Orange) est temporairement surchargée." },

  // Livraison
  { category: 'delivery', q: "Où livrez-vous ?", a: "Nous livrons partout au Sénégal. Dakar, sa banlieue, ainsi que les régions (Thiès, Saint-Louis, etc.)." },
  { category: 'delivery', q: "Combien coûte la livraison ?", a: "Le coût débute à 1 500 FCFA pour Dakar et s'ajuste dynamiquement selon votre région et la taille du colis." },
  { category: 'delivery', q: "Je peux modifier mon adresse de livraison après l'achat ?", a: "Seulement si la commande n'est pas encore en cours de préparation par le livreur. Contactez le service client au plus vite." },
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
    <div className="container mx-auto px-4 py-16 min-h-screen">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-12 animate-fade-in">
          <div className="inline-flex p-4 bg-primary/10 text-primary rounded-full mb-6">
            <HelpCircle size={40} />
          </div>
          <h1 className="text-4xl md:text-5xl font-black text-gray-900 dark:text-white uppercase italic tracking-tighter mb-4">
            Comment pouvons-nous vous <span className="text-primary">aider ?</span>
          </h1>
          <p className="text-gray-500 dark:text-gray-400 text-lg max-w-2xl mx-auto">Trouvez rapidement les réponses à vos questions concernant l'utilisation de MALIBA.</p>
          
          <div className="max-w-xl mx-auto mt-8 relative group">
            <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none">
              <Search className="text-gray-400 group-focus-within:text-primary transition-colors" />
            </div>
            <input 
              type="text" 
              placeholder="Rechercher une réponse (ex: retrait, livraison)..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-12 pr-6 py-4 bg-white dark:bg-dark-lighter border-2 border-gray-100 dark:border-gray-800 rounded-2xl outline-none focus:border-primary/50 text-gray-900 dark:text-white font-medium shadow-sm"
            />
          </div>
        </div>

        {!searchQuery && (
          <div className="flex flex-wrap justify-center gap-2 mb-10 overflow-x-auto pb-4 no-scrollbar">
            {faqCategories.map(cat => (
              <button 
                key={cat.id}
                onClick={() => setActiveTab(cat.id)}
                className={`px-6 py-2.5 rounded-full font-bold text-sm tracking-wide transition-all whitespace-nowrap ${
                  activeTab === cat.id 
                  ? 'bg-gray-900 dark:bg-white text-white dark:text-black shadow-lg scale-105'
                  : 'bg-white dark:bg-dark-lighter text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 border border-gray-200 dark:border-gray-800'
                }`}
              >
                {cat.title}
              </button>
            ))}
          </div>
        )}

        <div className="space-y-4">
          {filteredFaqs.length > 0 ? (
            filteredFaqs.map((faq, index) => {
              const isOpen = openItems.includes(index);
              return (
                <div key={index} className={`bg-white dark:bg-dark-lighter rounded-[1.5rem] border ${isOpen ? 'border-primary/30 shadow-md' : 'border-gray-100 dark:border-gray-800 shadow-sm'} overflow-hidden transition-all duration-300`}>
                  <button 
                    onClick={() => toggleItem(index)}
                    className="w-full text-left p-6 flex justify-between items-center gap-4 focus:outline-none"
                  >
                    <span className={`font-bold text-base md:text-lg ${isOpen ? 'text-primary' : 'text-gray-900 dark:text-white'}`}>
                      {faq.q}
                    </span>
                    <div className={`shrink-0 w-8 h-8 rounded-full flex items-center justify-center transition-transform duration-300 ${isOpen ? 'bg-primary/10 text-primary rotate-180' : 'bg-gray-50 dark:bg-gray-800 text-gray-400'}`}>
                      <ChevronDown size={20} />
                    </div>
                  </button>
                  <div className={`px-6 overflow-hidden transition-all duration-300 ease-in-out ${isOpen ? 'max-h-96 pb-6 opacity-100' : 'max-h-0 opacity-0'}`}>
                    <p className="text-gray-600 dark:text-gray-400 leading-relaxed text-sm md:text-base border-t border-gray-100 dark:border-gray-800 pt-4">
                      {faq.a}
                    </p>
                  </div>
                </div>
              );
            })
          ) : (
            <div className="text-center py-12 bg-white dark:bg-dark-lighter rounded-3xl border border-dashed border-gray-200 dark:border-gray-800">
              <p className="text-gray-500 font-medium">Aucun résultat trouvé pour "{searchQuery}". Veuillez essayer d'autres mots-clés.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
