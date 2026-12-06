// Central campaign settings. Paris offset is explicit: 18 December is included.
// Changing these settings never closes checkout or changes product availability.
export const christmas2026 = {
  id: 'christmas-2026',
  enabled: true,
  startsAt: '2026-12-01T00:00:00+01:00',
  endsAt: '2026-12-18T23:59:59.999+01:00',
  timeZone: 'Europe/Paris',
  href: '/cadeaux-noel-cocktails-luxe',
  fr: {
    banner: 'Pour Noël, commandez avant le 18 décembre. La livraison express est offerte.',
    scope: 'Pièces en stock non personnalisées · France métropolitaine et Monaco.',
  },
  en: {
    banner: 'For Christmas, order before 18 December. Express delivery is complimentary.',
    scope: 'Non-personalised, in-stock sculptures · Metropolitan France and Monaco.',
  },
} as const

export const deliverySettings = {
  eligibleCountries: ['FR', 'MC'] as const,
  expressBusinessHours: 72,
  personalisedBusinessDays: 5,
} as const

export function isChristmasCampaignActive(now = Date.now()) {
  return christmas2026.enabled && now >= Date.parse(christmas2026.startsAt) && now <= Date.parse(christmas2026.endsAt)
}

// Runs before the first paint. Cached pages cannot keep an expired banner visible.
export const SEASONAL_BOOTSTRAP = `try{var n=Date.now();if(${christmas2026.enabled}&&n>=${Date.parse(christmas2026.startsAt)}&&n<=${Date.parse(christmas2026.endsAt)})document.documentElement.dataset.seasonalCampaign='${christmas2026.id}';else delete document.documentElement.dataset.seasonalCampaign}catch{}`
