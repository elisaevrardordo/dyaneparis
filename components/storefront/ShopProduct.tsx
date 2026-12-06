'use client'
import { signatureProduct, allergenDeclaration } from '@/config/signatureCollection'
import SeasonalNotice from '@/components/seasonal/SeasonalNotice'
import { ProductTracking } from '@/components/analytics/Tracking'
import { formatPrice } from '@/lib/formatPrice'
import { deliveryEstimateLabel } from '@/lib/deliveryEstimate'
import { shippingDeliveryDescription } from '@/lib/shipping'
import { fulfillmentForSku, preorderTerms, shopDeliveryTerms } from '@/lib/orders/fulfillment'

import { personalizationNotice } from '@/lib/personalization/catalog'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import ProductPageClosing from '@/components/product/ProductPageClosing'
import ProductShowcase from '@/components/product/ProductShowcase'
import showcase from '@/components/product/ProductShowcase.module.css'
import { productVideos, produits } from '@/components/data/productDetails'
import { PersonalizeButton } from '@/components/personalization/PersonalizationDrawer'
import { useCart } from '@/components/commerce/CartProvider'
import { cartProducts } from '@/components/cart/catalog'
import type { FeaturedWork } from '@/content/storefront'
import { localizedPath } from '@/i18n/paths'
import s from './ShopProduct.module.css'

