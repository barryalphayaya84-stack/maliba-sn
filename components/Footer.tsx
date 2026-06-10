import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Mail, ChevronRight, Phone, ArrowUpRight, User, MessageCircle } from 'lucide-react';
const Facebook = ({size=24,className=''}:{size?:number,className?:string}) => <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/></svg>;
const Instagram = ({size=24,className=''}:{size?:number,className?:string}) => <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><rect x="2" y="2" width="20" height="20" rx="5" ry="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"/></svg>;
const Linkedin = ({size=24,className=''}:{size?:number,className?:string}) => <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"/><rect x="2" y="9" width="4" height="12"/><circle cx="4" cy="4" r="2"/></svg>;
const VisaIcon = ({ className = "" }) => (
    <svg viewBox="0 0 24 24" className={className} xmlns="http://www.w3.org/2000/svg">
        <rect width="24" height="15" x="0" y="4.5" rx="2" fill="#1434CB"/>
        <path d="M10.2 13.5l1-4.2h1.6l-1 4.2h-1.6zm4.8-4.2l-.6 3.1-.2-1.3c-.1-.6-.4-1.2-.9-1.5l.4 2.8h1.8l1.1-4.2h-1.6zm-8.8 0l2.1 4.2 1.3-4.2H8.2z" fill="white"/>
        <path d="M19.5 9.3c-.3 0-.6.1-.8.2-.3.2-.4.4-.4.8 0 .8.6.9.9 1.1.3.1.5.3.5.5 0 .3-.2.4-.6.4-.3 0-.6-.1-.8-.2l-.2-.1.2 1c.2.1.6.2 1 .2.6 0 1.1-.3 1.1-.9 0-.8-.6-.9-.9-1.1-.3-.1-.5-.2-.5-.5 0-.2.2-.4.5-.4.3 0 .5.1.7.2l.2.1.2-1c-.2-.2-.5-.3-.9-.3z" fill="#F7B600"/>
    </svg>
);
const MasterCardIcon = ({ className = "" }) => (
    <svg viewBox="0 0 24 24" className={className} xmlns="http://www.w3.org/2000/svg">
        <rect width="24" height="15" x="0" y="4.5" rx="2" fill="#333"/>
        <circle cx="9.5" cy="12" r="5" fill="#EB001B"/>
        <circle cx="14.5" cy="12" r="5" fill="#F79E1B" fillOpacity="0.8"/>
        <path d="M12 9c-.8.8-1.2 1.8-1.2 3s.4 2.2 1.2 3c.8-.8 1.2-1.8 1.2-3s-.4-2.2-1.2-3z" fill="#FF5F00"/>
    </svg>
);
const OrangeMoneyIcon = ({ className = "" }) => (
    <svg viewBox="0 0 40 40" className={className} xmlns="http://www.w3.org/2000/svg">
        <rect width="40" height="40" rx="8" fill="#FF7900"/>
        <rect x="5" y="5" width="15" height="15" fill="white"/>
        <text x="20" y="32" fontFamily="Arial, Helvetica, sans-serif" fontSize="11" fontWeight="900" textAnchor="middle" fill="white">MONEY</text>
    </svg>
);
const WaveIcon = ({ className = "" }) => (
    <svg viewBox="0 0 40 40" className={className} xmlns="http://www.w3.org/2000/svg">
        <rect width="40" height="40" rx="8" fill="#1AC6FF"/>
        <path d="M20 10c-5.5 0-10 4.5-10 10s4.5 10 10 10 10-4.5 10-10-4.5-10-10-10zm0 17c-3.9 0-7-3.1-7-7s3.1-7 7-7 7 3.1 7 7-3.1 7-7 7z" fill="white" opacity="0.4"/>
        <path d="M20 13c-3.9 0-7 3.1-7 7s3.1 7 7 7 7-3.1 7-7-3.1-7-7-7zm0 11.5c-2.5 0-4.5-2-4.5-4.5s2-4.5 4.5-4.5 4.5 2 4.5 4.5-2 4.5-4.5 4.5z" fill="white"/>
        <circle cx="20" cy="20" r="3" fill="white"/>
    </svg>
);
const MobileMoneyIcon = ({ className = "" }) => (
    <svg viewBox="0 0 40 40" className={className} xmlns="http://www.w3.org/2000/svg">
        <rect width="40" height="40" rx="8" fill="#FFCC00"/>
        <path d="M12 12h16v16H12z" fill="white"/>
        <path d="M15 15v10h10v-10h-10zm2 2h6v6h-6v-6z" fill="#333"/>
        <text x="20" y="35" fontFamily="Arial" fontSize="6" fontWeight="bold" textAnchor="middle" fill="#333">MTN MOMO</text>
    </svg>
);
import { MalibaLogo } from './UI';

