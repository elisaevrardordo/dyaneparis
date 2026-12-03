'use client'
import { useEffect, useRef, useState } from 'react'
import { usePathname } from 'next/navigation'
import Link from 'next/link'
import { localizedPath } from '@/i18n/paths'
import { CONSENT_KEY, consentRecord, denied, parseConsent, type Choices, type Consent } from '@/lib/analytics/consent'
import { applyTrackingConsent, initializeTracking, INTERNAL_KEY, trackCommerce, trackPage, trackPurchase } from '@/lib/analytics/client'
import type { TrackingConfig } from '@/lib/analytics/config'
import s from './Tracking.module.css'

export function ProductTracking({ sku }: { sku: string }) {
  useEffect(() => {
    const view = () => trackCommerce('view_item', [{ sku, quantity: 1 }], `view/${location.pathname}/${sku}`)
    view()
    window.addEventListener('dyane-tracking-ready', view)
    return () => window.removeEventListener('dyane-tracking-ready', view)
  }, [sku])
  return null
}
export function PurchaseTracking({ order }: { order: string | null }) {
  useEffect(() => {
    if (!order) return
    const purchase = () => { void trackPurchase(order) }
    purchase()
    window.addEventListener('dyane-tracking-ready', purchase)
    window.addEventListener('dyane-consent-changed', purchase)
    return () => { window.removeEventListener('dyane-tracking-ready', purchase); window.removeEventListener('dyane-consent-changed', purchase) }
  }, [order])
  return null
}
export default function Tracking({ config, locale }: { config: TrackingConfig; locale: string }) {
  const en = locale === 'en'
  const t = (fr: string, english: string) => en ? english : fr
  const pathname = usePathname()
  const [adult, setAdult] = useState(false)
  const [saved, setSaved] = useState<Consent | null>(null)
  const [draft, setDraft] = useState<Choices>(denied)
  const [open, setOpen] = useState(false)
  const [customize, setCustomize] = useState(false)
  const [storageError, setStorageError] = useState(false)
  const [internal, setInternal] = useState(false)
  const heading = useRef<HTMLHeadingElement>(null)
  const opener = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    initializeTracking(config)
    const sync = () => {
      let next: Consent | null = null
      try { next = parseConsent(localStorage.getItem(CONSENT_KEY)); setInternal(localStorage.getItem(INTERNAL_KEY) === 'true') } catch { setStorageError(true) }
      setSaved(next); setDraft(next || denied)
      applyTrackingConsent(next)
    }
    const age = () => { setAdult(document.documentElement.dataset.ageConfirmed === 'true'); sync() }
    age()
    const storage = (event: StorageEvent) => { if ([CONSENT_KEY, INTERNAL_KEY, null].includes(event.key)) sync() }
    window.addEventListener('dyane-age-confirmed', age)
    window.addEventListener('storage', storage)
    return () => { window.removeEventListener('dyane-age-confirmed', age); window.removeEventListener('storage', storage) }
  }, [config])
  useEffect(() => {
    if (!saved) return
    const timer = setInterval(() => {
      if (saved.expiresAt <= Date.now()) { setSaved(null); setDraft(denied); applyTrackingConsent(null) }
    }, 60_000)
    return () => clearInterval(timer)
  }, [saved])
  useEffect(() => { if (pathname) trackPage(location.href) }, [pathname])
  function save(choices: Choices) {
    const record = consentRecord(choices)
    try { localStorage.setItem(CONSENT_KEY, JSON.stringify(record)); setStorageError(false) } catch { setStorageError(true) }
    setSaved(record); setDraft(record); setOpen(false); setCustomize(false)
    applyTrackingConsent(record)
    opener.current?.focus()
  }
  const visible = adult && (!saved || open)
  return <>
    {adult && <button className={s.opener} type="button" ref={opener} onClick={() => {
      setDraft(saved || denied); setOpen(true); setCustomize(true)
      requestAnimationFrame(() => heading.current?.focus())
    }}>{t('Cookies', 'Cookie settings')}</button>}
    {visible && <section className={s.banner} aria-labelledby="dyane-cookies-title" data-clarity-mask="true">
      <h2 id="dyane-cookies-title" tabIndex={-1} ref={heading}>{t('Vos choix de confidentialité', 'Your privacy choices')}</h2>
      <p>{t('Avec votre accord, Google Analytics mesure l’audience, Meta mesure nos campagnes publicitaires et Microsoft Clarity nous aide à comprendre la navigation grâce à des cartes de chaleur et des enregistrements masqués. Chaque finalité est facultative. Vous pouvez continuer vos achats en refusant.',
        'With your permission, Google Analytics measures traffic, Meta measures advertising campaigns, and Microsoft Clarity helps us understand navigation with heatmaps and masked recordings. Each purpose is optional. You can shop if you refuse.')}</p>
      <Link href={localizedPath(locale, '/cookies')}>{t('En savoir plus', 'Learn more')}</Link>
      {customize && <fieldset className={s.options}><legend>{t('Choisir par finalité', 'Choose by purpose')}</legend>
        <p>{t('Les fonctions nécessaires au panier, à la sécurité et au paiement restent actives.', 'Essential bag, security and payment features remain active.')}</p>
        {(['analytics', 'marketing', 'experience'] as const).map(key => <label key={key}>
          <input type="checkbox" checked={draft[key]} onChange={event => setDraft(value => ({ ...value, [key]: event.target.checked }))} />
          {key === 'analytics' ? t('Mesure d’audience — Google Analytics 4', 'Traffic measurement — Google Analytics 4')
            : key === 'marketing' ? t('Publicité et conversions — Meta', 'Advertising and conversions — Meta')
              : t('Analyse de navigation et enregistrements masqués — Microsoft Clarity', 'Navigation analysis and masked recordings — Microsoft Clarity')}
        </label>)}
      </fieldset>}
      <div className={s.actions}>
        <button type="button" onClick={() => save(denied)}>{t('Tout refuser', 'Reject all')}</button>
        <button type="button" onClick={() => save({ analytics: true, marketing: true, experience: true })}>{t('Tout accepter', 'Accept all')}</button>
        {customize ? <button type="button" onClick={() => save(draft)}>{t('Enregistrer mes choix', 'Save my choices')}</button>
          : <button type="button" onClick={() => setCustomize(true)}>{t('Personnaliser', 'Customize')}</button>}
        {open && saved && <button type="button" onClick={() => { setOpen(false); opener.current?.focus() }}>{t('Fermer', 'Close')}</button>}
      </div>
      {storageError && <p role="status">{t('Votre choix s’applique à cette page. Votre navigateur ne permet pas de le conserver.', 'Your choice applies to this page. Your browser cannot save it.')}</p>}
      {customize && <button className={s.internal} type="button" onClick={() => {
        try { localStorage.setItem(INTERNAL_KEY, internal ? 'false' : 'true'); location.reload() } catch { setStorageError(true) }
      }}>{internal ? t('Réactiver la mesure sur ce navigateur', 'Enable measurement on this browser') : t('Exclure ce navigateur de la mesure (équipe Dyane)', 'Exclude this browser from measurement (Dyane team)')}</button>}
    </section>}
  </>
}
