
import React, { useState, useEffect } from 'react';
import { supabase } from '../../../lib/supabaseClient';
import { Product } from '../../../types';
import { ProductCard, ProductSkeleton, SectionHeader } from '../../UI';
import { ShoppingBasket } from 'lucide-react';

import { useActiveCategories } from '../../../hooks/useActiveCategories';

export const HomeFood: React.FC = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const { activeCategoryNames, loading: catsLoading } = useActiveCategories();

  useEffect(() => {
    const fetchFoodProducts = async () => {
      if (catsLoading) return;
      
      const isFoodActive = activeCategoryNames.some(name => name.toLowerCase().includes('alimentation'));
      if (!isFoodActive) {
        setProducts([]);
        setLoading(false);
        return;
      }

      setLoading(true);
      try {
        const { data, error } = await supabase
          .from('products')
          .select('*, shops!inner(name, is_verified, trust_badge_color, status)')
          .ilike('category', '%Alimentation%')
          .eq('status', 'active')
          .in('shops.status', ['active', 'Validated'])
          .order('created_at', { ascending: false })
          .limit(6);

        if (error) throw error;
        if (data) {
          setProducts(data.map((p: unknown) => ({
            ...p,
            discountPrice: p.discount_price,
            shop_name: p.shops?.name,
            shop_is_verified: p.shops?.is_verified
          })));
        }
      } catch (err) {
        console.error("Erreur HomeFood:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchFoodProducts();
  }, [catsLoading, activeCategoryNames]);

  if (!loading && products.length === 0) return null;

  return (
    <section className="w-full mb-0 mt-0">
      <SectionHeader 
        title="Alimentation & Boissons" 
        subtitle="Le meilleur du terroir" 
        icon={<ShoppingBasket className="text-green-600" size={20} />}
        linkText="Voir tout"
        linkTo="/products?category=Alimentation %26 Boissons"
        bgClass="bg-green-700"
      />
      
      <div className="w-full max-w-[1600px] mx-auto px-0 sm:px-2 pt-4 pb-4">
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2">
          {loading 
            ? [1, 2, 3, 4, 5, 6].map(i => <ProductSkeleton key={i} />) 
            : products.map(product => (
                <ProductCard key={product.id} product={product} showCartButton={false} showBuyButton={products.length !== 3} />
              ))
          }
        </div>
      </div>
    </section>
  );
};
