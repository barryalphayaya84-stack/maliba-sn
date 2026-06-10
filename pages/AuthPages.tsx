import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation, useSearchParams } from 'react-router-dom';
import { 
  Mail, Lock, User as UserIcon, Phone, ArrowRight, Loader, Store, 
  ShoppingBag, AlertCircle, CheckCircle, Eye, EyeOff, Sparkles, 
  MapPin, FileText, TrendingUp, Zap, ShieldCheck, PieChart, ArrowLeft,
  ChevronDown, Building2, Tag, Briefcase, LogIn
} from 'lucide-react';
import { supabase } from '../lib/supabaseClient';
import { useAuth } from '../contexts/AuthContext';
import { MalibaLogo } from '../components/UI';
import { Category } from '../types';

const REGIONS_SENEGAL = [
  "Dakar", "Thiès", "Saint-Louis", "Diourbel", "Louga", "Fatick", "Kaolack", 
  "Kolda", "Ziguinchor", "Matam", "Kaffrine", "Kédougou", "Sédhiou", "Tambacounda"
];

const BG_IMAGES = {
  client: "https://images.unsplash.com/photo-1483985988355-763728e1935b?q=80&w=2070&auto=format&fit=crop", 
  vendor: "https://images.unsplash.com/photo-1664575602554-2087b04935a5?q=80&w=2070&auto=format&fit=crop" 
};

// ✅ C-3 : Validation mot de passe fort
const validatePassword = (password: string): string | null => {
  if (password.length < 8) return "Le mot de passe doit contenir au moins 8 caractères.";
  if (!/[A-Z]/.test(password)) return "Le mot de passe doit contenir au moins une majuscule.";
  if (!/[0-9]/.test(password)) return "Le mot de passe doit contenir au moins un chiffre.";
  return null;
};

// ✅ M-2 : Validation téléphone sénégalais
const validatePhone = (phone: string): string | null => {
  const clean = phone.replace(/\s/g, '');
  const regex = /^(\+221|00221)?[7][0-9]{8}$/;
  if (!regex.test(clean)) return "Numéro sénégalais invalide (ex: 77 123 45 67)";
  return null;
};

interface AuthLayoutProps {
  children: React.ReactNode;
  title: string;
  subtitle: string;
  roleTheme?: 'client' | 'vendor';
  currentMode?: 'login' | 'register';
}

