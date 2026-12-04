const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const vm = require('node:vm')
const path = require('node:path')
const ts = require('typescript')
const { webcrypto } = require('node:crypto')
const { PGlite } = require('@electric-sql/pglite')
const { load } = require('./helpers/load-stripe.cjs')
const consent = load('lib/analytics/consent.ts')
const attribution = load('lib/analytics/attribution.ts')
const { trackingConfig, gtmScriptSource } = load('lib/analytics/config.ts')
const { confirmedPurchase, claimPurchase } = load('lib/analytics/purchase.ts')
const { commerceIntegration } = load('lib/orders/fulfillment.ts')
const id='cafe0000-0000-4000-8000-000000000001'
const choices={analytics:true,marketing:true,experience:true}
const order=()=>({id,status:'paid',sku:'dyane-sculpture-150cl',quantity:1,session_id:'cs_test_fixture',params:{integration_identifier:commerceIntegration},payment_snapshot:{paymentStatus:'paid',amountTotal:18500}})
const lines=[{sku:'dyane-sculpture-150cl',quantity:1,price_id:'price_fixture'}]
const session=()=>({id:'cs_test_fixture',mode:'payment',livemode:false,status:'complete',payment_status:'paid',currency:'eur',client_reference_id:id,metadata:{dyane_order_id:id},amount_total:18500,total_details:{amount_tax:3083},line_items:{has_more:false,data:[{price:{id:'price_fixture'},quantity:1,amount_total:18500,amount_tax:3083}]}})
const plain=x=>JSON.parse(JSON.stringify(x))

