import Link from 'next/link'
import Image from 'next/image'
import type { Metadata } from 'next'
import FooterInformation from '@/components/layout/FooterInformation'
import { localizedPath } from '@/i18n/paths'
import { breadcrumbJsonLd, localizedAlternates, localizedUrl, ORGANIZATION_ID, serializeJsonLd, WEBSITE_ID } from '@/lib/seo'
import styles from './Press.module.css'

const path = '/presse'
const gaultMillauSlug = 'ces-spiritueux-sont-servis-dans-des-uvres-d-art-a-conserver'
const mediaLogos: Record<string, string> = {
  'Tableware International': 'tableware.jpg', 'All Spirits & More': 'all-spirits.webp',
  'Les Chroniques du Luxe': 'chroniques.png', OniriQ: 'oniriq.png', 'Mixologie.fr': 'mixologie.png',
}
type Language = 'fr' | 'en'
type Localized = Record<Language, string>
type PressEntry = {
  media: string
  title: string | Localized
  articleLanguage?: Language
  url: string | Localized
  date?: string
  summary: Localized
}

const featured: PressEntry[] = [
  {
    media: 'Le Point',
    title: 'Spiritueux : déguster autrement',
    articleLanguage: 'fr',
    url: 'https://www.lepoint.fr/vin/spiritueux-deguster-autrement-AMNS5B7Y5VAF7GLLUABZIX6LQY/',
    date: '2026-11-04',
    summary: {
      fr: 'Olivier Bompas revient sur le parcours d’Elisa Evrard Ordonez et la naissance de Dyane Paris.',
      en: 'Olivier Bompas traces Elisa Evrard Ordonez’s journey and the founding of Dyane Paris.',
    },
  },
  {
    media: 'Le Point',
    title: 'Whisky, cognac, armagnac, liqueurs : la sélection du Point',
    articleLanguage: 'fr',
    url: 'https://www.lepoint.fr/vin/whisky-cognac-armagnac-liqueurs-notre-selection-3YRZ2J2QJFFEXPT7BGUQZSW35I/',
    date: '2026-11-04',
    summary: {
      fr: 'Une sélection de spiritueux signée Olivier Bompas, comprenant Dyane Paris.',
      en: 'A spirits selection by Olivier Bompas, featuring Dyane Paris.',
    },
  },
]