const AuthLayout: React.FC<AuthLayoutProps> = ({ children, title, subtitle, roleTheme = 'client' }) => (
  <div className="min-h-screen w-full flex items-center justify-center p-4 relative overflow-hidden bg-[#f3f4f6] dark:bg-[#050505] transition-colors duration-500">
    <div className="absolute inset-0 z-0 opacity-40 pointer-events-none" style={{ backgroundImage: 'radial-gradient(#cbd5e1 1px, transparent 1px)', backgroundSize: '30px 30px' }}></div>
    <Link to="/" className="absolute top-6 left-6 z-30 p-3 bg-white/80 dark:bg-black/50 backdrop-blur-md rounded-full shadow-sm text-gray-500 hover:text-primary hover:shadow-md transition-all group border border-gray-200 dark:border-white/10">
        <ArrowLeft size={20} className="group-hover:-translate-x-1 transition-transform" />
    </Link>
    <div className="bg-white dark:bg-dark-lighter w-full max-w-[1200px] rounded-[2.5rem] shadow-[0_40px_100px_-15px_rgba(0,0,0,0.15)] overflow-hidden flex flex-col md:flex-row relative z-10 min-h-[700px] border border-white/50 dark:border-white/5">
      <div className="w-full md:w-5/12 relative flex flex-col justify-between p-10 overflow-hidden group transition-all duration-700">
        <div className="absolute inset-0 z-0 transition-transform duration-[2s] ease-out scale-105 group-hover:scale-110"
            style={{ backgroundImage: `url(${roleTheme === 'vendor' ? BG_IMAGES.vendor : BG_IMAGES.client})`, backgroundSize: 'cover', backgroundPosition: 'center' }} />
        <div className={`absolute inset-0 z-10 transition-colors duration-500 ${roleTheme === 'vendor' ? 'bg-gradient-to-br from-gray-900/95 via-black/80 to-gray-900/90' : 'bg-gradient-to-br from-blue-600/90 via-primary/80 to-blue-900/90'}`}></div>
        <div className="relative z-20">
           <Link to="/" className="block w-fit"><MalibaLogo variant="white" size={48} showText={true} /></Link>
           <div className="mt-20 space-y-6 animate-fade-in">
              <span className={`inline-block px-4 py-1.5 rounded-full border border-white/30 text-white font-black text-[10px] uppercase tracking-[0.2em] backdrop-blur-md ${roleTheme === 'vendor' ? 'bg-primary/20 text-sky-250 border-primary/30' : 'bg-white/20'}`}>
                  {roleTheme === 'vendor' ? 'Espace Professionnel' : 'Espace Membre'}
              </span>
              <h2 className="text-4xl md:text-5xl font-black text-white uppercase italic tracking-tighter leading-[0.9] drop-shadow-lg">
                {roleTheme === 'vendor' ? <>Développez <br/>votre empire.</> : <>Le Shopping <br/>réinventé.</>}
              </h2>
              <p className="text-white/90 text-sm font-medium leading-relaxed max-w-xs border-l-2 border-white/30 pl-4">
                {roleTheme === 'vendor' 
                  ? "Accédez à des millions de clients potentiels. Gérez vos stocks, analysez vos ventes et encaissez vos revenus en toute sécurité." 
                  : "Profitez d'une expérience d'achat unique, sécurisée et rapide. Vos marques préférées livrées chez vous partout au Sénégal."}
              </p>
           </div>
        </div>
        <div className="relative z-20 mt-auto pt-10">
            <div className="flex items-center gap-4 p-4 bg-white/10 backdrop-blur-md rounded-2xl border border-white/10 shadow-lg">
                <div className="flex -space-x-3">
                    {[1,2,3].map(i => <div key={i} className="w-10 h-10 rounded-full border-2 border-white/20 bg-gray-300 overflow-hidden"><img src={`https://i.pravatar.cc/100?img=${i+10}`} className="w-full h-full object-cover" alt="avatar"/></div>)}
                </div>
                <div>
                    <div className="flex text-yellow-400 mb-0.5">{[1,2,3,4,5].map(i => <Sparkles key={i} size={10} fill="currentColor"/>)}</div>
                    <p className="text-white text-[10px] font-bold uppercase tracking-widest leading-none">Recommandé par +50k utilisateurs</p>
                </div>
            </div>
        </div>
      </div>
      <div className="w-full md:w-7/12 p-8 md:p-12 lg:p-16 bg-white dark:bg-dark-lighter flex flex-col justify-center relative transition-colors duration-300">
        <div className="max-w-md mx-auto w-full">
          <div className="mb-8 text-center md:text-left">
            <h2 className={`text-4xl font-black uppercase italic tracking-tighter mb-2 ${roleTheme === 'vendor' ? 'text-gray-900 dark:text-white' : 'text-primary'}`}>{title}</h2>
            <p className="text-gray-500 dark:text-gray-400 font-medium text-sm">{subtitle}</p>
          </div>
          {children}
        </div>
      </div>
    </div>
    <div className="absolute bottom-6 text-[10px] text-gray-400 font-medium">&copy; {new Date().getFullYear()} MALIBA Sénégal. Tous droits réservés.</div>
  </div>
);

const FormInput = ({ label, icon, type = "text", ...props }: unknown) => (
  <div className="space-y-1.5 mb-5 group">
    <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1 group-focus-within:text-primary transition-colors">{label}</label>
    <div className="relative flex items-center">
      <div className="absolute left-4 text-gray-400 group-focus-within:text-primary transition-colors">{icon}</div>
      <input type={type} className="w-full bg-gray-50 dark:bg-black/20 border border-gray-100 dark:border-white/10 rounded-2xl py-4 pl-12 pr-4 text-sm font-bold text-gray-900 dark:text-white outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary/50 focus:bg-white dark:focus:bg-black transition-all placeholder:text-gray-300 dark:placeholder:text-gray-600" {...props} />
    </div>
  </div>
);


