
import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate, Link } from 'react-router-dom';
import { supabase } from '../lib/supabaseClient';
import { Bike, Car, Truck, User, Phone, Lock, AlertTriangle, CheckCircle, Loader, ArrowRight, LogIn, Mail, ArrowLeft } from 'lucide-react';
import { MalibaLogo } from '../components/UI';

export const CourierJoin: React.FC = () => {
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();
    const token = searchParams.get('token');

    // States
    const [loading, setLoading] = useState(true);
    const [shop, setShop] = useState<{ id: string, name: string, logo: string } | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [submitting, setSubmitting] = useState(false);
    const [success, setSuccess] = useState(false);
    const [mode, setMode] = useState<'register' | 'login'>('register');

    // Form Data
    const [formData, setFormData] = useState({
        fullName: '',
        email: '', 
        password: '',
        phone: '',
        vehicleType: 'moto',
        vehiclePlate: ''
    });

    // 1. Vérifier le Token et récupérer la Boutique
    useEffect(() => {
        const fetchShopInfo = async () => {
            if (!token) {
                setError("Lien de recrutement manquant.");
                setLoading(false);
                return;
            }

            try {
                const { data, error: shopErr } = await supabase
                    .from('shops')
                    .select('id, name, logo')
                    .eq('courier_token', token)
                    .single();

                if (shopErr || !data) throw new Error("Lien expiré ou boutique introuvable.");
                setShop(data);
            } catch (err) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        };
        fetchShopInfo();
    }, [token]);

    // ... (Reste des handlers inchangé) ...
    const handleLogin = async (e: React.FormEvent) => { e.preventDefault(); setSubmitting(true); setError(null); try { const { data, error: authErr } = await supabase.auth.signInWithPassword({ email: formData.email, password: formData.password }); if (authErr) throw authErr; const role = data.user?.user_metadata?.role; if (role !== 'courier' && role !== 'admin') { await supabase.auth.signOut(); throw new Error("Ce compte n'est pas un compte Livreur."); } navigate('/dashboard/courier'); } catch (err) { setError(err.message === 'Invalid login credentials' ? 'Email ou mot de passe incorrect.' : err.message); } finally { setSubmitting(false); } };
    const handleRegister = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!shop) return;
        setSubmitting(true);
        setError(null);
        try {
            const { data: authData, error: authError } = await supabase.auth.signUp({
                email: formData.email,
                password: formData.password,
                options: { data: { full_name: formData.fullName, role: 'courier', phone: formData.phone } }
            });
            if (authError) throw authError;
            if (!authData.user) throw new Error("Erreur lors de la création.");
            const userId = authData.user.id;
            const { error: profileError } = await supabase.from('profiles').insert([{ id: userId, full_name: formData.fullName, email: formData.email, role: 'courier', phone: formData.phone }]);
            if (profileError && profileError.code !== '23505') throw profileError;
            await supabase.from('couriers').insert([{ 
                id: userId, 
                shop_id: shop.id, 
                vehicle_type: formData.vehicleType, 
                vehicle_plate: formData.vehiclePlate, 
                is_online: false,
                status: 'pending' 
            }]);
            if (authData.session) {
                navigate('/dashboard/courier');
            } else {
                setSuccess(true);
            }
        } catch (err) {
            setError(err.message);
        } finally {
            setSubmitting(false);
        }
    };

    if (loading) return <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-dark"><Loader className="animate-spin text-primary" size={40}/></div>;

    if (success) return (
        <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-green-500 to-emerald-700 p-6 text-center text-white">
            <div className="w-24 h-24 bg-white text-green-600 rounded-full flex items-center justify-center mb-6 shadow-2xl animate-bounce"><CheckCircle size={48}/></div>
            <h1 className="text-3xl font-black mb-2">Bienvenue dans la Flotte !</h1>
            <p className="text-lg opacity-90 mb-8 max-w-sm mx-auto">Votre compte livreur pour la boutique <strong>{shop?.name}</strong> est créé. Vous opérez désormais via le réseau sécurisé MALIBA.</p>
            <button onClick={() => setMode('login')} className="bg-white text-green-600 px-10 py-4 rounded-2xl font-black uppercase tracking-widest shadow-xl">Se connecter</button>
        </div>
    );

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-black flex flex-col">
            <div className="bg-gray-900 text-white p-8 pb-14 rounded-b-[3.5rem] shadow-xl relative z-10 text-center border-b border-white/5">
                <div className="flex justify-center mb-6 animate-fade-in"><MalibaLogo variant="white" size={42} /></div>
                <div className="w-20 h-20 bg-white rounded-3xl mx-auto mb-4 flex items-center justify-center overflow-hidden border-4 border-primary/20 shadow-2xl">
                    <img src={shop?.logo || 'https://via.placeholder.com/100'} alt="Logo" className="w-full h-full object-cover"/>
                </div>
                <p className="text-primary text-[10px] font-black uppercase tracking-[0.4em] mb-1">MALIBA LOGISTICS</p>
                <h1 className="text-2xl font-black leading-tight uppercase italic tracking-tighter">
                    {mode === 'register' ? <>Rejoindre la flotte <br/><span className="text-primary">{shop?.name}</span></> : 'Connexion Livreur'}
                </h1>
            </div>

            <div className="flex-1 px-4 -mt-8 pb-12 relative z-20 max-w-lg mx-auto w-full">
                <div className="bg-white dark:bg-dark-lighter rounded-[2.5rem] shadow-2xl p-6 md:p-8 border border-gray-100 dark:border-white/5">
                    
                    {error && (
                        <div className="mb-6 p-4 bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 rounded-2xl flex items-center gap-3 border border-red-100 animate-fade-in">
                            <AlertTriangle size={20} className="shrink-0"/>
                            <p className="text-xs font-bold leading-tight">{error}</p>
                        </div>
                    )}

                    <div className="flex bg-gray-100 dark:bg-gray-800 p-1.5 rounded-2xl mb-8">
                        <button onClick={() => { setMode('register'); setError(null); }} className={`flex-1 py-3 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${mode === 'register' ? 'bg-white dark:bg-gray-700 text-gray-900 dark:text-white shadow-sm' : 'text-gray-400'}`}>Recrutement</button>
                        <button onClick={() => { setMode('login'); setError(null); }} className={`flex-1 py-3 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${mode === 'login' ? 'bg-primary text-white shadow-lg' : 'text-gray-400'}`}>Déjà Livreur</button>
                    </div>

                    {mode === 'register' ? (
                        <form onSubmit={handleRegister} className="space-y-6 animate-fade-in">
                            {/* ... (Champs formulaire inchangés pour concision) ... */}
                            <div className="space-y-4">
                                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1 block">Identité & Contact</label>
                                <div className="relative group"><User className="absolute left-4 top-3.5 text-gray-400 group-focus-within:text-primary transition-colors" size={18}/><input required type="text" placeholder="Prénom et Nom" className="w-full pl-12 pr-4 py-4 bg-gray-50 dark:bg-dark border border-gray-100 dark:border-gray-800 rounded-2xl focus:ring-2 focus:ring-primary outline-none dark:text-white font-bold" value={formData.fullName} onChange={e => setFormData({...formData, fullName: e.target.value})}/></div>
                                <div className="relative group"><Phone className="absolute left-4 top-3.5 text-gray-400 group-focus-within:text-primary transition-colors" size={18}/><input required type="tel" placeholder="Téléphone (+221)" className="w-full pl-12 pr-4 py-4 bg-gray-50 dark:bg-dark border border-gray-100 dark:border-gray-800 rounded-2xl focus:ring-2 focus:ring-primary outline-none dark:text-white font-bold" value={formData.phone} onChange={e => setFormData({...formData, phone: e.target.value})}/></div>
                                <div className="relative group"><Mail className="absolute left-4 top-3.5 text-gray-400 group-focus-within:text-primary transition-colors" size={18}/><input required type="email" placeholder="Adresse Email" className="w-full pl-12 pr-4 py-4 bg-gray-50 dark:bg-dark border border-gray-100 dark:border-gray-800 rounded-2xl focus:ring-2 focus:ring-primary outline-none dark:text-white font-bold" value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})}/></div>
                                <div className="relative group"><Lock className="absolute left-4 top-3.5 text-gray-400 group-focus-within:text-primary transition-colors" size={18}/><input required type="password" placeholder="Créer un mot de passe" className="w-full pl-12 pr-4 py-4 bg-gray-50 dark:bg-dark border border-gray-100 dark:border-gray-800 rounded-2xl focus:ring-2 focus:ring-primary outline-none dark:text-white font-bold" value={formData.password} onChange={e => setFormData({...formData, password: e.target.value})}/></div>
                            </div>
                            <div className="space-y-4">
                                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1 block">Votre Véhicule</label>
                                <div className="grid grid-cols-3 gap-3">
                                    {[{ id: 'moto', label: 'Moto', icon: <Bike size={24}/> }, { id: 'voiture', label: 'Auto', icon: <Car size={24}/> }, { id: 'camion', label: 'Camion', icon: <Truck size={24}/> }].map(v => (<button key={v.id} type="button" onClick={() => setFormData({...formData, vehicleType: v.id})} className={`flex flex-col items-center justify-center p-4 rounded-2xl border-2 transition-all ${formData.vehicleType === v.id ? 'border-primary bg-primary/5 text-primary shadow-inner' : 'border-gray-50 dark:border-gray-800 bg-white dark:bg-dark text-gray-400'}`}>{v.icon}<span className="text-[9px] font-black uppercase mt-2 tracking-tighter">{v.label}</span></button>))}
                                </div>
                                <input type="text" placeholder="Plaque d'immatriculation" className="w-full px-5 py-4 bg-gray-50 dark:bg-dark border border-gray-100 dark:border-gray-800 rounded-2xl focus:ring-2 focus:ring-primary outline-none dark:text-white font-mono uppercase text-center tracking-[0.2em] text-lg shadow-inner" value={formData.vehiclePlate} onChange={e => setFormData({...formData, vehiclePlate: e.target.value})}/>
                            </div>

                            <button type="submit" disabled={submitting} className="w-full bg-gray-900 dark:bg-white text-white dark:text-black py-5 rounded-[1.5rem] font-black text-xs uppercase tracking-[0.2em] shadow-2xl hover:scale-[1.02] transition transform active:scale-95 disabled:opacity-70 flex items-center justify-center gap-3">
                                {submitting ? <Loader className="animate-spin" size={20}/> : <><Bike size={20}/> Valider mon inscription</>}
                            </button>
                        </form>
                    ) : (
                        <form onSubmit={handleLogin} className="space-y-6 animate-fade-in py-4">
                            <div className="space-y-4">
                                <div className="relative group">
                                    <Mail className="absolute left-4 top-3.5 text-gray-400 group-focus-within:text-primary transition-colors" size={18}/>
                                    <input required type="email" placeholder="Votre Email" className="w-full pl-12 pr-4 py-4 bg-gray-50 dark:bg-dark border border-gray-100 dark:border-gray-800 rounded-2xl focus:ring-2 focus:ring-primary outline-none dark:text-white font-bold" value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})}/>
                                </div>
                                <div className="relative group">
                                    <Lock className="absolute left-4 top-3.5 text-gray-400 group-focus-within:text-primary transition-colors" size={18}/>
                                    <input required type="password" placeholder="Votre Mot de passe" className="w-full pl-12 pr-4 py-4 bg-gray-50 dark:bg-dark border border-gray-100 dark:border-gray-800 rounded-2xl focus:ring-2 focus:ring-primary outline-none dark:text-white font-bold" value={formData.password} onChange={e => setFormData({...formData, password: e.target.value})}/>
                                </div>
                            </div>

                            <button type="submit" disabled={submitting} className="w-full bg-primary text-white py-5 rounded-[1.5rem] font-black text-xs uppercase tracking-[0.2em] shadow-xl hover:scale-[1.02] transition transform active:scale-95 disabled:opacity-70 flex items-center justify-center gap-3">
                                {submitting ? <Loader className="animate-spin" size={20}/> : <><LogIn size={20}/> Me connecter</>}
                            </button>

                            <div className="text-center">
                                <button type="button" onClick={() => setMode('register')} className="text-xs font-bold text-gray-400 hover:text-primary transition">Accéder au formulaire de recrutement</button>
                            </div>
                        </form>
                    )}
                    <p className="text-center text-[9px] text-gray-400 font-bold uppercase tracking-widest mt-8 flex items-center justify-center gap-2">
                        <Truck size={12}/> Flotte Sécurisée MALIBA Sénégal
                    </p>
                </div>
            </div>
        </div>
    );
};
