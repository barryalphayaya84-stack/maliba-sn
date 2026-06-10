
import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabaseClient';

let cachedCategoryNames: string[] | null = null;
let activeFetchPromise: Promise<string[]> | null = null;

export function useActiveCategories() {
  const [activeCategoryNames, setActiveCategoryNames] = useState<string[]>(
    cachedCategoryNames || []
  );
  const [loading, setLoading] = useState(!cachedCategoryNames);

  useEffect(() => {
    if (cachedCategoryNames) {
      setActiveCategoryNames(cachedCategoryNames);
      setLoading(false);
      return;
    }

    async function fetchCategories() {
      if (activeFetchPromise) {
        try {
          const names = await activeFetchPromise;
          cachedCategoryNames = names;
          setActiveCategoryNames(names);
        } catch (err) {
          console.error(err);
        } finally {
          setLoading(false);
        }
        return;
      }

      activeFetchPromise = (async () => {
        try {
          const { data, error } = await supabase
            .from('categories')
            .select('name')
            .eq('status', 'Active');
          
          if (error) throw error;
          const names = data ? data.map(c => c.name) : [];
          cachedCategoryNames = names;
          return names;
        } catch (err) {
          console.error("Error fetching active category names inside promise:", err);
          return [];
        }
      })();

      try {
        const names = await activeFetchPromise;
        setActiveCategoryNames(names);
      } catch (err) {
        console.error("Error resolving category fetch promise:", err);
      } finally {
        setLoading(false);
        activeFetchPromise = null;
      }
    }

    fetchCategories();
  }, []);

  return { activeCategoryNames, loading };
}

