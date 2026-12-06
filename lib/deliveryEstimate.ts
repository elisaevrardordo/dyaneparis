import { deliverySettings } from '@/config/seasonal'
import type { DeliveryCountry } from './shipping'

function easter(year: number) {
  const a=year%19,b=Math.floor(year/100),c=year%100,d=Math.floor(b/4),e=b%4,f=Math.floor((b+8)/25),g=Math.floor((b-f+1)/3),h=(19*a+b-d-g+15)%30,i=Math.floor(c/4),k=c%4,l=(32+2*e+2*i-h-k)%7,m=Math.floor((a+11*h+22*l)/451)
  return new Date(Date.UTC(year,Math.floor((h+l-7*m+114)/31)-1,(h+l-7*m+114)%31+1,12))
}
function dayKey(date: Date) { return date.toISOString().slice(0,10) }
function holidays(year: number, country: DeliveryCountry) {
  const fixed=country==='MC' ? ['01-01','01-27','05-01','08-15','11-01','11-19','12-08','12-25'] : ['01-01','05-01','05-08','07-14','08-15','11-01','11-11','12-25']
  const values=new Set(fixed.map(day=>`${year}-${day}`))
  for (const offset of country==='MC' ? [1,39,50,60] : [1,39,50]) { const date=easter(year);date.setUTCDate(date.getUTCDate()+offset);values.add(dayKey(date)) }
  return values
}
export function estimatedDelivery(input: { now?: Date; country: DeliveryCountry; personalized: boolean; preorder: boolean; stockVerified: boolean; available: boolean; capacityConfirmed: boolean }) {
  if(input.preorder || !input.stockVerified || !input.available || !input.capacityConfirmed) return null
  const now=input.now??new Date()
  if(!Number.isFinite(now.getTime()))return null
  const parts=new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/Paris',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(now)
  const part=(type:string)=>Number(parts.find(p=>p.type===type)?.value)
  const date=new Date(Date.UTC(part('year'),part('month')-1,part('day'),12))
  let remaining=input.personalized ? deliverySettings.personalisedBusinessDays : Math.ceil(deliverySettings.expressBusinessHours / 24)
  while(remaining>0){date.setUTCDate(date.getUTCDate()+1);if(![0,6].includes(date.getUTCDay())&&!holidays(date.getUTCFullYear(),input.country).has(dayKey(date)))remaining--}
  return dayKey(date)
}
export function deliveryEstimateLabel(value: string, locale: 'fr'|'en') {
  return new Intl.DateTimeFormat(locale==='fr'?'fr-FR':'en-GB',{weekday:'long',day:'numeric',month:'long',timeZone:'Europe/Paris'}).format(new Date(`${value}T12:00:00Z`))
}
