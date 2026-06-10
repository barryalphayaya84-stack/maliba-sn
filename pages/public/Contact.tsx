
import React, { useEffect } from 'react';
import { Mail, MessageSquare, MapPin, Clock, Send, ShieldCheck, ArrowRight } from 'lucide-react';
import { motion } from 'motion/react';

export const Contact: React.FC = () => {
    useEffect(() => { window.scrollTo(0, 0); }, []);
    
    const showToast = (msg: string, _type = 'success') => {
        const el = document.createElement('div');
        el.style.cssText = 'position:fixed;bottom:1rem;right:1rem;z-index:9999;padding:.75rem 1rem;border-radius:.75rem;background:#22c55e;color:white;font-size:.875rem;box-shadow:0 4px 6px rgba(0,0,0,.15);animation:toast-in 0.3s cubic-bezier(0.16, 1, 0.3, 1)';
        el.textContent = msg;
        document.body.appendChild(el);
        setTimeout(() => el.remove(), 3000);
    };

    return (
        <div className="bg-white dark:bg-[#0a0a0a] min-h-screen pb-20">
            {/* Hero Section */}
            <section className="relative pt-32 pb-20 md:pt-40 md:pb-24 overflow-hidden bg-gray-50 dark:bg-dark-lighter border-b border-gray-200 dark:border-gray-800">
                <div className="max-w-[1280px] mx-auto px-4 relative z-10 text-center">
                    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
                        <span className="bg-primary/10 text-primary px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-[0.2em] mb-6 inline-block">Support Client 7j/7</span>
                        <h1 className="text-4xl md:text-6xl font-black text-gray-900 dark:text-white uppercase italic tracking-tighter mb-6">Nous sommes là <br/> <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-blue-500">pour vous.</span></h1>
                        <p className="text-lg text-gray-500 dark:text-gray-400 max-w-2xl mx-auto font-medium leading-relaxed">
                            Une question sur une commande, besoin d'aide pour ouvrir votre boutique ou une suggestion d'amélioration ? Notre équipe locale est à votre écoute.
                        </p>
                    </motion.div>
                </div>
            </section>

            <div className="max-w-[1280px] mx-auto px-4 -mt-12 md:-mt-16 relative z-20">
                <div className="grid lg:grid-cols-12 gap-8">
                    {/* Infos Contact */}
                    <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.2 }} className="lg:col-span-5 flex flex-col gap-6">
                        <div className="bg-white dark:bg-dark border border-gray-100 dark:border-gray-800 p-8 rounded-[2.5rem] shadow-xl flex items-start gap-6 group hover:border-primary/30 transition-colors">
                            <div className="w-14 h-14 bg-blue-50 dark:bg-blue-900/20 text-blue-500 rounded-2xl flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform"><Mail size={24}/></div>
                            <div>
                                <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Email Officiel</p>
                                <a href="mailto:support@maliba.sn" className="text-lg font-black text-gray-900 dark:text-white hover:text-primary transition-colors">support@maliba.sn</a>
                                <p className="text-xs text-gray-500 mt-2 font-medium">Réponse garantie sous 24h ouvrées.</p>
                            </div>
                        </div>

                        <div className="bg-white dark:bg-dark border border-gray-100 dark:border-gray-800 p-8 rounded-[2.5rem] shadow-xl flex items-start gap-6 group hover:border-green-500/30 transition-colors">
                            <div className="w-14 h-14 bg-green-50 dark:bg-green-900/20 text-green-500 rounded-2xl flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform"><MessageSquare size={24}/></div>
                            <div>
                                <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Téléphone & WhatsApp</p>
                                <a href="https://wa.me/221703531431" className="text-lg font-black text-gray-900 dark:text-white hover:text-green-500 transition-colors">+221 70 353 14 31</a>
                                <p className="text-xs text-gray-500 mt-2 font-medium">Chat direct avec notre équipe locale.</p>
                            </div>
                        </div>

                        <div className="bg-white dark:bg-dark border border-gray-100 dark:border-gray-800 p-8 rounded-[2.5rem] shadow-xl flex items-start gap-6 group">
                            <div className="w-14 h-14 bg-gray-50 dark:bg-gray-800 text-gray-500 rounded-2xl flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform"><MapPin size={24}/></div>
                            <div>
                                <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Siège Social</p>
                                <p className="text-lg font-black text-gray-900 dark:text-white">Almadies, Dakar</p>
                                <p className="text-xs text-gray-500 mt-2 font-medium">République du Sénégal</p>
                            </div>
                        </div>
                    </motion.div>

                    {/* Formulaire */}
                    <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.3 }} className="lg:col-span-7">
                        <div className="bg-white dark:bg-dark border border-gray-100 dark:border-gray-800 p-8 md:p-12 rounded-[3rem] shadow-2xl relative overflow-hidden">
                            <div className="absolute top-0 right-0 w-64 h-64 bg-primary/5 rounded-full blur-[80px] pointer-events-none"></div>
                            
                            <h3 className="text-2xl font-black text-gray-900 dark:text-white uppercase italic tracking-tight mb-8">Envoyer une démarche</h3>
                            <form className="space-y-5 relative z-10" onSubmit={(e) => { e.preventDefault(); showToast('Votre message a été envoyé avec succès !'); }}>
                                <div className="grid md:grid-cols-2 gap-5">
                                    <div className="space-y-2">
                                        <label className="text-[10px] font-black uppercase tracking-widest text-gray-500">Nom Complet</label>
                                        <input className="w-full bg-gray-50 dark:bg-white/5 border border-gray-200 dark:border-white/10 rounded-2xl px-6 py-4 text-sm font-bold text-gray-900 dark:text-white outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary/50 transition-all" placeholder="Khady Diop" required />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-[10px] font-black uppercase tracking-widest text-gray-500">Adresse Email</label>
                                        <input className="w-full bg-gray-50 dark:bg-white/5 border border-gray-200 dark:border-white/10 rounded-2xl px-6 py-4 text-sm font-bold text-gray-900 dark:text-white outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary/50 transition-all" type="email" placeholder="khady@example.com" required />
                                    </div>
                                </div>
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black uppercase tracking-widest text-gray-500">Sujet / Raison</label>
                                    <div className="relative">
                                        <select className="appearance-none w-full bg-gray-50 dark:bg-white/5 border border-gray-200 dark:border-white/10 rounded-2xl px-6 py-4 text-sm font-bold text-gray-900 dark:text-white outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary/50 transition-all cursor-pointer">
                                            <option value="">Sélectionnez un motif...</option>
                                            <option value="livraison">Suivi de livraison / Commande</option>
                                            <option value="vendeur">Devenir vendeur / Problème boutique</option>
                                            <option value="partenariat">Partenariat B2B / Publicité</option>
                                            <option value="autre">Autre demande</option>
                                        </select>
                                        <div className="absolute inset-y-0 right-6 flex items-center pointer-events-none text-gray-400">
                                            <ArrowRight size={16} className="rotate-90"/>
                                        </div>
                                    </div>
                                </div>
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black uppercase tracking-widest text-gray-500">Votre Message</label>
                                    <textarea className="w-full bg-gray-50 dark:bg-white/5 border border-gray-200 dark:border-white/10 rounded-[2rem] px-6 py-5 text-sm font-medium text-gray-900 dark:text-white outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary/50 transition-all h-40 resize-none" placeholder="Expliquez-nous en détail comment nous pouvons vous aider..." required />
                                </div>
                                
                                <button className="w-full bg-gray-900 dark:bg-white text-white dark:text-black py-5 rounded-[1.5rem] font-black uppercase tracking-[0.2em] text-[10px] hover:bg-primary dark:hover:bg-primary dark:hover:text-white transition-all shadow-xl hover:shadow-primary/20 flex items-center justify-center gap-2 mt-4 active:scale-95">
                                    <Send size={16} /> Envoyer la demande
                                </button>
                                
                                <p className="text-center text-[10px] text-gray-400 font-medium flex items-center justify-center gap-1.5 mt-4">
                                    <ShieldCheck size={12} className="text-green-500" /> Vos données personnelles sont protégées.
                                </p>
                            </form>
                        </div>
                    </motion.div>
                </div>
            </div>
            
        </div>
    );
};
    