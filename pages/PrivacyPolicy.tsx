import React, { useEffect } from 'react';
import { ShieldCheck, Mail, Database, Lock, CheckCircle } from 'lucide-react';
import { motion } from 'motion/react';

export const PrivacyPolicy: React.FC = () => {
  useEffect(() => { window.scrollTo(0, 0); }, []);

  return (
    <div className="bg-gray-50 dark:bg-[#0a0a0a] min-h-screen pb-20">
        <section className="relative pt-32 pb-24 md:pt-40 md:pb-32 overflow-hidden bg-gray-900 border-b border-gray-800">
            <div className="absolute inset-0 bg-gradient-to-t from-gray-900 via-gray-900/60 to-transparent"></div>
            <div className="absolute top-0 right-0 w-96 h-96 bg-primary/10 rounded-full blur-[100px] pointer-events-none"></div>
            
            <div className="max-w-[900px] mx-auto px-4 relative z-10 text-center">
                <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
                    <div className="inline-flex p-5 bg-white/10 text-white rounded-[2rem] shadow-2xl backdrop-blur-md border border-white/10 mb-8">
                        <ShieldCheck size={36} />
                    </div>
                    <h1 className="text-4xl md:text-6xl font-black text-white uppercase italic tracking-tighter leading-none mb-4">
                        Politique de <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-blue-500">Confidentialité</span>
                    </h1>
                    <p className="text-gray-400 text-lg md:text-xl font-medium max-w-2xl mx-auto">
                        MALIBA s'engage à protéger et respecter votre vie privée.
                    </p>
                </motion.div>
            </div>
        </section>

        <div className="max-w-[900px] mx-auto px-4 -mt-16 relative z-20">
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="bg-white dark:bg-dark-lighter p-8 md:p-14 rounded-[3rem] shadow-2xl border border-gray-100 dark:border-gray-800 relative overflow-hidden">
                <div className="prose prose-lg prose-blue dark:prose-invert max-w-none prose-headings:font-black prose-headings:uppercase prose-headings:italic prose-headings:tracking-tight prose-a:text-primary">
                    <p className="text-xl font-medium text-gray-900 dark:text-white mb-10 leading-relaxed">
                        Chez MALIBA, la protection de vos données personnelles est une priorité absolue. Cette politique décrit comment nous collectons, utilisons et protégeons vos informations de manière transparente et sécurisée.
                    </p>

                    <h2 className="text-3xl text-gray-900 dark:text-white mt-12 mb-6">1. Données Collectées</h2>
                    <div className="grid sm:grid-cols-2 gap-4 not-prose mb-8">
                        <div className="bg-gray-50 dark:bg-white/5 p-6 rounded-[2rem] border border-gray-100 dark:border-white/10 flex items-start gap-4">
                            <div className="bg-blue-100 dark:bg-blue-900/20 text-blue-500 p-2 rounded-xl shrink-0"><Lock size={20}/></div>
                            <div>
                                <h4 className="font-bold text-gray-900 dark:text-white mb-1">Identité & Contact</h4>
                                <p className="text-sm text-gray-500 m-0">Nom, prénom, adresse e-mail, numéro de téléphone.</p>
                            </div>
                        </div>
                        <div className="bg-gray-50 dark:bg-white/5 p-6 rounded-[2rem] border border-gray-100 dark:border-white/10 flex items-start gap-4">
                            <div className="bg-green-100 dark:bg-green-900/20 text-green-500 p-2 rounded-xl shrink-0"><Database size={20}/></div>
                            <div>
                                <h4 className="font-bold text-gray-900 dark:text-white mb-1">Données de Paiement</h4>
                                <p className="text-sm text-gray-500 m-0">Gérées par nos partenaires (Wave, Orange Money), non stockées sur nos serveurs.</p>
                            </div>
                        </div>
                    </div>

                    <h2 className="text-3xl text-gray-900 dark:text-white mt-12 mb-6">2. Utilisation de vos Données</h2>
                    <ul className="space-y-4">
                        <li className="flex items-start"><CheckCircle className="text-primary shrink-0 mr-3 mt-1" size={18}/> <span>Traitement et expédition de vos commandes.</span></li>
                        <li className="flex items-start"><CheckCircle className="text-primary shrink-0 mr-3 mt-1" size={18}/> <span>Amélioration de votre l'expérience utilisateur et suivi de livraison.</span></li>
                        <li className="flex items-start"><CheckCircle className="text-primary shrink-0 mr-3 mt-1" size={18}/> <span>Lutte contre la fraude et prévention sécuritaire.</span></li>
                    </ul>

                    <h2 className="text-3xl text-gray-900 dark:text-white mt-12 mb-6">3. Partage et Droits</h2>
                    <div className="border-l-4 border-primary pl-6 my-8">
                        <p className="text-gray-900 dark:text-white font-medium mb-2">Conformité RGPD et CDP Sénégal.</p>
                        <p className="text-gray-600 dark:text-gray-400">Vous disposez d'un droit d'accès, de rectification et d'effacement de vos données. Vos informations ne sont jamais vendues, elles sont partagées uniquement au besoin pour acheminer vos commandes.</p>
                    </div>

                    <div className="bg-gray-50 dark:bg-dark p-8 rounded-[2rem] border border-gray-100 dark:border-gray-800 flex flex-col md:flex-row items-start md:items-center justify-between mt-12 not-prose gap-4">
                        <div className="flex items-center gap-4">
                            <div className="bg-primary text-white p-3 rounded-full"><Mail size={20}/></div>
                            <div>
                                <h4 className="font-bold text-gray-900 dark:text-white m-0">Contact DPO</h4>
                                <p className="text-sm text-gray-500 m-0">Posez vos questions liées aux données :</p>
                            </div>
                        </div>
                        <a href="mailto:barryalphayaya84@gmail.com" className="text-primary font-bold hover:underline">barryalphayaya84@gmail.com</a>
                    </div>
                </div>
            </motion.div>
        </div>
    </div>
  );
};
