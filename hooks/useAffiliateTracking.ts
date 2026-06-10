import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { supabase } from '../lib/supabaseClient';

// Helper to set cookie
const setCookie = (name: string, value: string, days: number) => {
  const expires = new Date();
  expires.setTime(expires.getTime() + days * 24 * 60 * 60 * 1000);
  document.cookie = `${name}=${value};expires=${expires.toUTCString()};path=/`;
};

// Helper to get cookie
const getCookie = (name: string) => {
  const value = `; ${document.cookie}`;
  const parts = value.split(`; ${name}=`);
  if (parts.length === 2) return parts.pop()?.split(';').shift();
  return null;
};

export const useAffiliateTracking = () => {
  const location = useLocation();

  useEffect(() => {
    const handleAffiliateClick = async () => {
      const searchParams = new URLSearchParams(location.search);
      const refCode = searchParams.get('ref');
      const campaignCode = searchParams.get('campaign');

      if (refCode) {
        // Check if code exists and is active
        const { data: affiliate } = await supabase
          .from('affiliates')
          .select('id, status')
          .eq('referral_code', refCode)
          .maybeSingle();

        if (affiliate && affiliate.status === 'active') {
          // Store in cookie for 30 days
          setCookie('maliba_ref', refCode, 30);
          
          let linkId = null;
          if (campaignCode) {
            // Match against short_code OR campaign_name (if it's a campaign)
            // Note: Postgres doesn't easily compare slugified text in a simple query without a custom function,
            // but we can try to find exact match or filter client-side if needed.
            // Best approach: store the campaign_slug in the DB? 
            // For now, let's try matching both fields.
            const { data: linkMatch } = await supabase
              .from('affiliate_links')
              .select('id, target_url, campaign_name, short_code, campaign_slug')
              .eq('affiliate_id', affiliate.id)
              .or(`short_code.eq.${campaignCode},campaign_slug.eq.${campaignCode}`)
              .maybeSingle();
            
            if (linkMatch) {
               linkId = linkMatch.id;
               setCookie('maliba_link_id', linkId, 30);
               // Increment click counter on the link
               // @ts-ignore
               await supabase.rpc('increment_link_clicks', { link_uuid: linkId }).catch(() => {});

               // REDIRECTION LOGIC: If a target URL exists and we are on a technical link, redirect
               const currentPath = window.location.pathname;
               if (linkMatch.target_url && (currentPath === '/' || currentPath === '/mon-espace-affilie')) {
                  console.log("Redirecting to target URL:", linkMatch.target_url);
                  // Ensure we don't lose the ref for cookie setting on the next page
                  const targetUrlWithRef = linkMatch.target_url.includes('?') 
                    ? `${linkMatch.target_url}&ref=${refCode}` 
                    : `${linkMatch.target_url}?ref=${refCode}`;
                  
                  window.location.href = targetUrlWithRef;
                  return; // Stop execution here
               }
            }
          }

          let cookieId = getCookie('maliba_cookie_id');
          if (!cookieId) {
            cookieId = crypto.randomUUID();
            setCookie('maliba_cookie_id', cookieId, 30);
          }

          // In a real scenario we could check if we already tracked this click recently
          // Record click
          await supabase.from('affiliate_clicks').insert([
            {
              affiliate_id: affiliate.id,
              link_id: linkId,
              cookie_id: cookieId,
              landing_url: window.location.href,
              referrer_url: document.referrer || null,
              user_agent: navigator.userAgent
            }
          ]);
        }
      }
    };

    handleAffiliateClick();
  }, [location.search]);

  const trackConversion = async (orderId: string, orderAmount: number, items: unknown[] = []) => {
    const refCode = getCookie('maliba_ref');
    if (!refCode) return;

    try {
      const { data, error } = await supabase.rpc('track_affiliate_conversion', {
        p_order_id: orderId,
        p_referral_code: refCode
      });

      if (error) throw error;

      if (data && !data.success) {
        console.warn('Affiliate conversion skip:', data.message);
        return;
      }

      const linkId = getCookie('maliba_link_id');
      if (linkId) {
         // @ts-ignore
         await supabase.rpc('increment_link_conversions', { link_uuid: linkId }).catch(() => {});
      }
    } catch (err) {
      console.error('Failed to track conversion:', err);
    }
  };

  return { trackConversion };
};
