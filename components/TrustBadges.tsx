
import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

const badges = [
  {
    title: 'Devenez vendeur sur Maliba',
    subtitle: 'Développez votre activité et touchez des milliers de clients au Sénégal.',
    linkText: 'Devenir vendeur',
    link: '/sell',
    bgClass: 'lg:bg-[#F4F8FF] lg:dark:bg-blue-950/20',
    titleClass: 'text-[#1E50FF] dark:text-blue-400',
    imgUrl: 'https://raw.githubusercontent.com/Tarikul-Islam-Anik/Animated-Fluent-Emojis/master/Emojis/Travel%20and%20places/Convenience%20Store.png',
  },
  {
    title: 'Livraison partout au Sénégal',
    subtitle: 'Rapide, fiable et sécurisée. Nous livrons chez vous !',
    linkText: 'En savoir plus',
    link: '/delivery',
    bgClass: 'lg:bg-[#F2FCF5] lg:dark:bg-emerald-950/20',
    titleClass: 'text-[#107C41] dark:text-emerald-400',
    imgUrl: 'https://raw.githubusercontent.com/Tarikul-Islam-Anik/Animated-Fluent-Emojis/master/Emojis/Travel%20and%20places/Delivery%20Truck.png',
  },
  {
    title: 'Paiement 100% sécurisé',
    subtitle: 'Payez en toute sécurité avec nos solutions de paiement fiables.',
    linkText: 'En savoir plus',
    link: '/payments',
    bgClass: 'lg:bg-[#FFF8F2] lg:dark:bg-orange-950/20',
    titleClass: 'text-[#D05A17] dark:text-orange-400',
    imgUrl: 'https://raw.githubusercontent.com/Tarikul-Islam-Anik/Animated-Fluent-Emojis/master/Emojis/Objects/Locked%20with%20Key.png',
  },
  {
    title: 'Satisfait ou remboursé',
    subtitle: 'Achetez en toute confiance. Remboursement sous 7 jours.',
    linkText: 'En savoir plus',
    link: '/returns',
    bgClass: 'lg:bg-[#FAEDFF] lg:dark:bg-purple-950/20',
    titleClass: 'text-[#6C2BD9] dark:text-purple-400',
    imgUrl: 'https://raw.githubusercontent.com/Tarikul-Islam-Anik/Animated-Fluent-Emojis/master/Emojis/Objects/Package.png',
  }
];

export const TrustBadges: React.FC = () => {
  return (
    <section className="w-full py-0 bg-transparent border-none select-none">
      <div className="max-w-[1280px] mx-auto px-2 md:px-6">
        <div className="grid grid-cols-4 gap-2 sm:gap-4 md:gap-6 w-full">
          {badges.map((badge, idx) => (
            <Link 
              key={idx} 
              to={badge.link} 
              className={`flex flex-col items-center justify-start text-center pt-2 pb-1 px-1 sm:p-2 group lg:flex-row lg:items-stretch lg:justify-between lg:text-left lg:p-4 lg:rounded-2xl lg:relative lg:overflow-hidden transition-transform ${badge.bgClass}`}
            >
              <div className="lg:hidden flex flex-col items-center w-full">
                <img 
                  src={badge.imgUrl} 
                  alt="" 
                  className="w-6 h-6 sm:w-9 sm:h-9 md:w-11 md:h-11 mb-1.5 object-contain transition-transform duration-500 group-hover:scale-110" 
                  loading="lazy"
                  style={{ filter: "drop-shadow(0 2px 4px rgba(0,0,0,0.05))" }}
                />
                <h3 className={`font-bold tracking-tight text-[8px] sm:text-[10px] md:text-xs leading-[1.1] sm:leading-tight ${badge.titleClass}`}>
                  {badge.title}
                </h3>
              </div>
              
              <div className="hidden lg:flex relative z-10 w-[60%] xl:w-[65%] flex-col justify-center h-full pr-1">
                <div>
                  <h3 className={`font-black tracking-tight text-[13px] xl:text-[15px] leading-tight mb-1 xl:mb-2 ${badge.titleClass}`}>
                    {badge.title}
                  </h3>
                  <p className="text-[10px] xl:text-[11px] text-slate-600 dark:text-slate-400 leading-snug mb-2 xl:mb-3">
                    {badge.subtitle}
                  </p>
                </div>
                <div className={`flex items-center gap-1 text-[10px] xl:text-[11px] font-bold ${badge.titleClass} group-hover:underline mt-auto`}>
                  {badge.linkText}
                  <ArrowRight size={12} className="transition-transform group-hover:translate-x-1" />
                </div>
              </div>
              <div className="hidden lg:flex absolute right-0 bottom-0 w-[45%] h-full items-end justify-end overflow-visible pointer-events-none p-2 xl:p-3">
                <img 
                  src={badge.imgUrl} 
                  alt="" 
                  className="w-full h-auto max-h-[85%] object-contain origin-bottom-right" 
                  loading="lazy"
                  style={{ filter: "drop-shadow(0 10px 15px rgba(0,0,0,0.1))" }}
                />
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
};




