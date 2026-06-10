
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { 
  Rocket, ArrowRight, Globe, Truck, CreditCard, BarChart3, ShieldCheck, Store, ChevronUp, ChevronDown
} from 'lucide-react';

export const SellOnMaliba: React.FC = () => {
    const [faqOpen, setFaqOpen] = useState<number | null>(null);
    useEffect(() => { window.scrollTo(0, 0); }, []);

    return (
        <div className="bg-white dark:bg-[#070709] min-h-screen overflow-x-hidden">
            {/* HERO SECTION */}
            <section className="relative pt-36 pb-28 md:pt-48 md:pb-36 overflow-hidden bg-gradient-to-b from-[#0d0f14] to-[#070709] border-b border-white/[0.03] isolate">
                {/* Background image & radial flares */}
                <div className="absolute inset-0 opacity-[0.22] mix-blend-overlay bg-[url('https://eooxfudyhhimmzxqdaur.supabase.co/storage/v1/object/public/Marketplace%20ecom/IMG_1996.jpeg')] bg-cover bg-center grayscale pointer-events-none"></div>
                <div className="absolute inset-0 bg-gradient-to-t from-[#070709] via-[#0d0f14]/80 to-transparent pointer-events-none"></div>
                
                {/* Modern glowing mesh gradients */}
                <div className="absolute top-1/4 -left-36 w-[400px] h-[400px] bg-primary/10 rounded-full blur-[130px] pointer-events-none animate-pulse" style={{ animationDuration: '8s' }}></div>
                <div className="absolute -top-12 -right-12 w-[600px] h-[600px] bg-sky-500/10 rounded-full blur-[160px] pointer-events-none"></div>
                
                {/* Dot grid decoration */}
                <div className="absolute inset-0 opacity-[0.03] dark:opacity-[0.06] bg-[radial-gradient(#fff_1px,transparent_1px)] [background-size:16px_16px] pointer-events-none"></div>

                <div className="max-w-[1280px] mx-auto px-6 relative z-10 flex flex-col items-center text-center">
                    <motion.div 
                        initial={{ opacity: 0, y: 40 }} 
                        animate={{ opacity: 1, y: 0 }} 
                        transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }} 
                        className="max-w-4xl"
                    >
                        {/* Premium custom pill tracking */}
                        <div className="inline-flex items-center gap-3.5 bg-white/[0.03] dark:bg-white/[0.04] text-white/90 border border-white/[0.08] pl-3.5 pr-4 py-2 rounded-full text-[10px] font-black uppercase tracking-[0.2em] mb-10 shadow-2xl backdrop-blur-xl relative overflow-hidden group">
                            <span className="relative flex h-2 w-2">
                                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-orange-400 opacity-75"></span>
                                <span className="relative inline-flex rounded-full h-2 w-2 bg-orange-500"></span>
                            </span>
                            <span className="text-gray-300 group-hover:text-white transition-colors">Plateforme N°1 au Sénégal</span>
                        </div>
                        
                        <h1 className="text-4xl sm:text-6xl md:text-[80px] font-black text-white uppercase italic tracking-tighter leading-[0.85] mb-8 font-display">
                            Propulsez <br />votre <span className="bg-gradient-to-r from-primary via-blue-400 to-orange-400 bg-clip-text text-transparent filter drop-shadow-[0_10px_30px_rgba(0,180,255,0.25)]">Business.</span>
                        </h1>
                        
                        <p className="text-gray-400 text-base md:text-xl font-medium mb-12 max-w-2xl mx-auto leading-relaxed">
                            Ouvrez votre boutique en 2 minutes, touchez des millions de clients actifs au Sénégal et confiez toute la logistique à la flotte ultra-rapide MALIBA.
                        </p>
                        
                        <div className="flex flex-col sm:flex-row gap-5 justify-center items-center">
                            <Link 
                                to="/register" 
                                className="w-full sm:w-auto bg-primary text-white px-10 py-5 rounded-[1.3rem] font-bold uppercase tracking-[0.15em] text-[11px] shadow-[0_15px_30px_rgba(0,180,255,0.35)] hover:shadow-[0_20px_40px_rgba(0,180,255,0.5)] hover:scale-[1.03] active:scale-[0.98] transition-all duration-350 flex items-center justify-center gap-3 group border border-primary/20"
                            >
                                Ouvrir ma boutique 
                                <ArrowRight size={15} className="transition-transform group-hover:translate-x-1 duration-300" />
                            </Link>
                            <a 
                                href="#how-it-works" 
                                className="w-full sm:w-auto bg-white/[0.04] hover:bg-white/[0.08] text-white border border-white/[0.08] px-10 py-5 rounded-[1.3rem] font-bold uppercase tracking-[0.15em] text-[11px] backdrop-blur-xl transition-all duration-300 flex items-center justify-center"
                            >
                                Découvrir
                            </a>
                        </div>
                    </motion.div>
                </div>
            </section>

            {/* STATS STRIP MODERNE */}
            <div className="max-w-[1280px] mx-auto px-6 relative z-20 -mt-10">
                <motion.div 
                    initial={{ opacity: 0, y: 30 }} 
                    animate={{ opacity: 1, y: 0 }} 
                    transition={{ delay: 0.3, duration: 0.8, ease: [0.16, 1, 0.3, 1] }} 
                    className="bg-white/80 dark:bg-[#0c0d12]/90 backdrop-blur-2xl rounded-[2.2rem] shadow-[0_30px_100px_-20px_rgba(0,0,0,0.12)] dark:shadow-[0_40px_120px_-30px_rgba(0,0,0,0.8)] border border-gray-100/80 dark:border-white/[0.04] p-8 md:p-10 flex flex-col md:flex-row justify-around gap-8 text-center items-center divide-y md:divide-y-0 md:divide-x divide-gray-100 dark:divide-white/[0.05]"
                >
                    <div className="w-full md:flex-1 py-4 md:py-0 px-4 group">
                        <p className="text-5xl md:text-6xl font-black tracking-tighter text-gray-950 dark:text-white mb-2 transition-transform duration-300 group-hover:scale-105">500+</p>
                        <p className="text-[10px] md:text-[11px] font-black text-gray-400 dark:text-gray-500 uppercase tracking-[0.2em]">Vendeurs Actifs</p>
                    </div>
                    <div className="w-full md:flex-1 py-4 md:py-0 px-4 group">
                        <p className="text-5xl md:text-6xl font-black tracking-tighter text-primary mb-2 transition-transform duration-300 group-hover:scale-105">1M+</p>
                        <p className="text-[10px] md:text-[11px] font-black text-gray-400 dark:text-gray-500 uppercase tracking-[0.2em]">Visiteurs / Mois</p>
                    </div>
                    <div className="w-full md:flex-1 py-4 md:py-0 px-4 group">
                        <p className="text-5xl md:text-6xl font-black tracking-tighter text-gray-950 dark:text-white mb-2 transition-transform duration-300 group-hover:scale-105">100%</p>
                        <p className="text-[10px] md:text-[11px] font-black text-gray-400 dark:text-gray-500 uppercase tracking-[0.2em]">Sécurité de Paiement</p>
                    </div>
                </motion.div>
            </div>

            {/* WHY CHOOSE MALIBA (BENEFITS) */}
            <div className="max-w-[1280px] mx-auto px-6 py-28 md:py-36 relative">
                {/* Ambient glow decoration */}
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-primary/[0.02] dark:bg-primary/[0.01] rounded-full blur-[140px] pointer-events-none"></div>

                <div className="text-center max-w-3xl mx-auto mb-20 relative z-10">
                    <h2 className="text-3xl sm:text-4xl md:text-6xl font-black uppercase italic tracking-tighter text-gray-950 dark:text-white mb-6 leading-tight">
                        Un écosystème conçu pour <span className="bg-gradient-to-r from-primary to-orange-400 bg-clip-text text-transparent">réussir</span>
                    </h2>
                    <p className="text-gray-500 dark:text-gray-400 text-base md:text-lg font-medium leading-relaxed">
                        MALIBA vous fournit tous les outils professionnels nécessaires pour scaler vos ventes en ligne au Sénégal, sans aucune contrainte technique.
                    </p>
                </div>

                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 relative z-10">
                    {[
                        { icon: <Globe size={26} className="text-blue-500"/>, title: "Audience Massive", desc: "Soyez visible instantanément auprès de milliers d'acheteurs actifs au Sénégal recherchant activement vos produits chaque jour." },
                        { icon: <Truck size={26} className="text-orange-500"/>, title: "Logistique Intégrée", desc: "La Flotte Maliba vient récupérer vos colis directement à votre adresse et les livre au client. Un gain de temps monumental." },
                        { icon: <CreditCard size={26} className="text-green-500"/>, title: "Paiements Sécurisés", desc: "Fini la gestion complexe du cash. Vos fonds sont sécurisés et reversés automatiquement sur votre compte (Mobile Money ou Banque)." },
                        { icon: <BarChart3 size={26} className="text-purple-500"/>, title: "Analytiques Pro", desc: "Un tableau de bord puissant pour piloter votre activité en temps réel : statistiques détaillées de vues, conversions, et CA." },
                        { icon: <ShieldCheck size={26} className="text-red-500"/>, title: "Garantie Vendeur", desc: "Une équipe d'assistance et support client de premier ordre dédiée aux partenaires pour lever le moindre litige." },
                        { icon: <Store size={26} className="text-teal-500"/>, title: "Vitrine de Marque", desc: "Créez une page boutique personnalisée, élégante et attractive pour fidéliser votre propre club d'abonnés de marque." }
                    ].map((item, i) => (
                        <motion.div 
                            initial={{ opacity: 0, y: 30 }} 
                            whileInView={{ opacity: 1, y: 0 }} 
                            viewport={{ once: true, margin: "-100px" }} 
                            transition={{ delay: i * 0.08, duration: 0.6, ease: [0.16, 1, 0.3, 1] }} 
                            key={i} 
                            className="bg-gray-50/70 dark:bg-white/[0.02] border border-gray-100/90 dark:border-white/[0.04] p-8 rounded-[2rem] hover:bg-white dark:hover:bg-[#0c0d12] hover:shadow-[0_24px_50px_-15px_rgba(0,0,0,0.05)] dark:hover:shadow-[0_30px_70px_-20px_rgba(0,180,255,0.08)] hover:border-primary/20 dark:hover:border-primary/20 transition-all duration-500 group relative overflow-hidden"
                        >
                            {/* Subtle internal gradient flare on hover */}
                            <div className="absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-primary/[0.03] to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"></div>
                            
                            <div className="w-14 h-14 bg-white dark:bg-white/[0.04] border border-gray-100 dark:border-white/[0.06] rounded-[1.2rem] flex items-center justify-center shadow-[0_4px_12px_rgba(0,0,0,0.02)] mb-8 group-hover:scale-110 group-hover:-translate-y-1 group-hover:shadow-[0_8px_20px_rgba(0,180,255,0.1)] transition-all duration-300 relative z-10">
                                {item.icon}
                            </div>
                            
                            <h3 className="font-extrabold text-lg mb-3.5 text-gray-950 dark:text-white uppercase tracking-tight group-hover:text-primary transition-colors relative z-10 duration-300">
                                {item.title}
                            </h3>
                            
                            <p className="text-gray-500 dark:text-gray-400 text-sm leading-relaxed relative z-10">
                                {item.desc}
                            </p>
                        </motion.div>
                    ))}
                </div>
            </div>

            {/* HOW IT WORKS (PROCESS) */}
            <div id="how-it-works" className="bg-gray-900 relative overflow-hidden py-32 border-y border-gray-800">
                <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-5 mix-blend-overlay"></div>
                <div className="max-w-[1280px] mx-auto px-4 relative z-10">
                    <h2 className="text-4xl md:text-5xl font-black uppercase italic tracking-tighter text-white text-center mb-20">Le processus en <span className="text-primary">4 étapes</span></h2>
                    
                    <div className="grid md:grid-cols-4 gap-8 relative">
                        <div className="hidden md:block absolute top-12 left-10 right-10 h-[2px] bg-gray-800 -z-10"></div>

                        {[
                            { step: "1", title: "Compte", desc: "Création en 2min." },
                            { step: "2", title: "Catalogue", desc: "Upload des produits." },
                            { step: "3", title: "Commandes", desc: "Gérées par la Flotte." },
                            { step: "4", title: "Gains", desc: "Paiement automatique." }
                        ].map((s, i) => (
                            <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }} key={i} className="text-center relative">
                                <div className="w-24 h-24 bg-dark-lighter border border-gray-700 text-white rounded-[2rem] flex items-center justify-center font-black text-3xl mx-auto mb-6 shadow-xl relative overflow-hidden group">
                                     <div className="absolute inset-0 bg-primary/20 opacity-0 group-hover:opacity-100 transition-opacity"></div>
                                     <span className="relative z-10 text-primary">0{s.step}</span>
                                </div>
                                <h3 className="font-black text-white text-xl mb-2 uppercase tracking-wide">{s.title}</h3>
                                <p className="text-gray-400 text-sm px-4">{s.desc}</p>
                            </motion.div>
                        ))}
                    </div>

                    <div className="text-center mt-20">
                        <Link to="/register" className="inline-flex bg-white text-black px-12 py-5 rounded-2xl font-black uppercase tracking-[0.1em] text-xs hover:bg-primary hover:text-white transition-colors shadow-2xl items-center gap-2">
                            Lancer ma boutique <Rocket size={16}/>
                        </Link>
                    </div>
                </div>
            </div>

            {/* FAQ SECTION */}
            <div className="max-w-[800px] mx-auto px-4 py-32">
                <div className="text-center mb-12">
                    <h2 className="text-3xl md:text-4xl font-black uppercase italic tracking-tighter text-gray-900 dark:text-white mb-4">Questions Fréquentes</h2>
                    <p className="text-gray-500">Tout ce que vous devez savoir avant de vous lancer.</p>
                </div>
                
                <div className="space-y-4">
                    {[
                        { q: "Quels sont les frais sur MALIBA ?", a: "Vous pouvez ouvrir une boutique et publier des produits gratuitement. MALIBA prélève uniquement une commission sur les ventes réalisées et finalisées, variant de 5% à 15% selon la catégorie." },
                        { q: "Comment fonctionne la logistique ?", a: "Vous préparez vos colis. Lorsqu'une commande est validée, un livreur de la Flotte MALIBA se présente chez vous pour la collecte et assure la livraison au client de manière sécurisée." },
                        { q: "Quels sont les délais de paiement ?", a: "Vos fonds sont crédités sur votre portefeuille vendeur dès que la période de rétractation de l'acheteur (7 jours) est dépassée. Vous pouvez demander un retrait vers votre Mobile Money à tout moment." },
                        { q: "Puis-je vendre en tant que particulier ?", a: "Absolument. Nous accueillons les créateurs et particuliers, bien que le statut professionnel vous donne accès au badge 'Boutique Officielle' et renforce la confiance client." }
                    ].map((item, i) => (
                        <div key={i} className="border border-gray-200 dark:border-gray-800 rounded-[2rem] overflow-hidden bg-white dark:bg-white/5 transition-all">
                            <button 
                                onClick={() => setFaqOpen(faqOpen === i ? null : i)}
                                className="w-full flex items-center justify-between p-6 md:p-8 text-left font-bold text-gray-900 dark:text-white group"
                            >
                                <span className="group-hover:text-primary transition-colors">{item.q}</span>
                                <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 transition-transform ${faqOpen === i ? 'bg-primary text-white rotate-180' : 'bg-gray-100 dark:bg-gray-800 text-gray-500'}`}>
                                    <ChevronDown size={16}/>
                                </div>
                            </button>
                            {faqOpen === i && (
                                <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="px-6 md:px-8 pb-8 text-sm md:text-base text-gray-500 dark:text-gray-400 leading-relaxed">
                                    {item.a}
                                </motion.div>
                            )}
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default SellOnMaliba;
