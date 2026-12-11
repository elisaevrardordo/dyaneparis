import { signatureProduct, signatureSkus } from '@/config/signatureCollection'
import { cartProducts, type Personalization } from '@/components/cart/catalog'

export const engravingImages = {
  no1: {
    gold: '/images/personnalisation/dyane-paris-no1-gravure-doree.webp',
    red: '/images/personnalisation/dyane-paris-no1-gravure-rouge.webp',
  },
  no2: {
    gold: '/images/personnalisation/dyane-paris-no2-gravure-doree.webp',
    green: '/images/personnalisation/dyane-paris-no2-gravure-verte.webp',
  },
} as const

export type PersonalizableWork = {
  sku: string; name: string; format: string; amount: number | null; image: string
  personalization: {
    enabled: boolean; finishes: readonly Personalization['finish'][]; surcharge: number
    preview: { image: string; x: number; y: number; scale: number; rotate: number; skew: number }
  }
  finishImages?: Partial<Record<Personalization['finish'], string>>
}

export const personalizableWorks: PersonalizableWork[] = cartProducts.flatMap(product => product.personalization.enabled && signatureSkus.includes(product.sku) ? [{
  ...product, personalization: { ...product.personalization, finishes: product.personalization.finishes.filter(finish => finish !== 'black') },
  finishImages: signatureProduct(product.sku)?.number === 3 ? engravingImages.no2 : signatureProduct(product.sku)?.number === 1 ? engravingImages.no1 : undefined,
}] : [])

export function finishLabel(finish: Personalization['finish'], locale: string = 'fr') {
  return ({ gold: ['Doré', 'Gold'], black: ['Noir', 'Black'], red: ['Rouge', 'Red'], green: ['Vert', 'Green'] } as const)[finish][locale === 'en' ? 1 : 0]
}

export function personalizationNotice(locale: string) {
  return locale === 'en'
    ? 'The right of withdrawal does not apply to personalised products. Statutory guarantees still apply. See the terms of sale.'
    : 'Le droit de rétractation ne s’applique pas aux produits personnalisés. Les garanties légales restent applicables. Consultez les conditions de vente.'
}
