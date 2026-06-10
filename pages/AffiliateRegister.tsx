import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Users, ChevronRight, Home, ShieldCheck, CheckCircle } from 'lucide-react';
import { supabase } from '../lib/supabaseClient';
import { useAuth } from '../contexts/AuthContext';
import { motion } from 'motion/react';

export const AffiliateRegister: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth(); // We can import useAuth
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    password: '',
    paymentMethod: 'wave',
    mobileMoneyNumber: '',
  });

  const showToast = (msg: string, _type = 'success') => {
    const el = document.createElement('div');
    el.style.cssText = 'position:fixed;bottom:1rem;right:1rem;z-index:9999;padding:.75rem 1rem;border-radius:.75rem;background:#22c55e;color:white;font-size:.875rem;box-shadow:0 4px 6px rgba(0,0,0,.15)';
    el.textContent = msg;
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 3000);
  };

  // Pre-fill if logged in
  useEffect(() => {
    window.scrollTo(0, 0);
    if (user) {
      setFormData(prev => ({
        ...prev,
        fullName: user.user_metadata?.full_name || '',
        email: user.email || '',
      }));
    }
  }, [user]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      let currentUserId = user?.id;

      if (!currentUserId) {
        if (!formData.password) {
           throw new Error("Veuillez saisir un mot de passe pour créer votre compte.");
        }
        const { data: authData, error: authError } = await supabase.auth.signUp({
          email: formData.email,
          password: formData.password,
          options: {
            data: {
              full_name: formData.fullName,
              role: 'affiliate',
              phone: formData.phone
            }
          }
        });

        if (authError) throw authError;
        currentUserId = authData.user?.id;

        if (currentUserId) {
          const { error: profileError } = await supabase.from('profiles').insert([{
            id: currentUserId,
            full_name: formData.fullName,
            email: formData.email,
            phone: formData.phone,
            role: 'affiliate'
          }]);
          if (profileError && profileError.code !== '23505') { // Ignore unique violation if trigger already created it
             console.error("Profile creation error", profileError);
          }
        }
      } else {
        await supabase.from('profiles').update({ role: 'affiliate' }).eq('id', currentUserId);
      }

      // Check if affiliate record already exists for this user or email
      const { data: existingAffiliate } = await supabase
        .from('affiliates')
        .select('id')
        .or(`user_id.eq.${currentUserId},email.eq.${formData.email}`)
        .maybeSingle();

      if (existingAffiliate) {
        // Just redirect if already exists
        if (!user) {
          setSuccess(true);
          setTimeout(() => {
            window.location.href = '/mon-espace-affilie';
          }, 1500);
        } else {
          navigate('/mon-espace-affilie');
        }
        return;
      }

      const { error } = await supabase.from('affiliates').insert([
        {
          id: currentUserId,
          user_id: currentUserId,
          full_name: formData.fullName,
          email: formData.email,
          phone: formData.phone,
          referral_code: formData.fullName.substring(0, 3).toUpperCase() + Math.floor(1000 + Math.random() * 9000),
          commission_rate: 0.01,
          status: 'active'
        }
      ]);

      if (error) throw error;
      
      // Force refresh of the session if user was just created to ensure routing works correctly
      if (!user) {
         setSuccess(true);
         setTimeout(() => {
           window.location.href = '/mon-espace-affilie';
         }, 1500);
      } else {
         navigate('/mon-espace-affilie');
      }
      
    } catch (err) {
      console.error(err);
      showToast(err.message || "Une erreur est survenue lors de l'inscription.");
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="bg-gray-50 dark:bg-[#0a0a0a] min-h-screen text-gray-900 dark:text-gray-300 font-sans pb-20 pt-32">
        <div className="container mx-auto max-w-xl px-4 text-center">
          <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} className="w-24 h-24 bg-green-100 dark:bg-green-500/20 text-green-500 rounded-full flex items-center justify-center mx-auto mb-8 border border-green-500/30">
            <CheckCircle size={48} />
          </motion.div>
          <motion.h1 initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="text-3xl font-black text-gray-900 dark:text-white uppercase italic tracking-tighter mb-4">
            Demande envoyée !
          </motion.h1>
          <motion.p initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="text-gray-500 dark:text-gray-400 mb-8 leading-relaxed">
            Votre demande est en cours de traitement. Vous recevrez un email de confirmation dès que votre compte affilié sera validé.
          </motion.p>
          <Link to="/" className="inline-flex items-center justify-center gap-2 bg-primary hover:scale-105 text-white px-8 py-4 rounded-2xl font-black uppercase tracking-widest text-xs shadow-xl shadow-primary/30 transition-all">
            Retour à l'accueil
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-gray-50 dark:bg-[#0a0a0a] min-h-screen text-gray-900 dark:text-gray-300 font-sans pb-20">
      {/* Hero Section */}
      <section className="relative pt-32 pb-32 px-4 overflow-hidden bg-gray-900 border-b border-gray-800">
        <div className="absolute inset-0 bg-gradient-to-r from-primary/30 to-blue-600/30 opacity-50 mix-blend-overlay"></div>
        <div className="absolute top-0 right-0 w-[400px] h-[400px] bg-primary/20 rounded-full blur-[100px] pointer-events-none"></div>
        
        <div className="container mx-auto max-w-[1280px] relative z-10">
          <div className="flex items-center gap-2 text-white/50 text-xs font-bold uppercase tracking-widest mb-10">
            <Link to="/" className="flex items-center gap-1 hover:text-white transition-colors"><Home size={14} /> Accueil</Link>
            <ChevronRight size={14} />
            <span className="text-white">Devenir Affilié</span>
          </div>

          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col md:flex-row md:items-center gap-8">
            <div className="w-24 h-24 bg-white/10 backdrop-blur-md rounded-[2rem] flex items-center justify-center border border-white/20 shadow-2xl shrink-0">
              <Users size={40} className="text-white" />
            </div>
            <div>
              <div className="flex items-center gap-2 mb-3">
                <span className="text-white font-black text-xl tracking-widest uppercase">MALIBA</span>
                <span className="px-3 py-1 bg-white/10 rounded-full text-[10px] text-white font-black tracking-widest uppercase">Affiliation</span>
              </div>
              <h1 className="text-4xl md:text-6xl font-black text-white uppercase italic tracking-tighter leading-none mb-4">
                Devenir <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-blue-400">Affilié</span>
              </h1>
              <p className="text-lg text-white/70 max-w-2xl font-medium leading-relaxed">
                Gagnez de l'argent en recommandant MALIBA à votre réseau. Inscrivez-vous et commencez à générer des revenus.
              </p>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Content */}
      <div className="container mx-auto max-w-3xl px-4 -mt-16 relative z-20">
        <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.1 }} className="bg-white dark:bg-dark-lighter border border-gray-100 dark:border-gray-800 rounded-[3rem] p-8 md:p-12 shadow-2xl">
          <form onSubmit={handleSubmit} className="space-y-6">
            
            <div className="grid md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-xs font-black uppercase tracking-widest text-gray-500">Nom Complet</label>
                <input 
                  type="text" 
                  required
                  value={formData.fullName}
                  onChange={(e) => setFormData({...formData, fullName: e.target.value})}
                  className="w-full bg-gray-50 dark:bg-black/50 border border-gray-200 dark:border-gray-800 rounded-2xl px-5 py-4 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary/20 dark:focus:border-primary transition-all font-medium"
                  placeholder="Mamadou Ndiaye"
                />
              </div>
              
              <div className="space-y-2">
                <label className="text-xs font-black uppercase tracking-widest text-gray-500">Email</label>
                <input 
                  type="email" 
                  required
                  value={formData.email}
                  disabled={!!user}
                  onChange={(e) => setFormData({...formData, email: e.target.value})}
                  className="w-full bg-gray-50 dark:bg-black/50 border border-gray-200 dark:border-gray-800 rounded-2xl px-5 py-4 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary/20 dark:focus:border-primary transition-all font-medium disabled:opacity-50"
                  placeholder="mamadou@example.com"
                />
              </div>
            </div>

            {!user && (
              <div className="space-y-2">
                <label className="text-xs font-black uppercase tracking-widest text-gray-500">Mot de passe pour votre compte</label>
                <input 
                  type="password" 
                  required={!user}
                  value={formData.password}
                  onChange={(e) => setFormData({...formData, password: e.target.value})}
                  className="w-full bg-gray-50 dark:bg-black/50 border border-gray-200 dark:border-gray-800 rounded-2xl px-5 py-4 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary/20 dark:focus:border-primary transition-all font-medium"
                  placeholder="Minimum 6 caractères"
                  minLength={6}
                />
              </div>
            )}

            <div className="grid md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-xs font-black uppercase tracking-widest text-gray-500">Téléphone</label>
                <input 
                  type="tel" 
                  required
                  value={formData.phone}
                  onChange={(e) => setFormData({...formData, phone: e.target.value})}
                  className="w-full bg-gray-50 dark:bg-black/50 border border-gray-200 dark:border-gray-800 rounded-2xl px-5 py-4 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary/20 dark:focus:border-primary transition-all font-medium"
                  placeholder="+221 xx xxx xx xx"
                />
              </div>
              
              <div className="space-y-2">
                <label className="text-xs font-black uppercase tracking-widest text-gray-500">Méthode de paiement</label>
                <select 
                  value={formData.paymentMethod}
                  onChange={(e) => setFormData({...formData, paymentMethod: e.target.value})}
                  className="w-full bg-gray-50 dark:bg-black/50 border border-gray-200 dark:border-gray-800 rounded-2xl px-5 py-4 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary/20 dark:focus:border-primary transition-all font-medium"
                >
                  <option value="wave">Wave</option>
                  <option value="orange_money">Orange Money</option>
                  <option value="free_money">Free Money</option>
                </select>
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-black uppercase tracking-widest text-gray-500">Numéro Mobile Money</label>
              <input 
                type="tel" 
                required
                value={formData.mobileMoneyNumber}
                onChange={(e) => setFormData({...formData, mobileMoneyNumber: e.target.value})}
                className="w-full bg-gray-50 dark:bg-black/50 border border-gray-200 dark:border-gray-800 rounded-2xl px-5 py-4 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary/20 dark:focus:border-primary transition-all font-medium"
                placeholder="+221 xx xxx xx xx"
              />
            </div>

            <div className="pt-6">
              <button 
                type="submit" 
                disabled={loading}
                className="w-full bg-primary hover:bg-[#4338CA] text-white font-black uppercase tracking-widest text-sm py-5 rounded-2xl shadow-xl shadow-primary/30 transition-all duration-300 disabled:opacity-50 flex items-center justify-center gap-3"
              >
                {loading ? 'Soumission...' : 'Rejoindre le programme d\'affiliation'}
                <ShieldCheck size={20} />
              </button>
            </div>

          </form>
        </motion.div>
      </div>
    </div>
  );
};