test('consent: refusal defaults, v2 categories, expiry and malformed/future records',()=>{
 const now=100000
 assert.equal(consent.parseConsent(null,now),null)
 for(const c of [choices,{...choices,marketing:false},{analytics:false,marketing:false,experience:true},consent.denied]) {
  const r=consent.consentRecord(c,now);assert.deepEqual(plain(consent.parseConsent(JSON.stringify(r),now)),plain(r))
  assert.equal(consent.googleConsent(c).ad_user_data,c.marketing?'granted':'denied')
  assert.equal(consent.googleConsent(c).clarity_storage,c.experience?'granted':'denied')
  assert.equal(consent.parseConsent(JSON.stringify(r),r.expiresAt),null)
 }
 for(const r of [{...consent.consentRecord(choices,now),analytics:'true'},consent.consentRecord(choices,now+1),{...consent.consentRecord(choices,now),version:999}]) assert.equal(consent.parseConsent(JSON.stringify(r),now),null)
})
test('production tracking fails closed on preview, development, wrong context and invalid GTM',()=>{
 const base={DYANE_ANALYTICS_ENV:'production',NEXT_PUBLIC_GTM_ID:'GTM-VALID',DYANE_ANALYTICS_DEPLOYMENT:'production',CONTEXT:'production'}
 assert.equal(trackingConfig(base).enabled,true)
 assert.equal(trackingConfig({...base,CONTEXT:undefined}).enabled,true, 'Functions runtime has an explicit production-scoped marker')
 for(const patch of [{CONTEXT:'deploy-preview'},{CONTEXT:'branch-deploy'},{DYANE_ANALYTICS_DEPLOYMENT:'preview'},{DYANE_ANALYTICS_ENV:'disabled'},{NEXT_PUBLIC_GTM_ID:'bad'}]) assert.equal(trackingConfig({...base,...patch}).enabled,false)
 assert.equal(trackingConfig({...base,DYANE_ANALYTICS_ENV:'test'}).enabled,false)
})
test('GTM environment snippet is TEST-only; production ignores preview authorization and rejects TEST mode',()=>{
 const env={NEXT_PUBLIC_GTM_ID:'GTM-VALID',DYANE_ANALYTICS_ENV:'test',CONTEXT:'deploy-preview',DYANE_ANALYTICS_TEST_GTM_AUTH:'test_authorization_fixture',DYANE_ANALYTICS_TEST_GTM_PREVIEW:'env-42'}
 assert.match(gtmScriptSource(trackingConfig(env)),/gtm_preview=env-42/)
 assert.equal(trackingConfig({...env,CONTEXT:'production'}).enabled,false)
 assert.equal(trackingConfig({...env,DYANE_ANALYTICS_TEST_GTM_PREVIEW:'env-1'}).gtmTestEnvironment,undefined)
 const production=trackingConfig({...env,CONTEXT:'production',DYANE_ANALYTICS_ENV:'production',DYANE_ANALYTICS_DEPLOYMENT:'production'})
 assert.equal(production.gtmTestEnvironment,undefined)
 assert.equal(gtmScriptSource(production),'https://www.googletagmanager.com/gtm.js?id=GTM-VALID')
})
test('UTMs: first/last touch survive direct/Stripe return; rejected emails, secrets and expired input',()=>{
 const first=attribution.campaignFromUrl('https://www.dyaneparis.com/?utm_source=meta&utm_medium=paid_social&utm_campaign=noel-2026&email=alice@example.com&client_secret=secret')
 assert.deepEqual(plain(first),{utm_source:'meta',utm_medium:'paid_social',utm_campaign:'noel-2026'})
 const a=attribution.updateAttribution(null,first,10)
 const b=attribution.updateAttribution(a,attribution.campaignFromUrl('https://www.dyaneparis.com/panier?order='+id),20)
 assert.deepEqual(plain(b),plain(a))
 const c=attribution.updateAttribution(b,{utm_source:'newsletter',utm_medium:'email'},30)
 assert.equal(c.first.utm_source,'meta');assert.equal(c.last.utm_source,'newsletter')
 assert.equal(attribution.updateAttribution(c,{},c.expiresAt),null)
 assert.deepEqual(plain(attribution.campaignFromUrl('https://x.test/?utm_source=alice@example.com&utm_medium=email')), {})
 const hostile={...a,first:{...a.first,email:'secret@example.com'},last:{...a.last,token:'secret'}}
 assert.equal(JSON.stringify(attribution.updateAttribution(hostile,{},20)).includes('secret'),false)
 assert.deepEqual(plain(attribution.safePage('https://www.dyaneparis.com/panier?client_secret=secret#bank')), {page_location:'https://www.dyaneparis.com/panier',page_path:'/panier'})
})
test('purchase values come from the confirmed Stripe snapshot; no personalisation or buyer fields',()=>{
 const result=confirmedPurchase(order(),lines,session(),false)
 assert.equal(result.value,154.17);assert.equal(result.paid_total,185);assert.equal(result.tax,30.83)
 assert.equal(result.transaction_id,id);assert.equal(result.items[0].item_id,lines[0].sku)
 const personal={...order(),email:'secret@example.com',payment_snapshot:{...order().payment_snapshot,delivery:{name:'Alice'}}}
 assert.equal(JSON.stringify(confirmedPurchase(personal,[{...lines[0],personalization:{initials:'ABC'}}],session(),false)).includes('ABC'),false)
})
test('pending/expired/manual-review/mismatched/replayed/test-mode sessions cannot fabricate a purchase',()=>{
 for(const status of ['pending','reserved','expired','manual_review']) assert.equal(confirmedPurchase({...order(),status},lines,session(),false),null)
 for(const change of [{livemode:true},{payment_status:'unpaid'},{status:'open'},{currency:'usd'},{client_reference_id:'other'},{id:'other'},{metadata:{dyane_order_id:'other'}},{amount_total:1},{line_items:{has_more:true,data:session().line_items.data}}]) assert.equal(confirmedPurchase(order(),lines,{...session(),...change},false),null)
 assert.equal(confirmedPurchase(order(),[{...lines[0],quantity:2}],session(),false),null)
 assert.equal(confirmedPurchase({...order(),payment_snapshot:{}},lines,session(),false),null)
})
test('GA4 amounts exclude shipping and tax for automatic and manual shipping lines',()=>{
 const s=session();s.amount_total=19500;s.total_details.amount_tax=3250;s.shipping_cost={amount_total:1000,amount_tax:167}
 const o=order();o.payment_snapshot.amountTotal=19500
 let e=confirmedPurchase(o,lines,s,false);assert.equal(e.shipping,8.33);assert.equal(e.value,154.17)
 delete s.shipping_cost;s.line_items.data.push({metadata:{dyane_line_role:'shipping'},quantity:1,amount_total:1000,amount_tax:167})
 e=confirmedPurchase(o,lines,s,false);assert.equal(e.shipping,8.33);assert.equal(e.paid_total,195)
})
test('durable SQL deduplication: simultaneous tabs/reloads and later Meta consent',async()=>{
 const pg=new PGlite();await pg.exec(fs.readFileSync('database/analytics/001_purchase_claims.sql','utf8'))
 const db={query:async(sql,params)=>{const r=await pg.query(sql,params);return {...r,rowCount:r.affectedRows}}}
 const results=await Promise.all([claimPurchase(db,id,['analytics']),claimPurchase(db,id,['analytics'])])
 assert.equal(results.filter(x=>x.analytics).length,1)
 assert.deepEqual(plain(await claimPurchase(db,id,['analytics','marketing'])),{analytics:false,marketing:true})
 assert.deepEqual(plain(await claimPurchase(db,id,['analytics','marketing'])),{analytics:false,marketing:false})
 await pg.close()
})

