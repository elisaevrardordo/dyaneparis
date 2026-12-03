import type { Metadata } from 'next'
import JournalIndex from '@/components/journal/JournalIndex'
import { journalSelection } from '@/content/journalPresentation'
import { journalIndexPath } from '@/lib/journalSeo'
import {
    breadcrumbJsonLd,
    buildPageMetadata,
    imageObject,
    localizedUrl,
    seoImages,
    serializeJsonLd,
} from '@/lib/seo'

export async function generateMetadata({
    params, searchParams,
}: {
    params: Promise<{ locale: string }>
    searchParams: Promise<{ rubrique?: string | string[]; page?: string | string[] }>
}): Promise<Metadata> {
    const { locale } = await params
    const en = locale === 'en'
    const query = await searchParams
    const selection = journalSelection(query.rubrique, query.page)
    const pageSuffix = selection.page > 1 ? ` — Page ${selection.page}` : ''
    const metadata = buildPageMetadata({
        locale,
        path: journalIndexPath(selection.filter, selection.page),
        title: (en ? 'The Journal - Art, cocktails and encounters' : 'Le Journal - Art, cocktails et rencontres') + pageSuffix + ' | Dyane Paris',
        description: en ? 'Encounters, craftsmanship and creations: the Dyane Paris Journal explores art, porcelain, signature cocktails and the art of hosting.' : 'Rencontres, savoir-faire et créations : le Journal de Dyane Paris explore l’art, la porcelaine, les cocktails d’auteur et l’art de recevoir.',
        image: seoImages.journal,
        absoluteTitle: true,
    })
    return { ...metadata, ...(selection.filter !== 'all' ? { robots: { index: false, follow: true, googleBot: { index: false, follow: true } } } : {}) }
}

export default async function LeJournalPage({ params, searchParams }: { params: Promise<{ locale: string }>; searchParams: Promise<{ rubrique?: string | string[]; page?: string | string[] }> }) {
    const { locale } = await params
    const query = await searchParams
    const category = typeof query.rubrique === 'string' ? query.rubrique : undefined
    const requestedPage = typeof query.page === 'string' ? query.page : undefined
    const selection = journalSelection(category, requestedPage)
    const pageUrl = localizedUrl(locale, journalIndexPath(selection.filter, selection.page))
    const jsonLd = {
        '@context': 'https://schema.org',
        '@graph': [
            {
                '@type': 'CollectionPage',
                '@id': `${pageUrl}#journal`,
                name: locale === 'en' ? 'The Journal - Dyane Paris' : 'Le Journal - Dyane Paris',
                url: pageUrl,
                isPartOf: { '@id': 'https://www.dyaneparis.com/#website' },
                primaryImageOfPage: imageObject(seoImages.journal, true),
                inLanguage: locale,
            },
            breadcrumbJsonLd(locale, [
                { name: locale === 'en' ? 'Home' : 'Accueil', path: '' },
                { name: locale === 'en' ? 'Journal' : 'Le Journal', path: '/le-journal' },
            ]),
        ],
    }

    return (
        <>
            <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(jsonLd) }} />
            <JournalIndex locale={locale} category={category} page={requestedPage} />
        </>
    )
}
