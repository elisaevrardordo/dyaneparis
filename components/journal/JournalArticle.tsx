import Link from 'next/link'
import type {
    JournalArticle as JournalArticleType,
    JournalImage,
    LocalizedText,
} from '@/content/journal'
import { journalText } from '@/content/journal'
import { articleImages } from '@/content/journalImages'
import { localizedPath } from '@/i18n/paths'
import styles from './Journal.module.css'
import JournalMediaView from './JournalMedia'
import { ArrowLeftIcon, ArrowUpRightIcon } from '@/components/icons/EditorialIcons'
import EditorialEmblem from '@/components/editorial/EditorialEmblem'

type TextPiece = {
    headings: readonly LocalizedText[]
    paragraph?: LocalizedText
    boldPhrase?: LocalizedText
    quote?: boolean
}


function articleText(article: JournalArticleType): readonly TextPiece[] {
    const chapterAt = new Map(article.chapters.map((chapter) => [chapter.start, chapter.title]))
    const pieces: TextPiece[] = []
    let pendingChapter: LocalizedText | undefined

    article.blocks.forEach((block, blockIndex) => {
        pendingChapter = chapterAt.get(blockIndex) ?? pendingChapter

        if (block.kind === 'text' || block.kind === 'image-text') {
            const headings = [pendingChapter, block.heading]
                .filter((heading): heading is LocalizedText => Boolean(heading))
                .filter((heading, index, allHeadings) => allHeadings.findIndex(
                    (candidate) => candidate.fr === heading.fr && candidate.en === heading.en,
                ) === index)

            if (block.paragraphs.length === 0 && headings.length > 0) {
                pieces.push({ headings })
            } else {
                block.paragraphs.forEach((paragraph, paragraphIndex) => {
                    pieces.push({
                        headings: paragraphIndex === 0 ? headings : [],
                        paragraph,
                        boldPhrase: block.kind === 'text' ? block.boldPhrase : undefined,
                    })
                })
            }

            pendingChapter = undefined
            return
        }

        if (block.kind === 'quote') {
            pieces.push({
                headings: pendingChapter ? [pendingChapter] : [],
                paragraph: block.text,
                quote: true,
            })
            pendingChapter = undefined
        }
    })

    if (pendingChapter) pieces.push({ headings: [pendingChapter] })
    return pieces
}

function splitText(pieces: readonly TextPiece[]): readonly [readonly TextPiece[], readonly TextPiece[]] {
    if (pieces.length < 2) return [pieces, []]
    const splitAt = Math.ceil(pieces.length / 2)
    return [pieces.slice(0, splitAt), pieces.slice(splitAt)]
}

function EditorialCopy({
    title,
    subtitle,
    pieces,
    locale,
}: {
    title?: string
    subtitle?: string
    pieces: readonly TextPiece[]
    locale: string
}) {
    return (
        <div className={styles.editorialArticleCopyInner}>
            <EditorialEmblem />
            {title ? <h1>{title}</h1> : null}
            <div className={styles.editorialArticleText}>
                {subtitle ? <p className={styles.editorialArticleSubtitle}>{subtitle}</p> : null}
                {pieces.map((piece, pieceIndex) => {
                    const text = piece.paragraph ? journalText(piece.paragraph, locale) : ''
                    const boldPhrase = piece.boldPhrase ? journalText(piece.boldPhrase, locale) : ''
                    const boldStart = boldPhrase ? text.indexOf(boldPhrase) : -1

                    return (
                        <div className={styles.editorialArticlePiece} key={pieceIndex}>
                            {piece.headings.map((heading, headingIndex) => (
                                <h2 key={headingIndex}>{journalText(heading, locale)}</h2>
                            ))}
                            {piece.paragraph ? (
                                piece.quote
                                    ? <blockquote>{text}</blockquote>
                                    : <p>{boldStart === -1 ? text : (
                                        <>{text.slice(0, boldStart)}<strong>{boldPhrase}</strong>{text.slice(boldStart + boldPhrase.length)}</>
                                    )}</p>
                            ) : null}
                        </div>
                    )
                })}
            </div>
        </div>
    )
}