// Champ mot de passe avec toggle visibilité (icône œil)
const PasswordInput = ({ label, value, onChange, placeholder, required, minLength, name, autoComplete }: {
  label: string; value: string; onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  placeholder?: string; required?: boolean; minLength?: number; name?: string; autoComplete?: string;
}) => {
  const [show, setShow] = React.useState(false);
  return (
    <div className="space-y-1.5 mb-5 group">
      <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1 group-focus-within:text-primary transition-colors">{label}</label>
      <div className="relative flex items-center">
        <div className="absolute left-4 text-gray-400 group-focus-within:text-primary transition-colors">
          <Lock size={20}/>
        </div>
        <input
          type={show ? "text" : "password"}
          className="w-full bg-gray-50 dark:bg-black/20 border border-gray-100 dark:border-white/10 rounded-2xl py-4 pl-12 pr-12 text-sm font-bold text-gray-900 dark:text-white outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary/50 focus:bg-white dark:focus:bg-black transition-all placeholder:text-gray-300 dark:placeholder:text-gray-600"
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          required={required}
          minLength={minLength}
          name={name}
          autoComplete={autoComplete}
        />
        <button
          type="button"
          onClick={() => setShow(s => !s)}
          className="absolute right-4 text-gray-400 hover:text-primary transition-colors focus:outline-none"
          tabIndex={-1}
          aria-label={show ? "Masquer le mot de passe" : "Afficher le mot de passe"}
        >
          {show ? <EyeOff size={18}/> : <Eye size={18}/>}
        </button>
      </div>
    </div>
  );
};
const RoleSwitcher = ({ role, setRole, disabled = false }: { role: 'client' | 'vendor', setRole: (r: 'client' | 'vendor') => void, disabled?: boolean }) => (
    <div className="bg-gray-100 dark:bg-white/5 p-1.5 rounded-2xl mb-8 flex relative shadow-inner">
        <div className={`absolute top-1.5 bottom-1.5 w-[calc(50%-6px)] bg-white dark:bg-gray-700 shadow-md rounded-xl transition-all duration-300 ease-out ${role === 'vendor' ? 'translate-x-[calc(100%+6px)]' : 'translate-x-0'}`}></div>
        <button type="button" disabled={disabled} onClick={() => setRole('client')} className={`flex-1 py-3 relative z-10 flex items-center justify-center gap-2 text-[10px] font-black uppercase tracking-widest transition-colors duration-300 ${role === 'client' ? 'text-primary' : 'text-gray-400 hover:text-gray-600'} ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}>
            <ShoppingBag size={14} strokeWidth={3}/> Acheteur
        </button>
        <button type="button" disabled={disabled} onClick={() => setRole('vendor')} className={`flex-1 py-3 relative z-10 flex items-center justify-center gap-2 text-[10px] font-black uppercase tracking-widest transition-colors duration-300 ${role === 'vendor' ? 'text-gray-900 dark:text-white' : 'text-gray-400 hover:text-gray-600'} ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}>
            <Store size={14} strokeWidth={3}/> Vendeur Pro
        </button>
    </div>
);

