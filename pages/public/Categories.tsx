
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, ChevronRight, ShoppingBag, ArrowRight, Grid } from 'lucide-react';
import * as LucideIcons from 'lucide-react';
import { supabase } from '../../lib/supabaseClient';
import { Product, Category } from '../../types';
import { ProductCard, ProductSkeleton } from '../../components/UI';

// Fonction utilitaire pour récupérer l'icône Lucide par son nom
const DynamicIcon = ({ name, size = 16, className = "" }: { name: string, size?: number, className?: string }) => {
  const IconComponent = (LucideIcons as any)[name];
  if (!IconComponent) return <Grid size={size} className={className} />;
  return <IconComponent size={size} className={className} />;
};

export const Categories: React.FC = () => {
    const [categories, setCategories] = useState<Category[]>([]);
    const [selectedCategory, setSelectedCategory] = useState<Category | null>(null);
    const [products, setProducts] = useState<Product[]>([]);
    const [loading, setLoading] = useState(true);
    const [loadingCategories, setLoadingCategories] = useState(true);
    
    useEffect(() => {
        const fetchCategories = async () => {
          try {
            setLoadingCategories(true);
            const { data, error } = await supabase
              .from('categories')
              .select('*')
              .eq('status', 'Active')
              .order('name', { ascending: true });

            if (error) throw error;
            if (data && data.length > 0) {
              setCategories(data as Category[]);
              setSelectedCategory(data[0] as Category);
            }
          } catch (err) {
            console.error("[MALIBA] Erreur fetch categories:", err);
          } finally {
            setLoadingCategories(false);
          }
        };

        fetchCategories();
        window.scrollTo(0, 0);
    }, []);

    useEffect(() => {
        const fetchCategoryProducts = async () => {
            if (!selectedCategory) return;
            setLoading(true);
            try {
                const categoryTerm = selectedCategory.name.split(' ')[0]; 
                
                const { data, error } = await supabase
                    .from('products')
                    .select('*, shops!inner(name, is_verified, trust_badge_color, status)')
                    .eq('status', 'active')
                    .ilike('category', `%${categoryTerm}%`)
                    .in('shops.status', ['active', 'Validated'])
                    .limit(20);

                if (error) throw error;
                if (data) {
                     const formatted = data.map((p: unknown) => ({
                        ...p,
                        discountPrice: p.discount_price,
                        shop_name: p.shops?.name,
                        shop_is_verified: p.shops?.is_verified,
                        shop_trust_badge_color: p.shops?.trust_badge_color
                    }));
                    setProducts(formatted);
                }
            } catch (err) { console.error(err); } finally { setLoading(false); }
        };
        if (selectedCategory) fetchCategoryProducts();
    }, [selectedCategory]);

    return (
        <div className="h-[calc(100vh-120px)] md:h-[calc(100vh-140px)] flex bg-gray-50 dark:bg-black overflow-hidden animate-fade-in">
            {/* SIDEBAR NAVIGATION */}
            <div className="w-[80px] md:w-[260px] h-full overflow-y-auto no-scrollbar bg-white dark:bg-dark-lighter border-r border-gray-100 dark:border-white/5 py-4 flex flex-col gap-1 px-2 md:px-3">
                {loadingCategories ? (
                  Array(10).fill(0).map((_, i) => (
                    <div key={i} className="w-full h-12 bg-gray-100 dark:bg-white/5 animate-pulse rounded-xl mb-1"></div>
                  ))
                ) : (
                  categories.map(cat => {
                    const isActive = selectedCategory?.id === cat.id;
                    return (
                        <button
                            key={cat.id}
                            onClick={() => setSelectedCategory(cat)}
                            className={`
                                group relative w-full text-left p-2 md:px-4 md:py-2.5 rounded-xl md:rounded-2xl transition-all duration-300 flex flex-col md:flex-row items-center md:gap-3
                                ${isActive 
                                    ? `bg-gray-100 dark:bg-white/10 ${cat.color ? cat.color.split(' ')[1] : 'text-primary'}` 
                                    : 'text-gray-400 hover:bg-gray-50 dark:hover:bg-white/5 hover:text-gray-600 dark:hover:text-gray-300'
                                }
                            `}
                        >
                            {/* Indicateur Actif (Mobile) */}
                            {isActive && <div className="md:hidden absolute left-0 top-1/2 -translate-y-1/2 w-1 h-8 rounded-r-full bg-current opacity-80"></div>}

                            <div className={`
                                p-2 rounded-xl transition-all duration-300 shrink-0
                                ${isActive 
                                    ? 'bg-white dark:bg-black shadow-sm scale-110' 
                                    : 'bg-transparent group-hover:scale-105'
                                }
                            `}>
                                {typeof cat.icon === 'string' ? (
                                  <DynamicIcon name={cat.icon} size={16} strokeWidth={isActive ? 2.5 : 2} />
                                ) : React.isValidElement(cat.icon) ? (
                                  React.cloneElement(cat.icon as React.ReactElement<any>, { size: 16, strokeWidth: isActive ? 2.5 : 2 })
                                ) : <Grid size={16} />}
                            </div>
                            
                            <span className={`
                                text-[8px] md:text-xs font-bold leading-tight text-center md:text-left line-clamp-2 w-full mt-1 md:mt-0
                                ${isActive ? 'font-black' : 'font-medium'}
                            `}>
                                {cat.name}
                            </span>
                            
                            {isActive && <ChevronRight size={14} className="ml-auto hidden md:block opacity-50" />}
                        </button>
                    );
                  })
                )}
            </div>

            {/* MAIN CONTENT */}
            <div className="flex-1 h-full overflow-y-auto custom-scrollbar p-3 md:p-6 bg-gray-50 dark:bg-black">
                
                {/* CATEGORY HEADER BANNER */}
                {selectedCategory ? (
                  <div className={`
                      relative rounded-[2rem] p-6 mb-6 overflow-hidden shadow-sm border border-gray-100 dark:border-white/5
                      ${selectedCategory.color ? selectedCategory.color.replace('text-', 'bg-').replace('100', '50') : 'bg-white'} 
                      dark:bg-dark-lighter
                  `}>
                      <div className="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                          <div>
                              <div className="flex items-center gap-2 mb-1">
                                  <span className={`p-1.5 rounded-lg bg-white/60 dark:bg-black/30 backdrop-blur-md ${selectedCategory.color?.split(' ')[1] || 'text-gray-900'}`}>
                                      {typeof selectedCategory.icon === 'string' ? (
                                        <DynamicIcon name={selectedCategory.icon} size={14} />
                                      ) : React.isValidElement(selectedCategory.icon) ? (
                                        React.cloneElement(selectedCategory.icon as React.ReactElement<any>, { size: 14 })
                                      ) : null}
                                  </span>
                                  <span className="text-[9px] font-black uppercase tracking-widest opacity-60 dark:text-gray-300">Catégorie</span>
                              </div>
                              <h2 className="text-xl md:text-2xl font-black uppercase italic tracking-tighter text-gray-900 dark:text-white leading-none">
                                  {selectedCategory.name}
                              </h2>
                          </div>
                          
                          <Link 
                              to={`/products?category=${encodeURIComponent(selectedCategory.name)}`} 
                              className="bg-white dark:bg-black text-gray-900 dark:text-white px-5 py-2.5 rounded-xl font-black uppercase text-[9px] tracking-widest shadow-sm hover:shadow-md hover:scale-105 transition-all flex items-center gap-2"
                          >
                              Tout voir <ArrowRight size={12} />
                          </Link>
                      </div>

                      {/* Décoration d'arrière-plan */}
                      <div className="absolute -bottom-4 -right-4 opacity-10 rotate-12 scale-150 pointer-events-none text-current text-primary">
                           {typeof selectedCategory.icon === 'string' ? (
                              <DynamicIcon name={selectedCategory.icon} size={120} />
                            ) : React.isValidElement(selectedCategory.icon) ? (
                              React.cloneElement(selectedCategory.icon as React.ReactElement<any>, { size: 120 })
                            ) : null}
                      </div>
                  </div>
                ) : (
                  <div className="w-full h-32 bg-white dark:bg-dark-lighter animate-pulse rounded-[2rem] mb-6"></div>
                )}

                {/* PRODUCTS GRID */}
                <div className="space-y-4">
                    <div className="flex justify-between items-center px-1">
                        <h3 className="text-xs font-black text-gray-400 uppercase tracking-widest flex items-center gap-2">
                            <ShoppingBag size={14}/> Populaires
                        </h3>
                        <span className="text-[9px] font-bold bg-white dark:bg-white/10 px-2 py-1 rounded-lg border border-gray-100 dark:border-white/5 text-gray-500 dark:text-gray-400">
                            {products.length} articles
                        </span>
                    </div>

                    {loading ? (
                        <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3 md:gap-4">
                            {[1,2,3,4,5,6,7,8].map(i => <ProductSkeleton key={i} />)}
                        </div>
                    ) : products.length === 0 ? (
                        <div className="flex flex-col items-center justify-center py-20 bg-white dark:bg-dark-lighter rounded-[2rem] border border-dashed border-gray-200 dark:border-gray-800">
                            <div className="w-16 h-16 bg-gray-50 dark:bg-white/5 rounded-full flex items-center justify-center mb-3">
                                <AlertCircle size={24} className="text-gray-300"/>
                            </div>
                            <p className="text-gray-400 font-bold text-[10px] uppercase tracking-widest">Aucun article disponible.</p>
                        </div>
                    ) : (
                        <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3 md:gap-4">
                            {products.map(product => (
                                <ProductCard key={product.id} product={product} />
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};
