const test=require('node:test'),assert=require('node:assert/strict')
const {load}=require('./helpers/load-stripe.cjs')
const {estimatedDelivery}=load('lib/deliveryEstimate.ts')
const {recordedShippingAmount,COMPLIMENTARY_SHIPPING_POLICY}=load('lib/shipping.ts')
const ready={country:'FR',personalized:false,preorder:false,stockVerified:true,available:true,capacityConfirmed:true,now:new Date('2026-12-18T12:00:00+01:00')}
test('72 business hours exclude weekends; initials require five business days and Christmas is not a working day',()=>{
 assert.equal(estimatedDelivery(ready),'2026-12-23')
 assert.equal(estimatedDelivery({...ready,personalized:true}),'2026-12-28')
 assert.equal(estimatedDelivery({...ready,now:new Date('2026-12-04T12:00:00+01:00'),country:'MC'}),'2026-12-10')
})
test('no delivery date is invented for unknown stock, a preorder or an unconfirmed logistics capacity',()=>{
 for(const override of [{stockVerified:false},{available:false},{capacityConfirmed:false},{preorder:true}])assert.equal(estimatedDelivery({...ready,...override}),null)
})
test('new policy is free for all supported totals and historical payment reconciliation keeps its original freight',()=>{
 assert.equal(recordedShippingAmount(5500,'FR',COMPLIMENTARY_SHIPPING_POLICY),0)
 assert.equal(recordedShippingAmount(18500,'MC',COMPLIMENTARY_SHIPPING_POLICY),0)
 assert.equal(recordedShippingAmount(5500,'FR'),1500)
 assert.equal(recordedShippingAmount(18500,'MC'),2000)
 assert.equal(recordedShippingAmount(22000,'FR'),0)
})
