'use client'

import Link from 'next/link'
import { useEffect, type ReactNode } from 'react'
import { christmas2026, isChristmasCampaignActive } from '@/config/seasonal'
import { localizedPath } from '@/i18n/paths'
import { cartFontVariables } from '@/components/cart/fonts'
import { useCart } from '@/components/commerce/CartProvider'
import { fulfillmentForSku } from '@/lib/orders/fulfillment'
import s from './Seasonal.module.css'

export default function SeasonalFrame({ locale, route, children }: { locale: 'fr' | 'en'; route: string; children: ReactNode }) {
  const { items, loaded } = useCart()
  const excluded = /^\/personnalisables\/[^/]+\/?$/.test(route) || /\/sculptures\/.*-25cl\/?$/.test(route) || (route === '/panier' && (!loaded || (items.length > 0 && items.every(item => fulfillmentForSku(item.sku) === 'preorder' || Boolean(item.personalization)))))
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>
    const refresh = () => {
      clearTimeout(timer)
      if (isChristmasCampaignActive()) document.documentElement.dataset.seasonalCampaign = christmas2026.id
      else delete document.documentElement.dataset.seasonalCampaign
      const next = Date.now() < Date.parse(christmas2026.startsAt) ? Date.parse(christmas2026.startsAt) : Date.parse(christmas2026.endsAt) + 1
      if (next > Date.now()) timer = setTimeout(refresh, Math.min(next - Date.now(), 2_147_483_647))
    }
    refresh()
    window.addEventListener('pageshow', refresh)
    document.addEventListener('visibilitychange', refresh)
    return () => { clearTimeout(timer); window.removeEventListener('pageshow', refresh); document.removeEventListener('visibilitychange', refresh) }
  }, [])
  return <div className={`${s.frame} ${cartFontVariables}`} data-seasonal-excluded={excluded || undefined}>
    {!excluded && <aside className={s.banner} data-seasonal-banner aria-label={locale === 'fr' ? 'Information Noël' : 'Christmas information'}><Link href={localizedPath(locale, christmas2026.href)}>{christmas2026[locale].banner}</Link></aside>}
    {children}
  </div>
}
