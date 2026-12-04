const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const vm = require('node:vm')
const ts = require('typescript')

function load(file) {
    const exports = {}
    const code = ts.transpileModule(fs.readFileSync(file, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS } }).outputText
    vm.runInNewContext(code, { exports, URL, URLSearchParams })
    return exports
}

test('verification bootstrap hides only an already confirmed session, including storage failure', () => {
    const { AGE_GATE_BOOTSTRAP } = load('lib/ageGate.ts')
    for (const confirmed of [null, 'true']) {
        const document = { documentElement: { dataset: {} } }
        vm.runInNewContext(AGE_GATE_BOOTSTRAP, { document, sessionStorage: { getItem: () => confirmed } })
        assert.equal(document.documentElement.dataset.ageConfirmed, confirmed ? 'true' : undefined)
    }
    const document = { documentElement: { dataset: {} } }
    assert.doesNotThrow(() => vm.runInNewContext(AGE_GATE_BOOTSTRAP, { document, sessionStorage: { getItem: () => { throw Error('blocked') } } }))
    assert.equal(document.documentElement.dataset.ageConfirmed, undefined)
})

test('home film waits behind verification, starts on confirmation and pauses out of view', () => {
    const source = fs.readFileSync('components/home/VerticalCampaignSequence.tsx', 'utf8')
    const hook = source.slice(source.indexOf('function useViewportVideoPlayback()'), source.indexOf('function ClosingHeroVideo'))
    let plays = 0
    let pauses = 0
    let observe
    let cleanup
    const listeners = new Map()
    const video = { play: () => { plays++; return Promise.resolve() }, pause: () => { pauses++ } }
    const document = { documentElement: { dataset: {} }, querySelector: () => ({}) }
    const code = ts.transpileModule(hook + '\nuseViewportVideoPlayback()', { compilerOptions: { target: ts.ScriptTarget.ES2020 } }).outputText
    vm.runInNewContext(code, {
        document,
        useRef: () => ({ current: video }),
        useEffect: callback => { cleanup = callback() },
        IntersectionObserver: class { constructor(callback) { observe = callback } observe() {} disconnect() {} },
        window: { addEventListener: (name, fn) => listeners.set(name, fn), removeEventListener: name => listeners.delete(name) },
    })
    observe([{ isIntersecting: true }])
    assert.equal(plays, 0)
    document.documentElement.dataset.ageConfirmed = 'true'
    listeners.get('dyane-age-confirmed')()
    assert.equal(plays, 1)
    observe([{ isIntersecting: false }])
    assert.equal(pauses, 1)
    cleanup()
    assert.equal(listeners.size, 0)
})

test('closed shop has artwork semantics and no commercial data', () => {
    const { getPublicOffer, workIdentity, workDetails } = load('lib/productStructuredData.ts')
    const url = 'https://www.dyaneparis.com/oeuvres/dyane-no1-pornstar-martini'
    assert.equal(getPublicOffer('dyane-no1-pornstar-martini', 'fr'), null)
    assert.equal(workIdentity(url, null)['@type'], 'VisualArtwork')
    assert.equal(workIdentity(url, null)['@id'], `${url}#artwork`)
    assert.equal(workDetails(null, 'fr', 'org').offers, undefined)
})

test('an Offer requires an open shop and complete localized public data', () => {
    const { getPublicOffer, workIdentity, workDetails } = load('lib/productStructuredData.ts')
    // Synthetic fixture only; no price or stock is published by this test.
    const slug = 'dyane-no1-pornstar-martini'
    const offer = { price: '123.45', priceCurrency: 'EUR', availability: 'InStock', url: `https://www.dyaneparis.com/oeuvres/${slug}` }
    const shop = (entry, open = true) => ({ open, offers: { [slug]: { fr: entry } } })
    assert.equal(getPublicOffer(slug, 'fr', shop(offer, false)), null)
    assert.equal(getPublicOffer(slug, 'en', shop(offer)), null)
    for (const change of [{ price: '' }, { price: '0' }, { price: '-1' }, { price: 'NaN' }, { price: '9'.repeat(400) }, { price: '1.234' }, { priceCurrency: 'USD' }, { availability: '' }, { url: 'javascript:alert(1)' }, { url: 'https://example.com/' }, { url: 'https://www.dyaneparis.com/oeuvres/old-70-cl' }, { url: 'https://user:pass@www.dyaneparis.com/' }]) {
        assert.equal(getPublicOffer(slug, 'fr', shop({ ...offer, ...change })), null)
    }
    const accepted = getPublicOffer(slug, 'fr', shop(offer))
    assert.equal(accepted, offer)
    assert.equal(workIdentity(offer.url, accepted)['@type'], 'Product')
    const details = workDetails(accepted, 'fr', 'org')
    assert.equal(details.offers.price, '123.45')
    assert.equal(details.offers.priceCurrency, 'EUR')
    assert.equal(details.offers.url, offer.url)
    assert.equal(details.offers.availability, 'https://schema.org/InStock')
    assert.equal(details.review, undefined)
    assert.equal(details.aggregateRating, undefined)
})

test('catalogue offers require live checkout and verified stock and preserve exact price and preorder state', () => {
    const { verifiedCatalogueOffer } = load('lib/productStructuredData.ts')
    const input = { mode: 'live', sku: 'fixture', amount: 12345, url: 'https://www.dyaneparis.com/sculptures/fixture', preorder: false,
        summary: { mode: 'live', stockVerified: true, checkoutAvailable: true, limits: { fixture: 2 } } }
    assert.deepEqual(JSON.parse(JSON.stringify(verifiedCatalogueOffer(input))), {
        price: '123.45', priceCurrency: 'EUR', availability: 'InStock', url: input.url,
    })
    assert.equal(verifiedCatalogueOffer({ ...input, preorder: true }).availability, 'PreOrder')
    for (const mode of ['closed', 'sandbox']) assert.equal(verifiedCatalogueOffer({ ...input, mode }), null)
    for (const summary of [{ ...input.summary, mode: 'test' }, { ...input.summary, stockVerified: false },
        { ...input.summary, checkoutAvailable: false }, { ...input.summary, limits: {} }, { ...input.summary, limits: { fixture: 0 } }]) {
        assert.equal(verifiedCatalogueOffer({ ...input, summary }), null)
    }
    for (const amount of [0, -1, 123.456, NaN, Infinity]) assert.equal(verifiedCatalogueOffer({ ...input, amount }), null)
    assert.equal(verifiedCatalogueOffer({ ...input, url: 'https://example.com/' }), null)
})


test('journal pagination keeps a unique canonical URL and preserves the normalized category', () => {
    const { journalIndexPath } = load('lib/journalSeo.ts')
    assert.equal(journalIndexPath('all', 1), '/le-journal')
    assert.equal(journalIndexPath('all', 2), '/le-journal?page=2')
    assert.equal(journalIndexPath('savoir-faire', 1), '/le-journal?rubrique=savoir-faire')
    assert.equal(journalIndexPath('rencontres', 2), '/le-journal?rubrique=rencontres&page=2')
})
