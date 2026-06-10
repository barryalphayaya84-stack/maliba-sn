import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Building2, Globe, Phone, Mail, MapPin, Server, Calendar, ArrowLeft, Send, Home, ChevronRight } from 'lucide-react';

export const MentionsLegales: React.FC = () => {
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
            <span className="text-white">Mentions Légales</span>
          </div>

          <div className="flex flex-col md:flex-row md:items-center gap-6">
            <div className="w-20 h-20 bg-white/10 backdrop-blur-md rounded-2xl flex items-center justify-center border border-white/20 shadow-xl shrink-0">
              <Building2 size={40} className="text-white" />
            </div>
            <div>
              <div className="flex items-center gap-2 mb-2">
                <span className="text-white font-black text-xl tracking-widest uppercase">MALIBA</span>
                <span className="px-2 py-0.5 bg-white/20 rounded text-[10px] text-white font-bold tracking-widest uppercase">Légal</span>
              </div>
              <h1 className="text-4xl md:text-5xl font-black text-white uppercase italic tracking-tighter leading-none mb-4">
                Mentions <span className="text-[#059669]">Légales</span>
              </h1>
              <p className="text-lg text-white/80 max-w-2xl font-medium">
                Informations légales, coordonnées et responsables de la publication de la plateforme MALIBA conformément à la loi sénégalaise.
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
            <Calendar size={16} className="text-[#D97706]" />
            Mis à jour: Mai 2026
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-6 mb-6">
            {/* Publisher */}
            <div className="bg-[#111827] border border-white/10 rounded-3xl p-6 md:p-8 shadow-lg hover:-translate-y-1 transition-transform duration-300 group">
            <div className="flex items-center gap-4 mb-6">
                <div className="p-3 bg-[#5B21B6]/20 text-[#5B21B6] rounded-xl group-hover:bg-[#5B21B6] group-hover:text-white transition-colors duration-300">
                <Building2 size={24} />
                </div>
                <h2 className="text-xl font-bold text-white">Éditeur du site</h2>
            </div>
            <div className="text-gray-400 space-y-4 leading-relaxed">
                <div className="space-y-1 border-b border-white/5 pb-3">
                    <strong className="block text-gray-200">Raison Sociale / Entité</strong>
                    MALIBA SN
                </div>
                <div className="space-y-1 border-b border-white/5 pb-3">
                    <strong className="block text-gray-200">Directeur de publication</strong>
                    Alpha Yaya Barry
                </div>
                <div className="space-y-1">
                    <strong className="block text-gray-200">Activité Principale</strong>
                    Marketplace e-commerce et logistique
                </div>
            </div>
            </div>

            {/* Contact */}
            <div className="bg-[#111827] border border-white/10 rounded-3xl p-6 md:p-8 shadow-lg hover:-translate-y-1 transition-transform duration-300 group">
            <div className="flex items-center gap-4 mb-6">
                <div className="p-3 bg-[#D97706]/20 text-[#D97706] rounded-xl group-hover:bg-[#D97706] group-hover:text-white transition-colors duration-300">
                <Phone size={24} />
                </div>
                <h2 className="text-xl font-bold text-white">Contact & Siège</h2>
            </div>
            <div className="text-gray-400 space-y-4 leading-relaxed">
                <div className="flex items-center gap-3 border-b border-white/5 pb-3">
                    <MapPin className="text-gray-500" size={18} />
                    <span>Dakar, Sénégal (Les Almadies)</span>
                </div>
                <div className="flex items-center gap-3 border-b border-white/5 pb-3">
                    <Phone className="text-gray-500" size={18} />
                    <span>+221 70 353 14 31</span>
                </div>
                <div className="flex items-center gap-3">
                    <Mail className="text-gray-500" size={18} />
                    <a href="mailto:barryalphayaya84@gmail.com" className="hover:text-[#5B21B6] transition-colors">barryalphayaya84@gmail.com</a>
                </div>
            </div>
            </div>
        </div>

        {/* Section Hosting */}
        <div className="bg-[#111827] border border-white/10 rounded-3xl p-6 md:p-8 mb-6 shadow-lg hover:-translate-y-1 transition-transform duration-300 group">
          <div className="flex items-center gap-4 mb-6">
            <div className="p-3 bg-blue-600/20 text-blue-500 rounded-xl group-hover:bg-blue-600 group-hover:text-white transition-colors duration-300">
              <Server size={24} />
            </div>
            <h2 className="text-2xl font-bold text-white">Hébergement Technologique</h2>
          </div>
          <div className="text-gray-400 space-y-4 leading-relaxed">
            <p>
              Le site MALIBA et son infrastructure applicative sont hébergés sur des serveurs hautement sécurisés via l'infrastructure mondiale en architecture Cloud Serverless.
              <br /><br />
              Nous utilisons Firebase, Google Cloud, et Vercel/Netlify pour le déploiement et le backend, assurant une disponibilité 99.9%, un cryptage complet des données (en transit et au repos), et une robustesse face aux attaques extérieures, dans le respect strict des normes de sécurité internationales.
            </p>
          </div>
        </div>

        {/* Section Intellectual property */}
        <div className="bg-[#111827] border border-white/10 rounded-3xl p-6 md:p-8 mb-6 shadow-lg hover:-translate-y-1 transition-transform duration-300 group">
          <div className="flex items-center gap-4 mb-6">
            <div className="p-3 bg-[#059669]/20 text-[#059669] rounded-xl group-hover:bg-[#059669] group-hover:text-white transition-colors duration-300">
              <Globe size={24} />
            </div>
            <h2 className="text-2xl font-bold text-white">Propriété Intellectuelle</h2>
          </div>
          <div className="text-gray-400 space-y-4 leading-relaxed">
            <p>
              L'ensemble de ce site relève de la législation sénégalaise et internationale sur le droit d'auteur et la propriété intellectuelle.
            </p>
            <p>
              Que ce soient les textes, images, vidéos, l'architecture, le code source ou la charte graphique, tous les droits de reproduction sont réservés. La reproduction, modification ou publication de tout ou partie de ce site ou de ses éléments sur quelque support que ce soit, est formellement interdite sans l'autorisation écrite et expresse de l'éditeur du site.
            </p>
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
