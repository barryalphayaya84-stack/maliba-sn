import { supabase } from '../lib/supabaseClient';

export interface PlatformConfig {
  platformName: string; supportEmail: string; supportPhone: string;
  currency: string; language: string; timezone: string; country: string;
  merchantCommission: number; flatFee: number; minPayout: number;
  paymentMethods: { wave: boolean; orangeMoney: boolean; freeMoney: boolean; card: boolean; transfer: boolean; };
  vatRate: number;
  deliveryDakarDays: number; deliveryRegionsDays: number; deliveryIntlDays: number;
  deliveryDakarFee: number; deliveryRegionsFee: number;
  orderProcessingDelay: string; autoCancelDelay: string; autoTracking: boolean;
  seoTitle: string; seoDesc: string; seoKeywords: string;
  productsPerPage: number; priceDisplay: string;
  cguRequired: boolean; verifiedBadge: boolean; reviewsActive: boolean;
  maintenanceMode: boolean; maintenanceMessage: string;
  gaId: string; fbPixelId: string; publicApiActive: boolean;
}

const FALLBACK_CONFIG: PlatformConfig = {
  platformName: 'Maliba Store', supportEmail: 'support@maliba.os',
  supportPhone: '+221 33 000 00 00', currency: 'XOF', language: 'Français',
  timezone: 'UTC+0 (Dakar)', country: 'Sénégal', merchantCommission: 12,
  flatFee: 200, minPayout: 5000,
  paymentMethods: { wave: true, orangeMoney: true, freeMoney: true, card: true, transfer: false },
  vatRate: 18, deliveryDakarDays: 1, deliveryRegionsDays: 3, deliveryIntlDays: 14,
  deliveryDakarFee: 1000, deliveryRegionsFee: 2500,
  orderProcessingDelay: '24h', autoCancelDelay: '48h', autoTracking: true,
  seoTitle: 'Maliba Store - Marketplace Sénégal',
  seoDesc: 'Achetez et vendez en toute sécurité au Sénégal sur Maliba Store.',
  seoKeywords: 'ecommerce, senegal, dakar, vente en ligne, maliba',
  productsPerPage: 24, priceDisplay: 'TTC', cguRequired: true,
  verifiedBadge: true, reviewsActive: true, maintenanceMode: false,
  maintenanceMessage: 'Maliba Store est en maintenance. Nous revenons très vite.',
  gaId: '', fbPixelId: '', publicApiActive: false,
};

let cachedConfig: PlatformConfig | null = null;
let cacheTimestamp = 0;
const CACHE_TTL_MS = 5 * 60 * 1000;

export async function fetchPlatformConfig(): Promise<PlatformConfig> {
  if (cachedConfig && Date.now() - cacheTimestamp < CACHE_TTL_MS) return cachedConfig;
  try {
    const { data, error } = await supabase.rpc('get_platform_config');
    if (error || !data) throw new Error('Config non disponible');
    cachedConfig = { ...FALLBACK_CONFIG, ...data };
    cacheTimestamp = Date.now();
    return cachedConfig;
  } catch {
    return FALLBACK_CONFIG;
  }
}

export function invalidatePlatformConfigCache() {
  cachedConfig = null;
  cacheTimestamp = 0;
}
