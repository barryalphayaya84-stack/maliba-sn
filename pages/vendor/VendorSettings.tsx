
import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { 
  Store, Save, Loader, X, Camera, ImageIcon, 
  MapPin, Phone, Mail, ShieldCheck, AlertCircle, CheckCircle, 
  FileText, RefreshCw, Truck, BadgeCheck, Palette, CreditCard, 
  Clock, Shield, ChevronRight, User, Building2, FileCheck, 
  Upload, Smartphone, Globe, MessageSquare, Bell, Zap, Settings,
  Eye, Layout, FileBarChart, Receipt, Trash2, Briefcase,
  MessageCircle, Info, ExternalLink,
  ArrowRight, Package, Heart, CreditCard as IdCard, ImagePlus, Plus,
  Lock, Database, Key, Users, Copy, ToggleLeft, ToggleRight
} from 'lucide-react';
import { supabase } from '../../lib/supabaseClient';
import { useAuth } from '../../contexts/AuthContext';
import { Category } from '../../types';
import { validateImage, compressAndConvertToWebP } from '../../utils/imageHelper';

export const VendorSettings: React.FC = () => {
    const { user, refreshSession } = useAuth();
    const [loading, setLoading] = useState(true);
    const [categories, setCategories] = useState<Category[]>([]);
    const [saving, setSaving] = useState(false);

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
    const [activeTab, setActiveTab] = useState('general'); 
    const [shop, setShop] = useState<any>(null);
    const [successMsg, setSuccessMsg] = useState<string | null>(null);
    const [errorMsg, setErrorMsg] = useState<string | null>(null);

    // --- 1. GENERAL INFO ---
    const [formData, setFormData] = useState({
        name: '',
        description: '',
        email: '',
        phone: '',
        address: '', // Adresse physique
        color: '#0000FF',
        logo: '',
        banner: '',
        category: '',
        region: '',
        facebook: '',
        instagram: '',
        tiktok: '',
        website: '',
        shipping_policy: '',
        return_policy: ''
    });

    // --- 2. HORAIRES ---
    const [hours, setHours] = useState<Record<string, { open: boolean, from: string, to: string }>>({
        Lundi: { open: true, from: '09:00', to: '18:00' },
        Mardi: { open: true, from: '09:00', to: '18:00' },
        Mercredi: { open: true, from: '09:00', to: '18:00' },
        Jeudi: { open: true, from: '09:00', to: '18:00' },
        Vendredi: { open: true, from: '09:00', to: '18:00' },
        Samedi: { open: true, from: '10:00', to: '17:00' },
        Dimanche: { open: false, from: '00:00', to: '00:00' },
    });
    const [exceptionalClosures, setExceptionalClosures] = useState<{date: string, reason: string}[]>([]);
    const [newClosure, setNewClosure] = useState({ date: '', reason: '' });

    // --- 3. PAIEMENTS & RETRAITS ---
    const [paymentAccounts, setPaymentAccounts] = useState<unknown[]>([]); // Pour recevoir l'argent (Retraits)
    const [newAccount, setNewAccount] = useState({ type: 'wave', number: '', name: '' });
    // Configuration des paiements acceptés (Clients)
    const [paymentConfig, setPaymentConfig] = useState({
        accept_cash: true,
        accept_mobile_money: false, // Désactivé par défaut (API non dispo)
        accept_card: false,
        online_payment_enabled: false
    });

    // --- 4. LIVRAISON ---
    const [deliveryConfig, setDeliveryConfig] = useState({
        dakarPrice: 1500,
        regionPrice: 3000,
        freeThreshold: 0,
        allowPickup: true,
        zones: [] as {name: string, price: number}[]
    });
    const [newZone, setNewZone] = useState({ name: '', price: 0 });

    // --- 5. TAXES & FACTURATION ---
    const [taxConfig, setTaxConfig] = useState({
        vat_rate: 18,
        vat_number: '',
        auto_invoice: false,
        invoice_prefix: 'INV-',
        invoice_footer: 'Merci de votre confiance.'
    });

    // --- 6. NOTIFICATIONS ---
    const [notificationConfig, setNotificationConfig] = useState({
        client_order_confirmation: true,
        client_shipping_update: true,
        vendor_new_order_email: true,
        vendor_new_order_sms: false,
        vendor_low_stock: true
    });

    // --- 7. SÉCURITÉ & AVANCÉ ---
    const [securityData, setSecurityData] = useState({
        password_current: '',
        password_new: '',
        password_confirm: ''
    });
    const [advancedConfig, setAdvancedConfig] = useState({
        api_key: '',
        webhook_url: '',
        erp_integration: false
    });

    // --- KYC STATE ---
    const [kycData, setKycData] = useState({
        docType: 'cni',
        docFront: '',
        docBack: '',
        docSelfie: '',
    });
    const [kycStatus, setKycStatus] = useState<'none' | 'pending' | 'approved' | 'rejected'>('none');

    // Refs
    const logoInputRef = useRef<HTMLInputElement>(null);
    const bannerInputRef = useRef<HTMLInputElement>(null);
    const docFrontRef = useRef<HTMLInputElement>(null);
    const docBackRef = useRef<HTMLInputElement>(null);
    const docSelfieRef = useRef<HTMLInputElement>(null);

    // FETCH DATA
    useEffect(() => {
        setShop(null);
        setFormData({
            name: '', description: '', phone: '', email: '', address: '', logo: '', cover_image: '', return_policy: '', terms_of_service: ''
        });
        setKycStatus('none');
        if (user) fetchShopData();
    }, [user]);

    const fetchShopData = async () => {
        setLoading(true);
        try {
            const { data: shopData } = await supabase
                .from('shops')
                .select('*')
                .eq('owner_id', user!.id)
                .maybeSingle();

            if (shopData) {
                setShop(shopData);
                const s = shopData.settings || {}; // Source de vérité pour les configs complexes

                setFormData({
                    name: shopData.name || '',
                    description: shopData.description || '',
                    email: shopData.email || user?.email || '',
                    phone: shopData.phone || '',
                    address: s.physical_address || '', // Depuis settings JSONB
                    color: shopData.trust_badge_color || '#0000FF',
                    logo: shopData.logo || '',
                    banner: shopData.banner || '',
                    category: shopData.category || '',
                    region: shopData.region || '',
                    facebook: shopData.socials?.facebook || '',
                    instagram: shopData.socials?.instagram || '',
                    tiktok: shopData.socials?.tiktok || '',
                    website: shopData.socials?.website || '',
                    shipping_policy: shopData.policy_shipping || '',
                    return_policy: shopData.policy_return || '',
                });

                // Load Settings from JSONB
                if (s.opening_hours) setHours(s.opening_hours);
                if (s.exceptional_closures) setExceptionalClosures(s.exceptional_closures);
                if (s.delivery) setDeliveryConfig({...deliveryConfig, ...s.delivery});
                if (s.withdrawal_accounts) setPaymentAccounts(s.withdrawal_accounts);
                if (s.payment_config) setPaymentConfig({...paymentConfig, ...s.payment_config});
                if (s.tax_config) setTaxConfig({...taxConfig, ...s.tax_config});
                if (s.notification_config) setNotificationConfig({...notificationConfig, ...s.notification_config});
                if (s.advanced_config) setAdvancedConfig({...advancedConfig, ...s.advanced_config});

                // KYC Check
                const { data: kycRes } = await supabase.from('verification_requests').select('*').eq('shop_id', shopData.id).order('submitted_at', { ascending: false }).limit(1).maybeSingle();
                if (kycRes) {
                    setKycStatus(kycRes.status);
                    setKycData(prev => ({ ...prev, docType: kycRes.doc_type || 'cni', docFront: kycRes.doc_front || '', docBack: kycRes.doc_back || '', docSelfie: kycRes.doc_selfie || '' }));
                }
            }
        } catch (err) {
            setErrorMsg(err.message);
        } finally {
            setLoading(false);
        }
    };

    // HANDLERS
    const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>, field: string) => {
        if (!e.target.files || e.target.files.length === 0 || !user) return;
        setSaving(true);
        setErrorMsg(null);
        const file = e.target.files[0];

        const { isValid, error } = validateImage(file);
        if (!isValid) {
            setErrorMsg(error || "Fichier invalide.");
            setSaving(false);
            return;
        }

        try {
            const webpFile = await compressAndConvertToWebP(file);
            let bucketName = 'products'; 
            let filePath = '';

            if (field === 'logo' || field === 'banner') {
                bucketName = 'shops';
                filePath = `${user.id}/${field}.webp`;
            } 
            else if (['docFront', 'docBack', 'docSelfie'].includes(field)) {
                bucketName = 'kyc';
                filePath = `${user.id}/${field}.webp`;
            } 
            else {
                 filePath = `${user.id}/${field}.webp`;
            }

            const { error: uploadError } = await supabase.storage.from(bucketName).upload(filePath, webpFile, { upsert: true });
            
            if (uploadError) {
                throw uploadError;
            }

            let finalUrl = '';
            if (bucketName === 'kyc') {
                const { data: signed } = await supabase.storage.from(bucketName).createSignedUrl(filePath, 3600);
                finalUrl = signed?.signedUrl || '';
            } else {
                const { data } = supabase.storage.from(bucketName).getPublicUrl(filePath);
                finalUrl = data.publicUrl;
            }

            if (field === 'logo' || field === 'banner') {
                setFormData(prev => ({ ...prev, [field]: finalUrl }));
            } else {
                setKycData(prev => ({ ...prev, [field]: finalUrl }));
            }
            
            showSuccess("Fichier chargé !");
        } catch (err: any) {
            setErrorMsg("Erreur de chargement: " + err.message);
        } finally {
            setSaving(false);
        }
    };

    const handleSave = async () => {
        setSaving(true);
        setErrorMsg(null);
        try {
            const { error } = await supabase
                .from('shops')
                .upsert({ 
                    id: shop?.id || undefined,
                    owner_id: user!.id,
                    name: formData.name || 'Ma Boutique', 
                    description: formData.description,
                    email: formData.email,
                    phone: formData.phone,
                    trust_badge_color: formData.color,
                    logo: formData.logo,
                    banner: formData.banner,
                    region: formData.region || 'Dakar',
                    category: formData.category || 'Mode & Vêtements',
                    socials: { facebook: formData.facebook, instagram: formData.instagram, tiktok: formData.tiktok, website: formData.website },
                    policy_shipping: formData.shipping_policy,
                    policy_return: formData.return_policy,
                    settings: {
                        ...(shop?.settings || {}),
                        physical_address: formData.address,
                        opening_hours: hours,
                        exceptional_closures: exceptionalClosures,
                        delivery: deliveryConfig,
                        withdrawal_accounts: paymentAccounts,
                        payment_config: paymentConfig,
                        tax_config: taxConfig,
                        notification_config: notificationConfig,
                        advanced_config: advancedConfig
                    },
                    status: shop?.status || 'pending',
                    setup_complete: true
                }, { onConflict: 'owner_id' });
            
            if (error) throw error;
            showSuccess("Paramètres sauvegardés avec succès !");
            await fetchShopData();
            refreshSession();
        } catch (err) {
            setErrorMsg(err.message);
        } finally {
            setSaving(false);
        }
    };

    const handlePasswordChange = async (e: React.FormEvent) => {
        e.preventDefault();
        if (securityData.password_new !== securityData.password_confirm) return setErrorMsg("Les mots de passe ne correspondent pas.");
        if (securityData.password_new.length < 6) return setErrorMsg("Mot de passe trop court.");
        
        setSaving(true);
        try {
            const { error } = await supabase.auth.updateUser({ password: securityData.password_new });
            if (error) throw error;
            showSuccess("Mot de passe mis à jour !");
            setSecurityData({ password_current: '', password_new: '', password_confirm: '' });
        } catch (err) {
            setErrorMsg(err.message);
        } finally {
            setSaving(false);
        }
    };

    const handleToggleSoftDelete = async () => {
        if (!shop || !user) return;
        const isCurrentlyDeleted = !!shop.deleted_at;
        
        const confirmMsg = isCurrentlyDeleted 
            ? "Êtes-vous sûr de vouloir réactiver votre boutique ?" 
            : "Êtes-vous sûr de vouloir désactiver temporairement votre boutique ? Vos produits ne seront plus visibles par le public.";
            
        if (!window.confirm(confirmMsg)) return;
        
        setSaving(true);
        setErrorMsg(null);
        try {
            const nextDeletedAt = isCurrentlyDeleted ? null : new Date().toISOString();
            const nextStatus = isCurrentlyDeleted ? 'active' : 'deleted';
            
            const { error } = await supabase
                .from('shops')
                .update({ 
                    deleted_at: nextDeletedAt,
                    status: nextStatus
                })
                .eq('owner_id', user.id);
                
            if (error) throw error;
            
            showSuccess(isCurrentlyDeleted 
                ? "Boutique réactivée avec succès !" 
                : "Boutique désactivée avec succès."
            );
            await fetchShopData();
        } catch (err: any) {
            setErrorMsg(err.message);
        } finally {
            setSaving(false);
        }
    };

    const handleGenerateApiKey = () => {
        const newKey = 'sk_live_' + Math.random().toString(36).substr(2, 9) + Math.random().toString(36).substr(2, 9);
        setAdvancedConfig(prev => ({ ...prev, api_key: newKey }));
    };

    const handleAddAccount = () => {
        if(!newAccount.number || !newAccount.name) return setErrorMsg("Veuillez remplir les infos du compte.");
        setPaymentAccounts([...paymentAccounts, { ...newAccount, id: Date.now().toString() }]);
        setNewAccount({ type: 'wave', number: '', name: '' });
    };
    
    const handleKycSubmit = async () => {
        if (!kycData.docFront || !kycData.docSelfie) {
            setErrorMsg("Veuillez fournir au moins le recto de la pièce et un selfie.");
            return;
        }
        setSaving(true);
        try {
            const { error } = await supabase.from('verification_requests').insert([{
                seller_id: user?.id,
                shop_id: shop.id,
                doc_type: kycData.docType,
                doc_front: kycData.docFront, 
                doc_back: kycData.docBack,
                doc_selfie: kycData.docSelfie,
                status: 'pending',
                submitted_at: new Date().toISOString()
            }]);
            
            if (error) throw error;
            setKycStatus('pending');
            showSuccess("Dossier envoyé ! Nos équipes vont l'analyser.");
        } catch (err) {
            setErrorMsg(err.message);
        } finally {
            setSaving(false);
        }
    };

    const showSuccess = (msg: string) => { setSuccessMsg(msg); setTimeout(() => setSuccessMsg(null), 3000); };

    // --- MENU STRUCTURE ---
    const menuItems = [
        { id: 'general', label: 'Général & Infos', icon: <Store size={18}/>, color: 'text-purple-500' },
        { id: 'hours', label: 'Horaires & Jours', icon: <Clock size={18}/>, color: 'text-orange-500' },
        { id: 'payments', label: 'Paiements', icon: <CreditCard size={18}/>, color: 'text-green-500' },
        { id: 'delivery', label: 'Livraison', icon: <Truck size={18}/>, color: 'text-blue-400' },
        { id: 'billing', label: 'Taxes & Factures', icon: <Receipt size={18}/>, color: 'text-gray-500' },
        { id: 'notifications', label: 'Notifications', icon: <Bell size={18}/>, color: 'text-red-500' },
        { id: 'security', label: 'Sécurité & Accès', icon: <Lock size={18}/>, color: 'text-indigo-500' },
        { id: 'advanced', label: 'Avancé & API', icon: <Database size={18}/>, color: 'text-cyan-500' },
        { id: 'kyc', label: 'Certification Maliba', icon: <ShieldCheck size={18}/>, color: 'text-blue-600' },
    ];

    if (loading) return <div className="p-20 text-center"><Loader className="animate-spin mx-auto text-primary" size={48}/></div>;

    return (
        <div className="max-w-[1600px] mx-auto pb-32 animate-fade-in px-4 pt-4">
            {/* HEADER */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-10 gap-4">
                <div>
                    <h1 className="text-3xl font-black text-gray-900 dark:text-white uppercase italic tracking-tighter">Paramètres Boutique</h1>
                    <p className="text-sm text-gray-500 font-medium">Configurez votre activité de A à Z.</p>
                </div>
                <button onClick={handleSave} disabled={saving} className="bg-[#8c52ff] text-white px-8 py-3.5 rounded-2xl font-black uppercase text-xs tracking-widest shadow-xl hover:brightness-110 transition-all flex items-center gap-3 active:scale-95">
                    {saving ? <Loader className="animate-spin" size={18}/> : <Save size={18}/>} Sauvegarder
                </button>
            </div>

            <div className="flex flex-col xl:grid xl:grid-cols-12 gap-8 items-start">
                
                {/* SIDEBAR NAVIGATION */}
                <div className="w-full xl:col-span-3">
                    <div className="bg-white dark:bg-dark-lighter rounded-[2.5rem] p-4 shadow-sm border border-gray-100 dark:border-gray-800 sticky top-4">
                        <div className="space-y-1">
                            {menuItems.map(item => (
                                <button key={item.id} onClick={() => setActiveTab(item.id)} className={`w-full flex items-center gap-4 px-6 py-4 rounded-2xl text-sm font-bold transition-all ${activeTab === item.id ? 'bg-[#8c52ff] text-white shadow-xl shadow-purple-200' : 'text-gray-500 hover:bg-gray-50 dark:hover:bg-white/5'}`}>
                                    <span className={activeTab === item.id ? 'text-white' : item.color}>{item.icon}</span>
                                    <span className="flex-1 text-left">{item.label}</span>
                                </button>
                            ))}
                        </div>
                    </div>
                </div>

                {/* CONTENT AREA */}
                <div className="w-full xl:col-span-9">
                    <div className="bg-white dark:bg-dark-lighter rounded-[2.5rem] p-8 md:p-10 shadow-sm border border-gray-100 dark:border-gray-800 min-h-[600px]">
                        
                        {successMsg && <div className="mb-8 p-4 bg-green-50 text-green-700 rounded-2xl flex items-center gap-3 border border-green-100 font-bold animate-fade-in text-xs"><CheckCircle size={18}/> {successMsg}</div>}
                        {errorMsg && <div className="mb-8 p-4 bg-red-50 text-red-700 rounded-2xl flex items-center gap-3 border border-red-100 font-bold animate-fade-in text-xs"><AlertCircle size={18}/> {errorMsg}</div>}

                        {/* --- 1. GENERAL INFO --- */}
                        {activeTab === 'general' && (
                            <div className="space-y-8 animate-fade-in">
                                <h2 className="text-xl font-black dark:text-white uppercase italic tracking-tighter">Identité & Coordonnées</h2>
                                
                                <div className="grid md:grid-cols-2 gap-8">
                                    <div className="space-y-4">
                                        <div onClick={() => bannerInputRef.current?.click()} className="w-full h-40 bg-gray-50 dark:bg-gray-800 rounded-3xl border-2 border-dashed border-gray-200 cursor-pointer relative overflow-hidden group">
                                            {formData.banner ? <img src={formData.banner} className="w-full h-full object-cover" /> : <div className="flex flex-col items-center justify-center h-full text-gray-300 gap-2"><ImagePlus size={24}/><span className="text-[9px] font-bold uppercase">Bannière</span></div>}
                                            <input type="file" ref={bannerInputRef} className="hidden" accept="image/*" onChange={e => handleUpload(e, 'banner')} />
                                        </div>
                                        <div className="flex gap-4">
                                            <div onClick={() => logoInputRef.current?.click()} className="w-24 h-24 bg-gray-50 dark:bg-gray-800 rounded-3xl border-2 border-dashed border-gray-200 cursor-pointer relative overflow-hidden group shrink-0">
                                                {formData.logo ? <img src={formData.logo} className="w-full h-full object-cover" /> : <div className="flex flex-col items-center justify-center h-full text-gray-300"><ImagePlus size={20}/></div>}
                                                <input type="file" ref={logoInputRef} className="hidden" accept="image/*" onChange={e => handleUpload(e, 'logo')} />
                                            </div>
                                            <div className="flex-1 space-y-2">
                                                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Nom Boutique</label>
                                                <input className="w-full bg-gray-50 dark:bg-gray-800 border-none rounded-2xl px-4 py-3 text-sm font-bold dark:text-white" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} />
                                            </div>
                                        </div>
                                    </div>
                                    <div className="space-y-4">
                                        <div className="space-y-2">
                                            <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Description</label>
                                            <textarea rows={4} className="w-full bg-gray-50 dark:bg-gray-800 border-none rounded-2xl px-4 py-3 text-sm font-medium dark:text-white resize-none" value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} placeholder="Décrivez votre activité..." />
                                        </div>
                                        <div className="space-y-2">
                                            <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Adresse Physique</label>
                                            <input className="w-full bg-gray-50 dark:bg-gray-800 border-none rounded-2xl px-4 py-3 text-sm font-bold dark:text-white" value={formData.address} onChange={e => setFormData({...formData, address: e.target.value})} placeholder="Rue, Quartier, Ville..." />
                                        </div>
                                    </div>
                                </div>

                                <div className="grid md:grid-cols-2 gap-6 pt-6 border-t border-gray-100 dark:border-gray-700">
                                    <div className="space-y-2"><label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Email Contact</label><input className="w-full bg-gray-50 dark:bg-gray-800 border-none rounded-2xl px-4 py-3 text-sm font-bold dark:text-white" value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} /></div>
                                    <div className="space-y-2"><label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Téléphone</label><input className="w-full bg-gray-50 dark:bg-gray-800 border-none rounded-2xl px-4 py-3 text-sm font-bold dark:text-white" value={formData.phone} onChange={e => setFormData({...formData, phone: e.target.value})} /></div>
                                </div>

                                <div className='grid md:grid-cols-2 gap-6 pt-6 border-t border-gray-100 dark:border-gray-700'>
                                    <div className='space-y-2'><label className='text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1'>Catégorie</label><select className='w-full bg-gray-50 dark:bg-gray-800 border-none rounded-2xl px-4 py-3 text-sm font-bold dark:text-white' value={formData.category} onChange={e => setFormData({...formData, category: e.target.value})}><option value=''>Choisir...</option>{(categories||[]).map((c:any,i:number)=><option key={c.id||String(i)} value={c.name||''} >{c.name||''}</option>)}</select></div>
                                    <div className='space-y-2'><label className='text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1'>Région</label><select className='w-full bg-gray-50 dark:bg-gray-800 border-none rounded-2xl px-4 py-3 text-sm font-bold dark:text-white' value={formData.region} onChange={e => setFormData({...formData, region: e.target.value})}><option value=''>Choisir...</option>{['Dakar','Thiès','Saint-Louis','Ziguinchor','Kaolack','Diourbel','Tambacounda','Louga','Fatick','Kolda','Matam','Kaffrine','Kédougou','Sédhiou'].map(r=><option key={r} value={r}>{r}</option>)}</select></div>
                                </div>

                                <div className='pt-6 border-t border-gray-100 dark:border-gray-700'>
                                    <h3 className='text-[10px] font-black text-gray-400 uppercase tracking-widest mb-4'>Réseaux Sociaux & Web</h3>
                                    <div className='grid md:grid-cols-2 gap-4'>
                                        <div className='space-y-2'><label className='text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1'>Facebook</label><input className='w-full bg-gray-50 dark:bg-gray-800 border-none rounded-2xl px-4 py-3 text-sm font-medium dark:text-white' value={formData.facebook} onChange={e => setFormData({...formData, facebook: e.target.value})} placeholder='lien page Facebook' /></div>
                                        <div className='space-y-2'><label className='text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1'>Instagram</label><input className='w-full bg-gray-50 dark:bg-gray-800 border-none rounded-2xl px-4 py-3 text-sm font-medium dark:text-white' value={formData.instagram} onChange={e => setFormData({...formData, instagram: e.target.value})} placeholder='lien compte Instagram' /></div>
                                        <div className='space-y-2'><label className='text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1'>TikTok</label><input className='w-full bg-gray-50 dark:bg-gray-800 border-none rounded-2xl px-4 py-3 text-sm font-medium dark:text-white' value={formData.tiktok} onChange={e => setFormData({...formData, tiktok: e.target.value})} placeholder='lien compte TikTok' /></div>
                                        <div className='space-y-2'><label className='text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1'>Site Web</label><input className='w-full bg-gray-50 dark:bg-gray-800 border-none rounded-2xl px-4 py-3 text-sm font-medium dark:text-white' value={formData.website} onChange={e => setFormData({...formData, website: e.target.value})} placeholder='votre-site.com' /></div>
                                    </div>
                                </div>

                                <div className='flex items-center gap-4 pt-6 border-t border-gray-100 dark:border-gray-700'>
                                    <div className='flex-1'><label className='text-[10px] font-black text-gray-400 uppercase tracking-widest block mb-1'>Couleur Principale Boutique</label><p className='text-xs text-gray-400'>Utilisée sur vos badges et page vitrine.</p></div>
                                    <div className='flex items-center gap-3'><input type='color' className='w-14 h-14 rounded-2xl border-none cursor-pointer' value={formData.color} onChange={e => setFormData({...formData, color: e.target.value})} /><span className='text-sm font-bold text-gray-600 dark:text-gray-300'>{formData.color}</span></div>
                                </div>

                                <div className='pt-6 border-t border-gray-100 dark:border-gray-700 space-y-4'>
                                    <h3 className='text-[10px] font-black text-gray-400 uppercase tracking-widest'>Politiques & Conditions</h3>
                                    <div className='space-y-2'><label className='text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1'>Politique de Livraison</label><textarea rows={3} className='w-full bg-gray-50 dark:bg-gray-800 border-none rounded-2xl px-4 py-3 text-sm font-medium dark:text-white resize-none' value={formData.shipping_policy} onChange={e => setFormData({...formData, shipping_policy: e.target.value})} placeholder='Ex: Livraison sous 24-48h...' /></div>
                                    <div className='space-y-2'><label className='text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1'>Politique de Retour</label><textarea rows={3} className='w-full bg-gray-50 dark:bg-gray-800 border-none rounded-2xl px-4 py-3 text-sm font-medium dark:text-white resize-none' value={formData.return_policy} onChange={e => setFormData({...formData, return_policy: e.target.value})} placeholder='Ex: Retour accepté sous 7 jours...' /></div>
                                </div>
                            </div>
                        )}

                        {/* --- 2. HOURS --- */}
                        {activeTab === 'hours' && (
                            <div className="space-y-8 animate-fade-in">
                                <h2 className="text-xl font-black dark:text-white uppercase italic tracking-tighter">Horaires d'Ouverture</h2>
                                <div className="grid gap-3">
                                    {Object.entries(hours).map(([day, rawConfig]) => {
                                        const config = rawConfig as { open: boolean, from: string, to: string };
                                        return (
                                        <div key={day} className="flex items-center gap-4 p-3 bg-gray-50 dark:bg-gray-800/50 rounded-2xl border border-gray-100 dark:border-gray-700">
                                            <div className="w-24 font-bold text-sm dark:text-white">{day}</div>
                                            <button 
                                                onClick={() => setHours({...hours, [day]: {...config, open: !config.open}})}
                                                className={`w-12 h-6 rounded-full relative transition-colors ${config.open ? 'bg-green-500' : 'bg-gray-300'}`}
                                            >
                                                <div className={`absolute top-1 left-1 w-4 h-4 bg-white rounded-full transition-transform ${config.open ? 'translate-x-6' : ''}`}></div>
                                            </button>
                                            {config.open ? (
                                                <div className="flex items-center gap-2">
                                                    <input type="time" value={config.from} onChange={e => setHours({...hours, [day]: {...config, from: e.target.value}})} className="bg-white dark:bg-dark border rounded-lg px-2 py-1 text-xs font-bold"/>
                                                    <span className="text-gray-400">-</span>
                                                    <input type="time" value={config.to} onChange={e => setHours({...hours, [day]: {...config, to: e.target.value}})} className="bg-white dark:bg-dark border rounded-lg px-2 py-1 text-xs font-bold"/>
                                                </div>
                                            ) : <span className="text-xs text-gray-400 font-bold uppercase tracking-widest">Fermé</span>}
                                        </div>
                                    )})}
                                </div>
                                <div className="p-4 bg-yellow-50 dark:bg-yellow-900/10 rounded-2xl border border-yellow-100 dark:border-yellow-900">
                                    <h4 className="font-bold text-yellow-800 dark:text-yellow-200 text-sm mb-2 flex items-center gap-2"><AlertCircle size={16}/> Fermetures Exceptionnelles</h4>
                                    <p className="text-xs text-yellow-700 dark:text-yellow-300">Gérez ici vos jours fériés ou congés annuels.</p>
                                <div className='mt-3 space-y-2'>
                                    <div className='flex gap-2 flex-wrap'>
                                        <input type='date' className='bg-white dark:bg-dark border border-yellow-200 rounded-lg px-3 py-1.5 text-xs font-bold' value={newClosure.date} onChange={e => setNewClosure({...newClosure, date: e.target.value})} />
                                        <input type='text' placeholder='Motif (ex: Fête nationale)' className='flex-1 bg-white dark:bg-dark border border-yellow-200 rounded-lg px-3 py-1.5 text-xs font-medium' value={newClosure.reason} onChange={e => setNewClosure({...newClosure, reason: e.target.value})} />
                                        <button onClick={() => { if(newClosure.date){ setExceptionalClosures([...exceptionalClosures, newClosure]); setNewClosure({date:'',reason:''}); }}} className='text-xs font-bold bg-yellow-500 text-white px-3 py-1.5 rounded-lg shadow-sm'>+ Ajouter</button>
                                    </div>
                                    {exceptionalClosures.map((cl, i) => (<div key={i} className='flex items-center justify-between bg-white dark:bg-dark rounded-lg px-3 py-2 border border-yellow-100'><span className='text-xs font-bold text-yellow-800'>{cl.date}</span><span className='text-xs text-yellow-600 flex-1 ml-2'>{cl.reason}</span><button onClick={() => setExceptionalClosures(exceptionalClosures.filter((_,idx)=>idx!==i))} className='text-red-400 hover:text-red-600 ml-2'><X size={14}/></button></div>))}
                                </div>
                                </div>
                            </div>
                        )}

                        {/* --- 3. PAYMENTS --- */}
                        {activeTab === 'payments' && (
                            <div className="space-y-8 animate-fade-in">
                                <h2 className="text-xl font-black dark:text-white uppercase italic tracking-tighter">Configuration Paiements</h2>
                                
                                {/* Methodes acceptées */}
                                <div className="bg-gray-50 dark:bg-gray-800/50 p-6 rounded-3xl border border-gray-100 dark:border-gray-700 mb-8">
                                    <h3 className="font-bold text-sm dark:text-white mb-4 uppercase tracking-widest">Méthodes acceptées (Clients)</h3>
                                    <div className="space-y-3">
                                        <div className="flex justify-between items-center">
                                            <div><p className="font-bold text-sm dark:text-white">Paiement à la livraison (Cash)</p><p className="text-xs text-gray-500">Le client paie en espèces au livreur.</p></div>
                                            <button onClick={() => setPaymentConfig({...paymentConfig, accept_cash: !paymentConfig.accept_cash})} className={`w-12 h-6 rounded-full relative transition ${paymentConfig.accept_cash ? 'bg-primary' : 'bg-gray-300'}`}><div className={`absolute top-1 left-1 w-4 h-4 bg-white rounded-full transition ${paymentConfig.accept_cash ? 'translate-x-6' : ''}`}></div></button>
                                        </div>
                                        <div className='flex justify-between items-center'>
                                            <div><p className='font-bold text-sm dark:text-white'>Mobile Money (Wave / Orange)</p><p className='text-xs text-gray-500'>Bientôt disponible — en cours d'intégration.</p></div>
                                            <button disabled className='w-12 h-6 rounded-full relative transition bg-gray-200 opacity-50 cursor-not-allowed'><div className='absolute top-1 left-1 w-4 h-4 bg-white rounded-full'></div></button>
                                        </div>
                                        <div className='flex justify-between items-center'>
                                            <div><p className='font-bold text-sm dark:text-white'>Paiement par Carte</p><p className='text-xs text-gray-500'>Bientôt disponible — partenariat en cours.</p></div>
                                            <button disabled className='w-12 h-6 rounded-full relative transition bg-gray-200 opacity-50 cursor-not-allowed'><div className='absolute top-1 left-1 w-4 h-4 bg-white rounded-full'></div></button>
                                        </div>
                                    </div>
                                </div>

                                {/* Comptes de Retrait */}
                                <div>
                                    <div className="flex justify-between items-center mb-4">
                                        <h3 className="font-bold text-sm dark:text-white uppercase tracking-widest">Vos Comptes de Retrait</h3>
                                        <div className="flex gap-2">
                                            <select className="bg-gray-100 dark:bg-gray-800 border-none rounded-lg px-2 py-1 text-xs" value={newAccount.type} onChange={e => setNewAccount({...newAccount, type: e.target.value})}><option value="wave">Wave</option><option value="orange_money">Orange Money</option><option value="bank">Banque</option></select>
                                            <input className="bg-gray-100 dark:bg-gray-800 border-none rounded-lg px-2 py-1 text-xs w-24" placeholder="Numéro/RIB" value={newAccount.number} onChange={e => setNewAccount({...newAccount, number: e.target.value})}/>
                                            <input className="bg-gray-100 dark:bg-gray-800 border-none rounded-lg px-2 py-1 text-xs w-24" placeholder="Nom" value={newAccount.name} onChange={e => setNewAccount({...newAccount, name: e.target.value})}/>
                                            <button onClick={handleAddAccount} className="bg-black text-white px-3 py-1 rounded-lg text-xs font-bold">Ajouter</button>
                                        </div>
                                    </div>
                                    <div className="grid gap-3">
                                        {paymentAccounts.map((acc, i) => (
                                            <div key={i} className="flex justify-between items-center p-3 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700">
                                                <div className="flex items-center gap-3">
                                                    <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold text-white ${acc.type === 'orange_money' ? 'bg-orange-500' : acc.type === 'wave' ? 'bg-blue-500' : 'bg-purple-600'}`}>{acc.type === 'bank' ? 'BK' : acc.type === 'orange_money' ? 'OM' : 'WV'}</div>
                                                    <div><p className="font-bold text-sm dark:text-white">{acc.name}</p><p className="text-xs text-gray-500">{acc.number}</p></div>
                                                </div>
                                                <button onClick={() => setPaymentAccounts(paymentAccounts.filter((_, idx) => idx !== i))} className="text-red-400 hover:text-red-600"><Trash2 size={16}/></button>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* --- 4. DELIVERY --- */}
                        {activeTab === 'delivery' && (
                            <div className="space-y-8 animate-fade-in">
                                <h2 className="text-xl font-black dark:text-white uppercase italic tracking-tighter">Zones & Frais</h2>
                                <div className="grid md:grid-cols-2 gap-6">
                                    <div className="bg-gray-50 dark:bg-gray-800/50 p-6 rounded-3xl border border-gray-100 dark:border-gray-700">
                                        <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2 block">Dakar & Banlieue (FCFA)</label>
                                        <input type="number" className="w-full bg-white dark:bg-dark border-none rounded-xl p-3 font-bold dark:text-white" value={deliveryConfig.dakarPrice} onChange={e => setDeliveryConfig({...deliveryConfig, dakarPrice: Number(e.target.value)})}/>
                                    </div>
                                    <div className="bg-gray-50 dark:bg-gray-800/50 p-6 rounded-3xl border border-gray-100 dark:border-gray-700">
                                        <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2 block">Régions (FCFA)</label>
                                        <input type="number" className="w-full bg-white dark:bg-dark border-none rounded-xl p-3 font-bold dark:text-white" value={deliveryConfig.regionPrice} onChange={e => setDeliveryConfig({...deliveryConfig, regionPrice: Number(e.target.value)})}/>
                                    </div>
                                </div>
                                <div className="bg-blue-50 dark:bg-blue-900/10 p-4 rounded-2xl flex items-start gap-3 border border-blue-100 dark:border-blue-900">
                                    <Info className="text-blue-600 shrink-0 mt-1" size={20}/>
                                    <p className="text-xs text-blue-700 dark:text-blue-300 leading-relaxed"><strong>Note :</strong> La livraison est assurée par la flotte MALIBA pour garantir la traçabilité. Ces frais sont indicatifs pour le client final.</p>
                                </div>
                                <div className='grid md:grid-cols-2 gap-6'>
                                    <div className='bg-gray-50 dark:bg-gray-800/50 p-6 rounded-3xl border border-gray-100 dark:border-gray-700'>
                                        <label className='text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2 block'>Livraison Gratuite à partir de (FCFA)</label>
                                        <input type='number' className='w-full bg-white dark:bg-dark border-none rounded-xl p-3 font-bold dark:text-white' value={deliveryConfig.freeThreshold} onChange={e => setDeliveryConfig({...deliveryConfig, freeThreshold: Number(e.target.value)})} placeholder='0 = désactivé'/>
                                        <p className='text-[10px] text-gray-400 mt-1'>Mettre 0 pour désactiver la livraison gratuite.</p>
                                    </div>
                                    <div className='bg-gray-50 dark:bg-gray-800/50 p-6 rounded-3xl border border-gray-100 dark:border-gray-700 flex items-center justify-between'>
                                        <div><p className='font-bold text-sm dark:text-white'>Click & Collect</p><p className='text-xs text-gray-500'>Permettre le retrait en boutique.</p></div>
                                        <button onClick={() => setDeliveryConfig({...deliveryConfig, allowPickup: !deliveryConfig.allowPickup})} className={`w-12 h-6 rounded-full relative transition ${deliveryConfig.allowPickup ? 'bg-primary' : 'bg-gray-300'}`}><div className={`absolute top-1 left-1 w-4 h-4 bg-white rounded-full transition ${deliveryConfig.allowPickup ? 'translate-x-6' : ''}`}></div></button>
                                    </div>
                                </div>
                                <div>
                                    <h3 className='font-bold text-sm dark:text-white uppercase tracking-widest mb-3'>Zones Personnalisées</h3>
                                    <div className='flex gap-2 mb-3'>
                                        <input className='flex-1 bg-gray-100 dark:bg-gray-800 border-none rounded-lg px-3 py-2 text-xs font-medium' placeholder='Nom zone (ex: Pikine)' value={newZone.name} onChange={e => setNewZone({...newZone, name: e.target.value})} />
                                        <input type='number' className='w-24 bg-gray-100 dark:bg-gray-800 border-none rounded-lg px-3 py-2 text-xs font-bold' placeholder='Prix FCFA' value={newZone.price || ''} onChange={e => setNewZone({...newZone, price: Number(e.target.value)})} />
                                        <button onClick={() => { if(newZone.name){ setDeliveryConfig({...deliveryConfig, zones: [...deliveryConfig.zones, newZone]}); setNewZone({name:'',price:0}); }}} className='bg-black text-white px-3 py-2 rounded-lg text-xs font-bold'>+ Ajouter</button>
                                    </div>
                                    {deliveryConfig.zones.length > 0 && (<div className='grid gap-2'>{deliveryConfig.zones.map((z,i)=>(<div key={i} className='flex items-center justify-between p-3 bg-white dark:bg-gray-800 rounded-xl border border-gray-200'><span className='font-bold text-sm dark:text-white'>{z.name}</span><div className='flex items-center gap-3'><span className='font-bold text-sm text-primary'>{z.price.toLocaleString()} FCFA</span><button onClick={()=>setDeliveryConfig({...deliveryConfig, zones: deliveryConfig.zones.filter((_,idx)=>idx!==i)})} className='text-red-400 hover:text-red-600'><Trash2 size={14}/></button></div></div>))}</div>)}
                                </div>
                            </div>
                        )}

                        {/* --- 5. TAXES & BILLING --- */}
                        {activeTab === 'billing' && (
                            <div className="space-y-8 animate-fade-in">
                                <h2 className="text-xl font-black dark:text-white uppercase italic tracking-tighter">Facturation & Taxes</h2>
                                <div className="space-y-4">
                                    <div className="grid md:grid-cols-2 gap-6">
                                        <div><label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1 mb-1 block">TVA Applicable (%)</label><input type="number" className="w-full bg-gray-50 dark:bg-gray-800 border-none rounded-2xl px-4 py-3 font-bold dark:text-white" value={taxConfig.vat_rate} onChange={e => setTaxConfig({...taxConfig, vat_rate: Number(e.target.value)})} /></div>
                                        <div><label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1 mb-1 block">Numéro NINEA / TVA</label><input className="w-full bg-gray-50 dark:bg-gray-800 border-none rounded-2xl px-4 py-3 font-bold dark:text-white" value={taxConfig.vat_number} onChange={e => setTaxConfig({...taxConfig, vat_number: e.target.value})} placeholder="NINEA..." /></div>
                                    </div>
                                    
                                    <div className="flex justify-between items-center p-4 bg-gray-50 dark:bg-gray-800/50 rounded-2xl border border-gray-100 dark:border-gray-700">
                                        <div><p className="font-bold text-sm dark:text-white">Facturation Automatique</p><p className="text-xs text-gray-500">Envoyer la facture par email dès confirmation de la commande.</p></div>
                                        <button onClick={() => setTaxConfig({...taxConfig, auto_invoice: !taxConfig.auto_invoice})} className={`w-12 h-6 rounded-full relative transition ${taxConfig.auto_invoice ? 'bg-primary' : 'bg-gray-300'}`}><div className={`absolute top-1 left-1 w-4 h-4 bg-white rounded-full transition ${taxConfig.auto_invoice ? 'translate-x-6' : ''}`}></div></button>
                                    </div>

                                    <div><label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1 mb-1 block">Pied de page facture</label><textarea rows={2} className="w-full bg-gray-50 dark:bg-gray-800 border-none rounded-2xl px-4 py-3 text-sm font-medium dark:text-white" value={taxConfig.invoice_footer} onChange={e => setTaxConfig({...taxConfig, invoice_footer: e.target.value})} /></div>
                                </div>
                            </div>
                        )}

                        {/* --- 6. NOTIFICATIONS --- */}
                        {activeTab === 'notifications' && (
                            <div className="space-y-8 animate-fade-in">
                                <h2 className="text-xl font-black dark:text-white uppercase italic tracking-tighter">Préférences Alertes</h2>
                                <div className="space-y-3">
                                    {[
                                        { key: 'client_order_confirmation', label: "Confirmation de commande (Client)", desc: "Email envoyé au client après achat." },
                                        { key: 'client_shipping_update', label: "Mise à jour livraison (Client)", desc: "Notification quand le statut change." },
                                        { key: 'vendor_new_order_email', label: "Nouvelle commande par Email (Vendeur)", desc: "Recevoir un mail à chaque vente." },
                                        { key: 'vendor_new_order_sms', label: "Nouvelle commande par SMS (Vendeur)", desc: "Recevoir un SMS (Frais possibles)." },
                                        { key: 'vendor_low_stock', label: "Alerte Stock Faible", desc: "Notification quand le stock < 5." }
                                    ].map((item, i) => (
                                        <div key={i} className="flex justify-between items-center p-4 bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700">
                                            <div><p className="font-bold text-sm dark:text-white">{item.label}</p><p className="text-xs text-gray-500">{item.desc}</p></div>
                                            <button onClick={() => setNotificationConfig({...notificationConfig, [item.key]: !(notificationConfig as unknown)[item.key]})} className={`w-12 h-6 rounded-full relative transition ${(notificationConfig as unknown)[item.key] ? 'bg-primary' : 'bg-gray-300'}`}><div className={`absolute top-1 left-1 w-4 h-4 bg-white rounded-full transition ${(notificationConfig as unknown)[item.key] ? 'translate-x-6' : ''}`}></div></button>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* --- 7. SECURITY & ACCESS --- */}
                        {activeTab === 'security' && (
                            <div className="space-y-8 animate-fade-in">
                                <h2 className="text-xl font-black dark:text-white uppercase italic tracking-tighter">Sécurité & Accès</h2>
                                
                                <div className="bg-red-50 dark:bg-red-900/10 p-6 rounded-3xl border border-red-100 dark:border-red-900 mb-8">
                                    <h3 className="font-bold text-red-800 dark:text-red-300 mb-4 flex items-center gap-2"><Lock size={18}/> Changer mot de passe</h3>
                                    <input type="password" placeholder="Mot de passe actuel" className="w-full bg-white dark:bg-dark border-none rounded-xl p-3 text-sm mb-3" value={securityData.password_current} onChange={e => setSecurityData({...securityData, password_current: e.target.value})} />
                                    <div className="grid md:grid-cols-2 gap-4">
                                        <input type="password" placeholder="Nouveau mot de passe" className="w-full bg-white dark:bg-dark border-none rounded-xl p-3 text-sm" value={securityData.password_new} onChange={e => setSecurityData({...securityData, password_new: e.target.value})} />
                                        <input type="password" placeholder="Confirmer mot de passe" className="w-full bg-white dark:bg-dark border-none rounded-xl p-3 text-sm" value={securityData.password_confirm} onChange={e => setSecurityData({...securityData, password_confirm: e.target.value})} />
                                    </div>
                                    <button onClick={handlePasswordChange} className="mt-4 bg-red-600 text-white px-6 py-2 rounded-xl font-bold text-xs uppercase tracking-widest shadow-lg hover:bg-red-700 transition">Mettre à jour</button>
                                </div>

                                <div>
                                    <h3 className="font-bold text-sm dark:text-white uppercase tracking-widest mb-4 flex items-center gap-2"><Users size={16}/> Équipe (Simulation)</h3>
                                    <div className="bg-gray-50 dark:bg-gray-800 p-4 rounded-2xl text-center text-gray-500 text-xs italic">
                                        La gestion multi-utilisateurs avancée est disponible dans le plan Enterprise. <br/>
                                        Contactez le support pour ajouter des gestionnaires.
                                    </div>
                                </div>

                                <div className="mt-8 border-t border-red-100 dark:border-neutral-800 pt-8">
                                    <h3 className="font-bold text-sm text-red-600 dark:text-red-400 uppercase tracking-widest mb-2 flex items-center gap-2">Zone de danger</h3>
                                    <p className="text-xs text-gray-500 mb-4 leading-relaxed">
                                        {shop?.deleted_at 
                                            ? "Votre boutique est actuellement désactivée. Elle est invisible pour les acheteurs et toutes vos offres sont en pause."
                                            : "Désactiver temporairement votre boutique. Vos produits ne seront plus visibles en ligne et les commandes seront suspendues."}
                                    </p>
                                    <button 
                                        onClick={handleToggleSoftDelete}
                                        disabled={saving}
                                        className={`px-6 py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all ${
                                            shop?.deleted_at 
                                                ? "bg-emerald-600 text-white hover:bg-emerald-700 hover:shadow-lg hover:shadow-emerald-600/20" 
                                                : "bg-red-600 text-white hover:bg-red-700 hover:shadow-lg hover:shadow-red-600/20 shadow-md"
                                        }`}
                                    >
                                        {saving ? "Opération en cours..." : (shop?.deleted_at ? "Réactiver ma boutique" : "Désactiver ma boutique")}
                                    </button>
                                </div>
                            </div>
                        )}

                        {/* --- 8. ADVANCED --- */}
                        {activeTab === 'advanced' && (
                            <div className="space-y-8 animate-fade-in">
                                <h2 className="text-xl font-black dark:text-white uppercase italic tracking-tighter">Paramètres Avancés</h2>
                                
                                <div className="space-y-6">
                                    <div>
                                        <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1 mb-2 block">Clé API (Développeur)</label>
                                        <div className="flex gap-2">
                                            <input readOnly className="flex-1 bg-gray-100 dark:bg-gray-900 border-none rounded-2xl px-4 py-3 font-mono text-xs text-gray-600 dark:text-gray-400" value={advancedConfig.api_key || 'Aucune clé générée'} />
                                            <button onClick={handleGenerateApiKey} className="bg-black text-white px-4 py-2 rounded-xl font-bold text-xs"><RefreshCw size={16}/></button>
                                        </div>
                                    </div>
                                    
                                    <div>
                                        <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1 mb-2 block">Webhook URL</label>
                                        <input className="w-full bg-gray-50 dark:bg-gray-800 border-none rounded-2xl px-4 py-3 text-sm font-medium dark:text-white" value={advancedConfig.webhook_url} onChange={e => setAdvancedConfig({...advancedConfig, webhook_url: e.target.value})} placeholder="https://votre-site.com/webhook" />
                                        <p className="text-[10px] text-gray-400 mt-1">URL appelée lors d'une nouvelle commande (POST JSON).</p>
                                    </div>

                                    <div className="flex justify-between items-center p-4 bg-gray-50 dark:bg-gray-800/50 rounded-2xl border border-gray-100 dark:border-gray-700">
                                        <div><p className="font-bold text-sm dark:text-white">Intégration ERP</p><p className="text-xs text-gray-500">Sync auto des stocks avec Odoo/Sage.</p></div>
                                        <button onClick={() => setAdvancedConfig({...advancedConfig, erp_integration: !advancedConfig.erp_integration})} className={`w-12 h-6 rounded-full relative transition ${advancedConfig.erp_integration ? 'bg-primary' : 'bg-gray-300'}`}><div className={`absolute top-1 left-1 w-4 h-4 bg-white rounded-full transition ${advancedConfig.erp_integration ? 'translate-x-6' : ''}`}></div></button>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* --- 9. KYC (CORRECTED) --- */}
                        {activeTab === 'kyc' && (
                            <div className="space-y-8 animate-fade-in">
                                <h2 className="text-xl font-black text-gray-900 dark:text-white uppercase italic tracking-tighter">Certification Maliba</h2>
                                {kycStatus === 'approved' ? (
                                    <div className="p-10 bg-green-50 dark:bg-green-900/10 rounded-[3rem] border-4 border-dashed border-green-100 text-center flex flex-col items-center">
                                        <div className="w-16 h-16 bg-green-600 text-white rounded-full flex items-center justify-center mb-6 shadow-xl"><BadgeCheck size={32}/></div>
                                        <h3 className="text-xl font-black uppercase text-green-900 dark:text-green-100">Boutique Certifiée</h3>
                                        <p className="text-green-700 text-xs font-medium mt-2">Votre identité a été validée avec succès par nos agents.</p>
                                    </div>
                                ) : (
                                    <div className="space-y-6">
                                        <div className="bg-blue-50 dark:bg-blue-900/20 p-6 rounded-3xl border border-blue-100 dark:border-blue-900 flex gap-4">
                                            <ShieldCheck className="text-blue-600 shrink-0" size={32}/>
                                            <div><h4 className="font-bold text-blue-900 dark:text-blue-200 mb-1">Pourquoi se certifier ?</h4><p className="text-xs text-blue-700 dark:text-blue-300 leading-relaxed">Le badge "Vérifié" augmente la confiance des acheteurs de 80%. Vous débloquez également des limites de retrait plus élevées.</p></div>
                                        </div>
                                        <div className="grid md:grid-cols-2 gap-6">
                                            <div className="space-y-2"><label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Type de Document</label><select className="w-full bg-gray-50 dark:bg-gray-800 border-none rounded-2xl px-6 py-4 text-sm font-bold outline-none cursor-pointer" value={kycData.docType} onChange={e => setKycData({...kycData, docType: e.target.value})}><option value="cni">Carte d'Identité (CNI)</option><option value="passport">Passeport</option></select></div>
                                            
                                            <div className="space-y-4 md:col-span-2">
                                                <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Photos du document</p>
                                                <div className="grid grid-cols-2 gap-4">
                                                    <div onClick={() => docFrontRef.current?.click()} className="h-32 bg-gray-50 dark:bg-gray-800 rounded-2xl border-2 border-dashed border-gray-200 hover:border-primary cursor-pointer flex flex-col items-center justify-center text-gray-400 hover:text-primary transition group overflow-hidden relative">
                                                        {kycData.docFront ? <img src={kycData.docFront} className="w-full h-full object-cover"/> : <><Camera size={24} className="mb-2 group-hover:scale-110 transition"/><span className="text-[9px] font-bold uppercase">Recto</span></>}
                                                        <input type="file" ref={docFrontRef} className="hidden" accept="image/*" onChange={e => handleUpload(e, 'docFront')}/>
                                                    </div>
                                                    {kycData.docType === 'cni' && (
                                                        <div onClick={() => docBackRef.current?.click()} className="h-32 bg-gray-50 dark:bg-gray-800 rounded-2xl border-2 border-dashed border-gray-200 hover:border-primary cursor-pointer flex flex-col items-center justify-center text-gray-400 hover:text-primary transition group overflow-hidden relative">
                                                            {kycData.docBack ? <img src={kycData.docBack} className="w-full h-full object-cover"/> : <><Camera size={24} className="mb-2 group-hover:scale-110 transition"/><span className="text-[9px] font-bold uppercase">Verso</span></>}
                                                            <input type="file" ref={docBackRef} className="hidden" accept="image/*" onChange={e => handleUpload(e, 'docBack')}/>
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                            
                                            <div className="space-y-2 md:col-span-2">
                                                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Selfie avec la pièce</label>
                                                <div onClick={() => docSelfieRef.current?.click()} className="h-40 bg-gray-50 dark:bg-gray-800 rounded-2xl border-2 border-dashed border-gray-200 hover:border-primary cursor-pointer flex flex-col items-center justify-center text-gray-400 hover:text-primary transition group overflow-hidden relative">
                                                    {kycData.docSelfie ? <img src={kycData.docSelfie} className="w-full h-full object-cover"/> : <><User size={32} className="mb-2 group-hover:scale-110 transition"/><span className="text-[9px] font-bold uppercase">Prendre une photo</span></>}
                                                    <input type="file" ref={docSelfieRef} className="hidden" accept="image/*" onChange={e => handleUpload(e, 'docSelfie')}/>
                                                </div>
                                                <p className="text-[9px] text-gray-400 italic text-center">Assurez-vous que votre visage et la pièce sont bien visibles.</p>
                                            </div>
                                        </div>
                                        {kycStatus === 'rejected' && <div className="p-4 bg-red-50 text-red-600 rounded-xl text-xs font-bold text-center border border-red-100">Votre précédente demande a été refusée. Veuillez vérifier les documents.</div>}
                                        {kycStatus === 'pending' ? <div className="p-4 bg-yellow-50 text-yellow-600 rounded-xl text-xs font-bold text-center border border-yellow-100 flex items-center justify-center gap-2"><Loader className="animate-spin" size={16}/> Vérification en cours...</div> : <button onClick={handleKycSubmit} disabled={saving} className="w-full py-5 bg-gray-900 text-white rounded-[2rem] font-black uppercase text-xs tracking-widest shadow-2xl hover:bg-black transition disabled:opacity-50 flex items-center justify-center gap-2">{saving ? <Loader className="animate-spin" size={18}/> : <ShieldCheck size={18}/>} Lancer la Certification</button>}
                                    </div>
                                )}
                            </div>
                        )}

                    </div>
                </div>
            </div>
        </div>
    );
};