function EditorialMediaPanel({
    media,
    locale,
    priority = false,
}: {
    media?: JournalImage
    locale: string
    priority?: boolean
}) {
    return (
        <div className={styles.editorialArticleMedia}>
            {media ? (
                <JournalMediaView
                    media={media}
                    locale={locale}
                    priority={priority}
                    showCaption
                    sizes="(max-width: 800px) 100vw, 50vw"
                />
            ) : null}
        </div>
    )
}

type JournalArticleProps = {
    article: JournalArticleType
    previous?: JournalArticleType
    next?: JournalArticleType
    locale: string
}

export default function JournalArticle({ article, previous, next, locale }: JournalArticleProps) {
    const isEnglish = locale === 'en'
    const title = journalText(article.title, locale).replace(/\s+[—–-]\s+/g, ', ')
    const subtitle = article.subtitle ? journalText(article.subtitle, locale) : undefined
    const images = articleImages(article)
    const nextCover = next ? articleImages(next)[0] ?? next.cover : undefined
    const [firstText, secondText] = splitText(articleText(article))

    return (
        <main className={`theme-page ${styles.journalPage} ${styles.articlePage}`}>
            <article className={styles.editorialArticle}>
                <section className={styles.editorialArticleSpread}>
                    <EditorialMediaPanel media={images[0]} locale={locale} priority />
                    <div className={styles.editorialArticleCopy}>
                        <EditorialCopy title={title} subtitle={subtitle} pieces={firstText} locale={locale} />
                    </div>
                </section>

                <section className={`${styles.editorialArticleSpread} ${styles.editorialArticleSpreadReverse}`}>
                    <EditorialMediaPanel media={images[1]} locale={locale} />
                    <div className={styles.editorialArticleCopy}>
                        <EditorialCopy pieces={secondText} locale={locale} />
                    </div>
                </section>
            </article>

            {article.credits?.length ? (
                <section className={styles.credits} aria-labelledby="journal-credits-title">
                    <h2 id="journal-credits-title">{isEnglish ? 'Credits' : 'Crédits'}</h2>
                    <dl>
                        {article.credits.map((credit) => (
                            <div key={`${credit.name}-${journalText(credit.role, locale)}`}>
                                <dt>{journalText(credit.role, locale)}</dt>
                                <dd>{credit.name}</dd>
                            </div>
                        ))}
                    </dl>
                </section>
            ) : null}

            {article.relatedLinks?.length ? (
                <nav className={styles.articleConnections} aria-label={isEnglish ? 'Continue exploring' : 'Poursuivre la découverte'}>
                    <p>{isEnglish ? 'Continue exploring' : 'Dans le Journal'}</p>
                    <div>
                        {article.relatedLinks.map((link) => (
                            <Link className={styles.connectionLink} href={localizedPath(locale, link.href)} key={link.href}>
                                <span>{journalText(link.label, locale)}</span>
                                <ArrowUpRightIcon />
                            </Link>
                        ))}
                    </div>
                </nav>
            ) : null}

            {previous || next ? (
                <nav className={styles.articlePagination} aria-label={isEnglish ? 'Other Journal stories' : 'Autres récits du Journal'}>
                    {previous ? (
                        <Link className={styles.paginationLink} href={localizedPath(locale, `/le-journal/${previous.slug}`)}>
                            <span><ArrowLeftIcon /> {isEnglish ? 'Previous' : 'Précédent'}</span>
                            <strong>{journalText(previous.title, locale)}</strong>
                        </Link>
                    ) : null}
                    {next && nextCover ? (
                        <Link className={styles.nextStory} href={localizedPath(locale, `/le-journal/${next.slug}`)}>
                            <div aria-hidden="true">
                                <JournalMediaView
                                    media={{ ...nextCover, fit: 'cover' }}
                                    locale={locale}
                                    ratio="landscapePhoto"
                                    sizes={previous ? '(max-width: 800px) 90vw, 24vw' : '(max-width: 800px) 90vw, 48vw'}
                                />
                            </div>
                            <div className={styles.nextStoryCopy}>
                                <span>{isEnglish ? 'Next' : 'Suivant'}</span>
                                <strong>{journalText(next.title, locale)}</strong>
                            </div>
                        </Link>
                    ) : null}
                </nav>
            ) : null}
        </main>
    )
}
