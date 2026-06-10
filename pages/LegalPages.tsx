
import React, { useEffect } from 'react';
import { Shield, Lock, FileText, HelpCircle, Truck, RefreshCw, Info, CheckCircle, MapPin, Cookie, AlertCircle, ShieldCheck, Database, ArrowRight } from 'lucide-react';
import { motion } from 'motion/react';

const PageWrapper: React.FC<{ title: string; subtitle?: string; icon: React.ReactNode; children: React.ReactNode }> = ({ title, subtitle, icon, children }) => {
  useEffect(() => { window.scrollTo(0, 0); }, []);
  return (
    <div className="bg-gray-50 dark:bg-[#0a0a0a] min-h-screen pb-20">
        <section className="relative pt-32 pb-24 md:pt-40 md:pb-32 overflow-hidden bg-gray-900 border-b border-gray-800">
            <div className="absolute inset-0 bg-gradient-to-t from-gray-900 via-gray-900/60 to-transparent"></div>
            <div className="absolute top-0 right-0 w-96 h-96 bg-primary/10 rounded-full blur-[100px] pointer-events-none"></div>
            
            <div className="max-w-[900px] mx-auto px-4 relative z-10 text-center">
                <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
                    <div className="inline-flex p-5 bg-white/10 text-white rounded-[2rem] shadow-2xl backdrop-blur-md border border-white/10 mb-8">
                        {icon}
                    </div>
                    <h1 className="text-4xl md:text-6xl font-black text-white uppercase italic tracking-tighter leading-none mb-4">{title}</h1>
                    {subtitle && <p className="text-gray-400 text-lg md:text-xl font-medium max-w-2xl mx-auto">{subtitle}</p>}
                </motion.div>
            </div>
        </section>

        <div className="max-w-[900px] mx-auto px-4 -mt-16 relative z-20">
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="bg-white dark:bg-dark-lighter p-8 md:p-14 rounded-[3rem] shadow-2xl border border-gray-100 dark:border-gray-800 relative overflow-hidden">
                <div className="prose prose-lg prose-blue dark:prose-invert max-w-none prose-headings:font-black prose-headings:uppercase prose-headings:italic prose-headings:tracking-tight prose-a:text-primary">
                    {children}
                </div>
            </motion.div>
        </div>
    </div>
  );
};