// ─────────────────────────────────────────────
//  LOGIN
// ─────────────────────────────────────────────
export const Login: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from || null;
  const [role, setRole] = useState<'client' | 'vendor'>('client');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading) return;
    setLoading(true);
    setError(null);
    try {
      const { data, error: authError } = await supabase.auth.signInWithPassword({ email, password });
      if (authError) throw authError;
      if (data.user) {
        // Sync profile securely since email confirmations prevent sync during signup
        const meta = data.user.user_metadata || {};
        const actualRole = meta.role || 'client';
        
        await supabase.rpc('register_user_complete', {
            p_user_id: data.user.id,
            p_full_name: meta.full_name || '',
            p_email: data.user.email || '',
            p_phone: meta.phone || '',
            p_role: actualRole,
            p_shop_name: meta.shop_name || null,
            p_category: meta.category || null,
            p_region: meta.region || null
        });

        if (actualRole === 'courier' || actualRole === 'admin') {
             navigate(actualRole === 'courier' ? '/dashboard/courier' : '/dashboard/admin');
             return;
        }
        if (actualRole !== role) {
            await supabase.auth.signOut();
            setError(`Ce compte est enregistré en tant que ${actualRole === 'vendor' ? 'VENDEUR' : 'CLIENT'}. Veuillez changer d'onglet.`);
            setLoading(false);
            return;
        }
        navigate(from || (actualRole === 'vendor' ? '/dashboard/vendor' : '/dashboard/client'), { replace: !!from });
      }
    } catch (err) {
      setError(err.message === 'Invalid login credentials' ? "Email ou mot de passe incorrect." : err.message || "Une erreur est survenue.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout title="Connexion" subtitle="Accédez à votre compte sécurisé." roleTheme={role}>
      <form onSubmit={handleLogin} className="animate-fade-in">
        <RoleSwitcher role={role} setRole={setRole} disabled={loading} />
        <FormInput label="Adresse Email" icon={<Mail size={20}/>} type="email" value={email} onChange={(e: unknown) => setEmail(e.target.value)} placeholder="exemple@email.com" required />
            <PasswordInput
                label="Mot de passe"
                value={password}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setPassword(e.target.value)}
                placeholder="••••••••"
                required
                name="password"
                autoComplete="current-password"
            />
        <div className="flex justify-end mb-8 mt-2">
            <Link to="/forgot-password" className="text-xs font-bold text-gray-400 hover:text-primary transition-colors">Mot de passe oublié ?</Link>
        </div>
        {error && (
            <div className="p-4 bg-red-50 dark:bg-red-900/10 text-red-600 dark:text-red-400 text-xs font-bold rounded-2xl flex items-start gap-3 mb-6 animate-fade-in border border-red-100 dark:border-red-900/20 shadow-sm">
                <AlertCircle size={18} className="shrink-0 mt-0.5"/> <span>{error}</span>
            </div>
        )}
        <button type="submit" disabled={loading} className={`w-full py-4 rounded-2xl font-black uppercase text-xs tracking-[0.2em] text-white shadow-xl hover:shadow-2xl hover:-translate-y-1 transition-all active:scale-95 flex items-center justify-center gap-3 ${role === 'vendor' ? 'bg-gray-900 hover:bg-black shadow-gray-400/20' : 'bg-gradient-to-r from-primary to-blue-600 hover:to-blue-700 shadow-blue-200/50'}`}>
          {loading ? <Loader className="animate-spin" size={18}/> : <>Se connecter <ArrowRight size={16}/></>}
        </button>
        <p className="text-center mt-8 text-xs text-gray-400 font-medium">
          Nouveau sur Maliba ? <Link to="/register" className={`font-black uppercase hover:underline ml-1 ${role === 'vendor' ? 'text-gray-900 dark:text-white' : 'text-primary'}`}>Créer un compte</Link>
        </p>
      </form>
    </AuthLayout>
  );
};

