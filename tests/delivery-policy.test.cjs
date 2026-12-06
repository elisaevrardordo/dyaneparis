const assert = require('node:assert/strict')
const test = require('node:test')
const { load } = require('./helpers/load-stripe.cjs')

const { isDeliveryCountry, isDeliveryPostcode, shippingAmount, shippingDescription, shippingDeliveryDescription } =
  load('lib/shipping.ts')

test('all supported sculptures ship free in France and Monaco with no threshold', () => {
  for (const country of ['FR', 'MC']) for (const subtotal of [5500, 18500, 19999, 20000, 20001, 57000]) assert.equal(shippingAmount(subtotal, country), 0)
})

test('the delivery area includes metropolitan France and Corsica', () => {
  for (const postcode of ['01000', '75001', '20200', ' 20000 ', '95000']) {
    assert.equal(isDeliveryPostcode('FR', postcode), true, postcode)
  }
  for (const postcode of ['00100', '96000', '97110', '97500', '97600', '98400', '98714', '98800', '98000', '98001']) {
    assert.equal(isDeliveryPostcode('FR', postcode), false, postcode)
  }
})

test('only the standard Monaco postal code is eligible under the Monaco destination', () => {
  assert.equal(isDeliveryPostcode('MC', '98000'), true)
  assert.equal(isDeliveryPostcode('MC', '98001'), false)
  assert.equal(isDeliveryPostcode('MC', '75001'), false)
  assert.equal(isDeliveryPostcode('MC', 'MC-98000'), false)
})

test('unsupported countries and malformed postcodes are rejected', () => {
  for (const country of ['BE', 'CH', 'GP', '', undefined, null]) {
    assert.equal(isDeliveryCountry(country), false)
    assert.equal(isDeliveryPostcode(country, '75001'), false)
  }
  assert.equal(isDeliveryCountry('FR'), true)
  assert.equal(isDeliveryCountry('MC'), true)
  for (const postcode of ['75 001', '7500', '750010', '7500A', '７５００１', '', 75001, undefined]) {
    assert.equal(isDeliveryPostcode('FR', postcode), false)
  }
})

test('delivery copy reflects the destination and distinguishes stock from preorders', () => {
  assert.equal(shippingDescription('fr'), shippingDescription('fr', 'FR'))
  assert.match(shippingDescription('fr', 'FR'), /offerte en France métropolitaine, sans minimum/)
  assert.match(shippingDescription('fr', 'MC'), /offerte à Monaco, sans minimum/)
  assert.match(shippingDescription('en', 'MC'), /Complimentary delivery in Monaco, with no minimum/)
  assert.equal(shippingDeliveryDescription('fr', false), 'Livraison express offerte sous 72 heures ouvrées.')
  assert.equal(shippingDeliveryDescription('fr', true), 'Livraison prévue début janvier 2027.')
  assert.equal(shippingDeliveryDescription('en', false), 'Complimentary express delivery within 72 business hours.')
  assert.equal(shippingDeliveryDescription('en', true), 'Delivery expected in early January 2027.')
})
