import { CONSENT_KEY, denied, googleConsent, parseConsent, type Choices, type Consent } from './consent'
import { ATTRIBUTION_KEY, campaignFromUrl, safePage, updateAttribution, type Attribution, type Campaign } from './attribution'
import { gtmScriptSource, type TrackingConfig } from './config'
import { ecommerceItems, type Ecommerce } from './events'
import type { CartItem } from '@/components/cart/catalog'

type TrackingEvent = { event: string; event_id: string; ecommerce?: Ecommerce; form_id?: string }
type ConsentListener = (state: ReturnType<typeof googleConsent>) => void
declare global {
  interface Window {
    dataLayer?: Record<string, unknown>[]
    dyaneSubscribeConsent?: (callback: ConsentListener) => void
    dyaneConsentApplied?: () => void
    dyaneTrackingPermission?: (purpose: keyof Choices) => boolean
    clarity?: (...args: unknown[]) => void
    fbq?: (...args: unknown[]) => void
  }
}
let config: TrackingConfig | null = null
let consent: Consent | null = null
let ready = false
let suspended = false
let clarityBlocked = false
let navigationGuardInstalled = false
let page = ''
let entryCampaign: Campaign = {}
let attribution: Attribution | null = null
let pending: { event: TrackingEvent; targets: Choices }[] = []
const listeners = new Set<ConsentListener>()
const seen = new Set<string>()
const pages = new Set<string>()
const purchases = new Set<string>()
const purchaseRequests = new Set<string>()
export const INTERNAL_KEY = 'dyane-internal-traffic'
export const isKnownRobot = (agent: string) => /bot\b|crawler|spider|slurp|facebookexternalhit|headlesschrome|lighthouse|pagespeed|pingdom|uptimerobot/i.test(agent)

