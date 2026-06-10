
import React, { useState, useEffect, useRef } from 'react';
import { 
  Settings, User, Lock, MapPin, Plus, Loader, Save, Trash2, 
  Bell, Moon, Sun, Globe, Camera, ChevronRight, Check, AlertCircle, Mail, Phone, Shield, Edit3, ArrowLeft
} from 'lucide-react';
const Facebook = ({size=24,className=''}:{size?:number,className?:string}) => <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/></svg>;
import { supabase } from '../../lib/supabaseClient';
import { useAuth } from '../../contexts/AuthContext';
import { useUI } from '../../contexts/UIContext';
import { Address } from '../../types';

export const ClientSettings: React.FC = () => {
    const { user, refreshSession } = useAuth();
    const { theme, toggleTheme, lang, setLang } = useUI();
    
    // UI State
    const [activeTab, setActiveTab] = useState<'profile' | 'addresses' | 'security' | 'preferences'>('profile');
    const [loading, setLoading] = useState(false);
    const [uploadingAvatar, setUploadingAvatar] = useState(false);
    const [successMsg, setSuccessMsg] = useState<string | null>(null);
    const [errorMsg, setErrorMsg] = useState<string | null>(null);

    // Profile Data
    const [profileData, setProfileData] = useState({
        full_name: '',
        email: '',
        phone: '',
        avatar_url: ''
    });

    // Password Data
    const [passwords, setPasswords] = useState({
        current: '',
        new: '',
        confirm: ''
    });

    // Address Data
    const [addresses, setAddresses] = useState<Address[]>([]);
    const [showAddressModal, setShowAddressModal] = useState(false);
    const [addressToDelete, setAddressToDelete] = useState<Address | null>(null); // Pour la page de confirmation
    const [newAddress, setNewAddress] = useState<Address>({
        id: '',
        name: '',
        recipient: '',
        phone: '',
        city: 'Dakar',
        street: '',
        isDefault: false
    });

    // Preferences Data
    const [notifPrefs, setNotifPrefs] = useState({
        email_orders: true,
        email_promos: false,
        sms_delivery: true
    });

    const fileInputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        if (user) {
            const fetchProfileAndAddresses = async () => {
                setLoading(true);
                try {
                    // C1-F20 — Lire le rôle depuis profiles
                    const { data: profile } = await supabase
                        .from('profiles')
                        .select('full_name, phone, avatar_url, role')
                        .eq('id', user.id)
                        .single();

                    if (profile) {
                        setProfileData({
                            full_name: profile.full_name || '',
                            email: user.email || '',
                            phone: profile.phone || '',
                            avatar_url: profile.avatar_url || ''
                        });
                    }

                    // C2-F20 — Migrer la lecture des adresses vers la table client_addresses
                    const { data: addrData } = await supabase
                        .from('client_addresses')
                        .select('*')
                        .eq('user_id', user.id)
                        .order('is_default', { ascending: false });
                    
                    if (addrData) {
                        setAddresses(addrData.map(a => ({
                            id: a.id,
                            name: a.label,
                            recipient: a.full_name,
                            phone: a.phone,
                            city: a.city,
                            street: a.address_line,
                            isDefault: a.is_default
                        })));
                    }

                } catch (err) {
                    console.error("Error fetching settings:", err);
                } finally {
                    setLoading(false);
                }
            };

            fetchProfileAndAddresses();
        }
    }, [user]);

    // --- Helpers ---
    const showSuccess = (msg: string) => {
        setSuccessMsg(msg);
        setTimeout(() => setSuccessMsg(null), 3000);
    };

    const showError = (msg: string) => {
        setErrorMsg(msg);
        setTimeout(() => setErrorMsg(null), 4000);
    };

    // --- Handlers ---

    const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        if (!e.target.files || e.target.files.length === 0 || !user) return;
        
        const file = e.target.files[0];

        const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
        const MAX_SIZE = 5 * 1024 * 1024;
        if (!ALLOWED_TYPES.includes(file.type)) {
            showError('Format non supporté. Utilisez JPG, PNG, WebP ou GIF.');
            return;
        }
        if (file.size > MAX_SIZE) {
            showError('Fichier trop volumineux. Maximum 5 Mo.');
            return;
        }

        setUploadingAvatar(true);
        const fileExt = file.name.split('.').pop();
        const fileName = `${user.id}/${Date.now()}.${fileExt}`;

        try {
            const { error: uploadError } = await supabase.storage
                .from('avatars')
                .upload(fileName, file);

            if (uploadError) throw uploadError;

            const { data } = supabase.storage.from('avatars').getPublicUrl(fileName);
            const publicUrl = data.publicUrl;

            // Mise à jour de la table profiles au lieu de user_metadata
            const { error: updateError } = await supabase
                .from('profiles')
                .update({ avatar_url: publicUrl })
                .eq('id', user.id);

            if (updateError) throw updateError;

            setProfileData(prev => ({ ...prev, avatar_url: publicUrl }));
            showSuccess("Photo de profil mise à jour !");
            refreshSession();

        } catch (err) {
            console.error("Avatar upload error:", err);
            showError("Erreur lors de l'upload: " + err.message);
        } finally {
            setUploadingAvatar(false);
        }
    };

    const handleUpdateProfile = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        try {
            // Mise à jour de la table profiles
            const { error } = await supabase
                .from('profiles')
                .update({ 
                    full_name: profileData.full_name,
                    phone: profileData.phone,
                })
                .eq('id', user.id);

            if (error) throw error;
            showSuccess("Profil mis à jour avec succès !");
            refreshSession();
        } catch (err) {
            showError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const handleUpdatePassword = async (e: React.FormEvent) => {
        e.preventDefault();
        if (passwords.new !== passwords.confirm) return showError("Les nouveaux mots de passe ne correspondent pas.");
        if (passwords.new.length < 6) return showError("Le mot de passe doit contenir au moins 6 caractères.");
        
        setLoading(true);
        try {
            const { error } = await supabase.auth.updateUser({ password: passwords.new });
            if (error) throw error;
            showSuccess("Mot de passe modifié !");
            setPasswords({ current: '', new: '', confirm: '' });
        } catch (err) {
            showError(err.message);
        } finally {
            setLoading(false);
        }
    };

    // --- Address Management ---

    const openAddressModal = (addressToEdit?: Address) => {
        if (addressToEdit) {
            setNewAddress(addressToEdit);
        } else {
            setNewAddress({ id: '', name: '', recipient: '', phone: '', city: 'Dakar', street: '', isDefault: false });
        }
        setShowAddressModal(true);
    };

    const handleSaveAddress = async () => {
        if (!newAddress.street || !newAddress.phone || !newAddress.recipient) return showError("Tous les champs sont requis.");
        
        setLoading(true);
        try {
            const addressData = {
                user_id: user?.id,
                label: newAddress.name || 'Domicile',
                full_name: newAddress.recipient,
                phone: newAddress.phone,
                address_line: newAddress.street,
                city: newAddress.city,
                is_default: newAddress.isDefault
            };

            if (newAddress.id) {
                const { error } = await supabase
                    .from('client_addresses')
                    .update(addressData)
                    .eq('id', newAddress.id);
                if (error) throw error;
            } else {
                const { error } = await supabase
                    .from('client_addresses')
                    .insert(addressData);
                if (error) throw error;
            }
            
            // Refresh local list
            const { data: addrData } = await supabase
                .from('client_addresses')
                .select('*')
                .eq('user_id', user?.id)
                .order('is_default', { ascending: false });
            
            if (addrData) {
                setAddresses(addrData.map(a => ({
                    id: a.id,
                    name: a.label,
                    recipient: a.full_name,
                    phone: a.phone,
                    city: a.city,
                    street: a.address_line,
                    isDefault: a.is_default
                })));
            }

            setShowAddressModal(false);
            setNewAddress({ id: '', name: '', recipient: '', phone: '', city: 'Dakar', street: '', isDefault: false });
            showSuccess(newAddress.id ? "Adresse modifiée !" : "Nouvelle adresse ajoutée !");
        } catch (err) {
            showError(err.message);
        } finally {
            setLoading(false);
        }
    };

    // Triggered by delete icon
    const confirmDeleteAddress = (address: Address) => {
        setAddressToDelete(address);
    };

    const handleDeleteAddress = async () => {
        if (!addressToDelete) return;
        setLoading(true);
        try {
            const { error } = await supabase
                .from('client_addresses')
                .delete()
                .eq('id', addressToDelete.id);
            
            if (error) throw error;

            setAddresses(prev => prev.filter(a => a.id !== addressToDelete.id));
            showSuccess("Adresse supprimée.");
            setAddressToDelete(null);
        } catch (err) {
            showError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const handleSetDefaultAddress = async (id: string) => {
        setLoading(true);
        try {
            const { error } = await supabase
                .from('client_addresses')
                .update({ is_default: true })
                .eq('id', id);
            
            if (error) throw error;

            setAddresses(prev => prev.map(a => ({ ...a, isDefault: a.id === id })));
            showSuccess("Adresse par défaut mise à jour.");
        } catch (err) {
            showError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const handleSavePrefs = async () => {
        setLoading(true);
        try {
            const { error } = await supabase.auth.updateUser({
                data: { preferences: notifPrefs }
            });
            if (error) throw error;
            showSuccess("Préférences sauvegardées.");
        } catch (err) {
            showError(err.message);
        } finally {
            setLoading(false);
        }
    };

    // --- Render Components ---

    const Tabs = () => (
        <div className="flex overflow-x-auto no-scrollbar md:flex-col gap-2 bg-white dark:bg-dark-lighter p-2 md:p-4 rounded-2xl border border-gray-100 dark:border-gray-700 h-fit md:w-64 md:sticky md:top-24">
            {[
                { id: 'profile', label: 'Profil Public', icon: <User size={18}/> },
                { id: 'addresses', label: 'Carnet d\'adresses', icon: <MapPin size={18}/> },
                { id: 'security', label: 'Sécurité', icon: <Lock size={18}/> },
                { id: 'preferences', label: 'Préférences', icon: <Settings size={18}/> }
            ].map(tab => (
                <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id as unknown)}
                    className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold transition whitespace-nowrap md:whitespace-normal ${activeTab === tab.id ? 'bg-primary text-white shadow-lg shadow-purple-200 dark:shadow-none' : 'text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800'}`}
                >
                    {tab.icon}
                    <span>{tab.label}</span>
                    {activeTab === tab.id && <ChevronRight size={16} className="ml-auto hidden md:block"/>}
                </button>
            ))}
        </div>
    );

    // --- RENDER DELETE CONFIRMATION PAGE ---
    if (activeTab === 'addresses' && addressToDelete) {
        return (
            <div className="animate-fade-in pb-20 max-w-6xl mx-auto">
                <button onClick={() => setAddressToDelete(null)} className="mb-6 flex items-center gap-2 text-gray-500 hover:text-primary transition font-bold text-sm">
                    <ArrowLeft size={18}/> Retour aux paramètres
                </button>
                
                <div className="max-w-md mx-auto bg-white dark:bg-dark-lighter p-8 rounded-3xl shadow-xl border border-gray-100 dark:border-gray-700 text-center">
                    <div className="w-20 h-20 bg-red-100 dark:bg-red-900/30 rounded-full flex items-center justify-center mx-auto mb-6 text-red-500">
                        <Trash2 size={40} />
                    </div>
                    
                    <h2 className="text-2xl font-bold dark:text-white mb-2">Supprimer l'adresse ?</h2>
                    <p className="text-gray-500 dark:text-gray-400 mb-6">
                        Êtes-vous sûr de vouloir supprimer cette adresse ? <br/>
                        <span className="font-bold text-gray-800 dark:text-gray-200">"{addressToDelete.name}"</span>
                    </p>

                    <div className="bg-gray-50 dark:bg-gray-800 p-4 rounded-2xl text-left mb-8 border border-gray-100 dark:border-gray-700">
                        <div className="flex items-start gap-3">
                            <MapPin className="text-gray-400 mt-1" size={20}/>
                            <div>
                                <p className="font-bold text-sm dark:text-white">{addressToDelete.recipient}</p>
                                <p className="text-xs text-gray-500">{addressToDelete.street}</p>
                                <p className="text-xs text-gray-500">{addressToDelete.city}</p>
                            </div>
                        </div>
                    </div>

                    <div className="flex gap-4">
                        <button 
                            onClick={() => setAddressToDelete(null)} 
                            className="flex-1 py-3 border border-gray-200 dark:border-gray-600 rounded-xl font-bold text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 transition"
                        >
                            Annuler
                        </button>
                        <button 
                            onClick={handleDeleteAddress} 
                            disabled={loading}
                            className="flex-1 py-3 bg-red-500 text-white rounded-xl font-bold hover:bg-red-600 transition shadow-lg shadow-red-200 flex items-center justify-center gap-2"
                        >
                            {loading ? <Loader size={18} className="animate-spin"/> : 'Supprimer'}
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="animate-fade-in pb-20 max-w-6xl mx-auto">
            <h1 className="text-2xl font-bold dark:text-white mb-6 md:mb-8 flex items-center gap-2">
                <Settings className="text-gray-400"/> Paramètres du Compte
            </h1>

            <div className="flex flex-col md:flex-row gap-6 md:gap-8">
                <Tabs />

                <div className="flex-1 min-w-0">
                    {/* Feedback Messages */}
                    {successMsg && (
                        <div className="mb-6 p-4 bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-300 rounded-xl flex items-center gap-3 border border-green-100 dark:border-green-900 animate-fade-in">
                            <Check className="shrink-0" size={20}/> {successMsg}
                        </div>
                    )}
                    {errorMsg && (
                        <div className="mb-6 p-4 bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-300 rounded-xl flex items-center gap-3 border border-red-100 dark:border-red-900 animate-fade-in">
                            <AlertCircle className="shrink-0" size={20}/> {errorMsg}
                        </div>
                    )}

                    {/* CONTENT: PROFILE */}
                    {activeTab === 'profile' && (
                        <div className="space-y-6">
                            <div className="bg-white dark:bg-dark-lighter p-6 md:p-8 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700">
                                <h2 className="text-xl font-bold dark:text-white mb-6">Informations Personnelles</h2>
                                
                                <div className="flex flex-col md:flex-row gap-8 items-start">
                                    {/* Avatar */}
                                    <div className="flex flex-col items-center gap-3 mx-auto md:mx-0">
                                        <div 
                                            className="relative w-32 h-32 rounded-full bg-gray-100 dark:bg-gray-800 border-4 border-white dark:border-gray-700 shadow-lg overflow-hidden group cursor-pointer"
                                            onClick={() => fileInputRef.current?.click()}
                                        >
                                            {profileData.avatar_url ? (
                                                <img src={profileData.avatar_url} className="w-full h-full object-cover" />
                                            ) : (
                                                <User className="w-full h-full p-8 text-gray-300" />
                                            )}
                                            {uploadingAvatar ? (
                                                <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                                                    <Loader className="animate-spin text-white" size={24}/>
                                                </div>
                                            ) : (
                                                <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition">
                                                    <Camera className="text-white" size={24}/>
                                                </div>
                                            )}
                                        </div>
                                        <input 
                                            type="file" 
                                            ref={fileInputRef} 
                                            className="hidden" 
                                            accept="image/*"
                                            onChange={handleAvatarUpload}
                                        />
                                        <p className="text-xs text-gray-500 cursor-pointer hover:text-primary" onClick={() => fileInputRef.current?.click()}>
                                            Changer la photo
                                        </p>
                                    </div>

                                    {/* Form */}
                                    <form onSubmit={handleUpdateProfile} className="flex-1 w-full space-y-5">
                                        <div className="grid md:grid-cols-2 gap-5">
                                            <div>
                                                <label className="block text-xs font-bold text-gray-500 uppercase mb-2">Nom Complet</label>
                                                <input 
                                                    type="text" 
                                                    value={profileData.full_name} 
                                                    onChange={e => setProfileData({...profileData, full_name: e.target.value})}
                                                    className="w-full border dark:border-gray-600 bg-gray-50 dark:bg-gray-800 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-primary dark:text-white"
                                                />
                                            </div>
                                            <div>
                                                <label className="block text-xs font-bold text-gray-500 uppercase mb-2">Téléphone</label>
                                                <input 
                                                    type="tel" 
                                                    value={profileData.phone} 
                                                    onChange={e => setProfileData({...profileData, phone: e.target.value})}
                                                    className="w-full border dark:border-gray-600 bg-gray-50 dark:bg-gray-800 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-primary dark:text-white"
                                                />
                                            </div>
                                        </div>
                                        <div>
                                            <label className="block text-xs font-bold text-gray-500 uppercase mb-2">Email</label>
                                            <div className="relative">
                                                <Mail className="absolute left-4 top-3.5 text-gray-400" size={18}/>
                                                <input 
                                                    type="email" 
                                                    value={profileData.email} 
                                                    disabled 
                                                    className="w-full border dark:border-gray-600 bg-gray-100 dark:bg-gray-900 rounded-xl pl-12 pr-4 py-3 text-gray-500 cursor-not-allowed"
                                                />
                                            </div>
                                            <p className="text-xs text-gray-400 mt-1 flex items-center gap-1"><AlertCircle size={10}/> L'adresse email ne peut pas être modifiée.</p>
                                        </div>

                                        <div className="pt-4 border-t border-gray-100 dark:border-gray-700 flex justify-end">
                                            <button 
                                                type="submit" 
                                                disabled={loading}
                                                className="bg-primary text-white px-8 py-3 rounded-xl font-bold shadow-lg hover:bg-purple-700 transition flex items-center gap-2 disabled:opacity-70"
                                            >
                                                {loading ? <Loader className="animate-spin" size={18}/> : <Save size={18}/>} Enregistrer
                                            </button>
                                        </div>
                                    </form>
                                </div>
                            </div>

                            {/* Section Comptes liés (Réseaux Sociaux) */}
                            <div className="bg-white dark:bg-dark-lighter p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700">
                                <h3 className="font-bold text-lg dark:text-white mb-4">Comptes liés</h3>
                                <div className="space-y-3">
                                    {/* Google */}
                                    <div className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-800 rounded-xl border border-gray-100 dark:border-gray-700">
                                        <div className="flex items-center gap-3">
                                            <div className="bg-white p-2 rounded-full shadow-sm">
                                                <img src="https://www.svgrepo.com/show/475656/google-color.svg" className="w-5 h-5" alt="Google"/>
                                            </div>
                                            <div>
                                                <p className="font-bold text-sm dark:text-white">Google</p>
                                                <p className="text-xs text-gray-500">{(user as unknown)?.app_metadata?.providers?.includes('google') ? 'Connecté' : 'Non connecté'}</p>
                                            </div>
                                        </div>
                                        <button className={`text-xs font-bold px-3 py-1.5 rounded-lg border transition ${(user as unknown)?.app_metadata?.providers?.includes('google') ? 'border-red-200 text-red-500 hover:bg-red-50' : 'border-gray-200 text-gray-600 hover:bg-gray-100'}`}>
                                            {(user as unknown)?.app_metadata?.providers?.includes('google') ? 'Dissocier' : 'Lier'}
                                        </button>
                                    </div>
                                    
                                    {/* Facebook (Mocké car dépend de la config Supabase réelle) */}
                                    <div className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-800 rounded-xl border border-gray-100 dark:border-gray-700">
                                        <div className="flex items-center gap-3">
                                            <div className="bg-blue-600 p-2 rounded-full text-white"><Facebook size={20}/></div>
                                            <div>
                                                <p className="font-bold text-sm dark:text-white">Facebook</p>
                                                <p className="text-xs text-gray-500">Non connecté</p>
                                            </div>
                                        </div>
                                        <button className="text-xs font-bold px-3 py-1.5 rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-100 transition">
                                            Lier
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* CONTENT: ADDRESSES */}
                    {activeTab === 'addresses' && (
                        <div className="space-y-6">
                            <div className="flex justify-between items-center bg-white dark:bg-dark-lighter p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700">
                                <h2 className="text-xl font-bold dark:text-white">Mes Adresses ({addresses.length})</h2>
                                <button 
                                    onClick={() => openAddressModal()}
                                    className="bg-gray-900 dark:bg-white text-white dark:text-black px-4 py-2 rounded-xl font-bold text-sm hover:opacity-90 transition flex items-center gap-2"
                                >
                                    <Plus size={16}/> Ajouter
                                </button>
                            </div>

                            <div className="grid md:grid-cols-2 gap-4">
                                {addresses.map(addr => (
                                    <div key={addr.id} className={`p-5 rounded-2xl border-2 transition relative group ${addr.isDefault ? 'bg-white dark:bg-dark-lighter border-primary shadow-md' : 'bg-gray-50 dark:bg-gray-800/50 border-transparent hover:bg-white dark:hover:bg-dark-lighter hover:border-gray-200 hover:shadow-sm'}`}>
                                        <div className="flex justify-between items-start mb-3">
                                            <div className="flex items-center gap-2">
                                                <div className={`p-2 rounded-lg ${addr.isDefault ? 'bg-primary text-white' : 'bg-gray-200 dark:bg-gray-700 text-gray-500'}`}>
                                                    <MapPin size={18}/>
                                                </div>
                                                <span className="font-bold text-gray-900 dark:text-white">{addr.name}</span>
                                            </div>
                                            {addr.isDefault && <span className="text-[10px] font-bold uppercase bg-primary/10 text-primary px-2 py-1 rounded">Par défaut</span>}
                                        </div>
                                        
                                        <div className="space-y-1 text-sm text-gray-600 dark:text-gray-300 mb-4">
                                            <p className="font-medium text-gray-900 dark:text-white">{addr.recipient}</p>
                                            <p>{addr.street}</p>
                                            <p>{addr.city}</p>
                                            <p className="flex items-center gap-1 mt-2 text-gray-500"><Phone size={12}/> {addr.phone}</p>
                                        </div>

                                        <div className="pt-3 border-t border-gray-100 dark:border-gray-700 flex justify-between items-center opacity-60 group-hover:opacity-100 transition">
                                            {!addr.isDefault && (
                                                <button onClick={() => handleSetDefaultAddress(addr.id)} className="text-xs font-bold text-primary hover:underline">Définir par défaut</button>
                                            )}
                                            
                                            <div className="flex gap-2 ml-auto">
                                                <button onClick={() => openAddressModal(addr)} className="text-gray-400 hover:text-blue-500 p-1 rounded hover:bg-blue-50 transition" title="Modifier">
                                                    <Edit3 size={16}/>
                                                </button>
                                                <button onClick={() => confirmDeleteAddress(addr)} className="text-red-400 hover:text-red-600 p-1 rounded hover:bg-red-50 transition" title="Supprimer">
                                                    <Trash2 size={16}/>
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                                {addresses.length === 0 && (
                                    <div className="col-span-full py-12 text-center text-gray-400 bg-white dark:bg-dark-lighter rounded-2xl border border-dashed border-gray-200 dark:border-gray-700">
                                        <MapPin size={32} className="mx-auto mb-2 opacity-50"/>
                                        <p>Aucune adresse enregistrée.</p>
                                    </div>
                                )}
                            </div>

                            {/* Modal Ajout/Edit Adresse */}
                            {showAddressModal && (
                                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
                                    <div className="bg-white dark:bg-dark-lighter w-full max-w-md rounded-2xl shadow-2xl p-6">
                                        <h3 className="font-bold text-lg mb-4 dark:text-white">{newAddress.id ? "Modifier l'adresse" : "Nouvelle adresse"}</h3>
                                        <div className="space-y-4">
                                            <div className="grid grid-cols-2 gap-4">
                                                <input placeholder="Nom (Maison...)" value={newAddress.name} onChange={e => setNewAddress({...newAddress, name: e.target.value})} className="w-full border dark:border-gray-600 rounded-xl p-3 bg-gray-50 dark:bg-dark dark:text-white text-sm"/>
                                                <input placeholder="Destinataire" value={newAddress.recipient} onChange={e => setNewAddress({...newAddress, recipient: e.target.value})} className="w-full border dark:border-gray-600 rounded-xl p-3 bg-gray-50 dark:bg-dark dark:text-white text-sm"/>
                                            </div>
                                            <input placeholder="Téléphone" value={newAddress.phone} onChange={e => setNewAddress({...newAddress, phone: e.target.value})} className="w-full border dark:border-gray-600 rounded-xl p-3 bg-gray-50 dark:bg-dark dark:text-white text-sm"/>
                                            <div className="grid grid-cols-3 gap-4">
                                                <select value={newAddress.city} onChange={e => setNewAddress({...newAddress, city: e.target.value})} className="col-span-1 w-full border dark:border-gray-600 rounded-xl p-3 bg-gray-50 dark:bg-dark dark:text-white text-sm cursor-pointer">
                                                    <option>Dakar</option>
                                                    <option>Thiès</option>
                                                    <option>Saint-Louis</option>
                                                    <option>Touba</option>
                                                    <option>Ziguinchor</option>
                                                    <option>Kaolack</option>
                                                    <option>Mbour</option>
                                                    <option>Autre</option>
                                                </select>
                                                <input placeholder="Quartier, Rue, Porte" value={newAddress.street} onChange={e => setNewAddress({...newAddress, street: e.target.value})} className="col-span-2 w-full border dark:border-gray-600 rounded-xl p-3 bg-gray-50 dark:bg-dark dark:text-white text-sm"/>
                                            </div>
                                            <label className="flex items-center gap-2 cursor-pointer pt-2">
                                                <input type="checkbox" checked={newAddress.isDefault} onChange={e => setNewAddress({...newAddress, isDefault: e.target.checked})} className="rounded text-primary focus:ring-primary w-4 h-4"/>
                                                <span className="text-sm text-gray-600 dark:text-gray-300">Définir comme adresse par défaut</span>
                                            </label>
                                        </div>
                                        <div className="flex justify-end gap-3 mt-6">
                                            <button onClick={() => setShowAddressModal(false)} className="px-4 py-2 text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg font-bold text-sm transition">Annuler</button>
                                            <button onClick={handleSaveAddress} disabled={loading} className="bg-primary text-white px-6 py-2 rounded-lg font-bold text-sm hover:bg-purple-700 transition">
                                                {loading ? <Loader className="animate-spin" size={16}/> : (newAddress.id ? 'Modifier' : 'Ajouter')}
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>
                    )}

                    {/* CONTENT: SECURITY */}
                    {activeTab === 'security' && (
                        <div className="bg-white dark:bg-dark-lighter p-6 md:p-8 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700">
                            <h2 className="text-xl font-bold dark:text-white mb-6">Sécurité du compte</h2>
                            
                            <div className="max-w-lg">
                                <h3 className="text-sm font-bold text-gray-500 uppercase mb-4 flex items-center gap-2"><Lock size={16}/> Changer le mot de passe</h3>
                                <form onSubmit={handleUpdatePassword} className="space-y-4">
                                    <input 
                                        type="password" 
                                        placeholder="Nouveau mot de passe" 
                                        value={passwords.new}
                                        onChange={e => setPasswords({...passwords, new: e.target.value})}
                                        className="w-full border dark:border-gray-600 bg-gray-50 dark:bg-gray-800 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-primary dark:text-white"
                                    />
                                    <input 
                                        type="password" 
                                        placeholder="Confirmer le nouveau mot de passe" 
                                        value={passwords.confirm}
                                        onChange={e => setPasswords({...passwords, confirm: e.target.value})}
                                        className="w-full border dark:border-gray-600 bg-gray-50 dark:bg-gray-800 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-primary dark:text-white"
                                    />
                                    <div className="flex justify-end pt-2">
                                        <button 
                                            type="submit" 
                                            disabled={loading || !passwords.new}
                                            className="bg-gray-900 dark:bg-white dark:text-black text-white px-6 py-3 rounded-xl font-bold hover:bg-black dark:hover:bg-gray-200 transition disabled:opacity-50"
                                        >
                                            {loading ? <Loader className="animate-spin" size={18}/> : 'Mettre à jour'}
                                        </button>
                                    </div>
                                </form>
                            </div>

                            <hr className="my-8 border-gray-100 dark:border-gray-700"/>

                            <div className="flex items-center justify-between p-4 bg-blue-50 dark:bg-blue-900/20 rounded-xl border border-blue-100 dark:border-blue-900">
                                <div className="flex items-center gap-3">
                                    <div className="bg-blue-100 text-blue-600 p-2 rounded-lg"><Shield size={20}/></div>
                                    <div>
                                        <p className="font-bold text-gray-900 dark:text-white">Authentification à deux facteurs (2FA)</p>
                                        <p className="text-xs text-gray-500 dark:text-gray-400">Ajoutez une couche de sécurité supplémentaire.</p>
                                    </div>
                                </div>
                                <button className="text-xs font-bold bg-white dark:bg-dark text-gray-600 dark:text-gray-300 px-3 py-1.5 rounded-lg border border-gray-200 dark:border-gray-600 hover:bg-gray-50 transition cursor-not-allowed opacity-60" title="Bientôt disponible">Configurer</button>
                            </div>
                        </div>
                    )}

                    {/* CONTENT: PREFERENCES */}
                    {activeTab === 'preferences' && (
                        <div className="space-y-6">
                            <div className="bg-white dark:bg-dark-lighter p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700">
                                <h2 className="text-xl font-bold dark:text-white mb-6">Apparence & Langue</h2>
                                <div className="grid md:grid-cols-2 gap-6">
                                    <div>
                                        <label className="text-xs font-bold text-gray-500 uppercase mb-3 block">Thème</label>
                                        <div className="flex gap-3">
                                            <button 
                                                onClick={() => theme === 'dark' && toggleTheme()}
                                                className={`flex-1 p-3 rounded-xl border-2 flex items-center justify-center gap-2 font-bold text-sm transition ${theme === 'light' ? 'border-primary bg-purple-50 text-primary' : 'border-gray-200 text-gray-500 hover:border-gray-300'}`}
                                            >
                                                <Sun size={18}/> Clair
                                            </button>
                                            <button 
                                                onClick={() => theme === 'light' && toggleTheme()}
                                                className={`flex-1 p-3 rounded-xl border-2 flex items-center justify-center gap-2 font-bold text-sm transition ${theme === 'dark' ? 'border-primary bg-purple-900/20 text-primary' : 'border-gray-200 text-gray-500 hover:border-gray-300'}`}
                                            >
                                                <Moon size={18}/> Sombre
                                            </button>
                                        </div>
                                    </div>
                                    <div>
                                        <label className="text-xs font-bold text-gray-500 uppercase mb-3 block">Langue</label>
                                        <div className="relative">
                                            <Globe className="absolute left-4 top-3.5 text-gray-400" size={18}/>
                                            <select 
                                                value={lang} 
                                                onChange={(e) => setLang(e.target.value as unknown)}
                                                className="w-full border dark:border-gray-600 bg-gray-50 dark:bg-gray-800 rounded-xl pl-12 pr-4 py-3 outline-none focus:ring-2 focus:ring-primary dark:text-white cursor-pointer font-bold appearance-none"
                                            >
                                                <option value="fr">Français (FCFA)</option>
                                                <option value="en">English (FCFA)</option>
                                            </select>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="bg-white dark:bg-dark-lighter p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700">
                                <div className="flex justify-between items-center mb-6">
                                    <h2 className="text-xl font-bold dark:text-white">Notifications</h2>
                                    <button onClick={handleSavePrefs} disabled={loading} className="text-sm font-bold text-primary hover:underline disabled:opacity-50">Sauvegarder</button>
                                </div>
                                <div className="space-y-4">
                                    <div className="flex items-center justify-between p-3 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-800 transition">
                                        <div className="flex items-center gap-3">
                                            <div className="bg-blue-100 text-blue-600 p-2 rounded-lg"><Mail size={18}/></div>
                                            <div>
                                                <p className="font-bold text-sm text-gray-900 dark:text-white">Emails de commande</p>
                                                <p className="text-xs text-gray-500">Recevoir une confirmation par email.</p>
                                            </div>
                                        </div>
                                        <label className="relative inline-flex items-center cursor-pointer">
                                            <input type="checkbox" checked={notifPrefs.email_orders} onChange={e => setNotifPrefs({...notifPrefs, email_orders: e.target.checked})} className="sr-only peer" />
                                            <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary"></div>
                                        </label>
                                    </div>
                                    <div className="flex items-center justify-between p-3 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-800 transition">
                                        <div className="flex items-center gap-3">
                                            <div className="bg-orange-100 text-orange-600 p-2 rounded-lg"><Bell size={18}/></div>
                                            <div>
                                                <p className="font-bold text-sm text-gray-900 dark:text-white">Promotions et offres</p>
                                                <p className="text-xs text-gray-500">Soyez notifié des ventes flash.</p>
                                            </div>
                                        </div>
                                        <label className="relative inline-flex items-center cursor-pointer">
                                            <input type="checkbox" checked={notifPrefs.email_promos} onChange={e => setNotifPrefs({...notifPrefs, email_promos: e.target.checked})} className="sr-only peer" />
                                            <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary"></div>
                                        </label>
                                    </div>
                                    <div className="flex items-center justify-between p-3 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-800 transition">
                                        <div className="flex items-center gap-3">
                                            <div className="bg-green-100 text-green-600 p-2 rounded-lg"><Phone size={18}/></div>
                                            <div>
                                                <p className="font-bold text-sm text-gray-900 dark:text-white">SMS de livraison</p>
                                                <p className="text-xs text-gray-500">Mises à jour de livraison par SMS.</p>
                                            </div>
                                        </div>
                                        <label className="relative inline-flex items-center cursor-pointer">
                                            <input type="checkbox" checked={notifPrefs.sms_delivery} onChange={e => setNotifPrefs({...notifPrefs, sms_delivery: e.target.checked})} className="sr-only peer" />
                                            <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary"></div>
                                        </label>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};
