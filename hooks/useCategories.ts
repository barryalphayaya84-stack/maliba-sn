
import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabaseClient';
import { Category } from '../types';

export function useCategories() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<any>(null);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        setLoading(true);
        // Filtrer uniquement les catégories actives comme demandé
        const { data, error: fetchError } = await supabase
          .from('categories')
          .select('*')
          .eq('status', 'Active')
          .order('name', { ascending: true });

        if (fetchError) throw fetchError;
        
        if (data) {
          setCategories(data as Category[]);
        }
      } catch (err) {
        console.error('[useCategories] Error fetching categories:', err);
        setError(err);
      } finally {
        setLoading(false);
      }
    };

    fetchCategories();
  }, []);

  return { categories, loading, error };
}