export default function ShopProduct({ work, locale, sandboxCartEnabled, liveCartEnabled = false, initialAvailability }: {
  initialAvailability?: 'InStock' | 'OutOfStock' | 'PreOrder' | 'BackOrder'; work: FeaturedWork; sandboxCartEnabled: boolean; liveCartEnabled?: boolean; locale: 'fr' | 'en'
}) {
  const product = cartProducts.find(item => item.sku === work.sku)
  const sku = product?.sku
  const canPurchase = sandboxCartEnabled || liveCartEnabled
  const fulfillment = sku ? fulfillmentForSku(sku) : 'stock'
  const preorder = fulfillment === 'preorder'
  const format = work.format || product?.format || ''
  const signature = signatureProduct(sku)
  const no2 = signature?.number === 3 || (!signature && work.collection === 'no2')
  const moscow = signature?.number === 2
  const cart = useCart()
  const [estimate, setEstimate] = useState<string | null>(null)
  const [limit, setLimit] = useState<number | null>(initialAvailability === 'InStock' ? 1 : initialAvailability === 'OutOfStock' ? 0 : null)
  const en = locale === 'en'
  const t = (fr: string, english: string) => en ? english : fr
  const path = (href: string) => localizedPath(locale, href)
  const preorderLabel = t('Précommander', 'Preorder')
  const delivery = shopDeliveryTerms(locale, fulfillment, canPurchase)
  const stockStatus = limit === null
    ? t('Disponibilité à confirmer auprès de la Conciergerie.', 'Contact the Concierge to confirm availability.')
    : limit > 0 ? t('Disponible.', 'In stock.') : t('Indisponible.', 'Unavailable.')
  const availabilityNotice = canPurchase ? stockStatus : t(
    'Disponible auprès de la Conciergerie. Livraison offerte en France métropolitaine et à Monaco.',
    'Available through the Concierge. Complimentary delivery in metropolitan France and Monaco.',
  )
  useEffect(() => {
    if (!canPurchase || !sku) return
    const controller = new AbortController()
    void fetch('/api/stripe/cart-summary', { method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ items: [{ sku, quantity: 1 }], flow: 'commerce' }), signal: controller.signal })
      .then(async response => { if (!response.ok) return; const result = await response.json(); if (!controller.signal.aborted && (result.stockVerified || result.previewOnly) && Number.isInteger(result.limits?.[sku])) { setLimit(result.limits[sku]); setEstimate(result.deliveryEstimates?.FR || null) } }).catch(() => {})
    return () => controller.abort()
  }, [sku, canPurchase])
  const workSlug = no2 ? 'dyane-no2-basil-smash' : 'dyane-no1-pornstar-martini'
  const contextImage = work.appendCollectionPhoto ? produits[workSlug].images[1] : undefined
  const sourceVideo = moscow ? undefined : productVideos[workSlug]
  const video = sourceVideo && signature?.number === 3 ? { ...sourceVideo, caption: { fr: 'Jérémy Bacquet servant Dyane No.3', en: 'Jérémy Bacquet serving Dyane No.3' } } : sourceVideo
  const photos = [
    ...work.images.map(photo => ({ ...photo, type: 'image' as const })),
    ...(contextImage ? [{ src: contextImage, type: 'image' as const, alt: `${t('Ambiance de la collection', 'Collection setting')} ${work.title}` }] : []),
    ...(video ? [{ src: video.src, type: 'video' as const, alt: `${t('Film de la collection', 'Collection film')} ${work.title}`, caption: video.caption[locale] }] : []),
  ]

  return <main className={`theme-page ${s.showcasePage}`} data-sculpture-product={sku || work.enquirySku}>
    {sku && <ProductTracking sku={sku} />}
    <ProductShowcase items={photos} locale={locale} title={work.title}>
        <h1>{work.title}<span className="sr-only"> — {moscow ? 'Moscow Mule' : no2 ? 'Basil Smash' : 'Pornstar Martini'}, {format}, {t('cocktail en sculpture de porcelaine', 'cocktail in a porcelain sculpture')}</span></h1>
        <p className={showcase.subtitle}>{moscow ? 'Moscow Mule · 25 % vol.' : no2 ? 'Basil Smash · 21 % vol.' : t('Inspiré du Pornstar Martini, 24 % vol.', 'Inspired by the Pornstar Martini, 24% vol.')} · {format}</p>
        <section id="creation-commande" className={showcase.formatPurchase} aria-label={t('Votre création', 'Your creation')}>
          {sandboxCartEnabled && <p className={s.notice}>{t('SANDBOX · AUCUN ACHAT RÉEL', 'SANDBOX · NO REAL PURCHASE')}</p>}
          <p className={showcase.formatPrice}>{product ? <>{formatPrice(product.amount, locale)}</> : t('Sur demande', 'On request')}</p>
          <div className={s.purchaseFacts}>
            <p className={s.deliveryFact}>{preorder ? preorderTerms(locale, canPurchase) : shippingDeliveryDescription(locale, false)}</p>{estimate && <p>{t('Livraison estimée en France : ', 'Estimated delivery in France: ')}{deliveryEstimateLabel(estimate, locale)}</p>}
            <p>{t('Livraison offerte en France métropolitaine et à Monaco, sans minimum.', 'Complimentary delivery in metropolitan France and Monaco, with no minimum.')}</p>
            <p>{t('Initiales offertes · livraison sous 5 jours ouvrés avec personnalisation.', 'Complimentary initials · delivery within 5 business days with personalisation.')}</p>
          </div>
          {canPurchase && product && (
            <button type="button" className={showcase.orderButton} disabled={!cart.loaded || cart.adding || limit === 0} onClick={() => cart.add(product.sku)}>
              {cart.adding ? t('Ajout en cours…', 'Adding…') : preorder ? preorderLabel : t('AJOUTER AU PANIER', 'ADD TO BAG')}
            </button>
          )}
          {(!canPurchase || !product) && <Link className={showcase.orderButton} href={path('/contact')}>{preorder ? preorderLabel : t('Contacter la Conciergerie', 'Contact the Concierge')}</Link>}
          <SeasonalNotice locale={locale} eligible={!preorder && limit !== 0} />
          <PersonalizeButton
            sku={sku || work.enquirySku || ''}
            locale={locale}
            className={showcase.personalizeButton}
            label={t('Personnaliser', 'Personalise')}
            showPreorderTerms={preorder}
            conciergeOnly={!canPurchase}
          />
        </section>
        {canPurchase && product && <Link className={showcase.privateOrder} href={path('/contact')}>{t('Passer une commande privée', 'Place a private order')}</Link>}
        {!preorder && availabilityNotice && <p className={s.status}>{availabilityNotice}</p>}
        {sandboxCartEnabled && <p className={s.notice}>{t('Aperçu de test. Aucun paiement réel. Paiement en environnement de test uniquement.', 'Test preview. No real payment. Payment in test environment only.')}</p>}
        <section className={s.personalization}><h2>{t('PERSONNALISER VOTRE DYANE', 'PERSONALISE YOUR DYANE')}</h2><p>{no2 ? t('Vos initiales, jusqu’à trois lettres. Finition dorée ou verte, sans supplément.', 'Your initials, up to three letters. Gold or green finish, included.') : t('Vos initiales, jusqu’à trois lettres. Finition dorée ou rouge, sans supplément.', 'Your initials, up to three letters. Gold or red finish, included.')}</p><p>{personalizationNotice(locale)}</p></section>
        <div className={s.intro}><strong>{t('UNE CRÉATION À DÉGUSTER. UNE SCULPTURE À CONSERVER.', 'A CREATION TO TASTE. A SCULPTURE TO KEEP.')}</strong><p>{t('Chaque œuvre liquide associe une composition de mixologie à une sculpture en porcelaine peinte à la main. Une rencontre entre le geste, la matière et le goût.', 'Each liquid work brings together a mixology composition and a hand-painted porcelain sculpture. A meeting of gesture, material and taste.')}</p></div>
        <div className={s.details}>
          <details><summary>{t('COMPOSITION & INFORMATIONS ALIMENTAIRES', 'COMPOSITION & FOOD INFORMATION')}</summary>
            <p>{moscow ? t('Composition de mixologie inspirée du Moscow Mule. 25 % vol.', 'A mixology composition inspired by the Moscow Mule. 25% vol.') : no2 ? t('Gin, sirop maison de basilic et yuzu, liqueur de sureau sauvage, sour maison. 21 % vol.', 'Gin, house-made basil and yuzu syrup, wild elderflower liqueur, house-made sour. 21% vol.') : t('Vodka artisanale française, vanille Madagascar Bourbon Gold, purée de fruit de la passion, touche de framboise sauvage et jus de citron biologique. 24 % vol.', 'French craft vodka, Madagascar Bourbon Gold vanilla, passion-fruit purée, a touch of wild raspberry and organic lemon juice. 24% vol.')}</p>
            <p>{allergenDeclaration[locale]}</p>
          </details>
          <details><summary>{t('LA PORCELAINE & LE SAVOIR-FAIRE', 'PORCELAIN & CRAFT')}</summary><p>{t('Sculpture en porcelaine peinte à la main. Composition de mixologie embouteillée en France, dans la région d’Avignon.\nContenance : ', 'Hand-painted porcelain sculpture. Mixology composition bottled in the Avignon region of France.\nVolume: ')}{format}{t('. ', '. ')}</p></details>
          <details><summary>{t('CONSERVATION & DÉGUSTATION', 'STORAGE & SERVING')}</summary><p>{t('Consultez les indications de conservation et d’utilisation figurant sur votre flacon. Pour les conditions avant et après ouverture de ce format, contactez la Conciergerie.', 'Refer to the storage and use instructions on your bottle. Contact the Concierge for storage conditions before and after opening for this size.')}</p></details>
          <details><summary>{t('LIVRAISON, RETOURS & CONTACT', 'DELIVERY, RETURNS & CONTACT')}</summary><p>{delivery}</p><Link href={path('/cgv')}>{t('Consulter les conditions de vente', 'Read terms of sale')}</Link><p><a href="mailto:conciergerie@dyaneparis.com">conciergerie@dyaneparis.com</a></p></details>
        </div>
        <p className={s.legal}>{t('Vente réservée aux personnes majeures. L’abus d’alcool est dangereux pour la santé. À consommer avec modération.', 'Sale restricted to adults. Alcohol abuse is dangerous for your health. Drink responsibly.')}</p>
    </ProductShowcase>
    {product && <nav className={s.mobilePurchase} data-mobile-purchase aria-label={t('Commander cette création', 'Order this creation')}><span>{format} · {formatPrice(product.amount, locale)}</span><a href="#creation-commande">{preorder ? preorderLabel : t('Commander', 'Order')}</a></nav>}
    <ProductPageClosing locale={locale} currentSku={work.sku ?? work.enquirySku} />
  </main>
}