function browser({stored=null,url='https://www.dyaneparis.com/?utm_source=meta&utm_medium=paid_social&utm_campaign=noel',adult=true,internal=false}={}) {
 const local=new Map(stored?[[consent.CONSENT_KEY,JSON.stringify(stored)]]:[]);if(internal)local.set('dyane-internal-traffic','true')
 const session=new Map();const scripts=[];const events={};let reloads=0
 const storage=map=>({getItem:key=>map.get(key)||null,setItem:(key,value)=>map.set(key,String(value)),removeItem:key=>map.delete(key)})
 const location={...new URL(url),get href(){return url},get hostname(){return new URL(url).hostname},get origin(){return new URL(url).origin},reload:()=>reloads++}
 const window={addEventListener:(key,cb)=>{(events[key]??=[]).push(cb)},dispatchEvent:event=>(events[event.type]||[]).forEach(cb=>cb(event))}
 const document={documentElement:{dataset:adult?{ageConfirmed:'true'}:{}},referrer:'',cookie:'',addEventListener:()=>{},getElementById:id=>scripts.find(s=>s.id===id),createElement:()=>({}),head:{appendChild:s=>scripts.push(s)}}
 const history={pushState:(_data,_unused,next)=>{if(next)url=new URL(next,url).href},replaceState:(_data,_unused,next)=>{if(next)url=new URL(next,url).href}}
 const context=vm.createContext({window,location,document,history,navigator:{webdriver:false},localStorage:storage(local),sessionStorage:storage(session),URL,URLSearchParams,crypto:webcrypto,Date,Set,Map,console,Event:class{constructor(type){this.type=type}},setTimeout,clearTimeout,fetch:()=>{throw Error('unexpected network')}})
 const cache=new Map()
 function moduleLoad(file){file=path.resolve(file);if(cache.has(file))return cache.get(file);const module={exports:{}};cache.set(file,module.exports)
 const code=ts.transpileModule(fs.readFileSync(file,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2020,esModuleInterop:true}}).outputText
 const req=name=>moduleLoad((name.startsWith('@/')?path.resolve(name.slice(2)):path.resolve(path.dirname(file),name))+'.ts')
 const fn=vm.runInContext('(function(require,module,exports){'+code+'\n})',context);fn(req,module,module.exports);cache.set(file,module.exports);return module.exports}
 const client=moduleLoad('lib/analytics/client.ts')
 const cfg={enabled:true,environment:'production',gtmId:'GTM-TEST',ga4Id:'G-TEST',metaPixelId:'123',clarityId:'test',allowedHosts:['www.dyaneparis.com']}
 client.initializeTracking(cfg)
 function ack(){window.dyaneSubscribeConsent(()=>window.dyaneConsentApplied())}
 return {client,window,document,context,history,local,session,scripts,ack,get reloads(){return reloads}}
}
test('browser: no GTM, identifiers, attribution storage or events before consent/refusal/age confirmation',()=>{
 for(const options of [{},{stored:consent.consentRecord(consent.denied)},{stored:consent.consentRecord(choices),adult:false},{stored:consent.consentRecord(choices),internal:true}]) {
  const b=browser(options);b.client.trackCommerce('add_to_cart',[{sku:lines[0].sku,quantity:1}]);assert.equal(b.scripts.length,0);assert.equal(b.window.dataLayer,undefined);assert.equal(b.session.size,0)
 }
})
test('browser: handshake, pageviews, e-commerce identity, delayed category consent and no personal data',()=>{
 const b=browser();b.client.applyTrackingConsent(consent.consentRecord({analytics:true,marketing:false,experience:false}))
 assert.equal(b.scripts.length,1);assert.equal(b.window.dataLayer.filter(x=>x.event==='page_view').length,0)
 b.client.trackCommerce('add_to_cart',[{sku:lines[0].sku,quantity:1,personalization:{initials:'ABC'}}]);b.ack()
 let es=b.window.dataLayer.filter(x=>x.event)
 assert.equal(es.filter(x=>x.event==='page_view').length,1);assert.equal(es.filter(x=>x.event==='add_to_cart').length,1)
 assert.equal(es.find(x=>x.event==='add_to_cart').destinations.marketing,false)
 assert.equal(JSON.stringify(es).includes('ABC'),false)
 assert.equal(es.find(x=>x.event==='page_view').campaign.utm_source,'meta')
 b.client.applyTrackingConsent(consent.consentRecord({...choices,experience:false}))
 assert.equal(b.scripts.length,1)
 es=b.window.dataLayer.filter(x=>x.event==='page_view');assert.equal(es.length,2);assert.equal(es[1].destinations.analytics,false);assert.equal(es[1].destinations.marketing,true)
 b.client.trackPage('https://www.dyaneparis.com/en/la-maison');assert.equal(b.window.dataLayer.filter(x=>x.event==='page_view').length,3)
})
test('browser: withdrawal suppresses new events immediately and reloads; internal exclusion survives consent',()=>{
 const b=browser({stored:consent.consentRecord(choices)});b.ack();const n=b.window.dataLayer.length
 b.client.applyTrackingConsent(consent.consentRecord(consent.denied));b.client.trackCommerce('begin_checkout',[{sku:lines[0].sku,quantity:1}]);assert.equal(b.reloads,1);assert.equal(b.window.dataLayer.length,n);assert.equal(b.session.size,0)
})
test('browser: Clarity stops BEFORE sensitive SPA navigation; unknown URL parameters block Meta and Clarity',()=>{
 const b=browser({stored:consent.consentRecord(choices)});b.ack();const calls=[];b.window.clarity=(...args)=>calls.push(args)
 b.history.pushState(null,'','/en/contact');assert.equal(calls[0][0],'stop');assert.equal(b.window.dyaneTrackingPermission('experience'),false)
 b.client.trackPage('https://www.dyaneparis.com/en/la-maison');assert.equal(b.window.dyaneTrackingPermission('experience'),false)
 const unsafe=browser({stored:consent.consentRecord(choices),url:'https://www.dyaneparis.com/panier?client_secret=secret&email=alice@example.com'});unsafe.ack()
 assert.equal(unsafe.window.dyaneTrackingPermission('marketing'),false);assert.equal(unsafe.window.dyaneTrackingPermission('experience'),false)
 const event=unsafe.window.dataLayer.find(x=>x.event==='page_view');assert.equal(event.page_location,'https://www.dyaneparis.com/panier');assert.equal(JSON.stringify(event).includes('secret'),false)
})

