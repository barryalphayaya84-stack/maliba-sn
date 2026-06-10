import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Shield, Lock, Eye, Database, UserCheck, Mail, Calendar, ArrowLeft, Home, ChevronRight } from 'lucide-react';

export const PrivacyPolicy: React.FC = () => {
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
            <span className="text-white">Confidentialité</span>
          </div>

          <div className="flex flex-col md:flex-row md:items-center gap-6">
            <div className="w-20 h-20 bg-white/10 backdrop-blur-md rounded-2xl flex items-center justify-center border border-white/20 shadow-xl shrink-0">
              <Shield size={40} className="text-white" />
            </div>
            <div>
              <div className="flex items-center gap-2 mb-2">
                <span className="text-white font-black text-xl tracking-widest uppercase">MALIBA</span>
                <span className="px-2 py-0.5 bg-white/20 rounded text-[10px] text-white font-bold tracking-widest uppercase">Légal</span>
              </div>
              <h1 className="text-4xl md:text-5xl font-black text-white uppercase italic tracking-tighter leading-none mb-4">
                Politique de <span className="text-[#D97706]">Confidentialité</span>
              </h1>
              <p className="text-lg text-white/80 max-w-2xl font-medium">
                Découvrez comment nous protégeons vos données personnelles avec une sécurité maximale pour vous offrir une expérience d'achat sereine.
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
              <Eye size={24} />
            </div>
            <h2 className="text-2xl font-bold text-white">1. Collecte des données personnelles</h2>
          </div>
          <div className="text-gray-400 space-y-4 leading-relaxed">
            <p>Nous collectons les informations suivantes de manière transparente et sécurisée :</p>
            <ul className="list-disc pl-6 space-y-2">
              <li><strong className="text-gray-200">Données d'identification :</strong> Nom, prénom, adresse e-mail, numéro de téléphone.</li>
              <li><strong className="text-gray-200">Données de transaction :</strong> Historique de commandes, adresses de facturation et de livraison. <em>Note : Les informations de paiement proprement dites (Wave, Orange Money) sont traitées par nos prestataires de paiement sécurisés et ne sont pas stockées sur nos serveurs.</em></li>
              <li><strong className="text-gray-200">Données de navigation :</strong> Adresses IP, type de navigateur, pages consultées, informations de localisation.</li>
            </ul>
          </div>
        </div>

        {/* Section 2 */}
        <div className="bg-[#111827] border border-white/10 rounded-3xl p-6 md:p-8 mb-6 shadow-lg hover:-translate-y-1 transition-transform duration-300 group">
          <div className="flex items-center gap-4 mb-6">
            <div className="p-3 bg-[#D97706]/20 text-[#D97706] rounded-xl group-hover:bg-[#D97706] group-hover:text-white transition-colors duration-300">
              <UserCheck size={24} />
            </div>
            <h2 className="text-2xl font-bold text-white">2. Utilisation de vos données</h2>
          </div>
          <div className="text-gray-400 space-y-4 leading-relaxed">
            <p>La collecte de ces données nous permet de :</p>
            <ul className="list-disc pl-6 space-y-2">
              <li>Traiter et expédier vos commandes via nos boutiques et partenaires logistiques (la flotte MALIBA).</li>
              <li>Vous informer sur le suivi de votre livraison ou l'état de votre commande.</li>
              <li>Améliorer en continu l'interface de notre plateforme.</li>
              <li>Lutter contre la fraude et sécuriser notre place de marché.</li>
            </ul>
          </div>
        </div>

        {/* Section 3 */}
        <div className="bg-[#111827] border border-white/10 rounded-3xl p-6 md:p-8 mb-6 shadow-lg hover:-translate-y-1 transition-transform duration-300 group">
          <div className="flex items-center gap-4 mb-6">
            <div className="p-3 bg-[#059669]/20 text-[#059669] rounded-xl group-hover:bg-[#059669] group-hover:text-white transition-colors duration-300">
              <Lock size={24} />
            </div>
            <h2 className="text-2xl font-bold text-white">3. Utilisation des Cookies</h2>
          </div>
          <div className="text-gray-400 space-y-4 leading-relaxed">
            <p>
              MALIBA utilise des cookies pour améliorer votre navigation, mémoriser votre panier et personnaliser votre expérience utilisateur. En naviguant sur notre site, vous consentez à l'utilisation de ces cookies conformément à la loi en vigueur. Nous utilisons des verrous technologiques avancés pour assurer que ces cookies ne sont accessibles qu'à des fins autorisées.
            </p>
          </div>
        </div>

        {/* Section 4 */}
        <div className="bg-[#111827] border border-white/10 rounded-3xl p-6 md:p-8 mb-6 shadow-lg hover:-translate-y-1 transition-transform duration-300 group">
          <div className="flex items-center gap-4 mb-6">
            <div className="p-3 bg-blue-600/20 text-blue-500 rounded-xl group-hover:bg-blue-600 group-hover:text-white transition-colors duration-300">
              <Database size={24} />
            </div>
            <h2 className="text-2xl font-bold text-white">4. Droits des utilisateurs (CDP)</h2>
          </div>
          <div className="text-gray-400 space-y-4 leading-relaxed">
            <p>
              Conformément à la législation sénégalaise sur la protection des données à caractère personnel (CDP), vous disposez des droits suivants :
            </p>
            <ul className="list-disc pl-6 space-y-2">
              <li><strong className="text-gray-200">Droit d'accès et de portabilité :</strong> Savoir quelles données nous détenons.</li>
              <li><strong className="text-gray-200">Droit de rectification :</strong> Mettre à jour des informations obsolètes.</li>
              <li><strong className="text-gray-200">Droit à l'oubli :</strong> Demander la suppression totale de votre compte et de vos données.</li>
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
                <Mail size={20} />
                Nous contacter
            </a>
        </div>

      </div>
    </div>
  );
};
