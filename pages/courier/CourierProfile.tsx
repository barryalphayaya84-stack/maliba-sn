
import React, { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabaseClient';
import { useAuth } from '../../contexts/AuthContext';
import { User, Phone, Bike, Car, Truck, Save, Loader, AlertCircle, Camera, CheckCircle } from 'lucide-react';

export const CourierProfile: React.FC = () => {
    const { user, refreshSession } = useAuth();
    const [loading, setLoading] = useState(false);
    const [msg, setMsg] = useState<{type: 'success'|'error', text: string} | null>(null);

    const [formData, setFormData] = useState({
        fullName: '',
        phone: '',
        vehicleType: 'moto',
        vehiclePlate: '',
        avatarUrl: ''
    });

    useEffect(() => {
        if (user) fetchData();
    }, [user]);

    const fetchData = async () => {
        // 1. Infos Profil
        const { data: profile } = await supabase.from('profiles').select('*').eq('id', user?.id).single();
        // 2. Infos Livreur (Véhicule)
        const { data: courier } = await supabase.from('couriers').select('*').eq('id', user?.id).single();

        setFormData({
            fullName: profile?.full_name || '',
            phone: profile?.phone || '',
            avatarUrl: profile?.avatar_url || '',
            vehicleType: courier?.vehicle_type || 'moto',
            vehiclePlate: courier?.vehicle_plate || ''
        });
    };

    const handleSave = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setMsg(null);

        // Validation stricte
        if (!formData.vehiclePlate.trim()) {
            setMsg({type: 'error', text: "La plaque d'immatriculation est obligatoire."});
            setLoading(false);
            return;
        }

        try {
            // Update Profile
            await supabase.from('profiles').update({
                full_name: formData.fullName,
                phone: formData.phone
            }).eq('id', user?.id);

            // Update Courier Info
            const { error } = await supabase.from('couriers').update({
                vehicle_type: formData.vehicleType,
                vehicle_plate: formData.vehiclePlate
            }).eq('id', user?.id);

            if (error) throw error;

            setMsg({type: 'success', text: "Profil mis à jour avec succès !"});
            refreshSession();
        } catch (err) {
            setMsg({type: 'error', text: err.message});
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="space-y-6 pb-24 animate-fade-in max-w-lg mx-auto px-4 pt-4">
            <h1 className="text-2xl font-black dark:text-white">Mon Profil Livreur</h1>

            {msg && (
                <div className={`p-4 rounded-xl flex items-center gap-3 ${msg.type === 'success' ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'}`}>
                    {msg.type === 'success' ? <CheckCircle size={20}/> : <AlertCircle size={20}/>}
                    {msg.text}
                </div>
            )}

            <form onSubmit={handleSave} className="space-y-6">
                
                {/* Avatar Section (Visuel seulement pour l'instant) */}
                <div className="flex flex-col items-center mb-6">
                    <div className="w-24 h-24 rounded-full bg-gray-200 flex items-center justify-center overflow-hidden border-4 border-white shadow-lg relative group">
                        {formData.avatarUrl ? (
                            <img src={formData.avatarUrl} className="w-full h-full object-cover"/>
                        ) : (
                            <User size={40} className="text-gray-400"/>
                        )}
                        <div className="absolute inset-0 bg-black/30 flex items-center justify-center opacity-0 group-hover:opacity-100 transition cursor-pointer">
                            <Camera className="text-white"/>
                        </div>
                    </div>
                    <p className="text-xs text-gray-500 mt-2">Photo de profil</p>
                </div>

                <div className="bg-white dark:bg-dark-lighter p-6 rounded-3xl shadow-sm border border-gray-100 dark:border-gray-700 space-y-4">
                    <h3 className="font-bold text-gray-900 dark:text-white border-b pb-2 mb-4">Informations Personnelles</h3>
                    
                    <div>
                        <label className="text-xs font-bold text-gray-500 uppercase mb-1 block">Nom Complet</label>
                        <div className="relative">
                            <User className="absolute left-3 top-3.5 text-gray-400" size={18}/>
                            <input type="text" value={formData.fullName} onChange={e => setFormData({...formData, fullName: e.target.value})} className="w-full pl-10 pr-4 py-3 bg-gray-50 dark:bg-gray-800 border-none rounded-xl outline-none focus:ring-2 focus:ring-primary dark:text-white" required/>
                        </div>
                    </div>

                    <div>
                        <label className="text-xs font-bold text-gray-500 uppercase mb-1 block">Téléphone</label>
                        <div className="relative">
                            <Phone className="absolute left-3 top-3.5 text-gray-400" size={18}/>
                            <input type="tel" value={formData.phone} onChange={e => setFormData({...formData, phone: e.target.value})} className="w-full pl-10 pr-4 py-3 bg-gray-50 dark:bg-gray-800 border-none rounded-xl outline-none focus:ring-2 focus:ring-primary dark:text-white" required/>
                        </div>
                    </div>
                </div>

                <div className="bg-white dark:bg-dark-lighter p-6 rounded-3xl shadow-sm border border-gray-100 dark:border-gray-700 space-y-4">
                    <h3 className="font-bold text-gray-900 dark:text-white border-b pb-2 mb-4">Véhicule & Transport</h3>
                    
                    <div>
                        <label className="text-xs font-bold text-gray-500 uppercase mb-2 block">Type de Véhicule</label>
                        <div className="grid grid-cols-3 gap-3">
                            <button type="button" onClick={() => setFormData({...formData, vehicleType: 'velo'})} className={`flex flex-col items-center justify-center p-3 rounded-xl border-2 transition ${formData.vehicleType === 'velo' ? 'border-primary bg-purple-50 text-primary' : 'border-gray-100 bg-white text-gray-400'}`}>
                                <Bike size={24}/>
                                <span className="text-[10px] font-bold mt-1">Vélo Élec.</span>
                            </button>
                            <button type="button" onClick={() => setFormData({...formData, vehicleType: 'moto'})} className={`flex flex-col items-center justify-center p-3 rounded-xl border-2 transition ${formData.vehicleType === 'moto' ? 'border-primary bg-purple-50 text-primary' : 'border-gray-100 bg-white text-gray-400'}`}>
                                <Bike size={24}/>
                                <span className="text-[10px] font-bold mt-1">Moto</span>
                            </button>
                            <button type="button" onClick={() => setFormData({...formData, vehicleType: 'voiture'})} className={`flex flex-col items-center justify-center p-3 rounded-xl border-2 transition ${formData.vehicleType === 'voiture' ? 'border-primary bg-purple-50 text-primary' : 'border-gray-100 bg-white text-gray-400'}`}>
                                <Car size={24}/>
                                <span className="text-[10px] font-bold mt-1">Voiture</span>
                            </button>
                        </div>
                    </div>

                    <div>
                        <label className="text-xs font-bold text-gray-500 uppercase mb-1 block">Plaque d'immatriculation <span className="text-red-500">*</span></label>
                        <input 
                            type="text" 
                            value={formData.vehiclePlate} 
                            onChange={e => setFormData({...formData, vehiclePlate: e.target.value.toUpperCase()})} 
                            className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-800 border-none rounded-xl outline-none focus:ring-2 focus:ring-primary dark:text-white font-mono uppercase tracking-widest text-center text-lg"
                            placeholder="AA-123-BB" 
                            required
                        />
                        <p className="text-[10px] text-gray-400 mt-1">Obligatoire pour l'identification et la sécurité.</p>
                    </div>
                </div>

                <button 
                    type="submit" 
                    disabled={loading}
                    className="w-full bg-primary text-white py-4 rounded-xl font-bold shadow-lg hover:bg-purple-700 transition flex items-center justify-center gap-2"
                >
                    {loading ? <Loader className="animate-spin"/> : <Save size={20}/>} Enregistrer les modifications
                </button>
            </form>
        </div>
    );
};