const coverage: PressEntry[] = [
  {
    media: 'ÉcoRéseau Business', title: 'Dyane Paris, l’art du liquide', articleLanguage: 'fr',
    url: 'https://www.ecoreseau.fr/actualites/focus-entreprise/dyane-paris-lart-du-liquide-2026-05-18-122760',
    date: '2026-05-18',
    summary: { fr: 'Lisa Begouin présente la fondatrice, les savoir-faire artisanaux et les projets de la Maison pour l’hospitalité.',
      en: 'Lisa Begouin profiles the founder, the House’s craftsmanship and its hospitality projects.' },
  },
  {
    media: 'Tableware International',
    title: 'Mixing porcelain sculpture with mixology: Dyane Paris is doing things differently',
    articleLanguage: 'en',
    url: 'https://tablewareinternational.com/mixing-porcelain-sculpture-with-mixology-dyane-paris-is-doing-things-differently/',
    date: '2026-11-05',
    summary: {
      fr: 'La revue internationale des arts de la table présente les sculptures en porcelaine et leur usage dans l’hôtellerie.',
      en: 'The international tableware publication looks at Dyane’s porcelain sculptures and their use in hospitality.',
    },
  },
  {
    media: 'Mixologie.fr',
    title: 'Dyane Paris met le cocktail d’auteur en porcelaine, de Colin Field aux World Caviar Awards',
    articleLanguage: 'fr',
    url: 'https://www.mixologie.fr/magazine/dyane-paris-cocktails-porcelaine-world-caviar-awards',
    date: '2026-11-05',
    summary: {
      fr: 'Le magazine revient sur les collaborations avec les bartenders et présente l’accord L’Écume avec Michel Roth aux World Caviar Awards.',
      en: 'The magazine explores Dyane’s work with bartenders and introduces the L’Écume pairing with Michel Roth at the World Caviar Awards.',
    },
  },
  {
    media: 'Gault&Millau',
    title: {
      fr: 'Ces spiritueux sont servis dans des œuvres d’art à conserver',
      en: 'These spirits are served in works of art meant to be collected',
    },
    url: {
      fr: `https://fr.gaultmillau.com/fr/news/${gaultMillauSlug}`,
      en: `https://fr.gaultmillau.com/en/news/${gaultMillauSlug}`,
    },
    date: '2026-10-16',
    summary: {
      fr: 'Florine Amenta présente la sculpture comme objet de service et l’accord conçu pour le plat de Michel Roth.',
      en: 'Florine Amenta examines the sculpture as a serving vessel and the cocktail created to pair with Michel Roth’s dish.',
    },
  },
  {
    media: 'All Spirits & More',
    title: {
      fr: 'Dyane Paris : la Maison d’Art Liquide qui réunit cocktails et sculpture',
      en: 'Dyane Paris: the House of Liquid Art that combines cocktails and sculpture',
    },
    url: { fr: 'https://allspiritsandmore.fr/dyane-paris/', en: 'https://allspiritsandmore.fr/en/dyane-paris/' },
    date: '2026-07-14',
    summary: {
      fr: 'Adrien Bonetto présente la démarche de la Maison, ses pièces sur mesure et la collaboration avec Teo KayKay.',
      en: 'Adrien Bonetto profiles the House, its bespoke pieces and its collaboration with Teo KayKay.',
    },
  },
  {
    media: 'Les Chroniques du Luxe',
    title: 'Pourquoi le cocktail est devenu le nouveau laboratoire du luxe : sans-alcool, art liquide…',
    articleLanguage: 'fr',
    url: 'https://chroniquesduluxe.com/pourquoi-le-cocktail-est-devenu-le-nouveau-laboratoire-du-luxe-sans-alcool-art-liquide/',
    date: '2026-06-29',
    summary: {
      fr: 'La rédaction consacre un volet à Dyane Paris, à la porcelaine et à la place des métiers d’art dans le cocktail prêt à servir.',
      en: 'The editors devote a section to Dyane Paris, porcelain, and the role of craftsmanship in ready-to-serve cocktails.',
    },
  },
  {
    media: 'OniriQ',
    title: 'Dyane Paris, quand le cocktail devient œuvre à collectionner',
    articleLanguage: 'fr',
    url: 'https://www.oniriq.fr/table/dyane-paris-quand-le-cocktail-devient-oeuvre-a-collectionner/',
    date: '2026-02-20',
    summary: {
      fr: 'Bethszabee Garner présente le concept d’Art Liquide et la sculpture à conserver après la dégustation.',
      en: 'Bethszabee Garner introduces the Liquid Art concept and the sculpture designed to be kept after tasting.',
    },
  },
]

const profiles: PressEntry[] = [
  {
    media: 'Mixologie.fr',
    title: { fr: 'Dyane Paris — Maisons & Distilleries', en: 'Dyane Paris — Maisons & Distilleries' },
    articleLanguage: 'fr',
    url: 'https://www.mixologie.fr/maisons/dyane-paris',
    summary: {
      fr: 'Le répertoire professionnel présente la Maison et ses collaborations en mixologie.',
      en: 'The industry directory profiles the House and its mixology collaborations.',
    },
  },
  {
    media: 'IÉSEG',
    title: {
      fr: 'Dyane Paris : un cocktail… dans une œuvre d’art',
      en: 'Dyane Paris: a cocktail inside a piece of art',
    },
    url: {
      fr: 'https://www.ieseg.fr/news/dyane-paris/',
      en: 'https://www.ieseg.fr/en/news/dyane-paris/',
    },
    summary: {
      fr: 'Un entretien avec Elisa Evrard Ordonez sur les débuts de Dyane Paris et son parcours entrepreneurial.',
      en: 'An interview with Elisa Evrard Ordonez about the early days of Dyane Paris and her entrepreneurial journey.',
    },
  },
]

const copy = {
  fr: {
    title: 'Dyane Paris dans la presse',
    description: 'Les articles, portraits et sélections consacrés à Dyane Paris, de la porcelaine à la mixologie d’auteur.',
    featured: 'À la une',
    coverage: 'Parutions',
    profiles: 'Portraits et fiches de la Maison',
    gallery: 'Consulter la galerie officielle',
    imageRequests: 'Pour une demande d’entretien, de visuel ou d’autorisation de reproduction, contactez la Conciergerie.',
  },
  en: {
    title: 'Dyane Paris in the press',
    description: 'Articles, profiles and selections featuring Dyane Paris, from porcelain sculpture to signature mixology.',
    featured: 'Featured coverage',
    coverage: 'Press coverage',
    profiles: 'House profiles and interviews',
    gallery: 'View the official gallery',
    imageRequests: 'For interviews, images or permission to reproduce a photograph, contact the Concierge.',
  },
} as const

