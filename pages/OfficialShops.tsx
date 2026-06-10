
import React, { useState, useEffect, useMemo } from 'react';
import { 
  BadgeCheck, Store, Search, ArrowRight, Loader, 
  Star, Users, ShieldCheck, Maximize2, X
} from 'lucide-react';
import { supabase } from '../lib/supabaseClient';
import { Shop, Category } from '../types';
import { SectionHeader } from '../components/UI';
import { Link } from 'react-router-dom';

const OfficialShopCard: React.FC<{ shop: Shop }> = ({ shop }) => {
  return (
    <div className="bg-white dark:bg-dark-lighter border border-gray-100 dark:border-gray-800 rounded-[2.5rem] overflow-hidden group transition-all duration-500 hover:shadow-2xl hover:-translate-y-2 flex flex-col h-full relative">
      {/* Banner */}
      <div className="h-28 md:h-36 bg-gray-100 dark:bg-gray-800 relative overflow-hidden">
        {shop.banner ? (
          <img src={shop.banner} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110 opacity-90" alt={shop.name} />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-primary/20 to-purple-600/20"></div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent"></div>
        <div className="absolute bottom-3 left-4 flex items-center gap-1.5 text-white">
          <BadgeCheck size={16} fill="#00b4ff" className="text-white" />
          <span className="text-[10px] font-black uppercase tracking-widest">Partenaire Certifié</span>
        </div>
      </div>

      {/* Content */}
      <div className="px-6 pb-6 -mt-8 relative z-10 flex flex-col flex-1">
        <div className="w-20 h-20 bg-white dark:bg-dark border-4 border-white dark:border-dark-lighter rounded-[1.5rem] overflow-hidden shadow-xl mb-4 group-hover:rotate-3 transition-transform duration-500">
          <img src={shop.logo || 'https://via.placeholder.com/100'} className="w-full h-full object-contain p-1" alt={shop.name} />
        </div>

        <div className="flex-1">
          <h3 className="font-display font-black text-xl text-gray-900 dark:text-white mb-1 flex items-center gap-2 group-hover:text-primary transition-colors uppercase italic tracking-tighter">
            {shop.name}
          </h3>
          <p className="text-xs text-gray-500 dark:text-gray-400 mb-4 line-clamp-2 leading-relaxed italic">
            {shop.description || "Boutique officielle proposant des produits de qualité supérieure certifiés par MALIBA."}
          </p>

          <div className="grid grid-cols-2 gap-2 mb-6">
            <div className="bg-gray-50 dark:bg-white/5 p-2 rounded-xl text-center">
              <p className="text-[10px] font-black text-gray-400 uppercase tracking-tighter">Avis</p>
              <div className="flex items-center justify-center gap-1">
                <span className="text-sm font-black dark:text-white">{Number(shop.rating || 5.0).toFixed(1)}</span>
                <Star size={10} className="text-accent fill-accent" />
              </div>
            </div>
            <div className="bg-gray-50 dark:bg-white/5 p-2 rounded-xl text-center">
              <p className="text-[10px] font-black text-gray-400 uppercase tracking-tighter">Abonnés</p>
              <div className="flex items-center justify-center gap-1">
                <span className="text-sm font-black dark:text-white">{shop.followers_count?.toLocaleString() || '0'}</span>
                <Users size={10} className="text-primary" />
              </div>
            </div>
          </div>
        </div>

        <Link 
          to={`/shops/${shop.id}`} 
          className="w-full bg-gray-900 dark:bg-white text-white dark:text-black text-center py-4 rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] hover:bg-primary hover:text-white transition-all shadow-lg group-active:scale-95"
        >
          Découvrir la boutique
        </Link>
      </div>
    </div>
  );
};

export const OfficialShopsPage: React.FC = () => {
  const [shops, setShops] = useState<Shop[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [activeCategory, setActiveCategory] = useState('Tous');

  useEffect(() => {
    fetchCategories();
    const fetchShops = async () => {
      setLoading(true);
      try {
        const { data, error } = await supabase
          .from('shops')
          .select('*, shop_followers(count)')
          .in('status', ['active', 'Validated']) // Strict filter for active shops
          .or('is_verified.eq.true,verified.eq.true')
          .order('created_at', { ascending: false });

        if (error) throw error;
        if (data) {
          const formatted = data.map((s: unknown) => ({
            ...s,
            followers_count: s.shop_followers?.[0]?.count || 0
          }));
          setShops(formatted as Shop[]);
        }
      } catch (err) {
        console.error("Erreur chargement boutiques officielles:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchShops();
    window.scrollTo(0, 0);
  }, []);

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

  const filteredShops = useMemo(() => {
    return (shops || []).filter(shop => {
      const matchesSearch = (shop.name || '').toLowerCase().includes(searchTerm.toLowerCase());
      const matchesCategory = activeCategory === 'Tous' || 
                             (shop.category && shop.category.toLowerCase().includes(activeCategory.toLowerCase()));
      return matchesSearch && matchesCategory;
    });
  }, [shops, searchTerm, activeCategory]);

  return (
    <div className="min-h-screen bg-white dark:bg-black pb-24 animate-fade-in">
      {/* HEADER SECTION */}
      <header className="relative bg-gray-900 pt-20 pb-24 overflow-hidden">
        <div className="absolute inset-0 z-0">
          <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-primary/10 rounded-full blur-[120px] -translate-y-1/2 translate-x-1/2"></div>
          <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-purple-600/10 rounded-full blur-[100px] translate-y-1/2 -translate-x-1/2"></div>
        </div>
        
        <div className="max-w-[1280px] mx-auto px-3 md:px-6 relative z-10 text-center">
          <div className="inline-flex items-center gap-2 bg-blue-600/10 backdrop-blur-xl px-4 py-2 rounded-full border border-blue-600/20 text-blue-400 text-[10px] font-black uppercase tracking-[0.2em] mb-6">
            <BadgeCheck size={14} fill="currentColor" /> Garantie Maliba
          </div>
          <h1 className="text-4xl md:text-6xl lg:text-7xl font-display font-black text-white uppercase italic tracking-tighter leading-[0.85] mb-6">
            Boutiques <span className="text-primary">Officielles</span>
          </h1>
          <p className="text-gray-400 text-lg md:text-xl max-w-2xl mx-auto font-medium leading-relaxed">
            Achetez en toute confiance auprès des marques leaders et des boutiques certifiées pour leur qualité et leur fiabilité.
          </p>
        </div>
      </header>

      {/* FILTER BAR */}
      <div className="max-w-[1280px] mx-auto px-3 md:px-6 -mt-10 relative z-20">
        <div className="bg-white dark:bg-dark-lighter rounded-3xl shadow-2xl p-4 border border-gray-100 dark:border-gray-800 flex flex-col md:flex-row gap-4 items-center">
          <div className="relative flex-1 w-full">
            <Search className="absolute left-4 top-3.5 text-gray-400" size={20} />
            <input 
              type="text" 
              placeholder="Rechercher une marque certifiée..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-12 pr-4 py-4 bg-gray-50 dark:bg-dark rounded-2xl outline-none focus:ring-2 focus:ring-primary/20 dark:text-white font-bold"
            />
          </div>
          <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1 w-full md:w-auto">
            {['Tous', ...categories.slice(0, 7).map(c => c.name)].map(catName => (
              <button
                key={catName}
                onClick={() => setActiveCategory(catName)}
                className={`px-6 py-3 rounded-xl text-xs font-black uppercase tracking-widest whitespace-nowrap transition-all ${activeCategory === catName ? 'bg-primary text-white shadow-lg' : 'bg-gray-50 dark:bg-dark text-gray-500 hover:bg-gray-100'}`}
              >
                {catName}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* MAIN GRID */}
      <main className="max-w-[1280px] mx-auto px-3 md:px-6 py-16">
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
            {[1, 2, 3, 4, 5, 6, 7, 8].map(i => (
              <div key={i} className="bg-gray-100 dark:bg-dark-lighter rounded-[2.5rem] h-[400px] animate-pulse"></div>
            ))}
          </div>
        ) : (filteredShops || []).length === 0 ? (
          <div className="text-center py-20 bg-gray-50 dark:bg-dark-lighter rounded-[3rem] border border-dashed border-gray-200 dark:border-gray-800">
             <div className="w-20 h-20 bg-white dark:bg-dark rounded-full flex items-center justify-center mx-auto mb-6 shadow-sm">
                <Store size={32} className="text-gray-300" />
             </div>
             <h3 className="text-xl font-bold dark:text-white">Aucune boutique certifiée</h3>
             <p className="text-gray-500 mt-2">Nous n'avons trouvé aucune boutique correspondant à vos critères.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
            {(filteredShops || []).map(shop => (
              <OfficialShopCard key={shop.id} shop={shop} />
            ))}
          </div>
        )}
      </main>

      {/* TRUST FOOTER SECTION */}
      <section className="max-w-[1280px] mx-auto px-3 md:px-6 mt-12">
        <div className="bg-gradient-to-br from-blue-600 to-indigo-800 rounded-[3rem] p-10 md:p-16 text-white relative overflow-hidden shadow-2xl">
          <div className="absolute top-0 right-0 p-10 opacity-10 rotate-12"><ShieldCheck size={200} /></div>
          <div className="relative z-10 max-w-2xl">
            <h2 className="text-3xl md:text-5xl font-black uppercase italic tracking-tighter leading-none mb-6">
              Pourquoi choisir <br />une Boutique Officielle ?
            </h2>
            <div className="grid md:grid-cols-2 gap-8 mt-10">
              <div className="flex gap-4">
                <div className="bg-white/20 p-3 rounded-2xl h-fit"><BadgeCheck size={24} /></div>
                <div>
                  <h4 className="font-bold text-lg mb-1">Produits Authentiques</h4>
                  <p className="text-blue-100 text-sm opacity-80 leading-relaxed">Garanti 100% d'origine par les marques et MALIBA.</p>
                </div>
              </div>
              <div className="flex gap-4">
                <div className="bg-white/20 p-3 rounded-2xl h-fit"><ShieldCheck size={24} /></div>
                <div>
                  <h4 className="font-bold text-lg mb-1">SAV Prioritaire</h4>
                  <p className="text-blue-100 text-sm opacity-80 leading-relaxed">Traitement ultra-rapide en cas de retour ou réclamation.</p>
                </div>
              </div>
            </div>
            <div className="mt-12">
              <Link to="/about" className="inline-flex items-center gap-2 bg-white text-blue-900 px-8 py-4 rounded-2xl font-black uppercase tracking-widest text-xs hover:scale-105 transition-transform shadow-xl">
                En savoir plus <ArrowRight size={16} />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