test('purchase endpoint: same-origin/order cookie/mode guards run before Stripe reads; no client-supplied values',async()=>{
 let reads=0,claims=0
 const tracking={enabled:true,environment:'test',allowedHosts:['localhost']}
 const deps={
  '@/lib/analytics/config':{trackingConfig:()=>tracking},
  '@/lib/stripe/config':{stripeEnvironment:()=>({livemode:false,key:'rk_test_fixture',account:'acct_fixture'}),stripeClient:()=>({accounts:{retrieve:async()=>({id:'acct_fixture'})},checkout:{sessions:{retrieve:async()=>{reads++;return session()}}}})},
  '@/lib/stripe/order-access':{isOrderId:v=>v===id,canAccessOrder:r=>r.headers.get('cookie')==='owner=yes'},
  '@/lib/stripe/store':{orderPool:()=>({query:async sql=>({rows:sql.includes('order_items')?lines:[order()]})}),transaction:async cb=>cb({})},
  '@/lib/analytics/purchase':{confirmedPurchase,claimPurchase:async()=>{claims++;return {analytics:true,marketing:false}}},
 }
 const route=load('app/api/stripe/analytics-purchase/route.ts',deps)
 const req=(body={order:id,purposes:['analytics']},headers={})=>new Request('http://localhost/api/stripe/analytics-purchase',{method:'POST',headers:{origin:'http://localhost','content-type':'application/json',cookie:'owner=yes',...headers},body:JSON.stringify(body)})
 for(const [request,status] of [[req(undefined,{origin:'https://attacker.test'}),403],[req(undefined,{cookie:''}),404],[req({order:id,purposes:['analytics'],value:0.01}),400],[req({order:id,purposes:['ads']}),400],[req({order:id,purposes:['analytics']},{'content-type':'text/plain'}),415]]) assert.equal((await route.POST(request)).status,status)
 assert.equal(reads,0);assert.equal(claims,0)
 const response=await route.POST(req());assert.equal(response.status,200);assert.equal(response.headers.get('cache-control'),'private, no-store');const data=await response.json();assert.equal(data.ecommerce.value,154.17);assert.equal(data.event_id,'purchase_'+id);assert.equal(reads,1);assert.equal(claims,1)
 tracking.environment='production';assert.equal((await route.POST(req())).status,404)
})

