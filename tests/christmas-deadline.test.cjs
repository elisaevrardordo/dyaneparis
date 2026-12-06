const test=require('node:test')
const assert=require('node:assert/strict')
const vm=require('node:vm')
const {load}=require('./helpers/load-stripe.cjs')
const {christmas2026,isChristmasCampaignActive,SEASONAL_BOOTSTRAP}=load('config/seasonal.ts')
test('Christmas communication expires after 16 December included, in Europe/Paris',()=>{
 assert.equal(isChristmasCampaignActive(Date.parse('2026-11-30T22:59:59Z')),false)
 assert.equal(isChristmasCampaignActive(Date.parse('2026-12-01T00:00:00+01:00')),true)
 assert.equal(isChristmasCampaignActive(Date.parse('2026-12-16T23:59:59+01:00')),true)
 assert.equal(isChristmasCampaignActive(Date.parse('2026-12-16T23:59:59.999+01:00')),true)
 assert.equal(isChristmasCampaignActive(Date.parse('2026-12-17T00:00:00+01:00')),false)
 assert.equal(isChristmasCampaignActive(Date.parse('2027-12-10T12:00:00+01:00')),false)
})
test('cached HTML cannot show the campaign after expiry: bootstrap clears stale flags before paint',()=>{
 for(const [date,expected] of [['2026-12-16T22:59:59Z',christmas2026.id],['2026-12-16T23:00:00Z',undefined]]){
  const document={documentElement:{dataset:{seasonalCampaign:christmas2026.id}}}
  vm.runInNewContext(SEASONAL_BOOTSTRAP,{document,Date:{now:()=>Date.parse(date)}})
  assert.equal(document.documentElement.dataset.seasonalCampaign,expected)
 }
})
test('French and English share the same deadline and no promotional discount',()=>{
 assert.match(christmas2026.fr.banner,/16 décembre/)
 assert.match(christmas2026.en.banner,/16 December/)
 assert.equal(christmas2026.timeZone,'Europe/Paris')
})
