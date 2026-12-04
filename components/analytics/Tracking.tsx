'use client'
import { useEffect, useRef, useState } from 'react'
import { usePathname } from 'next/navigation'
import ConsentDialog from './ConsentDialog'
import TestNetworkDiagnostics from './TestNetworkDiagnostics'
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
  const [dismissed, setDismissed] = useState(false)
  const [customize, setCustomize] = useState(false)
  const [storageError, setStorageError] = useState(false)
  const [internal, setInternal] = useState(false)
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
    requestAnimationFrame(() => opener.current?.focus())
  }
  const visible = adult && ((!saved && !dismissed) || open)
  function dismiss() { setDismissed(true); setOpen(false); setCustomize(false) }
  return <>
    {config.environment === 'test' && <TestNetworkDiagnostics />}
    {adult && <button className={s.opener} type="button" ref={opener} onClick={() => {
      setDraft(saved || denied); setOpen(true); setCustomize(true)
    }}>{t('Cookies', 'Cookie settings')}</button>}
    {visible && <ConsentDialog locale={locale} customize={customize} draft={draft} storageError={storageError} internal={internal}
      onCustomize={() => setCustomize(true)} onChange={setDraft} onSave={save} onDismiss={dismiss}
      onClose={() => {
        setCustomize(false)
        if (saved) { setOpen(false); requestAnimationFrame(() => opener.current?.focus()) }
      }}
      onToggleInternal={() => {
        try { localStorage.setItem(INTERNAL_KEY, internal ? 'false' : 'true'); location.reload() } catch { setStorageError(true) }
      }} />}
  </>
}
