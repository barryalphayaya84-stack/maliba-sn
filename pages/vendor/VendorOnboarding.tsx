import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Store, Camera, Info, Tag, ArrowRight, Loader, 
  CheckCircle, Rocket, ShieldCheck 
} from 'lucide-react';
import { supabase } from '../../lib/supabaseClient';
import { useAuth } from '../../contexts/AuthContext';
import { Category } from '../../types';
import { useEffect } from 'react';
import { validateImage, compressAndConvertToWebP } from '../../utils/imageHelper';

export const VendorOnboarding: React.FC = () => {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [step, setStep] = useState(1);
    const [loading, setLoading] = useState(false);
    const [categories, setCategories] = useState<Category[]>([]);
    const [formData, setFormData] = useState({
        name: '',
        description: '',
        category: '',
        logo: ''
    });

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

    const [uploading, setUploading] = useState(false);

    const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file || !user) return;

        const { isValid, error } = validateImage(file);
        if (!isValid) {
            showToast(error || "Fichier invalide.");
            return;
        }

        setUploading(true);
        try {
            const webpFile = await compressAndConvertToWebP(file);
            const filePath = `${user.id}/logo.webp`;
            const bucketName = 'shops';
            
            const { error: uploadError } = await supabase.storage
                .from(bucketName)
                .upload(filePath, webpFile, { upsert: true });

            if (uploadError) throw uploadError;

            const { data } = supabase.storage
                .from(bucketName)
                .getPublicUrl(filePath);

            setFormData({ ...formData, logo: data.publicUrl });
        } catch (error: any) {
            console.error("Upload error:", error);
            showToast("Erreur lors du chargement de l'image. " + (error.message || "Veuillez réessayer."));
        } finally {
            setUploading(false);
        }
    };

    const handleComplete = async () => {
        if (!user) return;
        setLoading(true);
        try {
            const { error: shopError } = await supabase
                .from('shops')
                .upsert({
                    owner_id: user.id,
                    name: formData.name,
                    description: formData.description,
                    category: formData.category,
                    logo: formData.logo,
                    setup_complete: true,
                    status: 'pending'
                }, { onConflict: 'owner_id' });

            if (shopError) throw shopError;

            navigate('/dashboard/vendor');
        } catch (error) {
            showToast(error.message);
        } finally {
            setLoading(false);
        }
    };

  const showToast = (msg: string, _type = 'success') => {
    const el = document.createElement('div');
    el.style.cssText = 'position:fixed;bottom:1rem;right:1rem;z-index:9999;padding:.75rem 1rem;border-radius:.75rem;background:#22c55e;color:white;font-size:.875rem;box-shadow:0 4px 6px rgba(0,0,0,.15)';
    el.textContent = msg;
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 3000);
  };
    return (
        <div className="min-h-screen bg-gray-50 dark:bg-black p-6 flex items-center justify-center">
            <div className="w-full max-w-2xl bg-white dark:bg-dark-lighter rounded-[2.5rem] shadow-2xl p-8 md:p-12 border border-blue-50 dark:border-white/5">
                
                {/* Header */}
                <div className="text-center mb-10">
                    <div className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center mx-auto mb-4">
                        <Rocket className="text-primary" size={32} />
                    </div>
                    <h1 className="text-3xl font-black uppercase italic tracking-tighter text-gray-900 dark:text-white">
                        Configuration de votre boutique
                    </h1>
                    <p className="text-gray-500 text-sm mt-2">Dernière étape pour commencer à vendre sur Maliba.</p>
                </div>

                {/* Progress */}
                <div className="flex items-center justify-center gap-4 mb-12">
                    {[1, 2].map(s => (
                        <div key={s} className={`h-1.5 w-16 rounded-full transition-all duration-500 ${step >= s ? 'bg-primary' : 'bg-gray-200 dark:bg-white/10'}`} />
                    ))}
                </div>

                {step === 1 ? (
                    <div className="space-y-6 animate-fade-in">
                        <div className="space-y-4">
                            <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Nom de la boutique</label>
                            <div className="relative flex items-center">
                                <Store className="absolute left-4 text-gray-400" size={20} />
                                <input 
                                    className="w-full bg-gray-50 dark:bg-black/20 border border-gray-100 dark:border-white/10 rounded-2xl py-4 pl-12 pr-4 text-sm font-bold outline-none focus:ring-2 focus:ring-primary/20"
                                    placeholder="Ex: Maliba Market"
                                    value={formData.name}
                                    onChange={e => setFormData({...formData, name: e.target.value})}
                                />
                            </div>
                        </div>

                        <div className="space-y-4">
                            <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Catégorie principale</label>
                            <div className="relative flex items-center">
                                <Tag className="absolute left-4 text-gray-400" size={20} />
                                <select 
                                    className="w-full bg-gray-50 dark:bg-black/20 border border-gray-100 dark:border-white/10 rounded-2xl py-4 pl-12 pr-4 text-sm font-bold outline-none appearance-none"
                                    value={formData.category}
                                    onChange={e => setFormData({...formData, category: e.target.value})}
                                >
                                    <option value="">Sélectionnez une catégorie</option>
                                    {categories.map(c => <option key={c.id} value={c.name}>{c.name}</option>)}
                                </select>
                            </div>
                        </div>

                        <button 
                            onClick={() => formData.name && formData.category && setStep(2)}
                            disabled={!formData.name || !formData.category}
                            className="w-full py-4 bg-primary text-white rounded-2xl font-black uppercase text-xs tracking-widest shadow-xl hover:-translate-y-1 transition-all disabled:opacity-50 flex items-center justify-center gap-2"
                        >
                            Suivant <ArrowRight size={16} />
                        </button>
                    </div>
                ) : (
                    <div className="space-y-8 animate-fade-in">
                        <div className="space-y-4">
                            <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1 text-center block">Description</label>
                            <textarea 
                                className="w-full bg-gray-50 dark:bg-black/20 border border-gray-100 dark:border-white/10 rounded-2xl py-4 px-6 text-sm font-bold outline-none min-h-[120px]"
                                placeholder="Décrivez votre boutique en quelques mots..."
                                value={formData.description}
                                onChange={e => setFormData({...formData, description: e.target.value})}
                            />
                        </div>

                        <div className="space-y-4">
                            <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1 text-center block">Logo de la boutique</label>
                            <label className="block cursor-pointer group">
                                <div className={`relative p-8 border-2 border-dashed rounded-3xl text-center transition-all ${formData.logo ? 'border-primary bg-primary/5' : 'border-gray-200 dark:border-white/10 hover:border-primary bg-gray-50/50'}`}>
                                    {formData.logo ? (
                                        <div className="relative w-24 h-24 mx-auto rounded-2xl overflow-hidden shadow-lg mb-2">
                                            <img src={formData.logo} alt="Logo preview" className="w-full h-full object-cover" />
                                            <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                                <Camera className="text-white" size={20} />
                                            </div>
                                        </div>
                                    ) : (
                                        <>
                                            <Camera className={`mx-auto mb-3 transition-colors ${uploading ? 'text-primary animate-pulse' : 'text-gray-400 group-hover:text-primary'}`} size={32} />
                                            <p className="text-xs font-black uppercase tracking-widest text-gray-500">{uploading ? 'Chargement...' : 'Ajouter un Logo'}</p>
                                        </>
                                    )}
                                    <input type="file" className="hidden" accept="image/*" onChange={handleImageUpload} disabled={uploading} />
                                </div>
                            </label>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <button onClick={() => setStep(1)} className="py-4 border border-gray-200 dark:border-white/10 rounded-2xl font-black uppercase text-xs tracking-widest">Retour</button>
                            <button 
                                onClick={handleComplete}
                                disabled={loading}
                                className="py-4 bg-primary text-white rounded-2xl font-black uppercase text-xs tracking-widest shadow-xl flex items-center justify-center gap-2"
                            >
                                {loading ? <Loader className="animate-spin" size={16} /> : <>Lancer ma boutique <Rocket size={16} /></>}
                            </button>
                        </div>
                    </div>
                )}

                <div className="mt-10 flex items-center justify-center gap-2 text-gray-400">
                    <ShieldCheck size={14} />
                    <span className="text-[10px] font-bold uppercase tracking-widest">Informations sécurisées par Maliba Secure</span>
                </div>
            </div>
        </div>
    );
};