export const ShippingPolicy: React.FC = () => (
  <PageWrapper title="Livraison & Frais" subtitle="Informations sur l'expédition de vos commandes" icon={<Truck size={36}/>}>
    <h2 className="text-3xl text-gray-900 dark:text-white mb-6">Une logistique optimisée</h2>
    <p className="text-gray-600 dark:text-gray-400">MALIBA collabore avec les meilleures sociétés de logistique locales pour vous garantir une livraison rapide et sécurisée, où que vous soyez au Sénégal.</p>
    
    <div className="mt-12 bg-gray-50 dark:bg-white/5 rounded-[2rem] border border-gray-100 dark:border-white/10 overflow-hidden">
        <table className="w-full text-sm md:text-base border-collapse">
            <thead>
                <tr className="bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300">
                    <th className="p-5 text-left font-bold uppercase tracking-widest text-[10px]">Zone de Livraison</th>
                    <th className="p-5 text-center font-bold uppercase tracking-widest text-[10px]">Délai Estimé</th>
                    <th className="p-5 text-right font-bold uppercase tracking-widest text-[10px]">Frais</th>
                </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-white/5">
                <tr className="hover:bg-white dark:hover:bg-white/5 transition-colors"><td className="p-5 font-bold text-gray-900 dark:text-white flex items-center gap-2"><MapPin size={16} className="text-primary"/> Dakar (Ville & Banlieue)</td><td className="p-5 text-center text-gray-500 font-medium">24h</td><td className="p-5 text-right font-black text-primary">1 500 F</td></tr>
                <tr className="hover:bg-white dark:hover:bg-white/5 transition-colors"><td className="p-5 font-bold text-gray-900 dark:text-white flex items-center gap-2"><MapPin size={16} className="text-blue-500"/> Grande Banlieue</td><td className="p-5 text-center text-gray-500 font-medium">24h - 48h</td><td className="p-5 text-right font-black text-primary">2 000 F</td></tr>
                <tr className="hover:bg-white dark:hover:bg-white/5 transition-colors"><td className="p-5 font-bold text-gray-900 dark:text-white flex items-center gap-2"><MapPin size={16} className="text-green-500"/> Thiès, Mbour, Saly</td><td className="p-5 text-center text-gray-500 font-medium">48h</td><td className="p-5 text-right font-black text-primary">2 500 F</td></tr>
                <tr className="hover:bg-white dark:hover:bg-white/5 transition-colors"><td className="p-5 font-bold text-gray-900 dark:text-white flex items-center gap-2"><MapPin size={16} className="text-sky-500"/> Autres Régions</td><td className="p-5 text-center text-gray-500 font-medium">3 - 5 Jours</td><td className="p-5 text-right font-black text-primary">3 500 F</td></tr>
            </tbody>
        </table>
    </div>

    <h3 className="text-2xl text-gray-900 dark:text-white mt-12 mb-4">Suivi de colis</h3>
    <p className="text-gray-600 dark:text-gray-400">Dès l'expédition de votre commande, vous recevez un SMS et un email contenant un lien de suivi. Vous pouvez également suivre l'avancée de votre livraison en temps réel depuis votre espace client, rubrique "Mes Commandes".</p>
    
    <div className="bg-blue-50 dark:bg-blue-900/10 p-6 md:p-8 rounded-[2rem] border border-blue-100 dark:border-blue-800/30 mt-8 flex flex-col md:flex-row gap-6 items-start">
      <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900/50 rounded-2xl flex items-center justify-center shrink-0">
          <Info size={24} className="text-blue-600 dark:text-blue-400"/>
      </div>
      <div>
          <span className="font-black text-blue-900 dark:text-blue-300 block mb-2 text-lg">Bon à savoir</span>
          <p className="text-blue-800 dark:text-blue-200/70 text-sm leading-relaxed m-0">Les frais de livraison pour les articles volumineux (Électroménager, Meubles) peuvent varier et seront calculés automatiquement lors de la validation de votre panier avant le paiement final.</p>
      </div>
    </div>
  </PageWrapper>
);

export const ReturnsPolicy: React.FC = () => (
  <PageWrapper title="Retours" subtitle="Politique de retour et remboursements" icon={<RefreshCw size={36}/>}>
    <h2>Notre engagement "Satisfait ou Remboursé"</h2>
    <p>Nous voulons que vous aimiez ce que vous commandez. Si quelque chose ne va pas, notre politique de retour est conçue pour être simple et transparente.</p>

    <div className="grid md:grid-cols-3 gap-6 my-10 not-prose">
        <div className="bg-gray-50 dark:bg-white/5 p-6 rounded-[2rem] border border-gray-100 dark:border-white/10 text-center">
            <div className="w-12 h-12 bg-primary/10 text-primary mx-auto rounded-2xl flex items-center justify-center mb-4"><CheckCircle size={20}/></div>
            <h4 className="font-black text-gray-900 dark:text-white uppercase mb-2">7 Jours</h4>
            <p className="text-[11px] text-gray-500 uppercase font-bold tracking-widest">Pour changer d'avis</p>
        </div>
        <div className="bg-gray-50 dark:bg-white/5 p-6 rounded-[2rem] border border-gray-100 dark:border-white/10 text-center">
            <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900/20 text-blue-500 mx-auto rounded-2xl flex items-center justify-center mb-4"><ShieldCheck size={20}/></div>
            <h4 className="font-black text-gray-900 dark:text-white uppercase mb-2">État Neuf</h4>
            <p className="text-[11px] text-gray-500 uppercase font-bold tracking-widest">Dans son emballage</p>
        </div>
        <div className="bg-gray-50 dark:bg-white/5 p-6 rounded-[2rem] border border-gray-100 dark:border-white/10 text-center">
            <div className="w-12 h-12 bg-green-100 dark:bg-green-900/20 text-green-500 mx-auto rounded-2xl flex items-center justify-center mb-4"><RefreshCw size={20}/></div>
            <h4 className="font-black text-gray-900 dark:text-white uppercase mb-2">100% Remboursé</h4>
            <p className="text-[11px] text-gray-500 uppercase font-bold tracking-widest">Sans frais cachés</p>
        </div>
    </div>

    <h3>Exceptions de retour</h3>
    <ul className="list-disc pl-5 space-y-2 text-gray-600 dark:text-gray-400">
        <li>Les articles d'hygiène, beauté et cosmétiques déjà ouverts ne sont pas éligibles pour des raisons sanitaires.</li>
        <li>Les produits alimentaires ou périssables.</li>
        <li>Les produits sur mesure, personnalisés ou immatériels.</li>
    </ul>

    <h3>Processus de remboursement</h3>
    <p>Une fois l'article retourné et inspecté par nos équipes logistiques, le remboursement est traité sous 24 à 48 heures via le moyen de paiement original (Wave, Orange Money) ou sous forme de bon d'achat crédité immédiatement sur votre compte.</p>

    <div className="bg-sky-50 dark:bg-sky-900/10 p-6 md:p-8 rounded-[2rem] border border-sky-100 dark:border-sky-800/30 mt-8 flex flex-col md:flex-row gap-6 items-start">
      <div className="w-12 h-12 bg-sky-100 dark:bg-sky-900/50 rounded-2xl flex items-center justify-center shrink-0">
          <AlertCircle size={24} className="text-sky-600 dark:text-sky-400"/>
      </div>
      <div>
          <span className="font-black text-sky-900 dark:text-sky-300 block mb-2 text-lg">Responsabilité des frais de retour</span>
          <p className="text-sky-800 dark:text-sky-200/70 text-sm leading-relaxed m-0">Si le retour est dû à une erreur de notre part (erreur de produit, défaut), les frais logistiques de retour sont intégralement pris en charge par Maliba. Autrement, les frais standards de collecte s'appliquent.</p>
      </div>
    </div>
  </PageWrapper>
);

