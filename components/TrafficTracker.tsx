
import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { supabase } from '../lib/supabaseClient';
import { useAuth } from '../contexts/AuthContext';

/**
 * COMPOSANT ANALYTICS TRACKER
 * Connecté à la table 'page_views' pour le Dashboard Admin (Maliba OS).
 * 
 * Fonctionnalités :
 * - UUID de session persistant (sessionStorage)
 * - Détection Mobile/Desktop
 * - Géolocalisation IP (API externe avec fallback et cache)
 * - Mode silencieux (ne bloque jamais l'UI)
 */
export const AnalyticsTracker = () => {
  const location = useLocation();
  const { user } = useAuth();
  const lastPathRef = useRef<string | null>(null);

  useEffect(() => {
    const currentPath = location.pathname + location.search;

    // Évite les doublons immédiats (ex: re-render React strict mode)
    if (lastPathRef.current === currentPath) return;
    lastPathRef.current = currentPath;

    const trackPageView = async () => {
      try {
        // 1. Session ID (Persistant pour la durée de l'onglet)
        let sessionId = sessionStorage.getItem('maliba_session_id');
        if (!sessionId) {
          sessionId = crypto.randomUUID();
          sessionStorage.setItem('maliba_session_id', sessionId);
        }

        // 2. Détection Device
        const ua = navigator.userAgent;
        const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(ua);
        const deviceType = isMobile ? 'mobile' : 'desktop';

        // 3. Referrer (Source du trafic)
        let referrer = sessionStorage.getItem('maliba_referrer');
        if (!referrer) {
          referrer = document.referrer || 'Direct';
          sessionStorage.setItem('maliba_referrer', referrer);
        }

        // 4. Géolocalisation (Appel API non-bloquant avec cache session pour limiter les appels)
        let userLocation = sessionStorage.getItem('maliba_geo_loc');
        if (!userLocation) {
            try {
                // Timeout de 1.5s pour ne pas retarder l'envoi si l'API IP est lente
                const controller = new AbortController();
                const timeoutId = setTimeout(() => controller.abort(), 1500);
                
                const res = await fetch('https://ipapi.co/json/', { signal: controller.signal });
                if (res.ok) {
                    const data = await res.json();
                    if (data && data.city) {
                        userLocation = `${data.city}, ${data.country_name}`;
                        sessionStorage.setItem('maliba_geo_loc', userLocation);
                    }
                }
                clearTimeout(timeoutId);
            } catch (e) {
                // Echec silencieux (AdBlocker ou Timeout) -> On continue sans localisation
            }
        }

        // 5. Envoi des données vers Supabase (Table page_views)
        await supabase.from('page_views').insert({
          session_id: sessionId,
          user_id: user?.id || null, // Lie la visite au compte si connecté
          path: currentPath,
          device_type: deviceType,
          referrer: referrer,
          location: userLocation || 'Inconnu',
          created_at: new Date().toISOString()
        });

      } catch (err) {
        // Mode Silencieux Total : L'app ne doit jamais planter à cause des analytics
        console.warn("Analytics tracking skipped (Network/AdBlock)");
      }
    };

    trackPageView();
  }, [location.pathname, location.search, user?.id]);

  useEffect(() => {
    const handleCartItemAdded = (event: any) => {
      try {
        const item = event.detail;
        if (item && item.id && item.shop_id) {
          const todayStr = new Date().toISOString().split('T')[0];
          
          // Increment product additions
          supabase.rpc('increment_vendor_product_metric', {
            p_shop_id: item.shop_id,
            p_product_id: item.id,
            p_date: todayStr,
            p_metric: 'cart_additions',
            p_increment: 1,
            p_revenue_add: 0
          }).then();

          // Increment daily additions
          supabase.rpc('increment_vendor_daily_metric', {
            p_shop_id: item.shop_id,
            p_date: todayStr,
            p_metric: 'cart_additions',
            p_increment: 1,
            p_revenue_add: 0
          }).then();
        }
      } catch (err) {
        console.warn("Telemetry cart added trigger error", err);
      }
    };

    window.addEventListener('cart_item_added', handleCartItemAdded);
    return () => {
      window.removeEventListener('cart_item_added', handleCartItemAdded);
    };
  }, []);

  return null; // Composant logique invisible
};
