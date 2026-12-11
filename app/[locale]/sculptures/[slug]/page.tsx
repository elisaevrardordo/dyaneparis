export const dynamicParams = false

import type { Metadata } from 'next'
import { notFound, permanentRedirect } from 'next/navigation'
import ShopProduct from '@/components/storefront/ShopProduct'
import { sculpturePages } from '@/content/storefront'
import { breadcrumbJsonLd, buildPageMetadata, localizedUrl, serializeJsonLd } from '@/lib/seo'
import { workDetails } from '@/lib/productStructuredData'
import { sculptureOffer } from '@/lib/sculptureSeo'
import { shopMode } from '@/lib/stripe/config'

export function generateStaticParams() { return sculpturePages.map(work => ({ slug: work.href.slice(work.href.lastIndexOf('/') + 1) })) }
function find(slug: string) { return sculpturePages.find(work => work.href === `/sculptures/${slug}`) }
export async function generateMetadata({ params }: { params: Promise<{ locale: string; slug: string }> }): Promise<Metadata> {
  const { locale, slug } = await params
  const work = find(slug)
  if (!work) return { robots: { index: false, follow: false } }
  return buildPageMetadata({ locale, path: work.href, title: locale === 'en' ? `${work.title} ${work.format?.replace('1,5', '1.5')} - Porcelain cocktail sculpture` : `${work.title} ${work.format} - Cocktail en sculpture de porcelaine`, description: locale === 'en' ? `${work.title}, ${work.format}, hand-painted porcelain sculpture. Discover this size and personalisation by initials.` : `${work.title}, ${work.format}, sculpture en porcelaine peinte à la main. Découvrez ce format et la personnalisation par initiales.`, image: { url: work.images[0].src, alt: work.images[0].alt, caption: work.images[0].alt, description: work.images[0].alt } })
}
export default async function Page({ params }: { params: Promise<{ locale: string; slug: string }> }) {
  const { locale, slug } = await params
  if (/^dyane-no2-basil-smash-/.test(slug)) permanentRedirect((locale === 'en' ? '/en' : '') + '/sculptures/dyane-no3-basil-smash-150cl')
  const work = find(slug)
  if (!work) notFound()
  const language = locale === 'en' ? 'en' : 'fr'
  const url = localizedUrl(language, work.href)
  const offer = await sculptureOffer(work, language)
  const schema = { '@context': 'https://schema.org', '@graph': [
    { '@type': 'Product', '@id': `${url}#product`, url, sku: work.sku, size: work.format, description: language === 'en' ? 'A mixology composition in a hand-painted porcelain sculpture.' : 'Une composition de mixologie dans une sculpture en porcelaine peinte à la main.', name: `${work.title} - ${work.subtitle}`, image: work.images.map(image => new URL(image.src, url).href), brand: { '@id': 'https://www.dyaneparis.com/#organization' }, material: language === 'en' ? 'Hand-painted porcelain' : 'Porcelaine peinte à la main', ...(offer ? workDetails(offer, language, 'https://www.dyaneparis.com/#organization') : {}) },
    breadcrumbJsonLd(language, [{ name: language === 'en' ? 'Home' : 'Accueil', path: '' }, { name: `${work.title} - ${work.subtitle}`, path: work.href }]),
  ] }
  const mode = shopMode()
  return <><script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(schema) }} /><ShopProduct initialAvailability={offer?.availability} work={work} locale={language} sandboxCartEnabled={mode === 'sandbox'} liveCartEnabled={mode === 'live'} /></>
}
