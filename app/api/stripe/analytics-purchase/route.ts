import { NextResponse } from 'next/server'
import { trackingConfig } from '@/lib/analytics/config'
import { claimPurchase, confirmedPurchase, type Purpose } from '@/lib/analytics/purchase'
import { canAccessOrder, isOrderId } from '@/lib/stripe/order-access'
import { stripeClient, stripeEnvironment } from '@/lib/stripe/config'
import { orderPool, transaction, type Order } from '@/lib/stripe/store'

export const runtime = 'nodejs'
const headers = { 'Cache-Control': 'private, no-store', 'Vary': 'Cookie, Origin' }
export async function POST(request: Request) {
  try {
    const tracking = trackingConfig()
    const url = new URL(request.url)
    if (!tracking.enabled || !tracking.allowedHosts.includes(url.hostname)) return new NextResponse(null, { status: 404, headers })
    if (request.headers.get('origin') !== url.origin || request.headers.get('sec-fetch-site') === 'cross-site') return new NextResponse(null, { status: 403, headers })
    if (!request.headers.get('content-type')?.startsWith('application/json')) return new NextResponse(null, { status: 415, headers })
    const raw = await request.text()
    if (raw.length > 1024) return new NextResponse(null, { status: 413, headers })
    const input = JSON.parse(raw)
    if (!isOrderId(input.order) || !Array.isArray(input.purposes) || !input.purposes.length || input.purposes.length > 2
      || input.purposes.some((p: unknown) => p !== 'analytics' && p !== 'marketing')
      || Object.keys(input).some(k => k !== 'order' && k !== 'purposes')) return new NextResponse(null, { status: 400, headers })
    const config = stripeEnvironment()
    if ((tracking.environment === 'production') !== config.livemode) return new NextResponse(null, { status: 404, headers })
    if (!canAccessOrder(request, input.order, config.key)) return new NextResponse(null, { status: 404, headers })
    const db = orderPool()
    const { rows: [order] } = await db.query<Order>('SELECT * FROM dyane_checkout_orders WHERE id=$1', [input.order])
    if (order?.status !== 'paid' || !order.session_id) return new NextResponse(null, { status: 204, headers })
    const { rows: claimed } = await db.query<{ purpose: Purpose }>(
      'SELECT purpose FROM dyane_analytics_purchase_claims WHERE order_id=$1', [order.id])
    const purposes = (input.purposes as Purpose[]).filter(purpose => !claimed.some(row => row.purpose === purpose))
    if (!purposes.length) return new NextResponse(null, { status: 204, headers })
    const { rows: lines } = await db.query<{ sku: string; quantity: number; price_id: string }>(
      'SELECT sku,quantity,price_id FROM dyane_checkout_order_items WHERE order_id=$1', [order.id])
    const stripe = stripeClient(config.key)
    if ((await stripe.accounts.retrieve(null)).id !== config.account) return new NextResponse(null, { status: 503, headers })
    const session = await stripe.checkout.sessions.retrieve(order.session_id, { expand: ['line_items'] })
    const ecommerce = confirmedPurchase(order, lines, session, config.livemode)
    if (!ecommerce) return new NextResponse(null, { status: 204, headers })
    const destinations = await transaction(client => claimPurchase(client, order.id, purposes))
    return NextResponse.json({ ecommerce: destinations.analytics || destinations.marketing ? ecommerce : null,
      event_id: `purchase_${order.id}`, destinations }, { headers })
  } catch { return new NextResponse(null, { status: 503, headers }) }
}
