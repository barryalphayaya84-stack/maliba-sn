import React, { useEffect } from 'react';
import { FileText, Navigation, CheckCircle, AlertTriangle, ShieldAlert } from 'lucide-react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';

export const TermsOfService: React.FC = () => {
  useEffect(() => { window.scrollTo(0, 0); }, []);

  return (
    <div className="bg-gray-50 dark:bg-[#0a0a0a] min-h-screen pb-20">
        <section className="relative pt-32 pb-24 md:pt-40 md:pb-32 overflow-hidden bg-gray-900 border-b border-gray-800">
            <div className="absolute inset-0 bg-gradient-to-t from-gray-900 via-gray-900/60 to-transparent"></div>
            <div className="absolute top-0 right-0 w-96 h-96 bg-primary/10 rounded-full blur-[100px] pointer-events-none"></div>
            
            <div className="max-w-[900px] mx-auto px-4 relative z-10 text-center">
                <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
                    <div className="inline-flex p-5 bg-white/10 text-white rounded-[2rem] shadow-2xl backdrop-blur-md border border-white/10 mb-8">
                        <FileText size={36} />
                    </div>
                    <h1 className="text-4xl md:text-6xl font-black text-white uppercase italic tracking-tighter leading-none mb-4">
                        Conditions Générales <br /><span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-blue-500">d'Utilisation</span>
                    </h1>
                    <p className="text-gray-400 text-lg md:text-xl font-medium max-w-2xl mx-auto">
                        Les règles qui régissent l'utilisation de la marketplace MALIBA
                    </p>
                </motion.div>
            </div>
        </section>

        <div className="max-w-[900px] mx-auto px-4 -mt-16 relative z-20">
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="bg-white dark:bg-dark-lighter p-8 md:p-14 rounded-[3rem] shadow-2xl border border-gray-100 dark:border-gray-800 relative overflow-hidden">
                <div className="prose prose-lg prose-blue dark:prose-invert max-w-none prose-headings:font-black prose-headings:uppercase prose-headings:italic prose-headings:tracking-tight prose-a:text-primary">
                    <p className="text-xl font-medium text-gray-900 dark:text-white mb-10 leading-relaxed">
                        Bienvenue sur MALIBA. Les présentes Conditions Générales régissent l'accès et l'utilisation de notre plateforme e-commerce.
                    </p>

                    <div className="flex items-start gap-4 mb-8 bg-blue-50 dark:bg-blue-900/10 p-6 rounded-[2rem]">
                        <CheckCircle className="text-blue-500 shrink-0 mt-1" size={24}/>
                        <div>
                            <h2 className="text-2xl text-blue-900 dark:text-blue-300 mt-0 mb-2">1. Acceptation des Conditions</h2>
                            <p className="text-blue-800 dark:text-blue-200/80 m-0 text-base">En s'inscrivant ou en naviguant sur MALIBA, vous acceptez pleinement et sans réserve les présentes conditions. Si vous n'êtes pas d'accord avec l'un des termes, vous ne devez pas utiliser le site.</p>
                        </div>
                    </div>

                    <h2 className="text-3xl text-gray-900 dark:text-white mt-12 mb-6">2. Inscription et Accès</h2>
                    <p>L'ouverture d'un compte nécessite des informations exactes. L'utilisateur (vendeur ou acheteur) s'engage à maintenir ses informations à jour.</p>
                    <div className="flex items-center gap-3 text-sm text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-900/10 p-4 rounded-xl border border-red-100 dark:border-red-900 mt-4 not-prose">
                        <AlertTriangle size={18} className="shrink-0"/>
                        <p className="m-0 font-medium">MALIBA se réserve le droit de suspendre ou clôturer tout compte en cas de fausse déclaration ou d'activité frauduleuse.</p>
                    </div>

                    <h2 className="text-3xl text-gray-900 dark:text-white mt-12 mb-6">3. Tiers de Confiance</h2>
                    <p>MALIBA opère en tant qu'intermédiaire technique (marketplace). Nous mettons en relation des vendeurs professionnels/particuliers et des acheteurs. MALIBA offre une garantie sur la livraison via sa flotte partenaire, et sécurise la transaction.</p>

                    <h2 className="text-3xl text-gray-900 dark:text-white mt-12 mb-6">4. Acheteurs et Paiements</h2>
                    <p>Les modes de paiement acceptés pour régler une commande incluent :</p>
                    <div className="grid sm:grid-cols-2 gap-4 my-6 not-prose">
                        <div className="bg-gray-50 dark:bg-white/5 p-5 rounded-2xl border border-gray-100 dark:border-white/10">
                            <h4 className="font-black text-gray-900 dark:text-white uppercase mb-2">Paiement Mobile</h4>
                            <p className="text-sm text-gray-500">Wave, Orange Money, Free Money. Sécurisé et instantané.</p>
                        </div>
                        <div className="bg-gray-50 dark:bg-white/5 p-5 rounded-2xl border border-gray-100 dark:border-white/10">
                            <h4 className="font-black text-gray-900 dark:text-white uppercase mb-2">Cash à la livraison</h4>
                            <p className="text-sm text-gray-500">Disponible pour Dakar et sa banlieue, sous réserve de validation téléphonique.</p>
                        </div>
                    </div>

                    <h2 className="text-3xl text-gray-900 dark:text-white mt-12 mb-6">5. Responsabilités des Vendeurs</h2>
                    <ul className="space-y-3">
                        <li>Le vendeur est seul responsable des produits mis en ligne (authenticité, description, prix).</li>
                        <li>La vente de produits illégaux, contrefaits ou dangereux est strictement interdite.</li>
                        <li>MALIBA s'octroie une commission sur les ventes, stipulée lors de la signature du contrat vendeur.</li>
                    </ul>

                    <h2 className="text-3xl text-gray-900 dark:text-white mt-12 mb-6">6. Litiges et Compétence</h2>
                    <div className="bg-gray-50 dark:bg-dark p-6 rounded-[2rem] border border-gray-100 dark:border-gray-800">
                        <p className="m-0">
                            En cas de litige (produit non conforme, non-livraison), l'acheteur dispose de 7 jours pour contacter le service client. MALIBA agit alors comme médiateur. Les présentes CGU sont régies par le droit de la République du Sénégal.
                        </p>
                    </div>
                </div>
            </motion.div>
        </div>
    </div>
  );
};