// ─────────────────────────────────────────────
//  REGISTER
// ─────────────────────────────────────────────
export const Register: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const initialRole = searchParams.get('role') === 'vendor' ? 'vendor' : 'client';
  const [role, setRole] = useState<'client' | 'vendor'>(initialRole);
  const [loading, setLoading] = useState(false);
  const [categories, setCategories] = useState<Category[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [acceptedTerms, setAcceptedTerms] = useState(false);

  const [confirmPassword, setConfirmPassword] = useState('');

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const { data, error } = await supabase
          .from('categories')
          .select('*')
          .eq('status', 'Active')
          .order('name', { ascending: true });
        
        if (error) throw error;
        if (data) setCategories(data as Category[]);
      } catch (err) {
        console.error("Error fetching categories:", err);
      }
    };
    fetchCategories();
  }, []);

  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    password: '',
    shopName: '',
    category: 'Mode & Vêtements',
    region: 'Dakar'
  });

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading) return;
    const pwdError = validatePassword(formData.password);
    if (pwdError) { setError(pwdError); return; }
    const phoneError = validatePhone(formData.phone);
    if (phoneError) { setError(phoneError); return; }
    if (!acceptedTerms) { setError("Vous devez accepter les conditions d'utilisation."); return; }
    if (formData.password !== confirmPassword) { setError("Les mots de passe ne correspondent pas."); return; }
    setLoading(true);
    setError(null);
    try {
        const { data: authData, error: authError } = await supabase.auth.signUp({
            email: formData.email,
            password: formData.password,
            options: {
                data: {
                    full_name: formData.fullName,
                    role: role,
                    phone: formData.phone,
                    shop_name: role === 'vendor' ? formData.shopName : null,
                    category: role === 'vendor' ? formData.category : null,
                    region: formData.region
                }
            }
        });
        if (authError) throw authError;
        if (!authData.user) throw new Error("Erreur de création du compte.");
        
        // If email confirmations are disabled, we might have a session immediately.
        if (authData.session) {
            const userId = authData.user.id;
            const { error: rpcError } = await supabase.rpc('register_user_complete', {
                p_user_id: userId,
                p_full_name: formData.fullName,
                p_email: formData.email,
                p_phone: formData.phone,
                p_role: role,
                p_shop_name: role === 'vendor' ? formData.shopName : null,
                p_category: role === 'vendor' ? formData.category : null,
                p_region: formData.region
            });
            // We can gracefully suppress 'Non autorisé' error if session state is mismatched
            if (rpcError && !rpcError.message.includes('Non autorisé')) throw rpcError;
        }

        navigate('/verify');
    } catch (err) {
        setError(err.message);
    } finally {
        setLoading(false);
    }
  };

  return (
    <AuthLayout title="Créer un compte" subtitle="Rejoignez la communauté Maliba dès aujourd'hui." roleTheme={role}>
      <form onSubmit={handleRegister} className="max-h-[65vh] overflow-y-auto custom-scrollbar pr-2 pb-2 animate-fade-in">
        <RoleSwitcher role={role} setRole={setRole} disabled={loading} />
        <div className="grid md:grid-cols-2 gap-x-4">
            <FormInput label="Nom Complet" icon={<UserIcon size={18}/>} value={formData.fullName} onChange={(e:any) => setFormData({...formData, fullName: e.target.value})} placeholder="Prénom Nom" required />
            <FormInput label="Téléphone" icon={<Phone size={18}/>} type="tel" value={formData.phone} onChange={(e:any) => setFormData({...formData, phone: e.target.value})} placeholder="77 000 00 00" required />
        </div>
        <FormInput label="Adresse Email" icon={<Mail size={18}/>} type="email" value={formData.email} onChange={(e:any) => setFormData({...formData, email: e.target.value})} placeholder="votre@email.com" required />
        
        {role === 'vendor' && (
            <div className="bg-sky-50/50 dark:bg-white/5 p-5 rounded-3xl border border-sky-100 dark:border-white/10 mb-5 animate-fade-in relative overflow-hidden">
                <div className="absolute top-0 right-0 p-4 opacity-10"><Store size={64}/></div>
                <div className="flex items-center gap-2 mb-4 text-primary font-black uppercase text-[10px] tracking-widest relative z-10"><Store size={14}/> Informations Boutique</div>
                <FormInput label="Nom de la Boutique" icon={<Building2 size={18}/>} value={formData.shopName} onChange={(e:any) => setFormData({...formData, shopName: e.target.value})} placeholder="Ex: Dakar Shop" required />
                <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                        <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Catégorie</label>
                        <div className="relative">
                            <Tag className="absolute left-4 top-3.5 text-gray-400" size={18}/>
                            <select value={formData.category} onChange={e => setFormData({...formData, category: e.target.value})} className="w-full bg-white dark:bg-black border border-gray-200 dark:border-gray-700 rounded-2xl pl-12 pr-4 py-3.5 text-sm font-bold outline-none appearance-none cursor-pointer">
                                {categories.map(cat => <option key={cat.id} value={cat.name}>{cat.name}</option>)}
                            </select>
                        </div>
                    </div>
                    <div className="space-y-1.5">
                        <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Région</label>
                        <div className="relative">
                            <MapPin className="absolute left-4 top-3.5 text-gray-400" size={18}/>
                            <select value={formData.region} onChange={e => setFormData({...formData, region: e.target.value})} className="w-full bg-white dark:bg-black border border-gray-200 dark:border-gray-700 rounded-2xl pl-12 pr-4 py-3.5 text-sm font-bold outline-none appearance-none cursor-pointer">
                                {REGIONS_SENEGAL.map(reg => <option key={reg} value={reg}>{reg}</option>)}
                            </select>
                        </div>
                    </div>
                </div>
            </div>
        )}

        <PasswordInput
          label="Mot de passe"
          value={formData.password}
          onChange={(e: React.ChangeEvent<HTMLInputElement>) => setFormData({...formData, password: e.target.value})}
          placeholder="Minimum 8 caractères"
          required
          minLength={8}
          name="password"
          autoComplete="new-password"
        />
        <PasswordInput
          label="Confirmer le mot de passe"
          value={confirmPassword}
          onChange={(e: React.ChangeEvent<HTMLInputElement>) => setConfirmPassword(e.target.value)}
          placeholder="Retapez votre mot de passe"
          required
          minLength={8}
          name="confirm_password"
          autoComplete="new-password"
        />
        <p className="text-[10px] text-gray-400 -mt-3 mb-4 ml-1">Minimum 8 caractères, une majuscule et un chiffre.</p>

        <label className="flex items-start gap-3 mb-6 cursor-pointer group">
            <input type="checkbox" checked={acceptedTerms} onChange={e => setAcceptedTerms(e.target.checked)}
                className="mt-0.5 w-4 h-4 accent-primary cursor-pointer" required />
            <span className="text-xs text-gray-500 leading-relaxed">
                J'accepte les{' '}
                <Link to="/terms" className="text-primary font-bold hover:underline">Conditions d'utilisation</Link>
                {' '}et la{' '}
                <Link to="/privacy" className="text-primary font-bold hover:underline">Politique de confidentialité</Link>
                {' '}de MALIBA.
            </span>
        </label>

        {error && (
            <div className="p-4 bg-red-50 dark:bg-red-900/10 text-red-600 dark:text-red-400 text-xs font-bold rounded-2xl flex items-start gap-3 mb-6 animate-fade-in border border-red-100 dark:border-red-900/20">
                <AlertCircle size={18} className="shrink-0 mt-0.5"/> <span>{error}</span>
            </div>
        )}

        <button type="submit" disabled={loading || !acceptedTerms}
            className={`w-full py-4 rounded-2xl font-black uppercase text-xs tracking-[0.2em] text-white shadow-xl hover:shadow-2xl hover:-translate-y-1 transition-all active:scale-95 flex items-center justify-center gap-3 disabled:opacity-60 disabled:cursor-not-allowed disabled:hover:translate-y-0 ${role === 'vendor' ? 'bg-gray-900 hover:bg-black shadow-gray-400/20' : 'bg-gradient-to-r from-primary to-blue-600 hover:to-blue-700 shadow-blue-200/50'}`}>
            {loading ? <Loader className="animate-spin" size={18}/> : <><ShieldCheck size={20}/> Créer le compte</>}
        </button>

        <p className="text-center mt-8 text-xs text-gray-400 font-medium">
          Déjà inscrit ? <Link to="/login" className={`font-black uppercase hover:underline ml-1 ${role === 'vendor' ? 'text-gray-900 dark:text-white' : 'text-primary'}`}>Se connecter</Link>
        </p>
      </form>
    </AuthLayout>
  );
};

