/* eslint-disable no-unused-vars */
/* eslint-disable no-undef */
import React, { useState, useRef } from 'react';
import { X, Sparkles, Upload, Loader } from 'lucide-react';
import { supabase } from '../../../lib/supabaseClient'; // Adjust based on imports in parent

interface AIProductModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (data: any, file: File) => void;
  showToast: (msg: string, type?: 'success' | 'error') => void;
}

export default function AIProductModal({ isOpen, onClose, onSuccess, showToast }: AIProductModalProps) {
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const selectedFile = e.dataTransfer.files[0];
      if (selectedFile.type.startsWith('image/')) {
        setFile(selectedFile);
        setPreviewUrl(URL.createObjectURL(selectedFile));
      } else {
        showToast("Veuillez déposer un fichier image valide.", "error");
      }
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const selectedFile = e.target.files[0];
      setFile(selectedFile);
      setPreviewUrl(URL.createObjectURL(selectedFile));
    }
  };

  const clearSelection = () => {
    setFile(null);
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
      setPreviewUrl(null);
    }
  };

  const handleAnalyze = async () => {
    if (!file) return;
    setAnalyzing(true);

    try {
      // Convert file to base64
      const reader = new FileReader();
      const base64Promise = new Promise<string>((resolve, reject) => {
        reader.onload = () => {
          const result = reader.result as string;
          // Strip data URI scheme prefix (e.g. "data:image/jpeg;base64,")
          const base64Data = result.split(',')[1];
          resolve(base64Data);
        };
        reader.onerror = (err) => reject(err);
      });

      reader.readAsDataURL(file);
      const base64Data = await base64Promise;

      // Extract token from supabase session
      const { data: { session } } = await supabase.auth.getSession();
      const token = session?.access_token;

      if (!token) {
        showToast("Session expirée. Veuillez vous reconnecter.", "error");
        setAnalyzing(false);
        return;
      }

      const response = await fetch('/api/analyze-product-image', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          imageBase64: base64Data,
          mimeType: file.type
        })
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || `Erreur serveur : ${response.status}`);
      }

      const productData = await response.json();
      showToast("Analyse IA réussie ! Remplissage automatique du formulaire...", "success");
      onSuccess(productData, file);
      onClose();
      clearSelection();
    } catch (err: any) {
      console.error(err);
      setAnalyzing(false);
      showToast(err.message || "Impossible de joindre le service d'analyse d'image.", "error");
    } finally {
      setAnalyzing(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div className="relative w-full max-w-lg overflow-hidden bg-white dark:bg-[#1a1a1a] border border-slate-200 dark:border-neutral-800 rounded-2xl shadow-2xl transition duration-300">
        
        {/* Header */}
        <div className="p-6 border-b border-slate-100 dark:border-neutral-800 flex justify-between items-center bg-slate-50/50 dark:bg-neutral-900/50">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 rounded-xl">
              <Sparkles className="w-5 h-5 animate-pulse" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-slate-800 dark:text-white">Création par IA</h3>
              <p className="text-xs text-slate-400 dark:text-neutral-500">Générez un produit à partir d'une photo</p>
            </div>
          </div>
          <button 
            type="button" 
            onClick={onClose} 
            className="p-1.5 hover:bg-slate-100 dark:hover:bg-neutral-800 text-slate-400 dark:text-neutral-500 hover:text-slate-600 dark:hover:text-neutral-300 rounded-lg transition"
            disabled={analyzing}
          >
            <X size={18} />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 flex flex-col gap-6">
          {!previewUrl ? (
            <div
              onDragEnter={handleDrag}
              onDragOver={handleDrag}
              onDragLeave={handleDrag}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              className={`border-2 border-dashed rounded-xl p-8 flex flex-col items-center justify-center gap-3 cursor-pointer transition ${
                dragActive 
                  ? 'border-indigo-500 bg-indigo-50/10 dark:bg-indigo-950/10' 
                  : 'border-slate-200 dark:border-neutral-800 hover:border-slate-400 dark:hover:border-neutral-700'
              }`}
            >
              <input 
                ref={fileInputRef}
                type="file" 
                className="hidden" 
                accept="image/*" 
                onChange={handleFileChange}
              />
              <div className="p-4 bg-slate-50 dark:bg-neutral-900 rounded-full text-slate-400 dark:text-neutral-500">
                <Upload size={28} />
              </div>
              <div className="text-center">
                <span className="text-sm font-bold text-slate-700 dark:text-neutral-300 block">Glissez une photo ici</span>
                <span className="text-xs text-slate-400 dark:text-neutral-500 mt-1 block">ou cliquez pour parcourir vos fichiers</span>
              </div>
            </div>
          ) : (
            <div className="relative rounded-xl border border-slate-100 dark:border-neutral-800 overflow-hidden bg-slate-50 dark:bg-neutral-900 flex justify-center items-center h-64">
              <img src={previewUrl} className="max-h-full max-w-full object-contain" alt="Preview" />
              
              {!analyzing && (
                <button
                  type="button"
                  onClick={clearSelection}
                  className="absolute top-3 right-3 p-1.5 bg-rose-500 hover:bg-rose-600 text-white rounded-lg shadow-md transition"
                >
                  <X size={16} />
                </button>
              )}
            </div>
          )}

          {/* Action Footer */}
          <div className="flex gap-3 justify-end items-center">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 text-sm font-bold text-slate-600 dark:text-neutral-300 hover:bg-slate-50 dark:hover:bg-neutral-900 border border-slate-200 dark:border-neutral-800 rounded-xl transition"
              disabled={analyzing}
            >
              Annuler
            </button>
            <button
              type="button"
              onClick={handleAnalyze}
              disabled={!file || analyzing}
              className="px-5 py-2.5 text-sm font-bold text-white bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed rounded-xl shadow-lg hover:shadow-xl transition flex items-center gap-2"
            >
              {analyzing ? (
                <>
                  <Loader className="w-4 h-4 animate-spin" />
                  Analyse en cours...
                </>
              ) : (
                <>
                  <Sparkles size={16} />
                  Analyser avec Gemini
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
