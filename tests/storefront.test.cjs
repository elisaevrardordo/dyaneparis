const test = require('node:test')
const assert = require('node:assert/strict')
const { existsSync } = require('node:fs')
const { load } = require('./helpers/load-stripe.cjs')
const { featuredWorks, featuredPrice, sculpturePages, storefront } = load('content/storefront.ts')

test('only the three confirmed 1.5 L signature works are highlighted, preserving historical routes', () => {
  assert.equal(featuredWorks.length,3)
  assert.deepEqual(Array.from(featuredWorks,work=>work.title),['Dyane No.1','Dyane No.2','Dyane No.3'])
  assert.deepEqual(Array.from(featuredWorks,featuredPrice),[18500,18500,18500])
  assert.deepEqual(Array.from(featuredWorks,work=>work.sku),['dyane-sculpture-150cl','dyane-no2-moscow-mule-150cl','dyane-no3-150cl'])
  assert.ok(featuredWorks.every(work=>work.format==='1,5 L'))
  assert.match(featuredWorks[1].subtitle,/Moscow Mule/)
  assert.match(featuredWorks[1].images[0].src,/orange/)
  assert.match(featuredWorks[2].subtitle,/Basil Smash/)
  assert.ok(sculpturePages.some(work=>work.href==='/sculptures/dyane-no2-basil-smash-150cl'))
  const {personalizableWorks}=load('lib/personalization/catalog.ts')
  assert.equal(personalizableWorks.length,3)
  assert.deepEqual(Array.from(personalizableWorks.find(work=>work.sku==='dyane-no3-150cl').personalization.finishes),['gold','green'])
})

test('editable campaign mapping uses existing local media and no third-party brand assets or placeholders', () => {
  const media = [...storefront.hero.images, ...featuredWorks.flatMap(work => work.images), ...storefront.triptych.images,
    {src:storefront.triptych.video.src},{src:storefront.triptych.video.poster},{src:storefront.film.src},{src:storefront.film.poster}]
  for(const item of media) {
    assert.ok(!/jacquemus|placeholder|louisvuitton|dior/i.test(item.src))
    if(item.src.startsWith('/')) assert.ok(existsSync('public'+item.src),item.src)
  }
  assert.equal(storefront.hero.images.length,2)
  assert.equal(storefront.triptych.images.length,2)
  assert.equal(featuredWorks.flatMap(work => work.variants).length,0,'No verified interchangeable colour variants in current catalogue')
})
