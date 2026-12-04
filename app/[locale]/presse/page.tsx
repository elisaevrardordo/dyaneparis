import Link from 'next/link'
import Image from 'next/image'
import type { Metadata } from 'next'
import { cartFontVariables } from '@/components/cart/fonts'
import { localizedPath } from '@/i18n/paths'
import { breadcrumbJsonLd, localizedAlternates, localizedUrl, ORGANIZATION_ID, serializeJsonLd, WEBSITE_ID } from '@/lib/seo'
import styles from './Press.module.css'

const path = '/presse'
const gaultMillauSlug = 'ces-spiritueux-sont-servis-dans-des-uvres-d-art-a-conserver'
const mediaLogos: Record<string, string> = {
  'Tableware International': 'tableware.jpg', 'All Spirits & More': 'all-spirits.webp',
  'Les Chroniques du Luxe': 'chroniques.png', OniriQ: 'oniriq.png', 'Mixologie.fr': 'mixologie.png',
  'Gault&Millau': 'gaultmillau.svg', IÉSEG: 'ieseg.svg', 'ÉcoRéseau Business': 'ecoreseau.webp',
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
    eyebrow: 'Presse & médias', introduction: 'Les histoires de la Maison, les regards de la presse.',
    resources: 'Pièces jointes', resourcesIntro: 'Dossiers de presse et photographies à télécharger pour découvrir et raconter la Maison Dyane Paris.',
    coverage: 'Nos dernières parutions', coverageIntro: 'Articles, rencontres et sélections au fil des médias.',
    profile: 'Portrait de la Maison', read: 'Lire l’article', contact: 'Contact presse',
    imageRequests: 'Pour un entretien, des visuels complémentaires ou une autorisation de reproduction, écrivez à notre service presse.',
    credit: 'Crédit photographique : Dyane Paris. Les autorisations de reproduction sont à confirmer auprès du service presse.',
    seoTitle: 'L’Art Liquide, du cocktail à la sculpture',
    seoIntro: 'Maison française d’Art Liquide, Dyane Paris réunit la mixologie d’auteur et les métiers d’art. Ses cocktails prêts à servir prennent place dans des sculptures en porcelaine peintes à la main, imaginées pour être conservées après la dégustation.',
    seoDetail: 'Cette revue de presse explore le savoir-faire de la Maison, ses collaborations artistiques et ses créations sur mesure pour les particuliers, l’hôtellerie et la gastronomie.',
    creations: 'Cocktails en porcelaine', craftsmanship: 'Savoir-faire français', bespoke: 'Créations sur mesure', gallery: 'Consulter la galerie officielle',
  },
  en: {
    title: 'Dyane Paris in the press',
    description: 'Articles, profiles and selections featuring Dyane Paris, from porcelain sculpture to signature mixology.',
    eyebrow: 'Press & media', introduction: 'Stories from the House, perspectives from the press.',
    resources: 'Attachments', resourcesIntro: 'Download our press kits and photographs to discover and tell the story of Dyane Paris.',
    coverage: 'Our latest press coverage', coverageIntro: 'Articles, interviews and editorial selections.',
    profile: 'House profile', read: 'Read the article', contact: 'Press contact',
    imageRequests: 'For an interview, additional photographs or reproduction permissions, please contact our press team.',
    credit: 'Photo credit: Dyane Paris. Please confirm reproduction permissions with the press team.',
    seoTitle: 'Liquid Art, from cocktail to sculpture',
    seoIntro: 'A French House of Liquid Art, Dyane Paris brings together signature mixology and artistic craftsmanship. Its ready-to-serve cocktails are presented in hand-painted porcelain sculptures, designed to be kept after tasting.',
    seoDetail: 'This press collection explores the House’s craftsmanship, artistic collaborations and bespoke creations for private clients, hospitality and gastronomy.',
    creations: 'Cocktails in porcelain', craftsmanship: 'French craftsmanship', bespoke: 'Bespoke creations', gallery: 'View the official gallery',
  },
} as const

const localize = (value: string | Localized, language: Language) => typeof value === 'string' ? value : value[language]
const latestEntries = [...featured, ...coverage].sort((a, b) => (b.date ?? '').localeCompare(a.date ?? ''))
const allEntries = [...latestEntries, ...profiles]
const publications = Array.from(new Set(allEntries.map(entry => entry.media))).map(media => ({
  media, entries: allEntries.filter(entry => entry.media === media),
}))

function Arrow({ download = false }: { download?: boolean }) {
  return <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true" focusable="false">
    {download ? <path d="M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5" /> : <path d="M5 19 19 5M5 5h14v14" />}
  </svg>
}

