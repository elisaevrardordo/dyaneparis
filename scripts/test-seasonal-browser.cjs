/* Local browser checks: payment, inventory and analytics production services are never used. */
const { chromium } = require(process.env.DYANE_PLAYWRIGHT_PATH || 'playwright')
const assert = require('node:assert/strict')
const fs = require('node:fs/promises')
const path = require('node:path')
const origin = process.env.CRO_ORIGIN || 'http://localhost:3000'
if (origin !== 'http://localhost:3000') throw Error('Local preview only')
const out = process.env.CRO_OUTPUT || path.resolve(__dirname, '../../reports')
const results = [], errors = [], trackerAttempts = []
const stock = { sku: 'dyane-sculpture-150cl', quantity: 1 }
const preorder = { sku: 'dyane-sculpture-25cl', quantity: 1 }
const personalised = { ...stock, personalization: { initials: 'ABC', finish: 'gold' } }
let browser
async function contextFor(viewport, items = []) {
  const context = await browser.newContext({ viewport, timezoneId: 'Europe/Paris' })
  await context.addInitScript(({ items, origin }) => {
    if (location.origin !== origin) return
    sessionStorage.setItem('age-confirmed', 'true')
    localStorage.setItem('dyane-consent-v1', JSON.stringify({ version: 1, analytics: false, marketing: false, experience: false, updatedAt: Date.parse('2026-12-01T00:00:00+01:00'), expiresAt: Date.parse('2027-03-01T00:00:00+01:00') }))
    if (!sessionStorage.getItem('seasonal-test-cart-seeded')) {
      localStorage.setItem('dyane-cart-v1', JSON.stringify(items))
      sessionStorage.setItem('seasonal-test-cart-seeded', 'true')
    }
  }, { items, origin })
  await context.route('**/*', async route => {
    const url = new URL(route.request().url())
    if (/google-analytics|googletagmanager|facebook\.com|facebook\.net|clarity\.ms|bing\.com/.test(url.hostname)) {
      trackerAttempts.push(url.origin + url.pathname)
      return route.abort()
    }
    if (url.pathname === '/api/stripe/cart-summary') {
      const body = route.request().postDataJSON()
      const subtotal = body.items.reduce((sum, item) => sum + (item.sku.endsWith('25cl') ? 5500 : 18500) * item.quantity, 0)
      return route.fulfill({ json: { subtotal, total: subtotal, shipping: 0, checkoutAvailable: true, stockVerified: true, limits: Object.fromEntries(body.items.map(item => [item.sku, 5])), mode: 'test' } })
    }
    if (url.pathname.startsWith('/api/stripe/') && !url.pathname.endsWith('/cart-summary')) {
      throw Error('Unexpected payment request in seasonal-only browser check: ' + url.pathname)
    }
    return route.continue()
  })
  context.on('page', page => { page.setDefaultTimeout(15000); page.on('pageerror', e => errors.push(e.message)) })
  const page = await context.newPage()
  return { context, page }
}
async function visit(page, route) {
  const response = await page.goto(origin + route, { waitUntil: 'domcontentloaded', timeout: 30000 })
  assert.equal(response.status(), 200)
  const reject = page.getByRole('button', { name: /^(Refuser tout|Reject all)$/i })
  if (await reject.isVisible()) await reject.click()
  await page.waitForFunction(() => document.querySelector('[data-age-gate]') === null || getComputedStyle(document.querySelector('[data-age-gate]')).display === 'none')
}
async function noOverflow(page) {
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth + 1), false)
}
async function screenshot(page, name) {
  await page.screenshot({ path: path.join(out, name + '.png'), timeout: 15000, animations: 'disabled' })
}
async function check(name, run) {
  console.log('CHECK', name)
  try { await run(); results.push({ test: name, pass: true }); console.log('PASS', name) }
  catch (e) { results.push({ test: name, pass: false, error: e.message }); console.error('FAIL', name, e.message) }
}
;(async () => {
  await fs.mkdir(out, { recursive: true })
  browser = await chromium.launch()
  try {
    for (const locale of ['fr', 'en']) {
      const prefix = locale === 'en' ? '/en' : ''
      await check(locale + ': expires on an open page at midnight Paris, including cached reload', async () => {
        const { context, page } = await contextFor({ width: 390, height: 844 })
        try {
          await page.clock.install({ time: new Date('2026-12-16T12:00:00Z') })
          await page.clock.pauseAt(new Date('2026-12-16T22:59:58Z'))
          await visit(page, prefix + '/cadeaux-noel-cocktails-luxe')
          await page.locator('[data-seasonal-banner]').waitFor({ state: 'visible' })
          await page.locator('[data-seasonal-notice]').waitFor({ state: 'visible' })
          // Cookie controls provide a real hydration checkpoint before advancing the clock.
          const reject = page.getByRole('button', { name: /^(Refuser tout|Reject all)$/i })
          if (await reject.isVisible()) await reject.click()
          await screenshot(page, 'seasonal-' + locale + '-before-expiry')
          await page.clock.fastForward(3000)
          await page.locator('[data-seasonal-banner]').waitFor({ state: 'hidden', timeout: 10000 })
          assert.equal(await page.locator('[data-seasonal-notice]').isVisible(), false)
          await noOverflow(page)
          await screenshot(page, 'seasonal-' + locale + '-after-expiry')
          await page.reload({ waitUntil: 'domcontentloaded' })
          assert.equal(await page.locator('[data-seasonal-banner]').isVisible(), false)
        } finally { await context.close() }
      })
      for (const width of [320, 390, 1440]) {
        await check(locale + ': home, Christmas, product and menu layout at ' + width + 'px', async () => {
          const { context, page: initialPage } = await contextFor({ width, height: width > 1000 ? 1000 : 844 })
          let page = initialPage
          try {
            for (const [name, route] of [['home', '/'], ['christmas', '/cadeaux-noel-cocktails-luxe'], ['product', '/sculptures/dyane-no1-pornstar-martini-150cl']]) {
              if (name !== 'home') { await page.close(); page = await context.newPage() }
              await page.clock.setFixedTime(new Date('2026-12-10T12:00:00+01:00'))
              await visit(page, prefix + (route === '/' && prefix ? '' : route))
              await page.locator('[data-seasonal-banner]').waitFor({ state: 'visible' })
              if (name !== 'home') await page.locator('[data-seasonal-notice]').waitFor({ state: 'visible' })
              await noOverflow(page)
              if (width !== 320) await screenshot(page, 'seasonal-' + locale + '-' + width + '-' + name)
              if (name === 'home') {
                await page.locator('[data-seasonal-banner] a').click()
                await page.waitForURL('**/cadeaux-noel-cocktails-luxe', { waitUntil: 'commit' })
                await page.locator('[data-seasonal-notice]').waitFor({ state: 'visible' })
              }
            }
            if (width === 390) {
              await page.getByRole('button', { name: /^(Menu|Open menu|Ouvrir le menu)$/i }).click()
              await noOverflow(page)
              const close = page.locator('#site-navigation').getByRole('button', { name: /^(FERMER|CLOSE)$/i })
              await close.waitFor({ state: 'visible' })
              const rect = await close.boundingBox()
              assert(rect.y >= 0 && rect.y + rect.height <= 844, 'Menu close control must remain reachable below the banner')
              await screenshot(page, 'seasonal-' + locale + '-mobile-menu')
              await close.click()
            }
          } finally { await context.close() }
        })
      }
      await check(locale + ': January preorder product excludes Christmas deadline', async () => {
        const { context, page } = await contextFor({ width: 390, height: 844 })
        try {
          await page.clock.setFixedTime(new Date('2026-12-10T12:00:00+01:00'))
          await visit(page, prefix + '/sculptures/dyane-no1-pornstar-martini-25cl')
          await page.getByRole('button', { name: /^(Précommander|Preorder)$/i }).waitFor()
          assert.equal(await page.locator('[data-seasonal-banner]').count(), 0)
          assert.equal(await page.locator('[data-seasonal-notice]').count(), 0)
          assert.match(await page.locator('main').innerText(), /janvier 2027|January 2027/i)
          await visit(page, prefix + '/personnalisables/dyane-sculpture-25cl')
          assert.equal(await page.locator('[data-seasonal-banner]').count(), 0)
          assert.match(await page.locator('main').innerText(), /5 jours ouvrés|5 business days/i)
          await visit(page, prefix + '/personnalisables/dyane-sculpture-150cl')
          assert.equal(await page.locator('[data-seasonal-banner]').count(), 0)
          assert.match(await page.locator('main').innerText(), /5 jours ouvrés|5 business days/i)
        } finally { await context.close() }
      })
      for (const [name, items, eligible] of [['stock', [stock], true], ['preorder', [preorder], false], ['personalised', [personalised], false], ['mixed', [stock, preorder], true]]) {
        await check(locale + ': ' + name + ' bag has correct campaign scope and stays orderable after deadline', async () => {
          const { context, page } = await contextFor({ width: 390, height: 844 }, items)
          try {
            await page.clock.install({ time: new Date('2026-12-16T12:00:00Z') })
            await page.clock.pauseAt(new Date('2026-12-16T22:59:58Z'))
            await visit(page, prefix + '/panier')
            const pay = page.getByRole('button', { name: /^(Procéder au paiement|Proceed to checkout|Régler la précommande|Pay for the preorder|Régler les articles en stock|Pay for in-stock items)$/i })
            await pay.first().waitFor({ state: 'visible' })
            assert.equal(await page.locator('[data-seasonal-banner]').isVisible(), eligible)
            assert.equal(await page.locator('[data-seasonal-notice]').count(), eligible ? 1 : 0)
            if (name === 'mixed') {
              const noticeParent = page.locator('[data-seasonal-notice]').locator('..')
              assert.doesNotMatch(await noticeParent.innerText(), /Paiement intégral à la commande|Payment in full when ordering/i)
            }
            if (eligible) await screenshot(page, 'seasonal-' + locale + '-bag-' + name)
            await page.clock.fastForward(3000)
            await page.waitForFunction(() => !document.documentElement.dataset.seasonalCampaign)
            assert.equal(await page.locator('[data-seasonal-banner]').isVisible(), false)
            assert.equal(await pay.first().isEnabled(), true)
            assert.match(await page.locator('main').innerText(), name === 'preorder' ? /janvier 2027|January 2027/i : name === 'personalised' ? /5 jours ouvrés|5 business days/i : /72 heures ouvrées|72 business hours/i)
            await noOverflow(page)
          } finally { await context.close() }
        })
      }
    }
    assert.equal(errors.length, 0, errors.join('\n'))
    assert.equal(trackerAttempts.length, 0, 'No analytics collection in local testing')
  } finally {
    await browser.close()
    await fs.writeFile(path.join(out, 'seasonal-tests.json'), JSON.stringify({ method: 'Local production build; inventory responses mocked, no payment or analytics collection', results, errors, trackerAttempts }, null, 2))
  }
  if (results.some(result => !result.pass)) process.exitCode = 1
})().catch(error => { console.error(error); process.exitCode = 1 })
