import 'server-only'
import type Stripe from 'stripe'
import type { PoolClient } from 'pg'
import type { Order } from '@/lib/stripe/store'
import { commerceIntegration } from '@/lib/orders/fulfillment'
import { isManualShippingLine } from '@/lib/stripe/manualVat'
import { cartProducts } from '@/components/cart/catalog'
import type { Ecommerce, EcommerceItem } from './events'

export type Purpose = 'analytics' | 'marketing'
type OrderLine = { sku: string; quantity: number; price_id: string }
function cents(value: unknown): value is number { return Number.isSafeInteger(value) && Number(value) >= 0 }
export function confirmedPurchase(order: Order, lines: OrderLine[], session: Stripe.Checkout.Session, livemode: boolean): Ecommerce | null {
  const tax = session.total_details?.amount_tax
  if (order.status !== 'paid' || order.params.integration_identifier !== commerceIntegration || !order.session_id
    || order.payment_snapshot?.paymentStatus !== 'paid' || session.id !== order.session_id
    || session.livemode !== livemode || session.payment_status !== 'paid' || session.status !== 'complete'
    || session.mode !== 'payment' || session.currency !== 'eur' || session.client_reference_id !== order.id
    || session.metadata?.dyane_order_id !== order.id || !session.line_items || session.line_items.has_more
    || !cents(session.amount_total) || !cents(tax)
    || order.payment_snapshot?.amountTotal !== session.amount_total) return null
  const stripeLines = session.line_items.data.filter(line => !isManualShippingLine(line))
  const grouped = new Map<string, { sku: string; quantity: number }>()
  for (const line of lines) {
    const old = grouped.get(line.price_id)
    if (old && old.sku !== line.sku) return null
    grouped.set(line.price_id, { sku: line.sku, quantity: (old?.quantity || 0) + line.quantity })
  }
  const items: EcommerceItem[] = []
  let net = 0
  for (const [price, expected] of grouped) {
    const matched = stripeLines.filter(line => line.price?.id === price)
    const quantity = matched.reduce((sum, line) => sum + (line.quantity || 0), 0)
    const p = cartProducts.find(p => p.sku === expected.sku)
    if (!p || quantity !== expected.quantity || !quantity || matched.some(line => !cents(line.amount_total) || !cents(line.amount_tax) || line.amount_tax > line.amount_total)) return null
    const value = matched.reduce((sum, line) => sum + line.amount_total - line.amount_tax, 0)
    net += value
    items.push({ item_id: p.sku, item_name: p.name, item_brand: 'Dyane Paris', item_category: 'Cocktails en porcelaine', item_variant: p.format,
      price: value / quantity / 100, quantity })
  }
  if (!items.length || stripeLines.some(line => !line.price?.id || !grouped.has(line.price.id))) return null
  const shippingLines = session.line_items.data.filter(isManualShippingLine)
  const shipping = shippingLines.reduce((sum, line) => sum + line.amount_total - line.amount_tax, 0)
    + (session.shipping_cost ? session.shipping_cost.amount_total - session.shipping_cost.amount_tax : 0)
  if (!cents(shipping) || Math.abs(net + shipping + tax - session.amount_total) > 1) return null
  return { transaction_id: order.id, currency: 'EUR', value: net / 100, tax: tax / 100,
    shipping: shipping / 100, paid_total: session.amount_total / 100, items }
}
// Unique per order AND destination: granting Meta later must not replay GA4.
export async function claimPurchase(db: Pick<PoolClient, 'query'>, order: string, purposes: Purpose[]) {
  const result = await db.query<{ purpose: Purpose }>(`INSERT INTO dyane_analytics_purchase_claims (order_id,purpose)
    SELECT $1, unnest($2::text[]) ON CONFLICT (order_id,purpose) DO NOTHING RETURNING purpose`, [order, purposes])
  return { analytics: result.rows.some(row => row.purpose === 'analytics'), marketing: result.rows.some(row => row.purpose === 'marketing') }
}
