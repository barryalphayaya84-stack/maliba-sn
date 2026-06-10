
import React, { useEffect } from 'react';

export const Partners: React.FC = () => {
    useEffect(() => { window.scrollTo(0, 0); }, []);
    return (
        <div className="max-w-[1280px] mx-auto px-3 md:px-6 py-16 animate-fade-in max-w-5xl text-center">
            <h1 className="text-4xl font-black uppercase italic tracking-tighter mb-6 dark:text-white">Nos Partenaires</h1>
            <p className="text-gray-500 text-lg mb-16">Ils nous font confiance pour bâtir l'écosystème digital le plus fiable du Sénégal.</p>
            
            <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
                {[
                    { name: 'Orange Money', img: 'https://upload.wikimedia.org/wikipedia/commons/thumb/c/c8/Orange_logo.svg/1024px-Orange_logo.svg.png' },
                    { name: 'Wave', text: 'WAVE' },
                    { name: 'Free Money', text: 'FREE' },
                    { name: 'La Poste', text: 'LA POSTE' }
                ].map((p, i) => (
                    <div key={i} className="bg-white dark:bg-white/5 p-8 rounded-3xl border border-gray-100 dark:border-white/5 flex items-center justify-center grayscale hover:grayscale-0 transition-all duration-500 h-32 hover:shadow-xl">
                        {p.img ? (
                            <img src={p.img} alt={p.name} className="max-h-12 w-auto object-contain"/>
                        ) : (
                            <span className="font-black text-xl text-gray-400 tracking-widest">{p.text}</span>
                        )}
                    </div>
                ))}
            </div>
        </div>
    );
};
    