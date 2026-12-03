export type PublicOffer = {
    price: string
    priceCurrency: 'EUR'
    availability: 'InStock' | 'OutOfStock' | 'PreOrder' | 'BackOrder'
    url: string
}

type ShopPublication = {
    open: boolean
    offers: Record<string, Partial<Record<'fr' | 'en', PublicOffer>>>
}

// Populate only when checkout and these same details are public on the page.
// Opening the shop alone cannot produce an Offer without a verified entry.
const publicShop: ShopPublication = { open: false, offers: {} }

export function getPublicOffer(slug: string, locale: string, shop: ShopPublication = publicShop): PublicOffer | null {
    if (!shop.open) return null
    const offer = shop.offers[slug]?.[locale === 'en' ? 'en' : 'fr']
    if (offer?.priceCurrency !== 'EUR' || !/^\d+(?:\.\d{1,2})?$/.test(offer.price) || !Number.isFinite(Number(offer.price)) || Number(offer.price) <= 0) return null
    if (!['InStock', 'OutOfStock', 'PreOrder', 'BackOrder'].includes(offer.availability)) return null
    try {
        const url = new URL(offer.url)
        if (url.origin !== 'https://www.dyaneparis.com' || url.username || url.password || url.href.includes('70-cl')) return null
    } catch {
        return null
    }
    return offer
}

export function workIdentity(url: string, offer: PublicOffer | null) {
    return { '@type': offer ? 'Product' : 'VisualArtwork', '@id': `${url}#${offer ? 'product' : 'artwork'}` }
}

export function workDetails(offer: PublicOffer | null, locale: string, organizationId: string) {
    return offer
        ? {
            brand: { '@id': organizationId },
            category: locale === 'en' ? 'Ready-to-drink cocktail' : 'Cocktail prêt à déguster',
            offers: {
                '@type': 'Offer',
                price: offer.price,
                priceCurrency: offer.priceCurrency,
                availability: `https://schema.org/${offer.availability}`,
                url: offer.url,
            },
        }
        : {
            artform: 'Sculpture',
            artMedium: locale === 'en' ? 'Hand-painted porcelain' : 'Porcelaine peinte à la main',
        }
}

export function availabilityLabel(offer: PublicOffer, locale: string) {
    const labels = {
        InStock: ['Disponible', 'In stock'],
        OutOfStock: ['Indisponible', 'Out of stock'],
        PreOrder: ['Précommande', 'Pre-order'],
        BackOrder: ['Sur commande', 'Back order'],
    }
    return labels[offer.availability][locale === 'en' ? 1 : 0]
}

// A public offer is derived from the same verified summary as checkout. Test or
// closed modes, unverified stock and incomplete/failed checks publish no Offer.
export function verifiedCatalogueOffer(input: {
    mode: 'closed' | 'sandbox' | 'live'; sku: string; amount: number; url: string
    preorder: boolean
    summary: { mode?: string; stockVerified: boolean; checkoutAvailable: boolean; limits: Record<string, number> }
}): PublicOffer | null {
    const { summary, sku } = input
    if (input.mode !== 'live' || summary.mode !== 'live' || !summary.stockVerified || !summary.checkoutAvailable
        || !Number.isInteger(summary.limits[sku]) || summary.limits[sku] < 1
        || !Number.isSafeInteger(input.amount) || input.amount <= 0) return null
    const offer: PublicOffer = { price: (input.amount / 100).toFixed(2), priceCurrency: 'EUR',
        availability: input.preorder ? 'PreOrder' : 'InStock', url: input.url }
    return getPublicOffer(sku, 'fr', { open: true, offers: { [sku]: { fr: offer } } })
}
