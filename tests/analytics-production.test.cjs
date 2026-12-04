const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const vm = require('node:vm')
const { PGlite } = require('@electric-sql/pglite')

const official = { 'DYANE - GA4 ID': 'G-PWMTG11R5L', 'DYANE - Meta ID': '1029199399507354', 'DYANE - Clarity ID': 'zngtwckw59' }
const separate = { 'DYANE - GA4 ID': 'G-ISOLATED', 'DYANE - Meta ID': '9898989898', 'DYANE - Clarity ID': 'isolatedfixture' }
function accepts(environment, ids) {
  const values = { ...ids, 'DYANE - Environment': environment }
  const code = fs.readFileSync('config/analytics/destination-guard.js', 'utf8')
    .replace(/\{\{([^}]+)\}\}/g, (_, key) => JSON.stringify(values[key]))
  return vm.runInNewContext('(' + code + ')()')
}
test('production gate rejects every TEST or mixed destination; TEST rejects official IDs', () => {
  assert.equal(accepts('production', official), true)
  assert.equal(accepts('test', separate), true)
  for (const environment of ['production', 'test', 'disabled', undefined]) {
    if (environment !== 'production') assert.equal(accepts(environment, official), false)
    if (environment !== 'test') assert.equal(accepts(environment, separate), false)
    assert.equal(accepts(environment, {}), false)
  }
  for (const key of Object.keys(official)) {
    assert.equal(accepts('production', { ...official, [key]: separate[key] }), false)
    assert.equal(accepts('test', { ...separate, [key]: official[key] }), false)
  }
})
test('every provider trigger has isolation AND its existing consent/destination gate', () => {
  for (const file of ['config/analytics/GTM-DYANE-import.json', 'config/analytics/GTM-DYANE-production-guard-merge.json']) {
    const config = JSON.parse(fs.readFileSync(file, 'utf8')).containerVersion
    for (const trigger of config.trigger.filter(t => t.type !== 'CONSENT_INIT')) {
      const pairs = trigger.filter.map(f => Object.fromEntries(f.parameter.map(p => [p.key, p.value])))
      assert.ok(pairs.some(p => p.arg0 === '{{DYANE - Destination isolation}}' && p.arg1 === 'true'), trigger.name)
      assert.ok(pairs.some(p => /destination}}$/.test(p.arg0) && p.arg1 === 'true'), trigger.name)
    }
  }
})
test('native deploy migration is additive, repeatable and reserves each purchase once per destination', async () => {
  const db = new PGlite()
  try {
    await db.exec("CREATE TABLE commercial_fixture(id integer PRIMARY KEY, status text); INSERT INTO commercial_fixture VALUES(1,'paid')")
    const sql = fs.readFileSync('netlify/database/migrations/20261204130000_analytics_purchase_claims.sql', 'utf8')
    await db.exec(sql); await db.exec(sql)
    assert.deepEqual((await db.query('SELECT * FROM commercial_fixture')).rows, [{ id: 1, status: 'paid' }])
    const id = '11111111-1111-4111-8111-111111111111'
    const claim = () => db.query("INSERT INTO dyane_analytics_purchase_claims(order_id,purpose) VALUES($1,'analytics') ON CONFLICT DO NOTHING RETURNING purpose", [id])
    const result = await Promise.all([claim(), claim()])
    assert.equal(result.reduce((n, r) => n + r.rows.length, 0), 1)
    await db.query("INSERT INTO dyane_analytics_purchase_claims(order_id,purpose) VALUES($1,'marketing')", [id])
    assert.equal((await db.query('SELECT * FROM dyane_analytics_purchase_claims')).rows.length, 2)
    await assert.rejects(db.query("INSERT INTO dyane_analytics_purchase_claims(order_id,purpose) VALUES($1,'invalid')", [id]))
  } finally { await db.close() }
})
