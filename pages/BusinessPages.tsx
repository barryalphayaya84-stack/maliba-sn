
import React, { useEffect } from 'react';
import { Users, BarChart3, Megaphone, CheckCircle2, ShieldCheck, Zap, Share2, Target, ArrowRight, MousePointer } from 'lucide-react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';

export const Affiliation: React.FC = () => {
    useEffect(() => { window.scrollTo(0, 0); }, []);

    return (
        <div className="bg-gray-50 dark:bg-[#0a0a0a] min-h-screen pb-20">
            {/* HERO AFFILIATION */}
            <section className="relative pt-32 pb-24 md:pt-40 md:pb-32 overflow-hidden bg-gray-900 border-b border-gray-800">
                <div className="absolute inset-0 bg-gradient-to-br from-primary/20 to-gray-900 opacity-50 mix-blend-overlay"></div>
                
                <div className="max-w-[1280px] mx-auto px-4 relative z-10 text-center">
                    <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
                        <div className="inline-flex p-4 bg-white/10 text-white rounded-[1.5rem] shadow-2xl backdrop-blur-md border border-white/10 mb-6">
                            <Users size={32} />
                        </div>
                        <h1 className="text-4xl md:text-6xl lg:text-7xl font-black text-white uppercase italic tracking-tighter leading-none mb-6">
                            Devenez <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-blue-400">Ambassadeur</span>
                        </h1>
                        <p className="text-gray-400 text-lg md:text-xl font-medium max-w-2xl mx-auto mb-10 leading-relaxed">
                            Monétisez votre audience. Partagez vos produits favoris et touchez des commissions sur chaque vente générée.
                        </p>
                        <Link to="/devenir-affilie" className="bg-primary text-white px-10 py-5 rounded-2xl font-black uppercase tracking-[0.1em] text-xs shadow-2xl shadow-primary/30 hover:scale-105 transition-all inline-flex items-center gap-3">
                            Rejoindre le programme <ArrowRight size={18} />
                        </Link>
                    </motion.div>
                </div>
            </section>

            <div className="max-w-[1280px] mx-auto px-4 relative z-20 -mt-10">
                <div className="bg-white dark:bg-dark-lighter rounded-[3rem] shadow-2xl border border-gray-100 dark:border-gray-800 p-8 md:p-16 mb-20">
                    <div className="grid md:grid-cols-2 gap-16 items-center">
                        <motion.div initial={{ opacity: 0, x: -20 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }}>
                            <h2 className="text-3xl md:text-4xl font-black uppercase italic text-gray-900 dark:text-white mb-6">Transformer vos partages en <span className="text-primary">revenus.</span></h2>
                            <p className="text-gray-500 text-lg mb-8 leading-relaxed">
                                Que vous soyez influenceur(se) ou simplement fan de shopping, générez un revenu passif en recommandant des milliers d'articles disponibles sur MALIBA.
                            </p>
                            <div className="space-y-6">
                                <div className="flex items-center gap-4 bg-gray-50 dark:bg-white/5 p-4 rounded-xl border border-gray-100 dark:border-white/10">
                                    <div className="bg-green-100 dark:bg-green-900/30 text-green-500 p-2 rounded-lg shrink-0"><CheckCircle2 size={24}/></div>
                                    <span className="font-bold text-gray-900 dark:text-gray-200">Jusqu'à 10% de commission par vente</span>
                                </div>
                                <div className="flex items-center gap-4 bg-gray-50 dark:bg-white/5 p-4 rounded-xl border border-gray-100 dark:border-white/10">
                                    <div className="bg-blue-100 dark:bg-blue-900/30 text-blue-500 p-2 rounded-lg shrink-0"><Zap size={24}/></div>
                                    <span className="font-bold text-gray-900 dark:text-gray-200">Paiement instantané via Mobile Money</span>
                                </div>
                                <div className="flex items-center gap-4 bg-gray-50 dark:bg-white/5 p-4 rounded-xl border border-gray-100 dark:border-white/10">
                                    <div className="bg-purple-100 dark:bg-purple-900/30 text-purple-500 p-2 rounded-lg shrink-0"><BarChart3 size={24}/></div>
                                    <span className="font-bold text-gray-900 dark:text-gray-200">Tableau de bord de suivi en temps réel</span>
                                </div>
                            </div>
                        </motion.div>

                        <motion.div initial={{ opacity: 0, x: 20 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} className="bg-gray-900 rounded-[2.5rem] p-10 relative overflow-hidden text-white border border-gray-800">
                            <div className="absolute top-0 right-0 opacity-10 blur-xl pointer-events-none transform translate-x-1/4 -translate-y-1/4"><Share2 size={300}/></div>
                            <h3 className="text-2xl font-black uppercase tracking-widest text-primary mb-10 relative z-10">Comment ça marche</h3>
                            
                            <div className="space-y-10 relative z-10">
                                {[
                                    { step: "01", title: "Inscription gratuite", desc: "Créez votre compte en 2 minutes. Validation automatique." },
                                    { step: "02", title: "Génération de liens", desc: "Trouvez un produit et générez un lien d'affiliation tracké unique." },
                                    { step: "03", title: "Encaissement", desc: "Quelqu'un achète via votre lien ? Vous touchez la commission." }
                                ].map((s, i) => (
                                    <div key={i} className="flex gap-6 group">
                                        <div className="font-black text-4xl text-gray-700 group-hover:text-white transition-colors">{s.step}</div>
                                        <div>
                                            <h4 className="font-black text-xl mb-1">{s.title}</h4>
                                            <p className="text-sm text-gray-400">{s.desc}</p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </motion.div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export const Advertising: React.FC = () => {
    useEffect(() => { window.scrollTo(0, 0); }, []);

    return (
        <div className="bg-white dark:bg-[#0a0a0a] min-h-screen pb-20">
            {/* HERO ADVERTISING */}
            <section className="relative pt-32 pb-24 md:pt-40 md:pb-32 overflow-hidden bg-gray-900">
                <div className="absolute inset-0 bg-gradient-to-tr from-blue-900/40 via-gray-900 to-transparent"></div>
                
                <div className="max-w-[1280px] mx-auto px-4 relative z-10 text-center">
                    <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.6 }}>
                        <div className="inline-flex p-4 bg-white/10 text-white rounded-[1.5rem] shadow-2xl backdrop-blur-md border border-white/10 mb-6">
                            <Megaphone size={32} />
                        </div>
                        <h1 className="text-4xl md:text-6xl lg:text-7xl font-black text-white uppercase italic tracking-tighter leading-none mb-6">
                            MALIBA <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-teal-400">Ads</span>
                        </h1>
                        <p className="text-gray-400 text-lg md:text-xl font-medium max-w-2xl mx-auto mb-10 leading-relaxed">
                            Affichez vos produits au moment exact où plus d'un million d'acheteurs sont prêts à passer à la caisse.
                        </p>
                    </motion.div>
                </div>
            </section>

            <div className="max-w-[1280px] mx-auto px-4 py-20">
                <div className="text-center max-w-3xl mx-auto mb-16">
                    <h2 className="text-3xl md:text-4xl font-black uppercase italic text-gray-900 dark:text-white mb-6">Capturez l'intention <span className="text-blue-500">d'achat.</span></h2>
                    <p className="text-gray-500 text-lg">Nos solutions publicitaires natives ciblent les utilisateurs en fonction de leurs recherches, garantissant un retour sur investissement exceptionnel.</p>
                </div>

                <div className="grid md:grid-cols-3 gap-8 mb-24">
                    {[
                        { icon: <Target size={32}/>, title: "Produits Sponsorisés", desc: "Affichez vos articles en pôle position dans les résultats de recherche. Vous payez uniquement au clic (CPC)." },
                        { icon: <ShieldCheck size={32}/>, title: "Boutique Officielle", desc: "Obtenez un badge de certification, une page marque premium sans concurrents et des bannières dédiées." },
                        { icon: <MousePointer size={32}/>, title: "Push Notification", desc: "Envoyez une alerte promotionnelle directement sur le smartphone de milliers de clients qualifiés." }
                    ].map((feature, i) => (
                        <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }} key={i} className="bg-gray-50 dark:bg-white/5 p-10 rounded-[2.5rem] border border-gray-100 dark:border-white/5 shadow-sm hover:shadow-xl transition-all text-center group">
                            <div className="w-20 h-20 bg-white dark:bg-gray-900 text-blue-500 rounded-3xl flex items-center justify-center mx-auto mb-8 shadow-sm group-hover:scale-110 transition-transform duration-300 border border-gray-100 dark:border-gray-800">{feature.icon}</div>
                            <h4 className="font-black text-gray-900 dark:text-white uppercase italic text-xl mb-4">{feature.title}</h4>
                            <p className="text-sm text-gray-500 leading-relaxed">{feature.desc}</p>
                        </motion.div>
                    ))}
                </div>

                {/* CALL TO ACTION */}
                <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="bg-gray-900 rounded-[3rem] p-12 lg:p-16 text-white flex flex-col md:flex-row items-center justify-between gap-10 relative overflow-hidden border border-gray-800 shadow-2xl">
                    <div className="absolute inset-0 bg-gradient-to-r from-blue-600/20 to-transparent"></div>
                    <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10 mix-blend-overlay"></div>
                    
                    <div className="max-w-xl relative z-10 text-center md:text-left">
                        <h3 className="text-3xl md:text-4xl font-black uppercase italic mb-4">Prêt à accélérer vos ventes ?</h3>
                        <p className="text-gray-400 text-lg">Nos experts en acquisition vous accompagnent pour configurer votre première campagne publicitaire rentable.</p>
                    </div>
                    <Link to="/contact" className="bg-white text-gray-900 px-10 py-5 rounded-2xl font-black uppercase tracking-widest hover:bg-blue-500 hover:text-white transition-all whitespace-nowrap relative z-10 shadow-xl flex items-center gap-2">
                        Contacter la régie <ArrowRight size={18}/>
                    </Link>
                </motion.div>
            </div>
        </div>
    );
};
