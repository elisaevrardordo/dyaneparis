// TEST-only preparation. No live key, production database or real transaction is accepted.
const { loadEnvConfig } = require('@next/env')
const Stripe = require('stripe')
const { Pool } = require('pg')
const { readFileSync } = require('node:fs')
const { applyStockDeclaration } = require('../lib/stripe/stockSync.cjs')
const { signatureCollection } = require('../config/signatureCollection.ts')
loadEnvConfig(process.cwd())
async function main() {
  const plan = signatureCollection.map(p => ({sku:p.sku,name:p.name,cocktail:p.cocktail,amount:p.amount,stock:p.declaredStock}))
  if (!process.argv.includes('--apply')) { console.log(JSON.stringify({mode:'dry-run',plan},null,2)); return }
  if (process.env.STRIPE_MODE !== 'sandbox' || process.env.DYANE_DEPLOYMENT_ENV === 'production' || process.env.VERCEL_ENV === 'production' || process.env.CONTEXT === 'production' || !/^(sk|rk)_test_/.test(process.env.STRIPE_SECRET_KEY || '')) throw Error('TEST configuration required; production is never accepted by this tool')
  const connection = new URL(process.env.STRIPE_DATABASE_URL || 'invalid:')
  if (!['localhost','127.0.0.1'].includes(connection.hostname) || connection.pathname !== '/dyane_stripe_sandbox') throw Error('Dedicated local sandbox database required')
  const stripe = new Stripe(process.env.STRIPE_SECRET_KEY, {apiVersion:'2026-10-28.endive',maxNetworkRetries:2})
  const account = await stripe.accounts.retrieve(null)
  if (account.id !== process.env.STRIPE_ACCOUNT_ID || (await stripe.balance.retrieve()).livemode !== false) throw Error('Wrong Stripe account or mode')
  const pool = new Pool({connectionString:connection.href,max:1})
  const db = await pool.connect()
  try {
    const prices={}
    for (const product of signatureCollection) {
      const prefix='dyane-signatures-test-20261206-'+product.sku
      const found=await stripe.products.search({query:"metadata['dyane_catalogue_revision']:'20261206-signatures' AND metadata['dyane_sku']:'"+product.sku+"'",limit:10})
      if(found.data.length>1)throw Error('Duplicate TEST product requires review')
      const stripeProduct=found.data[0] || await stripe.products.create({name:product.name+' - '+product.cocktail+' - 1,5 L',metadata:{dyane_sku:product.sku,dyane_catalogue_revision:'20261206-signatures',dyane_declared_stock:String(product.declaredStock),dyane_stock_declaration_date:'2026-12-06'}},{idempotencyKey:prefix+'-product'})
      if(stripeProduct.livemode || !stripeProduct.active)throw Error('Invalid TEST product')
      const existing=await stripe.prices.list({product:stripeProduct.id,active:true,limit:100})
      const matching=existing.data.filter(p=>!p.livemode&&p.type==='one_time'&&p.currency==='eur'&&p.unit_amount===18500&&p.tax_behavior==='inclusive')
      if(matching.length>1)throw Error('Duplicate TEST price requires review')
      const price=matching[0] || await stripe.prices.create({product:stripeProduct.id,currency:'eur',unit_amount:18500,tax_behavior:'inclusive'},{idempotencyKey:prefix+'-price'})
      prices[product.sku]=price.id
    }
    await db.query(readFileSync('database/stripe/014_signature_collection.sql','utf8'))
    const result=await applyStockDeclaration(db,signatureCollection,prices)
    console.log(JSON.stringify({mode:'test',...result,plan,prices},null,2))
  } finally { db.release(); await pool.end() }
}
main().catch(error=>{console.error(error.message);process.exitCode=1})
