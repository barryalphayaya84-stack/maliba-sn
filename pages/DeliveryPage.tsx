
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabaseClient';
import { MapPin, Phone, CheckCircle, Navigation, Loader, AlertTriangle, User, ShieldCheck, Map, Bike, Package, Key, Banknote, ArrowLeft } from 'lucide-react';
import { Order } from '../types';

export const DeliveryInterface: React.FC = () => {
    const { token } = useParams<{ token: string }>();
    const navigate = useNavigate();
    const [order, setOrder] = useState<Order | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    
    // UI States
    const [currentStep, setCurrentStep] = useState<number>(0);
    const [actionLoading, setActionLoading] = useState(false);
    const [validationCode, setValidationCode] = useState(['', '', '', '']);
  const [dpToast, setDpToast] = useState<{msg:string,type:string}|null>(null);
  const showToast = (msg: string, type = 'success') => { setDpToast({msg, type}); setTimeout(() => setDpToast(null), 3000); };

    useEffect(() => {
        if (token) fetchOrder();
    }, [token]);

    const fetchOrder = async () => {
        setLoading(true);
        try {
            const { data, error } = await supabase
                .from('orders')
                .select('*') // On récupère tout pour être sûr d'avoir customer_name et delivery_code
                .eq('delivery_token', token)
                .single();

            if (error || !data) throw new Error("Désolé, ce lien est expiré ou n'est plus valide.");
            setOrder(data as unknown);
            
            if (data.status === 'delivered' || data.status === 'completed') setCurrentStep(2);
            else if (data.status === 'shipped') setCurrentStep(1);
            else setCurrentStep(0);

        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const handleStepAction = async (action: 'start' | 'validate') => {
        if (!order) return;
        setActionLoading(true);

        try {
            if (action === 'start') {
                await supabase.from('orders').update({ status: 'shipped', delivery_step: 'transit' }).eq('id', order.id);
                setCurrentStep(1);
            } else if (action === 'validate') {
                const enteredCode = validationCode.join('');
                if (enteredCode.length !== 4) {
                    showToast("ERREUR : Veuillez saisir le code complet à 4 chiffres.");
                    setActionLoading(false);
                    return;
                }
                
                const { data, error } = await supabase.rpc('confirm_delivery', {
                    p_order_id: order.id,
                    p_delivery_code: enteredCode
                });

                if (error) throw error;

                if (data && !data.success) {
                    showToast("ERREUR : " + data.message);
                    setActionLoading(false);
                    return;
                }
                
                setCurrentStep(2);
                if (navigator.vibrate) navigator.vibrate([100, 50, 100]);
            }
        } catch (e) {
            showToast("Erreur réseau. Vérifiez votre connexion internet.");
        } finally {
            setActionLoading(false);
        }
    };

    const handleCodeChange = (index: number, value: string) => {
        if (value.length > 1) value = value.slice(-1); 
        const newCode = [...validationCode];
        newCode[index] = value;
        setValidationCode(newCode);
        if (value && index < 3) document.getElementById(`code-${index + 1}`)?.focus();
    };

    if (loading) return <div className="min-h-screen flex flex-col items-center justify-center bg-gray-900 text-white gap-4"><Loader className="animate-spin text-primary" size={40}/><span className="text-[10px] font-black uppercase tracking-widest italic">Authentification sécurisée...</span></div>;
    
    if (error) return (
        <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50 p-6 text-center">
            <div className="w-24 h-24 bg-red-100 rounded-full flex items-center justify-center mb-6 shadow-inner text-red-500">
                <AlertTriangle size={48} />
            </div>
            <h1 className="text-2xl font-black uppercase italic tracking-tighter text-gray-900">Accès Refusé</h1>
            <p className="text-gray-500 font-bold mt-2 max-w-xs mx-auto">{error}</p>
            <button onClick={() => navigate('/dashboard/courier/missions')} className="mt-8 bg-gray-900 text-white px-8 py-3 rounded-xl font-black uppercase text-[10px] tracking-widest shadow-lg">Retour à mes missions</button>
        </div>
    );

    if (!order) return null;

    const phone = order.shipping_address?.split(',').pop()?.trim();

    return (
        <div className="min-h-screen bg-gray-50 font-sans text-gray-900 flex flex-col">
            <div className="bg-gray-900 text-white p-6 pb-16 rounded-b-[40px] shadow-2xl relative z-10 border-b border-white/5">
                <div className="flex justify-between items-start mb-6">
                    <div>
                        <div className="flex items-center gap-2 mb-1">
                            <span className="bg-primary text-white text-[10px] font-black px-2 py-0.5 rounded uppercase tracking-widest">Mission Express</span>
                            <span className="text-gray-400 font-mono text-[10px]">#{order.id.slice(0,6).toUpperCase()}</span>
                        </div>
                        <h1 className="text-2xl font-black leading-tight uppercase italic tracking-tighter mt-1">{order.customer_name}</h1>
                    </div>
                    <div className="w-12 h-12 bg-primary/20 rounded-2xl flex items-center justify-center border border-primary/20 text-primary shadow-inner"><Bike size={24} /></div>
                </div>
                <div className="flex gap-3">
                    <a href={`tel:${phone}`} className="flex-1 bg-white/10 hover:bg-white/20 text-white py-4 rounded-2xl font-black uppercase text-[10px] tracking-widest border border-white/10 flex items-center justify-center gap-2 backdrop-blur-md transition active:scale-95"><Phone size={18}/> Appeler</a>
                    <a href={`https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(order.shipping_address || '')}`} target="_blank" className="flex-1 bg-blue-600 hover:bg-blue-500 text-white py-4 rounded-2xl font-black uppercase text-[10px] tracking-widest flex items-center justify-center gap-2 shadow-lg transition active:scale-95"><Navigation size={18}/> GPS</a>
                </div>
            </div>

            <div className="flex-1 px-4 -mt-10 pb-10 relative z-20 flex flex-col max-w-lg mx-auto w-full">
                <div className="bg-white p-6 rounded-[2.5rem] shadow-xl border border-gray-100 text-center mb-6">
                    <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest mb-2">Lieu de livraison</p>
                    <p className="text-lg font-black text-gray-900 leading-snug mb-4 italic uppercase tracking-tighter">{order.shipping_address}</p>
                    <div className="inline-flex items-center gap-2 bg-gray-50 border border-gray-100 px-4 py-2 rounded-xl text-xs font-black shadow-inner">
                        <Banknote size={14} className="text-green-500"/> {order.total_amount.toLocaleString()} FCFA
                    </div>
                </div>

                <div className="flex-1 flex flex-col justify-center gap-6">
                    {currentStep === 0 && (
                        <button onClick={() => handleStepAction('start')} disabled={actionLoading} className="w-full bg-gray-900 text-white py-10 rounded-[2.5rem] shadow-2xl flex flex-col items-center gap-3 active:scale-95 transition group">
                            {actionLoading ? <Loader size={48} className="animate-spin text-primary"/> : <Navigation size={48} className="text-primary group-hover:scale-110 transition"/>}
                            <span className="text-2xl font-black uppercase italic tracking-tighter">Débuter la course</span>
                            <span className="text-[10px] font-bold text-gray-500 uppercase tracking-[0.2em]">Je récupère le colis</span>
                        </button>
                    )}

                    {currentStep === 1 && (
                        <div className="bg-white border-4 border-primary p-8 rounded-[3rem] shadow-2xl animate-fade-in text-center relative overflow-hidden">
                            <div className="absolute top-0 left-0 w-full h-2 bg-primary animate-pulse"></div>
                            <div className="mb-8">
                                <div className="w-20 h-20 bg-primary/10 text-primary rounded-full flex items-center justify-center mx-auto mb-4 shadow-inner"><Key size={38}/></div>
                                <h2 className="text-2xl font-black uppercase italic tracking-tighter text-gray-900">Code Livraison</h2>
                                <p className="text-gray-400 text-[10px] font-bold uppercase tracking-widest mt-1">Demandez au client son code à 4 chiffres</p>
                            </div>
                            <div className="flex justify-center gap-4 mb-10">
                                {[0,1,2,3].map(i => (
                                    <input key={i} id={`code-${i}`} type="tel" inputMode="numeric" maxLength={1} value={validationCode[i]} onChange={e => handleCodeChange(i, e.target.value)} className="w-14 h-18 border-2 border-gray-100 rounded-2xl text-center text-4xl font-black focus:border-primary focus:ring-4 focus:ring-primary/10 outline-none transition bg-gray-50 text-gray-900 shadow-inner"/>
                                ))}
                            </div>
                            <button 
                                onClick={() => handleStepAction('validate')} 
                                disabled={actionLoading || validationCode.join('').length !== 4} 
                                className="w-full bg-green-600 text-white py-5 rounded-2xl font-black uppercase text-xs tracking-widest shadow-xl shadow-green-200 flex items-center justify-center gap-3 disabled:opacity-50 active:scale-95 transition-transform"
                            >
                                {actionLoading ? <Loader className="animate-spin" size={20}/> : <CheckCircle size={20}/>} Confirmer la remise
                            </button>
                        </div>
                    )}

                    {currentStep === 2 && (
                        <div className="text-center py-12 bg-white rounded-[3rem] shadow-lg border border-gray-100 animate-fade-in relative overflow-hidden">
                            <div className="absolute top-0 right-0 p-4 opacity-5 rotate-12"><ShieldCheck size={120} /></div>
                            <div className="w-24 h-24 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-6 shadow-lg border-4 border-green-200 animate-bounce"><CheckCircle size={56}/></div>
                            <h2 className="text-4xl font-black text-gray-900 uppercase italic tracking-tighter mb-2">Livré !</h2>
                            <p className="text-gray-400 text-[10px] font-black uppercase tracking-widest">Mission terminée avec succès.</p>
                            <button onClick={() => navigate('/dashboard/courier/missions')} className="mt-8 text-primary font-black uppercase text-[10px] tracking-widest border-b-2 border-primary/20 hover:border-primary transition">Voir mes autres missions</button>
                        </div>
                    )}
                </div>
            </div>
            
            <button onClick={() => navigate('/dashboard/courier/missions')} className="mb-10 text-gray-400 font-bold text-xs uppercase tracking-widest flex items-center justify-center gap-2 hover:text-primary transition">
                <ArrowLeft size={16} /> Retour aux missions
            </button>
        {dpToast && (
            <div className={`fixed bottom-4 right-4 z-50 px-4 py-3 rounded-xl text-white text-sm shadow-lg ${dpToast.type === 'error' ? 'bg-red-500' : 'bg-green-500'}`}>
                {dpToast.msg}
            </div>
        )}
        </div>
    );
};
