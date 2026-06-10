import React, { useEffect } from 'react';
import { BadgeInfo, Building, Phone, Mail, Server, Fingerprint } from 'lucide-react';
import { motion } from 'motion/react';

export const MentionsLegales: React.FC = () => {
  useEffect(() => { window.scrollTo(0, 0); }, []);

  return (
    <div className="bg-gray-50 dark:bg-[#0a0a0a] min-h-screen pb-20">
        <section className="relative pt-32 pb-24 md:pt-40 md:pb-32 overflow-hidden bg-gray-900 border-b border-gray-800">
            <div className="absolute inset-0 bg-gradient-to-t from-gray-900 via-gray-900/60 to-transparent"></div>
            <div className="absolute top-0 right-0 w-96 h-96 bg-primary/10 rounded-full blur-[100px] pointer-events-none"></div>
            
            <div className="max-w-[900px] mx-auto px-4 relative z-10 text-center">
                <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
                    <div className="inline-flex p-5 bg-white/10 text-white rounded-[2rem] shadow-2xl backdrop-blur-md border border-white/10 mb-8">
                        <BadgeInfo size={36} />
                    </div>
                    <h1 className="text-4xl md:text-6xl font-black text-white uppercase italic tracking-tighter leading-none mb-4">
                        Mentions <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-blue-500">Légales</span>
                    </h1>
                    <p className="text-gray-400 text-lg md:text-xl font-medium max-w-2xl mx-auto">
                        Informations éditoriales et légales du site MALIBA.
                    </p>
                </motion.div>
            </div>
        </section>

        <div className="max-w-[900px] mx-auto px-4 -mt-16 relative z-20">
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="bg-white dark:bg-dark-lighter p-8 md:p-14 rounded-[3rem] shadow-2xl border border-gray-100 dark:border-gray-800 relative overflow-hidden">
                <div className="grid md:grid-cols-2 gap-8 mb-12">
                    <div className="bg-gray-50 dark:bg-white/5 p-8 rounded-[2rem] border border-gray-100 dark:border-white/10">
                        <div className="bg-primary/20 text-primary w-12 h-12 flex items-center justify-center rounded-2xl mb-6">
                            <Building size={24}/>
                        </div>
                        <h2 className="text-2xl font-black text-gray-900 dark:text-white mb-6 uppercase tracking-wider">Éditeur</h2>
                        <ul className="space-y-4 text-gray-600 dark:text-gray-400">
                            <li>
                                <strong className="block text-gray-900 dark:text-gray-200 text-sm">Directeur de publication</strong>
                                Alpha Yaya Barry
                            </li>
                            <li>
                                <strong className="block text-gray-900 dark:text-gray-200 text-sm">Siège social</strong>
                                Dakar, Sénégal
                            </li>
                        </ul>
                    </div>

                    <div className="bg-gray-50 dark:bg-white/5 p-8 rounded-[2rem] border border-gray-100 dark:border-white/10">
                        <div className="bg-blue-100 dark:bg-blue-900/40 text-blue-500 w-12 h-12 flex items-center justify-center rounded-2xl mb-6">
                            <Phone size={24}/>
                        </div>
                        <h2 className="text-2xl font-black text-gray-900 dark:text-white mb-6 uppercase tracking-wider">Contact</h2>
                        <ul className="space-y-4 text-gray-600 dark:text-gray-400">
                            <li>
                                <strong className="block text-gray-900 dark:text-gray-200 text-sm">Téléphone</strong>
                                <a href="tel:+221703531431" className="hover:text-primary transition-colors">+221 70 353 14 31</a>
                            </li>
                            <li>
                                <strong className="block text-gray-900 dark:text-gray-200 text-sm">Email</strong>
                                <a href="mailto:barryalphayaya84@gmail.com" className="hover:text-primary transition-colors">barryalphayaya84@gmail.com</a>
                            </li>
                        </ul>
                    </div>
                </div>

                <div className="space-y-12">
                    <div className="flex gap-6">
                        <div className="bg-gray-100 dark:bg-gray-800 text-gray-500 dark:text-gray-400 p-4 rounded-2xl shrink-0 h-fit">
                            <Server size={24}/>
                        </div>
                        <div>
                            <h3 className="text-2xl font-black text-gray-900 dark:text-white mb-3">Hébergement</h3>
                            <p className="text-gray-600 dark:text-gray-400 leading-relaxed m-0">Le site MALIBA et son infrastructure applicative sont hébergés sur des serveurs hautement sécurisés par <strong>Netlify</strong> (via l'infrastructure Vercel/Netlify en architecture Cloud) garantissant une disponibilité maximale et une sécurité conforme aux standards internationaux.</p>
                        </div>
                    </div>

                    <div className="flex gap-6">
                        <div className="bg-gray-100 dark:bg-gray-800 text-gray-500 dark:text-gray-400 p-4 rounded-2xl shrink-0 h-fit">
                            <Fingerprint size={24}/>
                        </div>
                        <div>
                            <h3 className="text-2xl font-black text-gray-900 dark:text-white mb-3">Propriété Intellectuelle</h3>
                            <p className="text-gray-600 dark:text-gray-400 leading-relaxed m-0">L'ensemble de ce site relève de la législation sénégalaise et internationale sur le droit d'auteur et la propriété intellectuelle. Que ce soit les textes, images, vidéos, architectures, ou charte graphique, tous les droits de reproduction sont réservés. La reproduction de tout ou partie de ce site sur quelque support que ce soit est formellement interdite sauf autorisation écrite expresse de l'éditeur.</p>
                        </div>
                    </div>
                </div>
            </motion.div>
        </div>
    </div>
  );
};
