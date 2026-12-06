// Explicit one-time inventory reconciliation. Call only with verified Stripe prices.
const { createHash } = require('node:crypto')
async function applyStockDeclaration(db, collection, prices, declaration = 'founder-20261206-signatures') {
  if (!Array.isArray(collection) || collection.length !== 3 || new Set(collection.map(p => p.sku)).size !== 3
    || collection.some(p => p.amount !== 18500 || !Number.isInteger(p.declaredStock) || p.declaredStock < 0 || !/^price_\w+$/.test(prices[p.sku] || ''))) throw Error('Invalid collection or unverified prices')
  const fingerprint = createHash('sha256').update(JSON.stringify(collection.map(p => [p.sku,p.declaredStock,prices[p.sku]]))).digest('hex')
  await db.query('BEGIN')
  try {
    await db.query("SELECT pg_advisory_xact_lock(hashtext('dyane_signature_stock_declaration'))")
    await db.query('CREATE TABLE IF NOT EXISTS dyane_inventory_declarations (id text PRIMARY KEY, fingerprint text NOT NULL, applied_at timestamptz NOT NULL DEFAULT now())')
    const previous = await db.query('SELECT fingerprint FROM dyane_inventory_declarations WHERE id=$1', [declaration])
    if (previous.rows.length) {
      if (previous.rows[0].fingerprint !== fingerprint) throw Error('A previously applied declaration cannot change')
      await db.query('COMMIT')
      return { applied: false, alreadyApplied: true }
    }
    const skus = [...collection.map(p => p.sku),'dyane-no2-150cl']
    await db.query('SELECT sku FROM dyane_checkout_inventory WHERE sku=ANY($1::text[]) ORDER BY sku FOR UPDATE', [skus])
    const holds = await db.query("SELECT count(*)::int AS count FROM dyane_checkout_orders o WHERE status IN ('reserved','pending','manual_review') AND (o.sku=ANY($1::text[]) OR EXISTS (SELECT 1 FROM dyane_checkout_order_items i WHERE i.order_id=o.id AND i.sku=ANY($1::text[])))", [skus])
    if (Number(holds.rows[0]?.count) !== 0) throw Error('Active or unresolved orders: reconcile reservations before changing physical stock')
    for (const product of collection) {
      await db.query('INSERT INTO dyane_checkout_inventory (sku,label,price_id,available,active,preorder_enabled) VALUES ($1,$2,$3,$4,true,false) ON CONFLICT (sku) DO UPDATE SET label=EXCLUDED.label,price_id=EXCLUDED.price_id,available=EXCLUDED.available,active=true,preorder_enabled=false',
        [product.sku,product.name+' - '+product.cocktail+' - 1,5 L',prices[product.sku],product.declaredStock])
    }
    // Preserve this row and every order referencing it. It is the former Basil Smash SKU.
    await db.query("UPDATE dyane_checkout_inventory SET active=false WHERE sku='dyane-no2-150cl'")
    await db.query('INSERT INTO dyane_inventory_declarations (id,fingerprint) VALUES ($1,$2)', [declaration,fingerprint])
    await db.query('COMMIT')
    return { applied: true, alreadyApplied: false }
  } catch (error) { await db.query('ROLLBACK'); throw error }
}
module.exports = { applyStockDeclaration }
