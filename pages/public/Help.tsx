
import React, { useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Rocket, Truck, ArrowRight, LifeBuoy } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { SUPPORT_ADMIN_ID } from '../../constants';

export const Help: React.FC = () => {
    const { user } = useAuth();
    const navigate = useNavigate();
    
    useEffect(() => { window.scrollTo(0, 0); }, []);

    const handleChatClick = () => {
        if (!user) {
            navigate('/login');
            return;
        }
        
        const role = user.user_metadata?.role || 'client';
        if (role === 'vendor') {
            navigate(`/dashboard/vendor/messages?recipient=${SUPPORT_ADMIN_ID}`);
        } else {
            navigate(`/dashboard/client/messages?conversation_id=new&recipient=${SUPPORT_ADMIN_ID}`);
        }
    };

    return (
        <div className="max-w-[1280px] mx-auto px-3 md:px-6 py-16 animate-fade-in max-w-5xl">
            <div className="text-center mb-16">
                <h1 className="text-4xl md:text-6xl font-black uppercase italic tracking-tighter mb-4 dark:text-white">Besoin d'aide ?</h1>
                <p className="text-gray-500 text-lg font-medium italic">Nous sommes à votre écoute pour vous guider.</p>
            </div>
            
            <div className="grid md:grid-cols-3 gap-8">
                {/* FAQ */}
                <Link to="/faq" className="p-10 bg-white dark:bg-dark-lighter border border-gray-100 dark:border-white/5 rounded-[3rem] shadow-sm hover:shadow-2xl transition-all duration-500 group flex flex-col h-full">
                    <div className="p-5 bg-primary/10 text-primary rounded-[1.8rem] w-fit mb-8 group-hover:scale-110 group-hover:bg-primary group-hover:text-white transition-all"><Rocket size={40}/></div>
                    <div className="flex-1">
                        <h4 className="font-black uppercase text-xl tracking-tighter italic mb-3 dark:text-white">Foire aux Questions</h4>
                        <p className="text-sm text-gray-500 leading-relaxed font-medium">Retrouvez les réponses instantanées aux questions sur les livraisons, paiements et retours au Sénégal.</p>
                    </div>
                    <div className="mt-8 flex items-center gap-2 text-primary font-black uppercase text-[10px] tracking-widest">
                        Consulter la F.A.Q <ArrowRight size={14} strokeWidth={3}/>
                    </div>
                </Link>

                {/* EMAIL */}
                <Link to="/contact" className="p-10 bg-white dark:bg-dark-lighter border border-gray-100 dark:border-white/5 rounded-[3rem] shadow-sm hover:shadow-2xl transition-all duration-500 group flex flex-col h-full">
                    <div className="p-5 bg-green-50 text-green-600 rounded-[1.8rem] w-fit mb-8 group-hover:scale-110 group-hover:bg-green-600 group-hover:text-white transition-all"><Truck size={40}/></div>
                    <div className="flex-1">
                        <h4 className="font-black uppercase text-xl tracking-tighter italic mb-3 dark:text-white">Email & Téléphone</h4>
                        <p className="text-sm text-gray-500 leading-relaxed font-medium">Besoin d'un accompagnement personnalisé ? Contactez un conseiller MALIBA par mail ou téléphone.</p>
                    </div>
                    <div className="mt-8 flex items-center gap-2 text-green-600 font-black uppercase text-[10px] tracking-widest">
                        Nos Coordonnées <ArrowRight size={14} strokeWidth={3}/>
                    </div>
                </Link>

                {/* LIVE CHAT */}
                <button 
                    onClick={handleChatClick}
                    className="p-10 bg-white dark:bg-dark-lighter border border-gray-100 dark:border-white/5 rounded-[3rem] shadow-sm hover:shadow-2xl transition-all duration-500 group flex flex-col h-full text-left"
                >
                    <div className="p-5 bg-blue-50 text-blue-600 rounded-[1.8rem] w-fit mb-8 group-hover:scale-110 group-hover:bg-blue-600 group-hover:text-white transition-all"><LifeBuoy size={40}/></div>
                    <div className="flex-1">
                        <h4 className="font-black uppercase text-xl tracking-tighter italic mb-3 dark:text-white">Chat en Direct</h4>
                        <p className="text-sm text-gray-500 leading-relaxed font-medium">Parlez directement à notre équipe support via la messagerie instantanée MALIBA.</p>
                    </div>
                    <div className="mt-8 flex items-center gap-2 text-blue-600 font-black uppercase text-[10px] tracking-widest">
                        {user ? 'Ouvrir le chat' : 'Se connecter'} <ArrowRight size={14} strokeWidth={3}/>
                    </div>
                </button>
            </div>
        </div>
    );
};
