import 'server-only'
import { unstable_noStore as noStore } from 'next/cache'
import { cartProducts } from '@/components/cart/catalog'
import type { FeaturedWork } from '@/content/storefront'
import { fulfillmentForSku } from '@/lib/orders/fulfillment'
import { cartSummary } from '@/lib/stripe/cart-summary'
import { shopMode } from '@/lib/stripe/config'
import { verifiedCatalogueOffer, type PublicOffer } from '@/lib/productStructuredData'
import { localizedUrl } from '@/lib/seo'

export async function sculptureOffer(work: FeaturedWork, locale: string): Promise<PublicOffer | null> {
    const mode = shopMode()
    const product = cartProducts.find(item => item.sku === work.sku)
    if (mode !== 'live' || !product) return null
    // Stock must never be baked into an indefinitely cached HTML page.
    noStore()
    let timer: ReturnType<typeof setTimeout> | undefined
    try {
        const summary = await Promise.race([
            cartSummary([{ sku: product.sku, quantity: 1 }], true),
            new Promise<null>(resolve => { timer = setTimeout(() => resolve(null), 750) }),
        ])
        if (!summary) return null
        return verifiedCatalogueOffer({ mode, sku: product.sku, amount: product.amount,
            url: localizedUrl(locale, work.href), preorder: fulfillmentForSku(product.sku) === 'preorder', summary })
    } catch { return null }
    finally { if (timer) clearTimeout(timer) }
}
