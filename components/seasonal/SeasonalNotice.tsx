import { christmas2026 } from '@/config/seasonal'
import s from './Seasonal.module.css'

export default function SeasonalNotice({ locale, eligible = true }: { locale: 'fr' | 'en'; eligible?: boolean }) {
  if (!eligible) return null
  const copy = christmas2026[locale]
  return <aside className={s.notice} data-seasonal-notice aria-label={locale === 'fr' ? 'Commandes de Noël' : 'Christmas orders'}><p>{copy.banner}</p><small>{copy.scope}</small></aside>
}