// ─────────────────────────────────────────────
//  VERIFICATION
// ─────────────────────────────────────────────
export const Verification = () => (
  <AuthLayout title="Vérifiez votre email" subtitle="Un lien de confirmation vous a été envoyé." roleTheme="client">
    <div className="text-center py-8 space-y-6">
      <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto">
        <CheckCircle size={40} className="text-green-600"/>
      </div>
      <div>
        <h3 className="font-black text-xl text-gray-900 dark:text-white mb-2">Vérifiez votre boîte mail</h3>
        <p className="text-sm text-gray-500 leading-relaxed">
          Nous avons envoyé un lien de confirmation à votre adresse email.<br/>
          Cliquez sur ce lien pour activer votre compte.
        </p>
      </div>
      <div className="p-4 bg-blue-50 dark:bg-blue-900/10 rounded-2xl text-xs text-blue-600 dark:text-blue-400 font-medium border border-blue-100 dark:border-blue-900/20">
        Pensez à vérifier vos spams si vous ne voyez pas l'email.
      </div>
      <Link to="/login" className="inline-block mt-4 text-xs font-black text-primary uppercase tracking-widest hover:underline">
        ← Retour à la connexion
      </Link>
    </div>
  </AuthLayout>
);

// ─────────────────────────────────────────────
//  FORGOT PASSWORD
// ─────────────────────────────────────────────
export const ForgotPassword: React.FC = () => {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const { error: resetError } = await supabase.auth.resetPasswordForEmail(email.trim(), {
        redirectTo: window.location.origin + '/#/reset-password',
      });
      if (resetError) throw resetError;
      setSent(true);
    } catch (err: any) {
      setError(err.message || "Une erreur est survenue.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout title="Récupération" subtitle="Réinitialisez votre mot de passe en toute sécurité." roleTheme="client">
      {sent ? (
        <div className="flex flex-col items-center gap-6 text-center py-8 animate-fade-in">
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center">
            <CheckCircle size={32} className="text-green-500"/>
          </div>
          <div>
            <h3 className="text-lg font-black uppercase tracking-tight text-gray-900 dark:text-white mb-2">Lien envoyé !</h3>
            <p className="text-sm text-gray-500 font-medium">Consultez votre boîte mail <strong>{email}</strong>.<br/>Un lien de réinitialisation vous a été envoyé.</p>
          </div>
          <Link to="/login" className="text-xs font-bold text-primary hover:underline">Retour à la connexion</Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="animate-fade-in">
          <FormInput
            label="Adresse Email"
            icon={<Mail size={20}/>}
            type="email"
            value={email}
            onChange={(e: any) => setEmail(e.target.value)}
            placeholder="votre@email.com"
            required
          />
          {error && (
            <div className="p-4 bg-red-50 dark:bg-red-900/10 text-red-600 text-xs font-bold rounded-2xl flex items-start gap-3 mb-6 border border-red-100">
              <AlertCircle size={18} className="shrink-0 mt-0.5"/><span>{error}</span>
            </div>
          )}
          <button type="submit" disabled={loading} className="w-full bg-gradient-to-r from-primary to-blue-600 text-white py-4 rounded-2xl font-black uppercase text-xs tracking-widest shadow-xl hover:-translate-y-1 transition-all flex items-center justify-center gap-3 disabled:opacity-50">
            {loading ? <Loader className="animate-spin" size={18}/> : <><Mail size={16}/> Envoyer le lien</>}
          </button>
          <div className="text-center mt-6">
            <Link to="/login" className="text-xs font-bold text-gray-400 hover:text-primary transition-colors">← Retour à la connexion</Link>
          </div>
        </form>
      )}
    </AuthLayout>
  );
};

