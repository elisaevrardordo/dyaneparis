import { cartProducts, type CartItem } from '@/components/cart/catalog'
export type EcommerceItem = { item_id: string; item_name: string; item_brand: string; item_category: string; item_variant: string; price: number; quantity: number }
export type Ecommerce = { currency: string; value: number; items: EcommerceItem[]; transaction_id?: string; tax?: number; shipping?: number; paid_total?: number }
export function ecommerceItems(items: Pick<CartItem, 'sku' | 'quantity'>[]): Ecommerce {
  const safe = items.flatMap(item => {
    const p = cartProducts.find(p => p.sku === item.sku)
    return p && Number.isInteger(item.quantity) && item.quantity > 0 && item.quantity <= 5
      ? [{ item_id: p.sku, item_name: p.name, item_brand: 'Dyane Paris', item_category: 'Cocktails en porcelaine', item_variant: p.format, price: p.amount / 100, quantity: item.quantity }] : []
  })
  return { currency: 'EUR', value: Math.round(safe.reduce((n, i) => n + i.price * i.quantity, 0) * 100) / 100, items: safe }
}
