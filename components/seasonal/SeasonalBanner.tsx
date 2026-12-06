import { christmas2026 } from '@/config/seasonal'
import { localizedPath } from '@/i18n/paths'
import s from './Seasonal.module.css'
export default function SeasonalBanner({locale,inline=false}:{locale:'fr'|'en';inline?:boolean}){
  return <aside className={s.banner + (inline?' '+s.inlineBanner:'')} data-seasonal-banner aria-label={locale==='fr'?'Information Noël':'Christmas information'}><a href={localizedPath(locale,christmas2026.href)}>{christmas2026[locale].banner}</a></aside>
}