function Publications({ language }: { language: Language }) {
  const text = copy[language]
  const dateFormatter = new Intl.DateTimeFormat(language === 'en' ? 'en-GB' : 'fr-FR', {
    day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC',
  })
  return <section className={styles.publications} aria-labelledby="press-publications">
    <header className={styles.columnHeading}>
      <h2 id="press-publications">{text.coverage}</h2><p>{text.coverageIntro}</p>
    </header>
    <ul className={styles.mediaList}>
      {publications.map(({ media, entries }) => <li key={media} className={styles.mediaGroup}>
        <div className={styles.mediaBrand}>
          {mediaLogos[media]
            ? <Image className={styles.logo} src={'/press/logos/' + mediaLogos[media]} alt={media} width={160} height={64} sizes="132px" />
            : <span className={styles.wordmark}>{media}</span>}
        </div>
        <ul className={styles.entries}>{entries.map(entry => {
          const href = localize(entry.url, language)
          const articleLanguage = entry.articleLanguage ?? language
          return <li key={href} className={styles.entry}>
            <p className={styles.byline}>{entry.date ? <time dateTime={entry.date}>{dateFormatter.format(new Date(entry.date))}</time> : text.profile}</p>
            <h3 className={styles.headline}><a href={href} hrefLang={articleLanguage} lang={articleLanguage} target="_blank" rel="noopener noreferrer">{localize(entry.title, language)}</a></h3>
            <p className={styles.summary}>{entry.summary[language]}</p>
            <a className={styles.articleLink} href={href} hrefLang={articleLanguage} target="_blank" rel="noopener noreferrer" aria-label={[text.read, media, localize(entry.title, language)].join(' — ')}>
              {text.read}<Arrow />
            </a>
          </li>
        })}</ul>
      </li>)}
    </ul>
  </section>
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
          itemListElement: publications.flatMap(publication => publication.entries).map((entry, index) => ({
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
    <main className={[styles.page, cartFontVariables].join(' ')}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(jsonLd) }} />
      <header className={styles.hero}>
        <p className={styles.eyebrow}>{text.eyebrow}</p>
        <h1>{text.title}</h1>
        <p className={styles.introduction}>{text.introduction}</p>
      </header>
      <div className={styles.editorial}>
        <div className={styles.columns}>
          <section className={styles.resources} aria-labelledby="press-resources">
            <header className={styles.columnHeading}>
              <h2 id="press-resources">{text.resources}</h2><p>{text.resourcesIntro}</p>
            </header>
            <ul className={styles.downloads}>
              {([language, language === 'fr' ? 'en' : 'fr'] as Language[]).map(documentLanguage => <li key={documentLanguage}>
                <a className={styles.download} href={'/press/dyane-press-kit-' + documentLanguage + '-sept2026.pdf'} download>
                  <span>
                    <span className={styles.fileMeta}>{language === 'en' ? 'September 2026' : 'Septembre 2026'} · PDF · {documentLanguage.toUpperCase()}</span>
                    <span className={styles.fileTitle}>{language === 'en' ? 'The House of Dyane Paris' : 'La Maison Dyane Paris'}</span>
                    <span className={styles.fileDescription}>{language === 'en' ? 'Press kit' : 'Dossier de presse'} — {documentLanguage === 'fr' ? (language === 'fr' ? 'version française' : 'French edition') : (language === 'fr' ? 'version anglaise' : 'English edition')}</span>
                  </span>
                  <span className={styles.fileIcon}><Arrow download /></span>
                </a>
              </li>)}
              <li><a className={styles.download} href="/press/dyane-visuels-presse-hd.zip" download>
                <span>
                  <span className={styles.fileMeta}>HD · ZIP</span>
                  <span className={styles.fileTitle}>{language === 'en' ? 'The House in pictures' : 'La Maison en images'}</span>
                  <span className={styles.fileDescription}>{language === 'en' ? 'Original press photographs' : 'Photographies originales pour la presse'}</span>
                </span>
                <span className={styles.fileIcon}><Arrow download /></span>
              </a></li>
            </ul>
            <p className={styles.credit}>{text.credit}</p>
            <Link className={styles.galleryLink} href={localizedPath(locale, '/galerie')}>{text.gallery}<Arrow /></Link>
            <div className={styles.contact}>
              <h3>{text.contact}</h3><p>{text.imageRequests}</p>
              <a href="mailto:press@dyaneparis.com">press@dyaneparis.com</a>
            </div>
          </section>
          <Publications language={language} />
        </div>
        <section className={styles.discover} aria-labelledby="press-discover">
          <p className={styles.eyebrow}>Dyane Paris</p>
          <h2 id="press-discover">{text.seoTitle}</h2>
          <p>{text.seoIntro}</p><p>{text.seoDetail}</p>
          <nav aria-label={language === 'en' ? 'Discover the House' : 'Découvrir la Maison'}>
            <Link href={localizedPath(locale, '/oeuvres')}>{text.creations}</Link>
            <Link href={localizedPath(locale, '/fabrication')}>{text.craftsmanship}</Link>
            <Link href={localizedPath(locale, '/experiences')}>{text.bespoke}</Link>
          </nav>
        </section>
      </div>
    </main>
  )
}