export const Footer: React.FC = () => {
  const [clientName, setClientName] = useState('');

  const handleWhatsAppRedirect = (e: React.FormEvent) => {
    e.preventDefault();
    if (!clientName.trim()) return;
    const url = `https://chat.whatsapp.com/EIJmHnxY8M29Fdd9ond6KI?s=cl&p=a&mlu=1&ilr=0`;
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  return (
    <footer className="bg-black text-gray-400 font-sans pb-[85px] md:pb-0 overflow-hidden relative border-t border-white/5">
      {/* Decorative Brand Glow */}
      <div className="absolute top-0 left-1/4 w-[500px] h-[500px] bg-gradient-to-tr from-primary/15 to-transparent rounded-full blur-[120px] pointer-events-none"></div>

      {/* Main Footer Links */}
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 md:px-10 py-8 md:py-12 relative z-10">
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-x-6 gap-y-8 sm:gap-10">
          
          {/* Brand Info */}
          <div className="space-y-3 col-span-2 md:col-span-3 lg:col-span-1">
            <Link to="/" className="inline-block">
                <MalibaLogo variant="white" size={32} className="hover:opacity-90 transition-opacity" />
            </Link>
            <p className="text-xs font-medium text-neutral-400 leading-relaxed max-w-sm">
              L'excellence du e-commerce au Sénégal. Le bleu ciel et le noir au service de votre style.
            </p>
            <div className="flex items-center gap-2 pt-1">
              <a href="https://www.facebook.com/profile.php?id=61589395991783" target="_blank" rel="noopener noreferrer" className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center text-neutral-300 hover:bg-primary hover:text-black transition-all duration-300 hover:scale-105 active:scale-95"><Facebook size={16} /></a>
              <a href="https://www.instagram.com/maliba01?igsh=MXQwNDJwdGRxdjZrdg%3D%3D&utm_source=qr" target="_blank" rel="noopener noreferrer" className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center text-neutral-300 hover:bg-primary hover:text-black transition-all duration-300 hover:scale-105 active:scale-95"><Instagram size={16} /></a>
              <a href="https://www.tiktok.com/@maliba.sn?_r=1&_t=ZS-96R6kRZsn6z" target="_blank" rel="noopener noreferrer" className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center text-neutral-300 hover:bg-primary hover:text-black transition-all duration-300 hover:scale-105 active:scale-95">
                 <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M9 12a4 4 0 1 0 4 4V4a5 5 0 0 0 5 5"/></svg>
              </a>
            </div>
          </div>

          {/* Categories */}
          <div>
            <h4 className="text-white font-black uppercase tracking-widest text-[10px] sm:text-xs mb-3 pb-1.5 border-b border-white/5">Catégories</h4>
            <ul className="space-y-1.5 text-xs font-medium">
              <li><Link to="/products?category=Téléphones %26 Tablettes" className="hover:text-primary transition-colors">Téléphones & Tablettes</Link></li>
              <li><Link to="/products?category=Mode %26 Vêtements" className="hover:text-primary transition-colors">Mode Homme & Femme</Link></li>
              <li><Link to="/products?category=Beauté %26 Santé" className="hover:text-primary transition-colors">Beauté & Santé</Link></li>
              <li><Link to="/products?category=Électroménager" className="hover:text-primary transition-colors">Électroménager</Link></li>
              <li><Link to="/products?category=Maison %26 Déco" className="hover:text-primary transition-colors">Maison & Déco</Link></li>
            </ul>
          </div>

          {/* Useful Links */}
          <div>
            <h4 className="text-white font-black uppercase tracking-widest text-[10px] sm:text-xs mb-3 pb-1.5 border-b border-white/5">Liens Utiles</h4>
            <ul className="space-y-1.5 text-xs font-medium">
              <li><Link to="/about" className="hover:text-primary transition-colors">À Propos</Link></li>
              <li><Link to="/contact" className="hover:text-primary transition-colors">Contact</Link></li>
              <li><Link to="/faq" className="hover:text-primary transition-colors">FAQ & Aide</Link></li>
              <li><Link to="/shipping" className="hover:text-primary transition-colors">Delivery Infos</Link></li>
              <li><Link to="/returns" className="hover:text-primary transition-colors">Retours</Link></li>
              <li><Link to="/cookies" className="hover:text-primary transition-colors">Cookies</Link></li>
            </ul>
          </div>

          {/* Business Links */}
          <div>
            <h4 className="text-white font-black uppercase tracking-widest text-[10px] sm:text-xs mb-3 pb-1.5 border-b border-white/5">Partenariats</h4>
            <ul className="space-y-1.5 text-xs font-medium flex flex-col">
              <li><Link to="/sell" className="inline-flex items-center gap-1 hover:text-primary transition-colors">Vendre sur Maliba <ArrowUpRight size={10} className="text-primary pointer-events-none" /></Link></li>
              <li><Link to="/shops" className="hover:text-primary transition-colors">Nos Boutiques</Link></li>
              <li><Link to="/devenir-affilie" className="hover:text-primary transition-colors">Affiliation</Link></li>
              <li><Link to="/advertising" className="hover:text-primary transition-colors">Publicité</Link></li>
            </ul>
          </div>

          {/* Contact */}
          <div className="col-span-2 sm:col-span-1">
            <h4 className="text-white font-black uppercase tracking-widest text-[10px] sm:text-xs mb-3 pb-1.5 border-b border-white/5">Contact</h4>
            <ul className="space-y-2.5 text-xs font-medium">
              <li className="flex gap-2">
                <div className="w-7 h-7 rounded-lg bg-neutral-900 flex items-center justify-center shrink-0 text-primary border border-white/5">
                    <MapPin size={12}/>
                </div>
                <div>
                    <span className="block text-white text-[10px] font-black leading-none mb-0.5">Siège</span>
                    <span className="text-neutral-400">Almadies, Dakar, Sénégal</span>
                </div>
              </li>
              <li className="flex gap-2">
                <div className="w-7 h-7 rounded-lg bg-neutral-900 flex items-center justify-center shrink-0 text-primary border border-white/5">
                    <Mail size={12}/>
                </div>
                <div className="flex flex-col justify-center">
                    <span className="block text-white text-[10px] font-black leading-none mb-0.5">E-mail</span>
                    <a href="mailto:support@maliba.sn" className="text-neutral-400 hover:text-primary transition-colors">support@maliba.sn</a>
                </div>
              </li>
              <li className="flex gap-2">
                <div className="w-7 h-7 rounded-lg bg-neutral-900 flex items-center justify-center shrink-0 text-primary border border-white/5">
                    <Phone size={12}/>
                </div>
                <div className="flex flex-col justify-center">
                    <span className="block text-white text-[10px] font-black leading-none mb-0.5">Téléphone</span>
                    <span className="text-neutral-400">+221 70 353 14 31</span>
                </div>
              </li>
            </ul>

            {/* Apps & Community */}
            <div className="mt-8 space-y-8">
              {/* App Download Links */}
              <div className="flex flex-col items-start group">
                  <h4 className="text-white font-black text-[10px] uppercase tracking-[0.2em] mb-4 flex items-center gap-2">
                    <span className="w-4 h-px bg-primary/50"></span>
                    Nos Applications
                  </h4>
                  <div className="flex flex-row gap-2 w-full">
                      <a href="#" className="flex-1 group/btn flex items-center justify-center gap-2 bg-neutral-900/40 hover:bg-neutral-900 border border-white/5 hover:border-primary/30 rounded-xl px-2 py-2 transition-all duration-500">
                          <svg className="w-4 h-4 text-neutral-400 group-hover/btn:text-white transition-colors" viewBox="0 0 24 24" fill="currentColor"><path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.8-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M13 3.5c.73-.83 1.94-1.46 2.94-1.5.13 1.17-.34 2.35-1.04 3.19-.69.85-1.83 1.51-2.95 1.42-.15-1.15.41-2.35 1.05-3.11z"/></svg>
                          <span className="text-white text-[9px] font-bold tracking-tight">iOS</span>
                      </a>
                      <a href="#" className="flex-1 group/btn flex items-center justify-center gap-2 bg-neutral-900/40 hover:bg-neutral-900 border border-white/5 hover:border-primary/30 rounded-xl px-2 py-2 transition-all duration-500">
                          <svg className="w-4 h-4 text-neutral-400 group-hover/btn:text-white transition-colors" viewBox="0 0 24 24" fill="currentColor"><path d="M3.18 23.76c.34.19.74.21 1.1.07l12.16-6.98-2.55-2.55-10.71 9.46zM.28 1.4A1.64 1.64 0 000 2.32v19.36c0 .34.1.65.28.91l.07.07 10.84-10.84v-.26L.35 1.32l-.07.08zm20.74 9.08l-2.82-1.62-2.85 2.85 2.85 2.85 2.85-1.64c.81-.46.81-1.22-.03-1.44zM4.28.24L16.44 7.2l-2.55 2.55L3.18.29c.37-.15.78-.13 1.1-.05z"/></svg>
                          <span className="text-white text-[9px] font-bold tracking-tight">Android</span>
                      </a>
                  </div>
              </div>
  
              {/* WhatsApp Newsletter */}
              <div className="flex flex-col items-start bg-neutral-900/20 rounded-2xl p-4 border border-white/5">
                  <h4 className="text-white font-black text-[10px] uppercase tracking-widest mb-2 flex items-center gap-1.5">
                      Maliba <span className="text-sky-400 italic">WhatsApp</span>
                  </h4>
                  <p className="text-[10px] text-neutral-500 mb-4 leading-relaxed font-medium">
                      Offres flash et nouveautés en exclusivité !
                  </p>
                  <form onSubmit={handleWhatsAppRedirect} className="flex flex-col gap-2 w-full">
                      <div className="relative w-full">
                          <User className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-neutral-500" />
                          <input 
                            type="text" 
                            required
                            value={clientName}
                            onChange={(e) => setClientName(e.target.value)}
                            placeholder="Votre nom" 
                            className="w-full bg-black/40 border border-white/5 text-white placeholder-neutral-600 py-1.5 pl-8 pr-3 rounded-xl outline-none focus:border-sky-500/50 focus:ring-4 focus:ring-sky-500/5 transition-all text-[10px] font-medium h-[34px]" 
                          />
                      </div>
                      <button 
                        type="submit"
                        className="bg-sky-500 hover:bg-sky-400 text-white font-black uppercase text-[9px] px-4 py-1.5 rounded-xl transition-all duration-300 flex items-center justify-center gap-1.5 h-[34px] shadow-[0_4px_12px_rgba(14,165,233,0.15)] hover:shadow-[0_6px_16px_rgba(14,165,233,0.25)] active:scale-95"
                      >
                          <MessageCircle size={13} className="fill-current" />
                          Rejoindre
                      </button>
                  </form>
              </div>
            </div>

          </div>

        </div>
      </div>

      {/* FOOTER BOTTOM */}
      <div className="border-t border-white/5 bg-black relative z-10">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 md:px-10 py-6 md:py-8 flex flex-col lg:flex-row items-center justify-between gap-6">
          
          <div className="flex flex-wrap items-center justify-center lg:justify-start gap-3 sm:gap-4 text-[10px] sm:text-xs font-medium text-neutral-500">
            <span>&copy; {new Date().getFullYear()} MALIBA Sénégal.</span>
            <span className="hidden sm:inline w-1 h-1 rounded-full bg-neutral-700"></span>
            <Link to="/privacy-policy" className="hover:text-white transition-colors">Confidentialité</Link>
            <span className="hidden sm:inline w-1 h-1 rounded-full bg-neutral-700"></span>
            <Link to="/terms-of-service" className="hover:text-white transition-colors">CGU</Link>
            <span className="hidden sm:inline w-1 h-1 rounded-full bg-neutral-700"></span>
            <Link to="/mentions-legales" className="hover:text-white transition-colors">Mentions Légales</Link>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-end gap-3 mt-1 lg:mt-0 w-full lg:w-auto">
            <span className="text-[9px] sm:text-[10px] uppercase tracking-widest font-black text-neutral-500 sm:inline text-center">Paiements Sécurisés</span>
            <div className="flex flex-wrap items-center justify-center gap-3 bg-neutral-900/40 p-2 rounded-xl border border-white/5">
                <VisaIcon className="h-5 sm:h-6 w-auto" />
                <MasterCardIcon className="h-7 sm:h-8 w-auto" />
                <OrangeMoneyIcon className="h-6 sm:h-7 w-auto" />
                <WaveIcon className="h-6 sm:h-7 w-auto" />
                <MobileMoneyIcon className="h-6 sm:h-7 w-auto" />
            </div>
          </div>

        </div>
      </div>
    </footer>
  );
};

