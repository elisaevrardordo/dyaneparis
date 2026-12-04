'use client'
import Image from 'next/image'
import { useState } from 'react'
import { useLocale } from 'next-intl'
import captionStyles from '@/components/home/CampaignCaption.module.css'
import styles from './Faq.module.css'
import EditorialEmblem from '@/components/editorial/EditorialEmblem'

const font = { fontFamily: 'var(--font-editorial), serif' }

const faqs = [
    {
        question: "QU'EST-CE QUE DYANE PARIS ?",
        reponse: "Dyane Paris est une Maison d'Art Liquide française. Nous créons des cocktails premium présentés dans des flacons en porcelaine peints à la main, inspirés de la Venus de Milo. Chaque création associe un spiritueux d'exception à un objet sculptural conçu pour être conservé.",
    },
    {
        question: "COMMENT SE DÉGUSTE UNE CRÉATION DYANE ?",
        reponse: "Dyane Paris propose des cocktails prêts à servir. Pour les consignes de service propres à votre composition et à votre format, consultez l’étiquette et contactez la Conciergerie avant commande.",
    },
    {
        question: "CHAQUE FLACON EST-IL UNIQUE ?",
        reponse: "Oui.\n\nChaque flacon Dyane est peint et travaillé à la main. Les variations font partie intégrante de l'œuvre et garantissent le caractère singulier de chaque pièce.",
    },
    {
        question: "PEUT-ON CONSERVER LA BOUTEILLE APRÈS DÉGUSTATION ?",
        reponse: "Après dégustation, la sculpture en porcelaine peut être conservée comme objet décoratif. Pour conserver le cocktail avant et après ouverture, suivez les indications de son étiquette ; la Conciergerie vous confirme les conditions de votre référence avant commande.",
    },
    {
        question: "PEUT-ON OFFRIR OU PERSONNALISER UNE CRÉATION DYANE ?",
        reponse: "Certaines sculptures peuvent être personnalisées avec vos initiales, jusqu’à trois lettres. Les finitions et les options sont présentées sur la fiche de la création. Pour un cadeau ou un projet sur mesure, contactez la Conciergerie afin de confirmer la disponibilité et les délais.",
    },
    {
        question: "COMBIEN DE TEMPS PEUT-ON CONSERVER UNE CRÉATION DYANE ?",
        reponse: "Les conditions et durées de conservation dépendent de la composition et de son étiquetage. La Conciergerie vous communique les indications vérifiées de votre référence et de votre format avant commande. Suivez les consignes figurant sur le flacon.",
    },
]

const englishFaqs = [
    { question: 'WHAT IS DYANE PARIS?', reponse: 'Dyane Paris is a French House of Liquid Art. We create premium cocktails presented in hand-painted porcelain vessels inspired by the Venus de Milo. Each creation pairs a spirit composition with a sculptural object designed to be kept.' },
    { question: 'HOW SHOULD A DYANE CREATION BE SERVED?', reponse: 'Dyane Paris creates ready-to-serve cocktails. For serving instructions specific to your composition and size, refer to the label and contact the Concierge before ordering.' },
    { question: 'IS EVERY VESSEL UNIQUE?', reponse: 'Every Dyane vessel is painted and finished by hand. These variations form part of the work and give each piece its individual character.' },
    { question: 'CAN I KEEP THE VESSEL AFTER TASTING?', reponse: 'After tasting, the porcelain sculpture can be kept as a decorative object. For storing the cocktail before and after opening, follow the label; the Concierge can confirm the instructions for your reference before you order.' },
    { question: 'CAN I GIVE OR PERSONALISE A DYANE CREATION?', reponse: 'Selected sculptures can be personalised with up to three initials. The finishes and options are shown on the creation’s page. For a gift or bespoke project, contact the Concierge to confirm availability and lead times.' },
    { question: 'HOW LONG CAN A DYANE CREATION BE STORED?', reponse: 'Storage conditions and times depend on the composition and its labelling. The Concierge can provide verified information for your chosen reference and size before ordering. Follow the instructions on the vessel.' },
]

export default function FaqClient() {
    const [open, setOpen] = useState<number | null>(null)
    const en = useLocale() === 'en'
    const entries = en ? englishFaqs : faqs

    return (
        <div className="theme-page" style={{ background: 'transparent' }}>

            {/* Hero image — edge to edge, 100vh */}
            <section data-page-hero data-header-foreground="white" style={{ position: 'relative', width: '100vw', marginLeft: 'calc(50% - 50vw)', height: '100vh', overflow: 'hidden' }}>
                <Image
                    src="https://res.cloudinary.com/dazhkrimv/image/upload/v1777492634/DSC00107_copie_1_yps0ji.jpg"
                    alt={en ? 'Dyane Paris porcelain sculpture accompanying the frequently asked questions' : 'Sculpture en porcelaine Dyane Paris accompagnant la foire aux questions'}
                    fill
                    priority
                    sizes="100vw"
                    style={{ objectFit: 'cover' }}
                />
                <h1 className={`${captionStyles.caption} ${captionStyles.overlay} ${captionStyles.white} ${styles.heroTitle}`}>
                    {en ? 'HELP & QUESTIONS' : "SERVICE D'AIDE"}
                </h1>
            </section>

            {/* FAQ */}
            <section className={styles.editorialCopy} style={{ maxWidth: '900px', margin: '0 auto', padding: '80px 24px' }}>
                <EditorialEmblem />
                <p data-editorial-label style={{ ...font, fontSize: '11px', letterSpacing: '0.28em', textTransform: 'uppercase', opacity: 0.6, textAlign: 'center', marginBottom: '64px' }}>
                    {en ? 'FIND ANSWERS TO YOUR QUESTIONS HERE.' : 'RETROUVEZ RÉPONSES À VOS QUESTIONS JUSTE ICI.'}
                </p>

                {entries.map((faq, i) => (
                    <div key={i} style={{ borderTop: '1px solid rgba(0,0,0,0.12)' }}>
                        <button
                            type="button"
                            onClick={() => setOpen(open === i ? null : i)}
                            id={`faq-trigger-${i}`}
                            aria-expanded={open === i}
                            aria-controls={`faq-panel-${i}`}
                            style={{ ...font, width: '100%', display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '28px 0', background: 'none', border: 'none', cursor: 'pointer', textAlign: 'left' }}
                        >
                            <span style={{ fontSize: '13px', letterSpacing: '0.14em', textTransform: 'uppercase', fontWeight: 400 }}>{faq.question}</span>
                            <span style={{ fontSize: '18px', opacity: 0.4, transition: 'transform 0.2s', transform: open === i ? 'rotate(180deg)' : 'rotate(0deg)', flexShrink: 0, marginLeft: '24px' }}>∨</span>
                        </button>
                        {open === i && (
                            <section
                                id={`faq-panel-${i}`}
                                aria-labelledby={`faq-trigger-${i}`}
                                style={{ paddingBottom: '28px' }}
                            >
                                {faq.reponse.split('\n\n').map((para, j) => (
                                    <p key={j} style={{ ...font, fontSize: '13px', lineHeight: 1.9, opacity: 0.8, marginBottom: '12px' }}>{para}</p>
                                ))}
                            </section>
                        )}
                    </div>
                ))}
                <div style={{ borderTop: '1px solid rgba(0,0,0,0.12)' }} />
            </section>

        </div>
    )
}
