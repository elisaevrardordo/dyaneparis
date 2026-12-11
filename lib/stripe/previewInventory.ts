import { signatureCollection } from '@/config/signatureCollection'
import { isProductionDeployment } from '@/lib/deployment'
export function previewInventory(env = process.env) {
  if (isProductionDeployment(env) || env.CONTEXT === 'production' || env.DYANE_CART_PREVIEW !== 'true' || env.STRIPE_MODE === 'live') return null
  return Object.fromEntries(signatureCollection.map(product => [product.sku, product.declaredStock]))
}
