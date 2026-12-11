import { deliverySettings } from '@/config/seasonal'
export type DeliveryCountry = 'FR' | 'MC'

export const COMPLIMENTARY_SHIPPING_POLICY = 'complimentary-20261206'

export function isDeliveryCountry(value: unknown): value is DeliveryCountry {
  return deliverySettings.eligibleCountries.some(country => country === value)
}

// The form uses separate country and postal-code fields to check destination eligibility.
// La Poste distinguishes metropolitan France, overseas territories and Monaco in its routing data.
// https://www.data.gouv.fr/datasets/base-officielle-des-codes-postaux
// https://lastation.laposte.fr/sites/p8_u1/files/2023-05/SP8855-Volume%203_V1.11%20-%20Routage%20Logique.pdf
// This range check includes Corsica (20) and cannot verify an exact address or an assigned postal code.
export function isDeliveryPostcode(country: unknown, postcode: unknown): boolean {
  if (!isDeliveryCountry(country) || typeof postcode !== 'string') return false
  const normalized = postcode.trim()
  if (country === 'MC') return normalized === '98000'
  return /^(?:0[1-9]|[1-8][0-9]|9[0-5])[0-9]{3}$/.test(normalized)
}

export function shippingAmount(_subtotal: number, _country: DeliveryCountry = 'FR') {
  return 0
}

// Historic payments must be reconciled using the policy captured when ordered.
// Never use this for a newly-created Checkout Session.
export function recordedShippingAmount(subtotal: number, country: DeliveryCountry, policy?: string) {
  if (policy === COMPLIMENTARY_SHIPPING_POLICY) return 0
  return subtotal > 20_000 ? 0 : country === 'MC' ? 2_000 : 1_500
}

export function shippingDescription(locale: 'fr' | 'en', country: DeliveryCountry = 'FR') {
  const destination = country === 'MC' ? 'Monaco' : locale === 'en' ? 'metropolitan France' : 'France métropolitaine'

  return locale === 'en'
    ? `Complimentary delivery in ${destination}, with no minimum order.`
    : `Livraison offerte ${country === 'MC' ? 'à' : 'en'} ${destination}, sans minimum d’achat.`
}

export function shippingDeliveryDescription(locale: 'fr' | 'en', preorder: boolean, personalized = false) {
  if (preorder) return locale === 'en' ? 'Delivery expected in early January 2027.' : 'Livraison prévue début janvier 2027.'
  if (personalized) return locale === 'en' ? `Personalised initials: delivery within ${deliverySettings.personalisedBusinessDays} business days.` : `Initiales personnalisées : livraison sous ${deliverySettings.personalisedBusinessDays} jours ouvrés.`
  return locale === 'en' ? `Complimentary express delivery within ${deliverySettings.expressBusinessHours} business hours.` : `Livraison express offerte sous ${deliverySettings.expressBusinessHours} heures ouvrées.`
}
