const test = require('node:test')
const assert = require('node:assert/strict')
const { load } = require('./helpers/load-stripe.cjs')
const { trackingConfig } = load('lib/analytics/config.ts')
const { previewAccess } = load('lib/previewAccess.ts')

test('test analytics never inherit or accept the official production destinations', () => {
  const env = { DYANE_ANALYTICS_ENV: 'test', NEXT_PUBLIC_GTM_ID: 'GTM-TEST',
    NEXT_PUBLIC_GA4_ID: 'G-PWMTG11R5L', NEXT_PUBLIC_META_PIXEL_ID: '1029199399507354', NEXT_PUBLIC_CLARITY_ID: 'zngtwckw59' }
  for (const extra of [{}, { DYANE_ANALYTICS_TEST_GA4_ID: env.NEXT_PUBLIC_GA4_ID,
    DYANE_ANALYTICS_TEST_META_PIXEL_ID: env.NEXT_PUBLIC_META_PIXEL_ID, DYANE_ANALYTICS_TEST_CLARITY_ID: env.NEXT_PUBLIC_CLARITY_ID }]) {
    const config = trackingConfig({ ...env, ...extra })
    assert.equal(config.ga4Id, ''); assert.equal(config.metaPixelId, ''); assert.equal(config.clarityId, '')
  }
  const config = trackingConfig({ ...env, DYANE_ANALYTICS_TEST_GA4_ID: 'G-DIAGNOSTIC', DYANE_ANALYTICS_TEST_META_PIXEL_ID: '123', DYANE_ANALYTICS_TEST_CLARITY_ID: 'testproject' })
  assert.equal(config.ga4Id, 'G-DIAGNOSTIC'); assert.equal(config.metaPixelId, '123'); assert.equal(config.clarityId, 'testproject')
})

test('private preview fails closed, rejects wrong credentials and leaves production behavior intact', () => {
  const env = { DYANE_DEPLOYMENT_ENV: 'preview', DYANE_PREVIEW_PROTECTED: 'true', DYANE_SANDBOX_HTTP_PASSWORD: 'unit-test-only-password' }
  const auth = password => new Headers({authorization: 'Basic ' + Buffer.from('dyane:' + password).toString('base64')})
  assert.equal(previewAccess(new Headers(), env), 'unauthorized')
  assert.equal(previewAccess(auth('wrong'), env), 'unauthorized')
  assert.equal(previewAccess(auth(env.DYANE_SANDBOX_HTTP_PASSWORD), env), 'allowed')
  assert.equal(previewAccess(new Headers(), {...env, DYANE_SANDBOX_HTTP_PASSWORD: ''}), 'unconfigured')
  assert.equal(previewAccess(new Headers(), {...env, DYANE_DEPLOYMENT_ENV: 'production'}), 'allowed')
})
