
import React, { createContext, useContext, useState, useEffect } from 'react';
import { supabase } from '../lib/supabaseClient';
import { useAuth } from './AuthContext';
import fr from '../src/locales/fr.json';
import en from '../src/locales/en.json';

type Lang = 'fr' | 'en';
type Theme = 'light' | 'dark';

interface UIContextType {
  theme: Theme;
  toggleTheme: () => void;
  lang: Lang;
  setLang: (lang: Lang) => void;
  t: (key: string) => string;
  wishlist: string[];
  toggleWishlist: (productId: string) => Promise<void>;
  isInWishlist: (productId: string) => boolean;
}

const UIContext = createContext<UIContextType | null>(null);

const translations: Record<Lang, Record<string, string>> = { fr, en };

export const UIProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user } = useAuth();
  const [theme, setTheme] = useState<Theme>('light');
  const [lang, setLang] = useState<Lang>('fr');
  const [wishlist, setWishlist] = useState<string[]>([]);
  const showToast = (msg: string, _type = 'success') => {
    const el = document.createElement('div');
    el.style.cssText = 'position:fixed;bottom:1rem;right:1rem;z-index:9999;padding:.75rem 1rem;border-radius:.75rem;background:#22c55e;color:white;font-size:.875rem;box-shadow:0 4px 6px rgba(0,0,0,.15)';
    el.textContent = msg;
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 3000);
  };

  useEffect(() => {
    const savedTheme = localStorage.getItem('theme') as Theme;
    if (savedTheme) {
      setTheme(savedTheme);
      if (savedTheme === 'dark') document.documentElement.classList.add('dark');
    }
  }, []);

  useEffect(() => {
    if (!user) { setWishlist([]); return; }
    const fetchFavorites = async () => {
        try {
            const { data } = await supabase.from('favorites').select('product_id').eq('user_id', user.id);
            if (data) setWishlist(data.map((item: unknown) => item.product_id));
        } catch (err) { console.warn(err); }
    };
    fetchFavorites();
  }, [user]);

  const toggleTheme = () => {
    const newTheme = theme === 'light' ? 'dark' : 'light';
    setTheme(newTheme);
    localStorage.setItem('theme', newTheme);
    if (newTheme === 'dark') document.documentElement.classList.add('dark');
    else document.documentElement.classList.remove('dark');
  };

  const toggleWishlist = async (productId: string) => {
    const { data: { user: currentUser } } = await supabase.auth.getUser();
    const userId = currentUser?.id || user?.id;
    if (!userId) { showToast("Veuillez vous connecter pour gérer vos favoris."); return; }

    const isExistLocally = wishlist.includes(productId);
    
    // Mise à jour optimiste
    setWishlist(prev => isExistLocally ? prev.filter(id => id !== productId) : [...prev, productId]);

    try {
        if (isExistLocally) {
            await supabase.from('favorites').delete().eq('user_id', userId).eq('product_id', productId);
        } else {
            const { error } = await supabase.from('favorites').insert([{ user_id: userId, product_id: productId }]);
            
            // CORRECTION CRITIQUE DU BUG 23505
            // Si l'erreur est une violation de contrainte unique, on ne fait rien car l'objet est déjà là.
            if (error && error.code === '23505') {
                return;
            } else if (error) throw error;
        }
    } catch (err) {
        console.error("Supabase Error toggleWishlist:", err);
        // Rollback en cas d'erreur réelle
        setWishlist(prev => isExistLocally ? [...prev, productId] : prev.filter(id => id !== productId));
        if (err.code !== '42P01' && !err.message?.includes("Failed to fetch")) {
            showToast("Erreur de synchronisation des favoris.");
        }
    }
  };

  const isInWishlist = (productId: string) => wishlist.includes(productId);
  
  // P9-4 : Fallback logic for translations
  const t = (key: string) => {
    return translations[lang][key] || translations['fr'][key] || key;
  };

  return (
    <UIContext.Provider value={{ theme, toggleTheme, lang, setLang, t, wishlist, toggleWishlist, isInWishlist }}>
      {children}
    </UIContext.Provider>
  );
};

export const useUI = () => {
  const context = useContext(UIContext);
  if (!context) throw new Error("useUI must be used within UIProvider");
  return context;
};