export const CookiesPolicy: React.FC = () => (
    <PageWrapper title="Gestion Cookies" subtitle="Amélioration de votre expérience" icon={<Cookie size={36}/>}>
        <h2>Notre transparence</h2>
        <p>Nous utilisons des cookies strictement nécessaires pour faire fonctionner notre site, ainsi que des cookies de performance et de statistiques pour comprendre comment vous interagissez avec Maliba, dans le but d'améliorer nos services.</p>
        
        <div className="grid md:grid-cols-2 gap-6 my-8 not-prose">
            <div className="p-8 border-2 border-primary/20 bg-primary/5 rounded-[2rem]">
                <h4 className="font-black flex items-center gap-2 mb-2 dark:text-white"><Lock size={16} className="text-primary"/> Essentiels</h4>
                <p className="text-xs text-gray-500 leading-relaxed">Indispensables au fonctionnement du panier, de votre session et des paiements sécurisés. Ne peuvent être désactivés.</p>
            </div>
            <div className="p-8 border border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-white/5 rounded-[2rem]">
                <h4 className="font-black flex items-center gap-2 mb-2 dark:text-white"><Database size={16} className="text-blue-500"/> Analytiques</h4>
                <p className="text-xs text-gray-500 leading-relaxed">Nous aident à comprendre si notre plateforme répond à vos besoins et identifier les anomalies.</p>
            </div>
        </div>

        <div className="mt-12 text-center p-8 bg-gray-50 dark:bg-white/5 rounded-[2.5rem] border border-gray-100 dark:border-white/10 not-prose">
            <p className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-6">Vous gardez le contrôle total sur vos données non-essentielles.</p>
            <button className="bg-gray-900 dark:bg-white text-white dark:text-black px-8 py-4 rounded-2xl font-black uppercase text-[10px] tracking-widest shadow-xl hover:scale-105 transition-transform flex items-center gap-2 mx-auto">
                <Cookie size={16}/> Configurer mes préférences
            </button>
        </div>
    </PageWrapper>
);

export const SecurityRGPD: React.FC = () => (
  <PageWrapper title="Sécurité" subtitle="La protection de vos données" icon={<Shield size={36}/>}>
      {/* Keeping minimal as requested */}
      <h2>InfrastructuresSécurisées</h2>
      <p>La sécurité de vos paiements et de vos données personnelles est une priorité absolue.</p>
  </PageWrapper>
);