const localize = (value: string | Localized, language: Language) => typeof value === 'string' ? value : value[language]

function PressSection({ id, heading, entries, language }: {
  id: string
  heading: string
  entries: PressEntry[]
  language: Language
}) {
  const dateFormatter = new Intl.DateTimeFormat(language === 'en' ? 'en-GB' : 'fr-FR', {
    day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC',
  })
  return (
    <section className={styles.section} aria-labelledby={id}>
      <h2 id={id} className={styles.sectionTitle}>{heading}</h2>
      <ul className={styles.entries}>
        {entries.map((entry) => {
          const href = localize(entry.url, language)
          const articleLanguage = entry.articleLanguage ?? language
          return (
            <li key={href} className={styles.entry}>
              {mediaLogos[entry.media] && <Image className={styles.logo} src={`/press/logos/${mediaLogos[entry.media]}`} alt="" width={160} height={56} />}
              <p className={styles.byline}>
                <strong>{entry.media}</strong>
                {entry.date ? <> · <time dateTime={entry.date}>{dateFormatter.format(new Date(entry.date))}</time></> : null}
              </p>
              <h3 className={styles.headline}>
                <a href={href} hrefLang={articleLanguage} lang={articleLanguage}>
                  {localize(entry.title, language)}
                </a>
              </h3>
              <p>{entry.summary[language]}</p>
            </li>
          )
        })}
      </ul>
    </section>
  )
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params
  const { title, description } = copy[locale === 'en' ? 'en' : 'fr']
  const url = localizedUrl(locale, path)
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: url, languages: localizedAlternates(path) },
    openGraph: {
      title, description, url, type: 'website', siteName: 'Dyane Paris',
      locale: locale === 'en' ? 'en_US' : 'fr_FR',
    },
    twitter: { card: 'summary', title, description },
  }
}

export default async function PressPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params
  const language = locale === 'en' ? 'en' : 'fr'
  const text = copy[language]
  const url = localizedUrl(locale, path)
  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'CollectionPage',
        '@id': `${url}#webpage`,
        name: text.title,
        description: text.description,
        url,
        inLanguage: language,
        isPartOf: { '@id': WEBSITE_ID },
        about: { '@id': ORGANIZATION_ID },
        mainEntity: {
          '@type': 'ItemList',
          itemListElement: [...featured, ...coverage, ...profiles].map((entry, index) => ({
            '@type': 'ListItem',
            position: index + 1,
            name: localize(entry.title, language),
            url: localize(entry.url, language),
          })),
        },
      },
      breadcrumbJsonLd(locale, [
        { name: language === 'en' ? 'Home' : 'Accueil', path: '' },
        { name: text.title, path },
      ]),
    ],
  }
  return (
    <FooterInformation locale={locale} title={text.title}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(jsonLd) }} />
      <div className={styles.press}>
        <section className={styles.resources} aria-labelledby="press-resources">
          <h2 id="press-resources" className={styles.sectionTitle}>{language === 'en' ? 'Press resources' : 'Espace presse'}</h2>
          <p>{language === 'en' ? 'The House’s press kit, original photographs and interview requests.' : 'Le dossier de la Maison, ses photographies originales et les demandes d’entretien.'}</p>
          <nav aria-label={language === 'en' ? 'Press downloads' : 'Téléchargements presse'}>
            <a href={`/press/dyane-press-kit-${language}-sept2026.pdf`}>{language === 'en' ? 'Press kit · September 2026 · PDF' : 'Dossier de presse · septembre 2026 · PDF'}</a>
            <a href="/press/dyane-visuels-presse-hd.zip" download>{language === 'en' ? 'Original HD photographs · ZIP' : 'Visuels originaux HD · ZIP'}</a>
            <a href="mailto:press@dyaneparis.com">{language === 'en' ? 'Press contact' : 'Contact presse'} · press@dyaneparis.com</a>
          </nav>
          <p>{language === 'en' ? 'Photo credit: Dyane Paris. Contact the press team for reproduction permissions and further images.' : 'Crédit photographique : Dyane Paris. Pour les autorisations de reproduction et d’autres visuels, contactez le service presse.'}</p>
        </section>
        <PressSection id="press-featured" heading={text.featured} entries={featured} language={language} />
        <PressSection id="press-coverage" heading={text.coverage} entries={coverage} language={language} />
        <PressSection id="press-profiles" heading={text.profiles} entries={profiles} language={language} />
        <p><Link href={localizedPath(locale, '/galerie')}>{text.gallery}</Link></p>
        <p>{text.imageRequests}</p>
      </div>
    </FooterInformation>
  )
}
