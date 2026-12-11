'use client'

import { useEffect, useRef } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { cartFontVariables } from '@/components/cart/fonts'
import { localizedPath } from '@/i18n/paths'
import { denied, type Choices } from '@/lib/analytics/consent'
import s from './Tracking.module.css'

type Props = {
  locale: string
  customize: boolean
  draft: Choices
  storageError: boolean
  internal: boolean
  onCustomize: () => void
  onChange: (choices: Choices) => void
  onSave: (choices: Choices) => void
  onClose: () => void
  onDismiss: () => void
  onToggleInternal: () => void
}
const accepted: Choices = { analytics: true, marketing: true, experience: true }

export default function ConsentDialog({ locale, customize, draft, storageError, internal,
  onCustomize, onChange, onSave, onClose, onDismiss, onToggleInternal }: Props) {
  const en = locale === 'en'
  const t = (fr: string, english: string) => en ? english : fr
  const dialog = useRef<HTMLDialogElement>(null)
  const heading = useRef<HTMLHeadingElement>(null)
  const scroll = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const element = dialog.current
    const root = document.documentElement
    const overflow = root.style.overflow
    element?.showModal()
    root.style.overflow = 'hidden'
    return () => { element?.close(); root.style.overflow = overflow }
  }, [])
  useEffect(() => {
    if (scroll.current) scroll.current.scrollTop = 0
    heading.current?.focus({ preventScroll: true })
  }, [customize])

  const categories = [
    {
      key: 'analytics' as const,
      title: t('Cookies de mesure d’audience', 'Audience measurement cookies'),
      description: t('Ils nous permettent de comprendre la fréquentation du site et les interactions avec nos créations, afin d’améliorer votre expérience.',
        'These help us understand visits and interactions with our creations so we can improve your experience.'),
      details: t('Google Analytics 4 mesure les pages consultées, les produits, les sources de trafic et les achats confirmés. Les champs des formulaires et les initiales de personnalisation ne sont pas transmis dans ces événements.',
        'Google Analytics 4 measures page views, products, traffic sources and confirmed purchases. Form fields and personalisation initials are not included in these events.'),
    },
    {
      key: 'marketing' as const,
      title: t('Cookies publicitaires', 'Advertising cookies'),
      description: t('Ils permettent de mesurer la performance de nos campagnes publicitaires et les conversions qui leur sont associées.',
        'These measure the performance of our advertising campaigns and their associated conversions.'),
      details: t('Meta Pixel mesure les interactions et conversions autorisées, dont les achats confirmés. Le rapprochement avancé automatique est désactivé. Refuser cette catégorie ne vous empêche pas de consulter nos créations ou de commander.',
        'Meta Pixel measures permitted interactions and conversions, including confirmed purchases. Automatic advanced matching is disabled. Refusing this category does not prevent browsing or ordering.'),
    },
    {
      key: 'experience' as const,
      title: t('Cookies d’analyse de navigation', 'Navigation analysis cookies'),
      description: t('Ils nous aident à comprendre la navigation grâce à des cartes de chaleur et des enregistrements masqués, pour améliorer le site.',
        'These help us understand navigation through heatmaps and masked recordings so we can improve the site.'),
      details: t('Microsoft Clarity utilise un masquage strict des contenus et des saisies. Les espaces de paiement, de contact et de personnalisation sont exclus des enregistrements. Le consentement publicitaire Microsoft reste refusé.',
        'Microsoft Clarity uses strict masking of content and inputs. Payment, contact and personalisation areas are excluded from recordings. Microsoft advertising consent remains denied.'),
    },
  ]
  const policyLink = <Link href={localizedPath(locale, '/cookies')} onClick={onDismiss}>
    {t('gestion des cookies', 'cookie management')}
  </Link>

  return <dialog ref={dialog} className={`${s.dialog} ${customize ? s.preferences : s.notice} ${cartFontVariables}`}
    aria-labelledby="dyane-cookies-title" aria-modal="true" data-clarity-mask="true"
    onCancel={event => { event.preventDefault(); if (customize) onClose(); else onDismiss() }}>
    {customize ? <div className={s.preferenceLayout}>
      <header className={s.header}>
        <div className={s.wordmark}><Image className={s.cookieLogo} src="/LogoDYANE_blanc.png" alt="Dyane Paris" width={1554} height={1389} sizes="90px" priority /></div>
        <button className={s.close} type="button" onClick={onClose}
          aria-label={t('Fermer les préférences de confidentialité', 'Close privacy preferences')}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18" /></svg>
        </button>
      </header>
      <div className={s.scroll} ref={scroll}>
        <h2 className={s.title} id="dyane-cookies-title" tabIndex={-1} ref={heading}>{t('Centre de préférences de la confidentialité', 'Privacy preference centre')}</h2>
        <p className={s.question}>{t('Qu’est-ce qu’un cookie ?', 'What is a cookie?')}</p>
        <p>{t('Un cookie est un petit fichier enregistré sur votre ordinateur, votre tablette ou votre smartphone lors de la consultation d’un site. Certains cookies sont nécessaires au fonctionnement de Dyane Paris ; les autres sont facultatifs et dépendent de vos choix.',
          'A cookie is a small file stored on your computer, tablet or smartphone when you visit a website. Some cookies are necessary for Dyane Paris to work; others are optional and depend on your choices.')}</p>
        <p>{t('Vous pouvez modifier ou retirer votre accord à tout moment grâce au bouton « Cookies » en bas de page. Votre acceptation ou votre refus est mémorisé pendant 180 jours dans ce navigateur.',
          'You can change or withdraw your permission at any time using “Cookie settings” at the bottom of the page. Your acceptance or refusal is saved for 180 days in this browser.')}</p>
        <p>{t('Pour en savoir plus sur les cookies et les partenaires concernés, consultez notre notice dédiée à la ',
          'For more information about cookies and the providers involved, please read our notice on ')}{policyLink}.</p>
        <button type="button" className={s.button} onClick={() => onSave(accepted)}>{t('Tout autoriser', 'Allow all')}</button>
        <h3 className={s.sectionTitle}>{t('Gérer les préférences de consentement', 'Manage consent preferences')}</h3>
        <section className={s.category} aria-labelledby="dyane-cookies-essential">
          <div className={s.categoryHeading}>
            <h4 id="dyane-cookies-essential">{t('Les cookies strictement nécessaires', 'Strictly necessary cookies')}</h4>
            <span className={s.alwaysActive}>{t('Toujours actif', 'Always active')}</span>
          </div>
          <p>{t('Ces fonctions assurent le service que vous demandez : panier, options cadeau, confirmation de majorité, sécurité, paiement et mémorisation de vos choix de confidentialité. Elles restent actives lorsque vous refusez les cookies facultatifs.',
            'These features provide the service you request: your bag, gift options, legal-age confirmation, security, payment and privacy-choice storage. They remain active when you reject optional cookies.')}</p>
          <details className={s.details}><summary>{t('Détails des cookies', 'Cookie details')}</summary>
            <p>{t('Ces éléments sont nécessaires à la navigation et à la commande. Ils ne servent pas à autoriser Google Analytics, Meta ou Microsoft Clarity. Leur blocage dans votre navigateur peut empêcher certaines fonctions demandées de fonctionner.',
              'These elements are necessary for browsing and ordering. They do not authorise Google Analytics, Meta or Microsoft Clarity. Blocking them in your browser may prevent some requested features from working.')}</p>
          </details>
        </section>
        {categories.map(category => <section key={category.key} className={s.category} aria-labelledby={`dyane-cookies-${category.key}`}>
          <div className={s.categoryHeading}>
            <h4 id={`dyane-cookies-${category.key}`}>{category.title}</h4>
            <label className={s.switch}>
              <input type="checkbox" role="switch" checked={draft[category.key]}
                aria-labelledby={`dyane-cookies-${category.key}`} aria-describedby={`dyane-cookies-${category.key}-description`}
                onChange={event => onChange({ ...draft, [category.key]: event.target.checked })} />
              <span className={s.switchTrack} aria-hidden="true" />
            </label>
          </div>
          <p id={`dyane-cookies-${category.key}-description`}>{category.description}</p>
          <details className={s.details}><summary>{t('Détails des cookies', 'Cookie details')}</summary><p>{category.details}</p></details>
        </section>)}
        <details className={`${s.details} ${s.team}`}><summary>{t('Équipe Dyane', 'Dyane team')}</summary>
          <button type="button" className={s.internal} onClick={onToggleInternal}>
            {internal ? t('Réactiver la mesure sur ce navigateur', 'Enable measurement on this browser') : t('Exclure ce navigateur de la mesure', 'Exclude this browser from measurement')}
          </button>
        </details>
        {storageError && <p role="status" className={s.storageError}>{t('Votre choix s’applique à cette page. Votre navigateur ne permet pas de le conserver.', 'Your choice applies to this page. Your browser cannot save it.')}</p>}
      </div>
      <footer className={s.footer}>
        <button type="button" className={s.button} onClick={() => onSave(denied)}>{t('Tout refuser', 'Reject all')}</button>
        <button type="button" className={s.button} onClick={() => onSave(draft)}>{t('Confirmer la sélection', 'Confirm selection')}</button>
      </footer>
    </div> : <div className={s.noticeContent}>
      <div className={s.noticeBrand}><Image className={s.cookieLogo} src="/LogoDYANE_blanc.png" alt="Dyane Paris" width={1554} height={1389} sizes="90px" priority /></div>
      <h2 className={s.srOnly} id="dyane-cookies-title" tabIndex={-1} ref={heading}>{t('Vos choix de confidentialité', 'Your privacy choices')}</h2>
      <div className={s.noticeCopy}>
        <p>{t('Nous utilisons des cookies nécessaires au fonctionnement du site. Avec votre accord, des cookies tiers nous permettent aussi de mesurer l’audience, d’analyser la navigation et la performance de nos campagnes publicitaires. Vous pouvez accepter ces cookies ou personnaliser vos choix par finalité.',
          'We use cookies that are necessary for the website to work. With your permission, third-party cookies also help us measure traffic, understand navigation and assess our advertising campaigns. You can accept these cookies or customise your choices by purpose.')}</p>
        <p>{t('Vous pouvez refuser tous les cookies facultatifs et modifier vos préférences à tout moment grâce au bouton « Cookies » en bas de page.',
          'You can reject all optional cookies and change your preferences at any time using “Cookie settings” at the bottom of the page.')}</p>
        <p>{t('Pour en savoir plus sur les cookies et les partenaires concernés, consultez notre notice dédiée à la ',
          'For more information about cookies and the providers involved, please read our notice on ')}{policyLink}.</p>
      </div>
      {storageError && <p role="status" className={s.storageError}>{t('Votre navigateur ne permet pas de conserver vos préférences.', 'Your browser cannot save your preferences.')}</p>}
      <div className={s.noticeActions}>
        <button type="button" className={s.button} onClick={onCustomize}>{t('Personnaliser mes choix', 'Customise my choices')}</button>
        <button type="button" className={s.button} onClick={() => onSave(denied)}>{t('Refuser tout', 'Reject all')}</button>
        <button type="button" className={s.button} onClick={() => onSave(accepted)}>{t('Accepter tout', 'Accept all')}</button>
      </div>
    </div>}
  </dialog>
}
