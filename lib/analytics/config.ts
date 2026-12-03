export type TrackingConfig = { enabled: boolean; environment: 'production' | 'test' | 'disabled'; gtmId: string;
  ga4Id: string; metaPixelId: string; clarityId: string; allowedHosts: string[] }
export function trackingConfig(env = process.env): TrackingConfig {
  // CONTEXT is a build variable, not a reliable Functions runtime variable.
  // This explicit marker must be scoped to production in BOTH Builds and Functions.
  const production = env.DYANE_ANALYTICS_DEPLOYMENT === 'production' && (!env.CONTEXT || env.CONTEXT === 'production')
  const test = env.DYANE_ANALYTICS_ENV === 'test' && env.DYANE_ANALYTICS_DEPLOYMENT !== 'production'
  const environment = production && env.DYANE_ANALYTICS_ENV === 'production' ? 'production' : test ? 'test' : 'disabled'
  const gtmId = env.NEXT_PUBLIC_GTM_ID || ''
  return { enabled: environment !== 'disabled' && /^GTM-[A-Z0-9]+$/.test(gtmId), environment, gtmId,
    ga4Id: /^G-[A-Z0-9]+$/.test(env.NEXT_PUBLIC_GA4_ID || '') ? env.NEXT_PUBLIC_GA4_ID || '' : '',
    metaPixelId: /^\d+$/.test(env.NEXT_PUBLIC_META_PIXEL_ID || '') ? env.NEXT_PUBLIC_META_PIXEL_ID || '' : '',
    clarityId: /^[a-z0-9]+$/.test(env.NEXT_PUBLIC_CLARITY_ID || '') ? env.NEXT_PUBLIC_CLARITY_ID || '' : '',
    allowedHosts: environment === 'production' ? ['www.dyaneparis.com', 'dyaneparis.com']
      : (env.DYANE_ANALYTICS_TEST_HOSTS || 'localhost,127.0.0.1').split(',').map(h => h.trim()).filter(Boolean) }
}