// ─────────────────────────────────────────────
//  RESET PASSWORD
// ─────────────────────────────────────────────
export const ResetPassword = () => {
  const navigate = useNavigate();
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [sessionReady, setSessionReady] = useState(false);

  useEffect(() => {
    // Supabase détecte automatiquement le token dans le hash URL et émet PASSWORD_RECOVERY
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, _session) => {
      if (event === 'PASSWORD_RECOVERY') {
        setSessionReady(true);
      }
    });
    return () => subscription.unsubscribe();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!sessionReady) {
      setError('Session non établie. Veuillez utiliser le lien reçu par email.');
      return;
    }
    if (password.length < 8) {
      setError('Le mot de passe doit contenir au moins 8 caractères.');
      return;
    }
    if (password !== confirm) {
      setError('Les mots de passe ne correspondent pas.');
      return;
    }

    setLoading(true);
    const { error: err } = await supabase.auth.updateUser({ password });
    setLoading(false);

    if (err) {
      setError(err.message);
    } else {
      setSuccess(true);
      setTimeout(() => navigate('/login'), 3000);
    }
  };

  if (success) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="bg-white p-8 rounded-2xl shadow-lg text-center max-w-md">
          <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Mot de passe mis à jour !</h2>
          <p className="text-gray-600">Redirection vers la connexion dans 3 secondes...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex">
      <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-black via-slate-900 to-primary items-center justify-center p-12">
        <div className="text-white text-center">
          <h1 className="text-5xl font-bold mb-6">MALIBA</h1>
          <p className="text-2xl font-light opacity-90">LE SHOPPING RÉINVENTÉ.</p>
        </div>
      </div>
      <div className="w-full lg:w-1/2 flex items-center justify-center p-8">
        <div className="w-full max-w-md">
          <h2 className="text-3xl font-bold text-gray-900 mb-2">Nouveau mot de passe</h2>
          <p className="text-gray-600 mb-8">Choisissez un mot de passe sécurisé.</p>

          {!sessionReady && (
            <div className="mb-4 p-3 bg-yellow-50 border border-yellow-200 rounded-lg text-yellow-800 text-sm">
              Vérification du lien de réinitialisation...
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Nouveau mot de passe</label>
              <input
                type="password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                required
                placeholder="Minimum 8 caractères"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent outline-none"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Confirmer le mot de passe</label>
              <input
                type="password"
                value={confirm}
                onChange={e => setConfirm(e.target.value)}
                required
                placeholder="Répétez le mot de passe"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent outline-none"
              />
            </div>
            {error && <p className="text-red-600 text-sm">{error}</p>}
            <button
              type="submit"
              disabled={loading || !sessionReady}
              className="w-full bg-primary hover:bg-blue-600 disabled:bg-blue-300 text-white font-semibold py-3 rounded-lg transition-colors"
            >
              {loading ? 'Mise à jour...' : 'Mettre à jour le mot de passe'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
