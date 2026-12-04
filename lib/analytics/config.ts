export type TrackingConfig = { enabled: boolean; environment: 'production' | 'test' | 'disabled'; gtmId: string;
  ga4Id: string; metaPixelId: string; clarityId: string; allowedHosts: string[];
  gtmTestEnvironment?: { auth: string; preview: string } }
export function trackingConfig(env = process.env): TrackingConfig {
  // CONTEXT is a build variable, not a reliable Functions runtime variable.
  // This explicit marker must be scoped to production in BOTH Builds and Functions.
  const production = env.DYANE_ANALYTICS_DEPLOYMENT === 'production' && (!env.CONTEXT || env.CONTEXT === 'production')
  const test = env.DYANE_ANALYTICS_ENV === 'test' && env.DYANE_ANALYTICS_DEPLOYMENT !== 'production' && env.CONTEXT !== 'production'
  const environment = production && env.DYANE_ANALYTICS_ENV === 'production' ? 'production' : test ? 'test' : 'disabled'
  const gtmId = env.NEXT_PUBLIC_GTM_ID || ''
  // Preview diagnostics use separate destinations; never fall back to production IDs.
  const testId = (value: string | undefined, official: string) => value && value !== official ? value : ''
  const ga4Id = test ? testId(env.DYANE_ANALYTICS_TEST_GA4_ID, 'G-PWMTG11R5L') : env.NEXT_PUBLIC_GA4_ID || ''
  const metaPixelId = test ? testId(env.DYANE_ANALYTICS_TEST_META_PIXEL_ID, '1029199399507354') : env.NEXT_PUBLIC_META_PIXEL_ID || ''
  const clarityId = test ? testId(env.DYANE_ANALYTICS_TEST_CLARITY_ID, 'zngtwckw59') : env.NEXT_PUBLIC_CLARITY_ID || ''
  const auth = env.DYANE_ANALYTICS_TEST_GTM_AUTH || ''
  const preview = env.DYANE_ANALYTICS_TEST_GTM_PREVIEW || ''
  const gtmTestEnvironment = test && /^[A-Za-z0-9_-]{10,100}$/.test(auth) && /^env-\d+$/.test(preview) && preview !== 'env-1'
    ? { auth, preview } : undefined
  return { enabled: environment !== 'disabled' && /^GTM-[A-Z0-9]+$/.test(gtmId), environment, gtmId,
    ...(gtmTestEnvironment ? { gtmTestEnvironment } : {}),
    ga4Id: /^G-[A-Z0-9]+$/.test(ga4Id) ? ga4Id : '',
    metaPixelId: /^\d+$/.test(metaPixelId) ? metaPixelId : '',
    clarityId: /^[a-z0-9]+$/.test(clarityId) ? clarityId : '',
    allowedHosts: environment === 'production' ? ['www.dyaneparis.com', 'dyaneparis.com']
      : (env.DYANE_ANALYTICS_TEST_HOSTS || 'localhost,127.0.0.1').split(',').map(h => h.trim()).filter(Boolean) }
}
export function gtmScriptSource(config: TrackingConfig) {
  const url = new URL('https://www.googletagmanager.com/gtm.js')
  url.searchParams.set('id', config.gtmId)
  if (config.environment === 'test' && config.gtmTestEnvironment) {
    url.searchParams.set('gtm_auth', config.gtmTestEnvironment.auth)
    url.searchParams.set('gtm_preview', config.gtmTestEnvironment.preview)
    url.searchParams.set('gtm_cookies_win', 'x')
  }
  return url.href
}
