
import React, { useEffect } from 'react';
import { Target, Users, ShieldCheck, ArrowRight, Zap, Globe, Package, Heart } from 'lucide-react';
import { MalibaLogo } from '../../components/UI';
import { motion } from 'motion/react';

export const About: React.FC = () => {
    useEffect(() => { window.scrollTo(0, 0); }, []);
    
    return (
        <div className="bg-white dark:bg-[#0a0a0a] min-h-screen pb-20">
            {/* Hero Section */}
            <section className="relative pt-32 pb-20 md:pt-48 md:pb-32 overflow-hidden bg-gray-900 border-b border-gray-800">
                <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1528698827591-e19ccd7bc23d?q=80&w=2676&auto=format&fit=crop')] bg-cover bg-center opacity-20"></div>
                <div className="absolute inset-0 bg-gradient-to-t from-gray-900 via-gray-900/80 to-transparent"></div>
                <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-primary/20 rounded-full blur-[120px] -translate-y-1/2 translate-x-1/3"></div>
                
                <div className="max-w-[1280px] mx-auto px-4 relative z-10">
                    <motion.div 
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.8 }}
                        className="text-center max-w-4xl mx-auto"
                    >
                        <MalibaLogo size={60} variant="white" className="mx-auto mb-8 justify-center"/>
                        <h1 className="text-4xl md:text-7xl font-black text-white uppercase italic tracking-tighter mb-6 leading-[0.9]">
                            L'Avenir du <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-purple-500">E-commerce</span><br/>Sénégalais
                        </h1>
                        <p className="text-lg md:text-xl text-gray-300 font-medium mb-10 leading-relaxed">
                            MALIBA est bien plus qu'une marketplace. C'est l'écosystème nouvelle génération conçu pour connecter les meilleurs commerçants locaux à des millions de consommateurs à travers l'Afrique de l'Ouest.
                        </p>
                        <div className="flex items-center justify-center gap-4">
                            <button className="bg-primary text-white px-8 py-4 rounded-2xl font-black uppercase tracking-widest text-sm hover:scale-105 transition-transform flex items-center gap-2 shadow-[0_0_30px_rgba(0,180,255,0.3)]">
                                Notre Histoire <ArrowRight size={16} />
                            </button>
                        </div>
                    </motion.div>
                </div>
            </section>

            {/* Stats Section */}
            <section className="relative -mt-12 z-20 max-w-[1280px] mx-auto px-4">
                <div className="bg-white dark:bg-dark-lighter rounded-[2.5rem] p-8 md:p-12 shadow-2xl border border-gray-100 dark:border-gray-800 grid grid-cols-2 md:grid-cols-4 gap-8 md:gap-4 divide-x-0 md:divide-x divide-gray-100 dark:divide-gray-800">
                    <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 0.1 }} className="text-center">
                        <div className="flex justify-center mb-3"><Package className="text-primary" size={28}/></div>
                        <p className="text-4xl md:text-5xl font-black text-gray-900 dark:text-white tracking-tighter mb-1">50k<span className="text-primary">+</span></p>
                        <p className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-500">Produits Livrés</p>
                    </motion.div>
                    <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 0.2 }} className="text-center">
                        <div className="flex justify-center mb-3"><Users className="text-orange-500" size={28}/></div>
                        <p className="text-4xl md:text-5xl font-black text-gray-900 dark:text-white tracking-tighter mb-1">12<span className="text-orange-500">k</span></p>
                        <p className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-500">Clients Actifs</p>
                    </motion.div>
                    <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 0.3 }} className="text-center">
                        <div className="flex justify-center mb-3"><Globe className="text-blue-500" size={28}/></div>
                        <p className="text-4xl md:text-5xl font-black text-gray-900 dark:text-white tracking-tighter mb-1">14</p>
                        <p className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-500">Régions Couvertes</p>
                    </motion.div>
                    <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 0.4 }} className="text-center">
                        <div className="flex justify-center mb-3"><Zap className="text-yellow-500" size={28}/></div>
                        <p className="text-4xl md:text-5xl font-black text-gray-900 dark:text-white tracking-tighter mb-1">24<span className="text-yellow-500">h</span></p>
                        <p className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-500">Livraison Express</p>
                    </motion.div>
                </div>
            </section>

            {/* Values Section */}
            <section className="py-24 max-w-[1280px] mx-auto px-4">
                <div className="text-center mb-16">
                    <span className="bg-primary/10 text-primary px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-[0.2em]">Nos Valeurs</span>
                    <h2 className="text-3xl md:text-5xl font-black text-gray-900 dark:text-white uppercase italic tracking-tighter mt-4">Ce qui nous anime</h2>
                </div>

                <div className="grid md:grid-cols-3 gap-8">
                    <motion.div whileHover={{ y: -10 }} className="bg-gray-50 dark:bg-white/5 p-10 rounded-[2.5rem] border border-gray-100 dark:border-white/5 group">
                        <div className="w-16 h-16 bg-white dark:bg-dark rounded-2xl flex items-center justify-center mb-8 shadow-sm group-hover:scale-110 transition-transform">
                            <Target size={32} className="text-[#8c52ff]" />
                        </div>
                        <h3 className="text-2xl font-black text-gray-900 dark:text-white uppercase italic tracking-tight mb-4">Innovation Locale</h3>
                        <p className="text-gray-500 dark:text-gray-400 font-medium leading-relaxed">
                            Nous développons des technologies adaptées aux réalités africaines, des paiements mobiles fluides à la logistique du dernier kilomètre.
                        </p>
                    </motion.div>

                    <motion.div whileHover={{ y: -10 }} className="bg-gray-50 dark:bg-white/5 p-10 rounded-[2.5rem] border border-gray-100 dark:border-white/5 group">
                        <div className="w-16 h-16 bg-white dark:bg-dark rounded-2xl flex items-center justify-center mb-8 shadow-sm group-hover:scale-110 transition-transform">
                            <Heart size={32} className="text-[#ff9700]" />
                        </div>
                        <h3 className="text-2xl font-black text-gray-900 dark:text-white uppercase italic tracking-tight mb-4">Impact Social</h3>
                        <p className="text-gray-500 dark:text-gray-400 font-medium leading-relaxed">
                            Chaque achat sur Maliba soutient un entrepreneur local. Nous formons et accompagnons des milliers de commerçants vers le succès numérique.
                        </p>
                    </motion.div>

                    <motion.div whileHover={{ y: -10 }} className="bg-gray-50 dark:bg-white/5 p-10 rounded-[2.5rem] border border-gray-100 dark:border-white/5 group">
                        <div className="w-16 h-16 bg-white dark:bg-dark rounded-2xl flex items-center justify-center mb-8 shadow-sm group-hover:scale-110 transition-transform">
                            <ShieldCheck size={32} className="text-green-500" />
                        </div>
                        <h3 className="text-2xl font-black text-gray-900 dark:text-white uppercase italic tracking-tight mb-4">Confiance Absolue</h3>
                        <p className="text-gray-500 dark:text-gray-400 font-medium leading-relaxed">
                            Des paiements ultra-sécurisés, des vendeurs certifiés et une politique de retour simplifiée. Votre satisfaction est notre seule boussole.
                        </p>
                    </motion.div>
                </div>
            </section>
        </div>
    );
};
    