import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FileText, Scale, Users, CreditCard, AlertTriangle, CheckCircle, Calendar, ArrowLeft, Send, Home, ChevronRight } from 'lucide-react';

export const TermsOfService: React.FC = () => {
  useEffect(() => { window.scrollTo(0, 0); }, []);

  return (
    <div className="bg-[#030712] min-h-screen text-gray-300 font-sans pb-20">
      {/* Hero Section */}
      <div className="bg-gradient-to-r from-[#5B21B6] to-[#4338CA] pt-32 pb-20 px-4 relative overflow-hidden">
        <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10"></div>
        <div className="container mx-auto max-w-5xl relative z-10">
          
          <div className="flex items-center gap-2 text-white/70 text-sm font-medium mb-8">
            <Link to="/" className="flex items-center gap-1 hover:text-white transition-colors"><Home size={14} /> Accueil</Link>
            <ChevronRight size={14} />
            <span className="text-white">Conditions Générales</span>
          </div>

          <div className="flex flex-col md:flex-row md:items-center gap-6">
            <div className="w-20 h-20 bg-white/10 backdrop-blur-md rounded-2xl flex items-center justify-center border border-white/20 shadow-xl shrink-0">
              <Scale size={40} className="text-white" />
            </div>
            <div>
              <div className="flex items-center gap-2 mb-2">
                <span className="text-white font-black text-xl tracking-widest uppercase">MALIBA</span>
                <span className="px-2 py-0.5 bg-white/20 rounded text-[10px] text-white font-bold tracking-widest uppercase">Légal</span>
              </div>
              <h1 className="text-4xl md:text-5xl font-black text-white uppercase italic tracking-tighter leading-none mb-4">
                Conditions Générales <span className="text-[#D97706]">D'Utilisation</span>
              </h1>
              <p className="text-lg text-white/80 max-w-2xl font-medium">
                Veuillez lire attentivement les conditions qui régissent l'accès et l'utilisation de notre plateforme et de nos services.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="container mx-auto max-w-5xl px-4 -mt-10 relative z-20">
        
        {/* Banner Date */}
        <div className="flex justify-end mb-6">
          <div className="inline-flex items-center gap-2 bg-[#111827] border border-white/10 px-4 py-2 rounded-full shadow-lg text-sm font-bold text-gray-300">
            <Calendar size={16} className="text-[#059669]" />
            Mis à jour: Mai 2026
          </div>
        </div>

        {/* Section 1 */}
        <div className="bg-[#111827] border border-white/10 rounded-3xl p-6 md:p-8 mb-6 shadow-lg hover:-translate-y-1 transition-transform duration-300 group">
          <div className="flex items-center gap-4 mb-6">
            <div className="p-3 bg-[#5B21B6]/20 text-[#5B21B6] rounded-xl group-hover:bg-[#5B21B6] group-hover:text-white transition-colors duration-300">
              <CheckCircle size={24} />
            </div>
            <h2 className="text-2xl font-bold text-white">1. Acceptation des Conditions</h2>
          </div>
          <div className="text-gray-400 space-y-4 leading-relaxed">
            <p>
              En s'inscrivant ou en naviguant sur MALIBA, que ce soit en tant que vendeur ou acheteur, vous acceptez pleinement et sans réserve les présentes conditions. Si vous n'êtes pas d'accord avec l'un des termes, vous ne devez pas utiliser le site. Ces termes constituent un contrat légalement contraignant entre vous et MALIBA.
            </p>
          </div>
        </div>

        {/* Section 2 */}
        <div className="bg-[#111827] border border-white/10 rounded-3xl p-6 md:p-8 mb-6 shadow-lg hover:-translate-y-1 transition-transform duration-300 group">
          <div className="flex items-center gap-4 mb-6">
            <div className="p-3 bg-[#D97706]/20 text-[#D97706] rounded-xl group-hover:bg-[#D97706] group-hover:text-white transition-colors duration-300">
              <Users size={24} />
            </div>
            <h2 className="text-2xl font-bold text-white">2. Inscription et Accès</h2>
          </div>
          <div className="text-gray-400 space-y-4 leading-relaxed">
            <p>
              L'ouverture d'un compte nécessite des informations exactes, actuelles et complètes. L'utilisateur (vendeur ou acheteur) s'engage à maintenir ses informations à jour à travers les paramètres de son compte. MALIBA se réserve le droit de suspendre ou de clôturer définitivement tout compte en cas de fausse déclaration, d'activité suspecte, de fraude ou de comportement abusif.
            </p>
          </div>
        </div>

        {/* Section 3 */}
        <div className="bg-[#111827] border border-white/10 rounded-3xl p-6 md:p-8 mb-6 shadow-lg hover:-translate-y-1 transition-transform duration-300 group">
          <div className="flex items-center gap-4 mb-6">
            <div className="p-3 bg-blue-600/20 text-blue-500 rounded-xl group-hover:bg-blue-600 group-hover:text-white transition-colors duration-300">
              <FileText size={24} />
            </div>
            <h2 className="text-2xl font-bold text-white">3. Rôle de MALIBA : Tiers de Confiance</h2>
          </div>
          <div className="text-gray-400 space-y-4 leading-relaxed">
            <p>
              MALIBA opère en tant qu'intermédiaire technique (marketplace) permettant la mise en relation sécurisée de vendeurs professionnels ou particuliers avec des acheteurs. MALIBA propose également des garanties sur la livraison via sa propre flotte et assure la sécurisation numérique des transactions.
            </p>
          </div>
        </div>

        {/* Section 4 */}
        <div className="bg-[#111827] border border-white/10 rounded-3xl p-6 md:p-8 mb-6 shadow-lg hover:-translate-y-1 transition-transform duration-300 group">
          <div className="flex items-center gap-4 mb-6">
            <div className="p-3 bg-[#059669]/20 text-[#059669] rounded-xl group-hover:bg-[#059669] group-hover:text-white transition-colors duration-300">
              <CreditCard size={24} />
            </div>
            <h2 className="text-2xl font-bold text-white">4. Acheteurs et Paiements</h2>
          </div>
          <div className="text-gray-400 space-y-4 leading-relaxed">
            <p>Les modes de paiement acceptés pour régler une commande incluent :</p>
            <ul className="list-disc pl-6 space-y-2">
              <li><strong className="text-gray-200">Paiements mobiles :</strong> Wave, Orange Money, Free Money. Toutes les transactions sont cryptées.</li>
              <li><strong className="text-gray-200">Paiement à la livraison (Cash) :</strong> Disponible uniquement pour certaines zones géographiques et validé après un appel ou une confirmation du service client.</li>
            </ul>
            <p>L'acheteur s'engage à être disponible ou à faciliter la réception de la livraison à l'adresse indiquée, une fois celle-ci en cours d'expédition.</p>
          </div>
        </div>

        {/* Section 5 */}
        <div className="bg-[#111827] border border-white/10 rounded-3xl p-6 md:p-8 mb-6 shadow-lg hover:-translate-y-1 transition-transform duration-300 group">
          <div className="flex items-center gap-4 mb-6">
            <div className="p-3 bg-red-600/20 text-red-500 rounded-xl group-hover:bg-red-600 group-hover:text-white transition-colors duration-300">
              <AlertTriangle size={24} />
            </div>
            <h2 className="text-2xl font-bold text-white">5. Vendeurs et Responsabilités</h2>
          </div>
          <div className="text-gray-400 space-y-4 leading-relaxed">
            <ul className="list-disc pl-6 space-y-2">
              <li>Le vendeur est seul responsable de la qualité, de l'authenticité, du prix et de la description exacte des produits mis en ligne.</li>
              <li>La vente de produits illégaux, contrefaits, volés ou dangereux est strictement interdite sur la plateforme.</li>
              <li>MALIBA s'octroie une commission basée sur les ventes complétées, telle que stipulée dans le contrat vendeur. Les paiements sont transférés au vendeur périodiquement sur la base des paramètres de retrait configurés (mobile money, banque).</li>
            </ul>
          </div>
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