test('GTM JSON references, consent defaults, destination gates and scripts are internally consistent',()=>{
 const container=JSON.parse(fs.readFileSync('config/analytics/GTM-DYANE-import.json','utf8')).containerVersion
 const ids=new Set(container.trigger.map(t=>t.triggerId));const names=new Set(container.variable.map(v=>v.name).concat('Event','_event'))
 for(const tag of container.tag){for(const id of tag.firingTriggerId)assert.equal(ids.has(id),true);for(const match of JSON.stringify(tag).matchAll(/\{\{([^}]+)\}\}/g))assert.equal(names.has(match[1]),true,match[1])}
 const template=container.customTemplate[0].templateData
 const sandbox=template.split('___SANDBOXED_JS_FOR_WEB_TEMPLATE___\n')[1].split('___WEB_PERMISSIONS___')[0]
 const calls=[];let callback
 vm.runInNewContext(sandbox,{data:{gtmOnSuccess:()=>{}},require:name=>({setDefaultConsentState:state=>calls.push(['default',state]),updateConsentState:state=>calls.push(['update',state]),callInWindow:(key,cb)=>{if(key==='dyaneSubscribeConsent')callback=cb;else calls.push(['ack'])}})[name]})
 assert.equal(calls[0][1].analytics_storage,'denied');assert.equal(calls[0][1].ad_user_data,'denied');callback(consent.googleConsent(choices));assert.equal(calls[1][0],'update');assert.equal(calls[2][0],'ack')
 for(const type of ['googtag','gaawe','html'])for(const tag of container.tag.filter(t=>t.type===type))assert.equal(tag.consentSettings.consentStatus,'NEEDED')
 assert.equal(container.tag.find(t=>t.name==='DYANE - GA4 event').setupTag[0].tagName,'DYANE - Google tag')
 const config=container.tag.find(t=>t.type==='googtag').parameter.find(p=>p.key==='configSettingsTable').list
 assert.equal(config.find(row=>row.map[0].value==='send_page_view').map[1].value,'false')
 const googleTag=container.tag.find(t=>t.type==='googtag')
 const initialization=container.trigger.find(t=>googleTag.firingTriggerId.includes(t.triggerId))
 assert.equal(initialization.type,'INIT')
 assert.equal(initialization.filter[0].parameter[0].value,'{{DYANE - Analytics destination}}')
})

test('Meta and Clarity GTM snippets fail closed and use only explicit event payloads',()=>{
 const c=JSON.parse(fs.readFileSync('config/analytics/GTM-DYANE-import.json','utf8')).containerVersion
 function run(tagName,permission,event='purchase'){
  const tag=c.tag.find(t=>t.name===tagName)
  const ecommerce=confirmedPurchase(order(),lines,session(),false)
  const values={'DYANE - Meta ID':'123','DYANE - Clarity ID':'test','DYANE - Ecommerce':ecommerce,'DYANE - Event ID':'purchase_'+id,Event:event}
  const code=tag.parameter.find(p=>p.key==='html').value.replace(/^<script>\n|\n<\/script>$/g,'').replace(/\{\{([^}]+)\}\}/g,(_,name)=>JSON.stringify(values[name]))
  const scripts=[],calls=[];const window={dyaneTrackingPermission:()=>permission,fbq:(...args)=>calls.push(args),clarity:(...args)=>calls.push(args)}
  const ctx=vm.createContext({window,document:{createElement:()=>({}),head:{appendChild:s=>scripts.push(s)}},fbq:window.fbq})
  vm.runInContext(code,ctx);vm.runInContext(code,ctx)
  return {scripts,calls}
 }
 for(const name of ['DYANE - Meta Pixel events','DYANE - Microsoft Clarity']){const r=run(name,false);assert.equal(r.scripts.length,0);assert.equal(r.calls.length,0)}
 const meta=run('DYANE - Meta Pixel events',true);assert.equal(meta.calls.filter(c=>c[0]==='init').length,1);const purchase=meta.calls.find(c=>c[0]==='trackSingle');assert.equal(purchase[2],'Purchase');assert.equal(purchase[3].value,185);assert.equal(purchase[4].eventID,'purchase_'+id);assert.equal(JSON.stringify(purchase).includes('secret'),false)
 const clarity=run('DYANE - Microsoft Clarity',true);assert.equal(clarity.scripts.length,1);assert.equal(clarity.calls[0][1].ad_Storage,'denied');assert.equal(clarity.calls[0][1].analytics_Storage,'granted')
})

