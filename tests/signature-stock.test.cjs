const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs')
const {PGlite}=require('@electric-sql/pglite')
const {applyStockDeclaration}=require('../lib/stripe/stockSync.cjs')
const {load}=require('./helpers/load-stripe.cjs')
const {signatureCollection,signatureProduct}=load('config/signatureCollection.ts')
const prices=Object.fromEntries(signatureCollection.map(p=>[p.sku,'price_test_'+p.number]))
async function database(){const db=new PGlite();for(const f of fs.readdirSync('database/stripe').filter(f=>f.endsWith('.sql')).sort())await db.exec(fs.readFileSync('database/stripe/'+f,'utf8'));return db}
test('stock declaration is atomic, preserves historical Basil identity, and never resets sold stock on replay',async()=>{
 const db=await database()
 try{
  await db.query("INSERT INTO dyane_checkout_inventory(sku,label,price_id,available,active) VALUES ('dyane-no2-150cl','Historic Basil Smash','price_old',8,true)")
  assert.equal((await applyStockDeclaration(db,signatureCollection,prices)).applied,true)
  const rows=(await db.query('SELECT sku,label,available,active FROM dyane_checkout_inventory')).rows
  assert.deepEqual(Array.from(signatureCollection,p=>rows.find(r=>r.sku===p.sku).available),[50,25,50])
  assert.equal(rows.find(r=>r.sku==='dyane-no2-150cl').label,'Historic Basil Smash')
  assert.equal(rows.find(r=>r.sku==='dyane-no2-150cl').active,false)
  await db.query("UPDATE dyane_checkout_inventory SET available=available-1 WHERE sku='dyane-no3-150cl'")
  assert.equal((await applyStockDeclaration(db,signatureCollection,prices)).alreadyApplied,true)
  assert.equal((await db.query("SELECT available FROM dyane_checkout_inventory WHERE sku='dyane-no3-150cl'")).rows[0].available,49)
  await assert.rejects(applyStockDeclaration(db,signatureCollection.map(p=>({...p,declaredStock:100})),prices),/cannot change/)
 }finally{await db.close()}
})
test('unresolved reservations block inventory replacement, and new green initials use the No.3 SKU',async()=>{
 const db=await database()
 try{
  await db.query("INSERT INTO dyane_checkout_inventory(sku,label,price_id,available,active) VALUES ('dyane-no2-150cl','Historic Basil','price_old',8,true)")
  await db.query("INSERT INTO dyane_checkout_orders(id,sku,quantity,locale,price_id,params) VALUES ('00000000-0000-4000-8000-000000000001','dyane-no2-150cl',1,'fr','price_old','{}')")
  await assert.rejects(applyStockDeclaration(db,signatureCollection,prices),/reservations/)
  assert.equal((await db.query("SELECT available FROM dyane_checkout_inventory WHERE sku='dyane-no2-150cl'")).rows[0].available,8)
  const {validatePersonalization}=load('components/cart/catalog.ts')
  assert.equal(validatePersonalization('dyane-no3-150cl',{initials:'DP',finish:'green'}),true)
  assert.equal(validatePersonalization('dyane-no2-moscow-mule-150cl',{initials:'DP',finish:'green'}),false)
  assert.equal(signatureProduct('dyane-no2-moscow-mule-150cl').cocktail,'Moscow Mule')
 }finally{await db.close()}
})
test('preview declarations never claim Stripe verification or run in production',()=>{
 const {previewInventory}=load('lib/stripe/previewInventory.ts')
 assert.equal(previewInventory({DYANE_CART_PREVIEW:'true',DYANE_DEPLOYMENT_ENV:'production'}),null)
 assert.equal(previewInventory({DYANE_CART_PREVIEW:'true',CONTEXT:'production'}),null)
 assert.equal(previewInventory({DYANE_CART_PREVIEW:'true',STRIPE_MODE:'live'}),null)
 assert.equal(previewInventory({DYANE_CART_PREVIEW:'true'})['dyane-no3-150cl'],50)
})

test('saved Basil bags move to No.3 without rewriting historical order payloads',()=>{
 const {restoreBrowserCart,cleanCart,cartSubtotal}=load('components/cart/catalog.ts')
 const saved=[{sku:'dyane-no2-150cl',quantity:1,personalization:{initials:'DP',finish:'green'}}]
 assert.equal(restoreBrowserCart(saved)[0].sku,'dyane-no3-150cl')
 assert.equal(restoreBrowserCart(saved)[0].personalization.finish,'green')
 assert.equal(cartSubtotal(restoreBrowserCart(saved)),18500)
 assert.equal(saved[0].sku,'dyane-no2-150cl')
 assert.equal(cleanCart(saved)[0].sku,'dyane-no2-150cl')
})
