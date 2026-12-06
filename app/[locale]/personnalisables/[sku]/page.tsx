export const dynamicParams = false

import type { Metadata } from 'next'
import { notFound, permanentRedirect } from 'next/navigation'
import { personalizableWorks } from '@/lib/personalization/catalog'
import PersonalizableProduct from '@/components/personalization/PersonalizableProduct'
import { breadcrumbJsonLd, buildPageMetadata, seoImages, serializeJsonLd } from '@/lib/seo'
import { shopMode } from '@/lib/stripe/config'

export function generateStaticParams() { return ['fr', 'en'].flatMap(locale => [...personalizableWorks.filter(p => p.personalization.enabled).map(p => ({ locale, sku: p.sku })), ...['dyane-no2','dyane-no2-150cl','dyane-no2-25cl','dyane-sculpture-25cl'].map(sku => ({locale,sku}))]) }
export async function generateMetadata({ params }: { params: Promise<{ locale: string; sku: string }> }): Promise<Metadata> {
  const { locale, sku } = await params
  const product = personalizableWorks.find(p => p.sku === (sku === 'dyane-no2' ? 'dyane-no2-150cl' : sku) && p.personalization.enabled)
  if (!product) return { robots: { index: false, follow: false } }
  return buildPageMetadata({ locale, path: `/personnalisables/${sku}`, title: locale === 'en' ? `${product.name} ${product.format.replace('1,5', '1.5')} - Personalised porcelain` : `${product.name} ${product.format} - Porcelaine personnalisée`, description: locale === 'en' ? `Personalise your ${product.name} ${product.format.replace('1,5', '1.5')} porcelain sculpture with up to three initials in the finish of your choice. Explore the available finishes.` : `Personnalisez votre sculpture en porcelaine ${product.name} ${product.format} avec jusqu’à trois initiales dans la finition de votre choix. Découvrez les finitions proposées.`, image: { ...seoImages.pornstarMartini, url: product.personalization.preview.image, alt: `${product.name}, ${product.format}` } })
}
export default async function Page({ params }: { params: Promise<{ locale: string; sku: string }> }) {
  const { locale, sku } = await params
  if (['dyane-no2','dyane-no2-150cl','dyane-no2-25cl'].includes(sku)) permanentRedirect((locale === 'en' ? '/en' : '') + '/personnalisables/dyane-no3-150cl')
  if (sku === 'dyane-sculpture-25cl') permanentRedirect((locale === 'en' ? '/en' : '') + '/personnalisables/dyane-sculpture-150cl')
  const product = personalizableWorks.find(p => p.sku === (sku === 'dyane-no2' ? 'dyane-no2-150cl' : sku) && p.personalization.enabled)
  if (!product) notFound()
  if (sku === 'dyane-no2') permanentRedirect(`${locale === 'en' ? '/en' : ''}/personnalisables/dyane-no2-150cl`)
  const language = locale === 'en' ? 'en' : 'fr'
  const mode = shopMode()
  return <><script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd({ '@context': 'https://schema.org', '@graph': [{ '@type': 'Product', '@id': `https://www.dyaneparis.com${language === 'en' ? '/en' : ''}/personnalisables/${sku}#product`, name: `${product.name}, ${product.format}`, sku: product.sku, size: product.format, description: language === 'en' ? 'Porcelain sculpture personalised with up to three initials in the finish of your choice.' : 'Sculpture en porcelaine personnalisée avec jusqu’à trois initiales dans la finition de votre choix.', image: [new URL(product.personalization.preview.image, 'https://www.dyaneparis.com').href], brand: { '@id': 'https://www.dyaneparis.com/#organization' } }, breadcrumbJsonLd(language, [{ name: language === 'en' ? 'Home' : 'Accueil', path: '' }, { name: language === 'en' ? 'The Personalisables' : 'Les Personnalisables', path: '/personnalisables' }, { name: `${product.name}, ${product.format}`, path: `/personnalisables/${sku}` }])] }) }} /><PersonalizableProduct product={product} locale={language} sandboxCartEnabled={mode === 'sandbox'} liveCartEnabled={mode === 'live'} /></>
}