test('current product re-consent is deduplicated separately for GA4 and Meta',()=>{
 const b=browser({stored:consent.consentRecord({analytics:true,marketing:false,experience:false})});b.ack()
 b.history.pushState(null,'','/sculptures/dyane-no1-pornstar-martini-150cl')
 const view=()=>b.client.trackCommerce('view_item',[{sku:lines[0].sku,quantity:1}],'view/product')
 view();b.client.trackPage('https://www.dyaneparis.com/sculptures/dyane-no1-pornstar-martini-150cl');view()
 let es=b.window.dataLayer.filter(e=>e.event==='view_item');assert.equal(es.length,1);assert.equal(es[0].page_path,'/sculptures/dyane-no1-pornstar-martini-150cl')
 b.client.applyTrackingConsent(consent.consentRecord({...choices,experience:false}));view()
 es=b.window.dataLayer.filter(e=>e.event==='view_item');assert.equal(es.length,2);assert.equal(es[1].destinations.analytics,false);assert.equal(es[1].destinations.marketing,true)
})

test('Google initialization receives the sanitized URL and selected destination before GTM loads',()=>{
 const b=browser({url:'https://www.dyaneparis.com/panier?email=private@example.test&client_secret=secret#bank'});
 b.client.applyTrackingConsent(consent.consentRecord({analytics:true,marketing:false,experience:false}));
 const initial=b.window.dataLayer[0];assert.equal(initial.page_location,'https://www.dyaneparis.com/panier');
 assert.equal(initial.destinations.analytics,true);assert.equal(initial.destinations.marketing,false);
 assert.equal(JSON.stringify(initial).includes('private@example.test'),false);assert.equal(JSON.stringify(initial).includes('secret'),false);
 const defaults=b.window.dataLayer[1];assert.equal(defaults[0],'set');
 assert.equal(defaults[1].send_page_view,false);assert.equal(defaults[1].allow_google_signals,false);
 assert.equal(defaults[1].allow_ad_personalization_signals,false);assert.equal(defaults[1].cookie_update,false);
 assert.equal(b.window.dataLayer[2].event,'gtm.js');
})
test('Meta bootstrap exposes the canonical _fbq alias and queues each event once before the SDK arrives',()=>{
 const scripts=[];const ctx={dyaneTrackingPermission:()=>true,document:{createElement:()=>({}),head:{appendChild:s=>scripts.push(s)}}};ctx.window=ctx;
 const values={Event:'page_view','DYANE - Meta ID':'123','DYANE - Ecommerce':{},'DYANE - Event ID':'fixture'};
 const source=fs.readFileSync('config/analytics/meta-pixel.html','utf8').replace(/<\/?script>/g,'').replace(/\{\{([^}]+)\}\}/g,(_,n)=>JSON.stringify(values[n]));
 const context=vm.createContext(ctx);vm.runInContext(source,context);vm.runInContext(source,context);
 assert.equal(ctx.fbq,ctx._fbq);assert.equal(ctx.fbq.version,'2.0');assert.equal(scripts.length,1);
 assert.equal(ctx.fbq.queue.some(args=>args[0]==='consent'&&args[1]==='revoke'),false,'Only load after consent; do not lock the SDK queue before its grant command');
 assert.equal(ctx.fbq.queue.filter(args=>args[0]==='init').length,1);
 assert.equal(ctx.fbq.queue.filter(args=>args[0]==='trackSingle').length,2);
})
