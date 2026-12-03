export const ATTRIBUTION_KEY = 'dyane-attribution-v1'
export const UTM_KEYS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term'] as const
export type Campaign = Partial<Record<typeof UTM_KEYS[number], string>>
export type Attribution = { first: Campaign; last: Campaign; expiresAt: number }
// Campaign slugs only. Never copy arbitrary URLs, click IDs, search queries or form fields.
export function campaignFromUrl(input: string): Campaign {
  const campaign: Campaign = {}
  try {
    const query = new URL(input).searchParams
    for (const key of UTM_KEYS) {
      const value = query.get(key)
      if (value && /^[a-z0-9][a-z0-9_.-]{0,99}$/i.test(value)) campaign[key] = value.toLowerCase()
    }
  } catch { /* Invalid input has no attribution. */ }
  return campaign.utm_source && campaign.utm_medium ? campaign : {}
}
export function updateAttribution(previous: Attribution | null, campaign: Campaign, now = Date.now()): Attribution | null {
  const first = campaignFromUrl(`https://dyane.invalid/?${new URLSearchParams(previous?.first)}`)
  const last = campaignFromUrl(`https://dyane.invalid/?${new URLSearchParams(previous?.last)}`)
  const valid = previous && Number.isFinite(previous.expiresAt) && previous.expiresAt > now && previous.expiresAt <= now + 30 * 86400_000
    && Object.keys(first).length && Object.keys(last).length ? { first, last, expiresAt: previous.expiresAt } : null
  const next = campaignFromUrl(`https://dyane.invalid/?${new URLSearchParams(campaign)}`)
  if (!Object.keys(next).length) return valid
  return { first: valid?.first || next, last: next, expiresAt: now + 30 * 86400_000 }
}
export function safePage(input: string) {
  const url = new URL(input)
  return { page_location: `${url.origin}${url.pathname}`, page_path: url.pathname }
}
