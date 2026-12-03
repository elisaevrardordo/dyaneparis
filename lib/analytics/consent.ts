export const CONSENT_KEY = 'dyane-consent-v1'
export const CONSENT_VERSION = 1
export const CONSENT_MAX_AGE = 180 * 24 * 60 * 60 * 1000
export type Choices = { analytics: boolean; marketing: boolean; experience: boolean }
export type Consent = Choices & { version: number; updatedAt: number; expiresAt: number }
export const denied: Choices = { analytics: false, marketing: false, experience: false }

export function consentRecord(choices: Choices, now = Date.now()): Consent {
  return { analytics: choices.analytics === true, marketing: choices.marketing === true, experience: choices.experience === true,
    version: CONSENT_VERSION, updatedAt: now, expiresAt: now + CONSENT_MAX_AGE }
}
export function parseConsent(raw: string | null, now = Date.now()): Consent | null {
  try {
    const c = JSON.parse(raw || 'null')
    return c && c.version === CONSENT_VERSION && ['analytics', 'marketing', 'experience'].every(k => typeof c[k] === 'boolean')
      && Number.isFinite(c.updatedAt) && c.updatedAt <= now && Number.isFinite(c.expiresAt)
      && c.expiresAt > now && c.expiresAt <= c.updatedAt + CONSENT_MAX_AGE ? c : null
  } catch { return null }
}
export function googleConsent(c: Choices) {
  return { analytics_storage: c.analytics || c.experience ? 'granted' : 'denied',
    ad_storage: c.marketing ? 'granted' : 'denied', ad_user_data: c.marketing ? 'granted' : 'denied',
    ad_personalization: c.marketing ? 'granted' : 'denied', clarity_storage: c.experience ? 'granted' : 'denied',
    functionality_storage: 'granted', security_storage: 'granted', personalization_storage: 'denied' }
}
