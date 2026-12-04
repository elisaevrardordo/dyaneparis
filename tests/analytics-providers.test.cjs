const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const vm = require('node:vm')
const http = require('node:http')

// Real GTM HTML templates; SDK calls are transported ONLY to a loopback collector.
// This validates our payloads and consent gates, not receipt by Meta or Microsoft.
test('local provider simulation: consent, mapping, values, PII allowlist and one SDK initialization', async () => {
 const received=[]
 const collector=http.createServer((req,res)=>{let body='';req.on('data',x=>body+=x);req.on('end',()=>{received.push(JSON.parse(body));res.writeHead(204);res.end()})})
 await new Promise(resolve=>collector.listen(0,'127.0.0.1',resolve))
 const origin=`http://127.0.0.1:${collector.address().port}`
 const pending=[],scripts=[]
 const post=(provider,args)=>pending.push(fetch(origin,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({provider,args})}))
 let allowed=false
 const context={window:{dyaneTrackingPermission:()=>allowed},document:{createElement:()=>({}),head:{appendChild:s=>scripts.push(s.src)}}}
 context.window.fbq=(...args)=>post('meta',args)
 context.window.clarity=(...args)=>post('clarity',args)
 context.fbq=context.window.fbq
 const isolated=vm.createContext(context)
 function run(file,event='page_view') {
  const values={Event:event,'DYANE - Meta ID':'989898989898','DYANE - Clarity ID':'localfixture','DYANE - Event ID':'fixture-'+event,'DYANE - Ecommerce':{currency:'EUR',value:185,paid_total:200,items:[{item_id:'dyane-sculpture-150cl',quantity:1,email:'private@example.test',personalization:{initials:'XYZ'}}],email:'private@example.test'}}
  const code=fs.readFileSync(file,'utf8').replace(/<\/?script>/g,'').replace(/\{\{([^}]+)\}\}/g,(_,name)=>JSON.stringify(values[name]))
  vm.runInContext(code,isolated)
 }
 try {
  run('config/analytics/meta-pixel.html');run('config/analytics/clarity.html')
  assert.equal(pending.length,0);assert.equal(scripts.length,0)
  allowed=true
  for(const name of ['page_view','view_item','add_to_cart','remove_from_cart','begin_checkout','purchase','generate_lead'])run('config/analytics/meta-pixel.html',name)
  run('config/analytics/clarity.html');run('config/analytics/clarity.html')
  await Promise.all(pending.splice(0))
  const tracks=received.filter(x=>x.provider==='meta'&&x.args[0]==='trackSingle')
  assert.deepEqual(tracks.map(x=>x.args[2]),['PageView','ViewContent','AddToCart','InitiateCheckout','Purchase','Lead'])
  assert.equal(tracks.find(x=>x.args[2]==='Purchase').args[3].value,200)
  assert.equal(tracks.find(x=>x.args[2]==='AddToCart').args[3].value,185)
  assert.equal(received.filter(x=>x.args[0]==='init').length,1)
  assert.deepEqual(received.find(x=>x.provider==='clarity').args,['consentv2',{analytics_Storage:'granted',ad_Storage:'denied'}])
  assert.equal(received.filter(x=>x.provider==='clarity').length,1)
  assert.equal(JSON.stringify(received).includes('private@example.test'),false)
  assert.equal(JSON.stringify(received).includes('XYZ'),false)
  const count=received.length;allowed=false
  run('config/analytics/meta-pixel.html','purchase');run('config/analytics/clarity.html')
  assert.equal(pending.length,0);assert.equal(received.length,count)
  assert.deepEqual(scripts,['https://www.clarity.ms/tag/localfixture'])
  const out=process.env.DYANE_PROVIDER_PROOF_FILE
  if(out)fs.writeFileSync(out,JSON.stringify({checkedAt:new Date().toISOString(),simulation:true,collector:'127.0.0.1',externalSdkRequests:0,expectedSdkUrls:scripts,received,assertions:['Refus : aucune requête','Six événements Meta correctement mappés','Purchase : total payé ; AddToCart : valeur produit','Aucune adresse e-mail ni personnalisation dans les charges utiles','Clarity : stockage publicitaire refusé','Initialisation unique','Retrait : aucun nouvel événement']},null,2))
 } finally {await new Promise(resolve=>collector.close(resolve))}
})