export function currentChoices(): Choices {
  return consent && consent.expiresAt > Date.now()
    ? { analytics: consent.analytics, marketing: consent.marketing, experience: consent.experience } : denied
}
export function trackingAllowed() {
  if (typeof window === 'undefined' || suspended || !config?.enabled || !config.allowedHosts.includes(location.hostname)) return false
  if (document.documentElement.dataset.ageConfirmed !== 'true') return false
  try { if (localStorage.getItem(INTERNAL_KEY) === 'true') return false } catch { /* No identifier is needed to refuse tracking. */ }
  return config.environment === 'test' || (!navigator.webdriver && !isKnownRobot(navigator.userAgent || ''))
}
function destinations() {
  const c = currentChoices()
  const safe = vendorUrlSafe(location.href) && (!document.referrer || vendorUrlSafe(document.referrer))
  return { analytics: c.analytics && Boolean(config?.ga4Id), marketing: c.marketing && Boolean(config?.metaPixelId) && safe,
    experience: c.experience && Boolean(config?.clarityId) && safe }
}
// Meta and Clarity inspect the browser URL themselves; don't load them on URLs
// carrying unknown query parameters, even though the dataLayer uses clean URLs.
export function vendorUrlSafe(input: string) {
  try {
    const url = new URL(input)
    if (url.username || url.password || /@|%40/i.test(url.pathname) || url.hash) return false
    for (const [key, value] of url.searchParams) {
      if (/^utm_(source|medium|campaign|content|term)$/.test(key) && /^[a-z0-9][a-z0-9_.-]{0,99}$/i.test(value)) continue
      if (key === 'fbclid' && /^[a-zA-Z0-9_-]{1,500}$/.test(value)) continue
      if (key === 'result' && ['returned', 'cancelled'].includes(value)) continue
      if (key === 'order' && /^[0-9a-f-]{36}$/i.test(value)) continue
      return false
    }
    return true
  } catch { return false }
}
function campaignContext() {
  return attribution ? { first_touch: attribution.first, last_touch: attribution.last,
    ...attribution.last } : {}
}
function saveAttribution() {
  if (!trackingAllowed() || !(currentChoices().analytics || currentChoices().marketing)) return
  try {
    const raw = sessionStorage.getItem(ATTRIBUTION_KEY)
    attribution = updateAttribution(raw ? JSON.parse(raw) : null, Object.keys(entryCampaign).length ? entryCampaign : campaignFromUrl(location.href))
    if (attribution) sessionStorage.setItem(ATTRIBUTION_KEY, JSON.stringify(attribution))
  } catch { attribution = updateAttribution(null, Object.keys(entryCampaign).length ? entryCampaign : campaignFromUrl(location.href)) }
}
function push(event: TrackingEvent, targets = destinations()) {
  if (!ready || !trackingAllowed() || !Object.values(targets).some(Boolean)) return false
  if (config?.environment === 'test') console.info('DYANE TEST EVENT', JSON.stringify({ event: event.event,
    event_id: event.event_id, page_path: new URL(location.href).pathname, destinations: targets }))
  window.dataLayer ??= []
  window.dataLayer.push({ ecommerce: null })
  window.dataLayer.push({ ...event, ...safePage(location.href), page_referrer: document.referrer ? safeReferrer(document.referrer) : '',
    consent: destinations(), destinations: targets, campaign: campaignContext(), traffic_type: config?.environment === 'test' ? 'test' : 'external',
    tracking_environment: config?.environment, clarity_allowed: currentChoices().experience && !clarityBlocked && !sensitivePage() })
  return true
}
function safeReferrer(value: string) { try { return new URL(value).origin } catch { return '' } }
export function sensitivePage(url = page || location.href) {
  return /\/(panier|contact|paiement-test|personnalisables|configurateur|sur-mesure|oeuvre-sur-commande)(\/|$)/.test(new URL(url, location.href).pathname)
    || /(?:client_secret|email|phone|token|payment_intent)/i.test(new URL(url, location.href).search)
}
function guardClarity(url: string) {
  if (!sensitivePage(url)) return
  clarityBlocked = true
  try { window.clarity?.('stop') } catch { /* An absent/blocked recorder must not affect navigation. */ }
}
function installNavigationGuard() {
  if (navigationGuardInstalled) return
  navigationGuardInstalled = true
  guardClarity(location.href)
  for (const method of ['pushState', 'replaceState'] as const) {
    const original = history[method]
    history[method] = function(...args) {
      if (args[2] != null) guardClarity(String(args[2]))
      return original.apply(this, args)
    }
  }
  window.addEventListener('popstate', () => guardClarity(location.href), true)
  // Stop before Next.js handles a sensitive link, including a prefetched route.
  document.addEventListener('click', event => {
    const anchor = (event.target as Element | null)?.closest?.('a[href]') as HTMLAnchorElement | null
    if (anchor?.origin === location.origin) guardClarity(anchor.href)
  }, true)
}
function pageView() {
  if (!ready || !trackingAllowed()) return
  const targets = destinations()
  for (const key of ['analytics', 'marketing', 'experience'] as const) {
    const identity = `${page}/${key}`
    if (pages.has(identity)) targets[key] = false
    else if (targets[key]) pages.add(identity)
  }
  push({ event: 'page_view', event_id: crypto.randomUUID() }, targets)
}
export function initializeTracking(next: TrackingConfig) {
  if (typeof window === 'undefined') return
  config = next
  installNavigationGuard()
  window.dyaneTrackingPermission = purpose => ready && trackingAllowed() && destinations()[purpose]
    && (purpose !== 'experience' || (!clarityBlocked && !sensitivePage()))
  if (!page) { page = location.href; entryCampaign = campaignFromUrl(page) }
  window.dyaneSubscribeConsent = callback => { listeners.add(callback); callback(googleConsent(currentChoices())) }
  // Called only by the GTM consent template, after synchronous consent APIs.
  window.dyaneConsentApplied = () => {
    if (!trackingAllowed()) return
    ready = true
    pageView()
    const queued = pending; pending = []
    for (const { event, targets } of queued) {
      const current = destinations()
      push(event, { analytics: targets.analytics && current.analytics, marketing: targets.marketing && current.marketing, experience: false })
    }
    window.dispatchEvent(new Event('dyane-tracking-ready'))
  }
  let stored: Consent | null = null
  try { stored = parseConsent(localStorage.getItem(CONSENT_KEY)) } catch { /* Defaults remain denied. */ }
  applyTrackingConsent(stored)
}
export function trackPage(url: string) {
  guardClarity(url)
  if (url !== page) {
    // Per-navigation identities, including navigating back to a previously visited page.
    pages.clear(); page = url; entryCampaign = campaignFromUrl(url)
    for (const key of seen) if (key.startsWith('view/')) seen.delete(key)
    saveAttribution(); pageView()
  }
}
export function applyTrackingConsent(next: Consent | null) {
  const previous = consent || denied
  consent = next
  const choices = currentChoices()
  const revoked = (['analytics', 'marketing', 'experience'] as const).some(k => previous[k] && !choices[k])
  if (revoked) suspended = true
  ready = false
  if (revoked || !Object.values(choices).some(Boolean)) pending = []
  if (!(choices.analytics || choices.marketing)) {
    attribution = null
    if (next || revoked) entryCampaign = {}
    try { sessionStorage.removeItem(ATTRIBUTION_KEY) } catch { /* Storage may be unavailable. */ }
  } else saveAttribution()
  for (const listener of listeners) { try { listener(googleConsent(choices)) } catch { /* Fail closed if a GTM template is unavailable. */ } }
  if (revoked) {
    if (config?.ga4Id) (window as unknown as Record<string, unknown>)[`ga-disable-${config.ga4Id}`] = true
    if (!choices.marketing) window.fbq?.('consent', 'revoke')
    if (!choices.experience) window.clarity?.('consentv2', { ad_Storage: 'denied', analytics_Storage: 'denied' })
    clearTrackingCookies()
    // Unload already executed vendor scripts; removing a script node cannot stop them.
    location.reload()
    return
  }
  if (config && trackingAllowed() && Object.values(choices).some(Boolean) && !document.getElementById('dyane-gtm')) {
    window.dataLayer ??= []
    // Google initialization must receive the sanitized context before its first event.
    window.dataLayer.push({ tracking_config: { ga4_id: config?.ga4Id, meta_pixel_id: config?.metaPixelId, clarity_id: config?.clarityId },
      ...safePage(location.href), page_referrer: document.referrer ? safeReferrer(document.referrer) : '',
      destinations: destinations(), campaign: campaignContext(), tracking_environment: config.environment })
    // Also cover a GA4 destination loaded implicitly by the native event template.
    // Use real booleans before any Google configuration runs, not string values.
    const googleDefaults = { send_page_view: false, allow_google_signals: false,
      allow_ad_personalization_signals: false, cookie_update: false }
    ;(function (..._args: unknown[]) {
      window.dataLayer?.push(arguments as unknown as Record<string, unknown>)
    })('set', googleDefaults)
    window.dataLayer.push({ 'gtm.start': Date.now(), event: 'gtm.js' })
    const script = document.createElement('script')
    script.id = 'dyane-gtm'; script.async = true
    script.src = gtmScriptSource(config)
    document.head.appendChild(script)
  }
  window.dispatchEvent(new Event('dyane-consent-changed'))
}
function clearTrackingCookies() {
  for (const entry of document.cookie.split(';')) {
    const name = entry.trim().split('=')[0]
    if (!/^(_ga(?:_|$)|_gid$|_gat|_gcl_|_fbp$|_fbc$|_clck$|_clsk$)/.test(name)) continue
    for (const domain of ['', location.hostname, `.${location.hostname}`, '.dyaneparis.com']) {
      // biome-ignore lint/suspicious/noDocumentCookie: Cookie Store is unavailable in some supported browsers; delete only known optional cookies.
      document.cookie = `${name}=; Max-Age=0; Path=/; SameSite=Lax${domain ? `; Domain=${domain}` : ''}`
    }
  }
}
function emit(event: TrackingEvent, once?: string) {
  if (!trackingAllowed()) return
  const targets = { ...destinations(), experience: false }
  for (const purpose of ['analytics', 'marketing'] as const) {
    if (!once || !targets[purpose]) continue
    const key = `${once}/${purpose}`
    if (seen.has(key)) targets[purpose] = false
    else seen.add(key)
  }
  if (!(targets.analytics || targets.marketing)) return
  if (!ready) { if (pending.length < 25) pending.push({ event, targets }); return }
  push(event, targets)
}
export function trackCommerce(event: 'view_item' | 'add_to_cart' | 'remove_from_cart' | 'begin_checkout', items: Pick<CartItem, 'sku' | 'quantity'>[], once?: string) {
  try {
    // Product effects may run before the layout's route effect during SPA navigation.
    if (event === 'view_item' && page !== location.href) trackPage(location.href)
    const ecommerce = ecommerceItems(items)
    if (ecommerce.items.length) emit({ event, event_id: crypto.randomUUID(), ecommerce }, once)
  } catch { /* Tracking must never affect commerce. */ }
}
export function trackContact(form: 'contact' | 'bespoke' | 'personalization', receipt: string) {
  try { emit({ event: 'generate_lead', event_id: crypto.randomUUID(), form_id: form }, `lead/${receipt}`) } catch { /* Form success is independent of analytics. */ }
}
export async function trackPurchase(order: string) {
  if (!ready || !trackingAllowed() || purchaseRequests.has(order)) return
  const c = destinations()
  const purposes = (['analytics', 'marketing'] as const).filter(k => c[k] && !purchases.has(`${order}/${k}`))
  if (!purposes.length) return
  purchaseRequests.add(order)
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), 8000)
  try {
    const response = await fetch('/api/stripe/analytics-purchase', { method: 'POST', credentials: 'same-origin', cache: 'no-store',
      headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ order, purposes }), signal: controller.signal })
    if (!response.ok) return
    const data = await response.json()
    if (!ready || !trackingAllowed()) return
    const current = currentChoices()
    const targets = { analytics: data.destinations?.analytics === true && current.analytics,
      marketing: data.destinations?.marketing === true && current.marketing, experience: false }
    if (data.ecommerce && data.event_id && data.ecommerce.transaction_id === order) {
      push({ event: 'purchase', event_id: data.event_id, ecommerce: data.ecommerce }, targets)
    }
    for (const purpose of purposes) purchases.add(`${order}/${purpose}`)
  } catch { /* Never block payment confirmation or bag reconciliation. */ }
  finally { clearTimeout(timer); purchaseRequests.delete(order) }
}
