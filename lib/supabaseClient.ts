import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('[MALIBA] Variables VITE_SUPABASE_URL et VITE_SUPABASE_ANON_KEY manquantes. Vérifiez votre fichier .env');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
    storageKey: 'maliba-v3-auth-token',
    // Correction pour l'erreur: Lock "lock:maliba-v3-auth-token" was released because another request stole it
    // On utilise un verrou (lock) passif pour éviter les conflits dans les environnements de preview
    // @ts-ignore
    lock: async (name: string, acquireTimeout: number, fn: () => Promise<any>) => {
      return await fn();
    },
  },
  realtime: {
    params: {
      eventsPerSecond: 5,
    },
  },
  global: {
    headers: {
      'x-app-name': 'maliba-marketplace',
    },
  },
});

// Optimise les images Supabase Storage
export const getOptimizedImageUrl = (url: string | null | undefined, width: number): string | null => {
  if (!url) return null;
  try {
    if (url.includes('supabase.co/storage/v1/object/')) {
      return url.replace('/object/', '/render/image/') + `?width=${width}&resize=contain&quality=80`;
    }
    return url;
  } catch {
    return url;
  }
};