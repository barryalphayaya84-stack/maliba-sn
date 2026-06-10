
import React, { useEffect } from 'react';
import { Briefcase, ArrowRight } from 'lucide-react';

export const Careers: React.FC = () => {
    useEffect(() => { window.scrollTo(0, 0); }, []);
    return (
        <div className="max-w-[1280px] mx-auto px-3 md:px-6 py-16 animate-fade-in text-center max-w-4xl">
            <h1 className="text-4xl font-black uppercase italic tracking-tighter mb-6 dark:text-white">Carrières & Recrutement</h1>
            <p className="text-gray-500 text-lg mb-12 max-w-2xl mx-auto">Rejoignez l'équipe qui révolutionne le commerce en Afrique de l'Ouest. Nous cherchons des talents passionnés.</p>
            
            <div className="bg-white dark:bg-dark-lighter p-12 rounded-[3rem] border border-gray-100 dark:border-white/5 shadow-xl text-center">
                <div className="w-20 h-20 bg-gray-100 dark:bg-white/10 rounded-full flex items-center justify-center mx-auto mb-6 text-gray-400">
                    <Briefcase size={32}/>
                </div>
                <h3 className="font-bold text-xl dark:text-white mb-2">Aucune offre ouverte actuellement</h3>
                <p className="text-gray-500 text-sm mb-8">Mais nous sommes toujours à l'écoute des talents spontanés.</p>
                <a href="mailto:jobs@maliba.sn" className="bg-primary text-white px-8 py-3 rounded-xl font-black uppercase text-[10px] tracking-widest shadow-lg inline-flex items-center gap-2">
                    Envoyer mon CV <ArrowRight size={14}/>
                </a>
            </div>
        </div>
    );
};
    