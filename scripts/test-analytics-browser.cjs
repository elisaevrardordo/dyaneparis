const fs=require('node:fs')
const assert=require('node:assert/strict')
const {spawn}=require('node:child_process')
const executable='/Users/elisaevrard/Library/Caches/ms-playwright/chromium_headless_shell-1208/chrome-headless-shell-mac-arm64/chrome-headless-shell'
const output='/private/tmp/dyane-tracking-browser'
fs.mkdirSync(output,{recursive:true})
const profile=fs.mkdtempSync('/private/tmp/dyane-tracking-cdp-')
const browser=spawn(executable,['--headless','--disable-gpu','--no-first-run','--disable-background-networking','--disable-default-apps','--remote-debugging-port=9333','--user-data-dir='+profile,'about:blank'],{stdio:['ignore','ignore','pipe']})
let stderr='';browser.stderr.on('data',d=>stderr+=d.toString())
const pause=ms=>new Promise(r=>setTimeout(r,ms))
class CDP{
 constructor(ws){this.ws=ws;this.next=0;this.pending=new Map();this.listeners={};ws.addEventListener('message',e=>{const m=JSON.parse(e.data);if(m.id){const p=this.pending.get(m.id);this.pending.delete(m.id);m.error?p.reject(Error(JSON.stringify(m.error))):p.resolve(m.result)}else{for(const cb of this.listeners[m.method]||[])cb(m.params)}})}
 send(method,params={}){return new Promise((resolve,reject)=>{const id=++this.next;this.pending.set(id,{resolve,reject});this.ws.send(JSON.stringify({id,method,params}))})}
 on(method,cb){(this.listeners[method]??=[]).push(cb)}
 async eval(expression){const r=await this.send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw Error(JSON.stringify(r.exceptionDetails));return r.result.value}
}
async function wait(c,expression,label){for(let i=0;i<100;i++){try{if(await c.eval("Boolean("+expression+")"))return}catch{}await pause(100)}throw Error('Timeout: '+label)}
async function main(){
 let version;for(let i=0;i<50;i++){try{version=await fetch('http://127.0.0.1:9333/json/version').then(r=>r.json());break}catch{await pause(100)}}if(!version)throw Error(stderr)
 const tabs=await fetch('http://127.0.0.1:9333/json').then(r=>r.json());const ws=new WebSocket(tabs.find(t=>t.type==='page').webSocketDebuggerUrl);await new Promise(r=>ws.addEventListener('open',r));const c=new CDP(ws)
 const requests=[],errors=[];c.on('Runtime.exceptionThrown',p=>errors.push(p.exceptionDetails.text))
 c.on('Fetch.requestPaused',async p=>{try{
  const url=p.request.url;requests.push(url)
  if(url.includes('googletagmanager.com/gtm.js'))return await c.send('Fetch.fulfillRequest',{requestId:p.requestId,responseCode:200,responseHeaders:[{name:'Content-Type',value:'text/javascript'}],body:Buffer.from("window.dyaneSubscribeConsent(function(){window.dyaneConsentApplied()});").toString('base64')})
  if(url.includes('/api/stripe/cart-summary'))return await c.send('Fetch.fulfillRequest',{requestId:p.requestId,responseCode:200,responseHeaders:[{name:'Content-Type',value:'application/json'}],body:Buffer.from(JSON.stringify({stockVerified:true,checkoutAvailable:true,mode:'test',limits:{'dyane-sculpture-25cl':5,'dyane-sculpture-150cl':5,'dyane-no2-25cl':5,'dyane-no2-150cl':5}})).toString('base64')})
  if(url.includes('/api/stripe/checkout')){
   const body=JSON.parse(p.request.postData);return await c.send('Fetch.fulfillRequest',{requestId:p.requestId,responseCode:200,responseHeaders:[{name:'Content-Type',value:'application/json'}],body:Buffer.from(JSON.stringify({clientSecret:'cs_test_fixture_secret_fixture',publishableKey:'pk_test_fixture',returnPath:'/panier?result=returned&order='+body.attemptId})).toString('base64')})
  }
  if(url.includes('/api/contact'))return await c.send('Fetch.fulfillRequest',{requestId:p.requestId,responseCode:200,responseHeaders:[{name:'Content-Type',value:'application/json'}],body:Buffer.from('{"ok":true}').toString('base64')})
  if(!url.startsWith('http://localhost:3124'))return await c.send('Fetch.failRequest',{requestId:p.requestId,errorReason:'BlockedByClient'})
  await c.send('Fetch.continueRequest',{requestId:p.requestId})
 }catch(e){errors.push(e.message)}})
 await c.send('Runtime.enable');await c.send('Page.enable');await c.send('Fetch.enable',{patterns:[{urlPattern:'*'}]})
 await c.send('Emulation.setDeviceMetricsOverride',{width:1440,height:1000,deviceScaleFactor:1,mobile:false})
 await c.send('Page.navigate',{url:'http://localhost:3124/?utm_source=meta&utm_medium=paid_social&utm_campaign=noel-2026'})
 await wait(c,"document.querySelector('[data-age-gate] button')",'age gate')
 await wait(c,"typeof window.dyaneSubscribeConsent === 'function'",'tracking hydration')
 await c.eval("document.querySelector('[data-age-gate] button').click()")
 await wait(c,"document.getElementById('dyane-cookies-title')",'consent banner')
 assert.equal(requests.filter(u=>u.includes('googletagmanager.com')).length,0)
 const desktop=await c.send('Page.captureScreenshot',{format:'png'});fs.writeFileSync(output+'/consent-desktop-fr.png',Buffer.from(desktop.data,'base64'))
 await c.eval("Array.from(document.querySelectorAll('button')).find(b=>b.textContent==='Tout refuser').click()")
 await pause(250);assert.equal(requests.filter(u=>u.includes('googletagmanager.com')).length,0)
 await c.eval("Array.from(document.querySelectorAll('button')).find(b=>b.textContent==='Cookies').click()")
 await c.eval("document.querySelector('fieldset input[type=checkbox]').click();Array.from(document.querySelectorAll('button')).find(b=>b.textContent==='Enregistrer mes choix').click()")
 await wait(c,"window.dataLayer?.some(e=>e.event==='page_view')",'consented pageview')
 assert.equal(requests.filter(u=>u.includes('googletagmanager.com/gtm.js')).length,1)
 let events=await c.eval("window.dataLayer.filter(e=>e.event && e.event!=='gtm.js')")
 assert.equal(events.filter(e=>e.event==='page_view').length,1);assert.equal(events[0].campaign.utm_source,'meta');assert.equal(events[0].destinations.marketing,false)
 // A real Next Link transition, with the same document/dataLayer instance.
 await c.eval("document.querySelector('a[href=\"/sculptures/dyane-no1-pornstar-martini-150cl\"]').click()")
 await wait(c,"location.pathname.includes('/sculptures/') && window.dataLayer.some(e=>e.event==='view_item')",'SPA product view')
 events=await c.eval("window.dataLayer.filter(e=>e.event==='page_view')");assert.equal(events.length,2)
 assert.equal(await c.eval("document.querySelector('link[rel=canonical]').href"),'https://www.dyaneparis.com/sculptures/dyane-no1-pornstar-martini-150cl')
 // English page, mobile privacy controls and viewport fit.
 await c.send('Page.navigate',{url:'http://localhost:3124/en/contact'})
 await wait(c,"document.documentElement?.lang==='en' && window.dataLayer?.some(e=>e.event==='page_view')",'English page')
 await c.send('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true})
 await c.eval("Array.from(document.querySelectorAll('button')).find(b=>b.textContent==='Cookie settings').click()")
 const size=await c.eval("(()=>{const r=document.getElementById('dyane-cookies-title').closest('section').getBoundingClientRect();return {left:r.left,right:r.right,bottom:r.bottom,width:innerWidth}})()")
 assert.ok(size.left>=0 && size.right<=size.width && size.bottom<=844)
 const shot=await c.send('Page.captureScreenshot',{format:'png'});fs.writeFileSync(output+'/consent-mobile-en.png',Buffer.from(shot.data,'base64'))
 await c.eval("Array.from(document.querySelectorAll('button')).find(b=>b.textContent==='Close').click()")
 // Failed validation is not a lead; a confirmed server response is, without form content.
 await c.eval("document.getElementById('contact-email').closest('form').requestSubmit()")
 await pause(100);assert.equal(await c.eval("window.dataLayer.some(e=>e.event==='generate_lead')"),false)
 for(const [id,text] of [['contact-firstName','SYNTHETIC'],['contact-lastName','VISITOR'],['contact-email','visitor@example.test'],['contact-message','SYNTHETIC PRIVATE MESSAGE']]){
  await c.eval("document.getElementById("+JSON.stringify(id)+").focus()")
  await c.send('Input.insertText',{text})
 }
 await c.eval("['contact-country','contact-subject'].forEach(id=>{const el=document.getElementById(id);el.value=el.options[1].value;el.dispatchEvent(new Event('change',{bubbles:true}))});document.getElementById('contact-consent').click()")
 await pause(100);await c.eval("document.getElementById('contact-email').closest('form').requestSubmit()")
 await wait(c,"window.dataLayer.some(e=>e.event==='generate_lead')",'successful contact lead')
 const leadEvents=await c.eval("window.dataLayer.filter(e=>e.event==='generate_lead')")
 assert.equal(leadEvents.length,1);assert.equal(leadEvents[0].form_id,'contact');assert.equal(JSON.stringify(leadEvents).includes('SYNTHETIC'),false);assert.equal(JSON.stringify(leadEvents).includes('visitor@example.test'),false)
 // Remove an item in the real cart UI using mocked, read-only stock checks.
 await c.eval("localStorage.setItem('dyane-cart-v1',JSON.stringify([{sku:'dyane-sculpture-150cl',quantity:1}]))")
 await c.send('Page.navigate',{url:'http://localhost:3124/panier'})
 await wait(c,"Array.from(document.querySelectorAll('button')).some(b=>b.getAttribute('aria-label')?.startsWith('Supprimer Dyane'))",'bag item')
 await c.eval("Array.from(document.querySelectorAll('button')).find(b=>b.getAttribute('aria-label')?.startsWith('Supprimer Dyane')).click()")
 await wait(c,"window.dataLayer?.some(e=>e.event==='remove_from_cart')",'remove event')
 // A complimentary selection add goes through the actual provider after stock verification.
 await c.eval("Array.from(document.querySelectorAll('button')).find(b=>b.textContent.includes('Dyane No.1') && b.textContent.includes('1,5 L')).click()")
 await wait(c,"window.dataLayer?.some(e=>e.event==='add_to_cart')",'successful add event')
 await pause(1200)
 await c.eval("Array.from(document.querySelectorAll('button')).find(b=>b.getAttribute('aria-label')==='Fermer la confirmation d’ajout')?.click()")
 await wait(c,"Array.from(document.querySelectorAll('button')).some(b=>b.textContent==='Procéder au paiement' && !b.disabled)",'checkout ready')
 await c.eval("Array.from(document.querySelectorAll('button')).find(b=>b.textContent==='Procéder au paiement').click()")
 await wait(c,"window.dataLayer?.some(e=>e.event==='begin_checkout')",'checkout event')
 assert.equal(await c.eval("window.dataLayer.filter(e=>e.event==='begin_checkout').length"),1)
 const bagEvents=await c.eval("window.dataLayer.filter(e=>e.event && e.event!=='gtm.js')")
 assert.equal(JSON.stringify(bagEvents).includes('secret'),false)
 assert.equal(await c.eval("window.dataLayer.some(e=>e.event==='purchase')"),false)
 // Refuse after acceptance; page reload must unload the container.
 await c.eval("Array.from(document.querySelectorAll('button')).find(b=>b.textContent==='Cookies').click()")
 await wait(c,"Array.from(document.querySelectorAll('button')).some(b=>b.textContent==='Tout refuser')",'withdrawal controls')
 await c.eval("Array.from(document.querySelectorAll('button')).find(b=>b.textContent==='Tout refuser').click()")
 await wait(c,"document.readyState==='complete' && !document.getElementById('dyane-gtm')",'withdrawal reload')
 const count=requests.filter(u=>u.includes('googletagmanager.com/gtm.js')).length;await pause(500);assert.equal(requests.filter(u=>u.includes('googletagmanager.com/gtm.js')).length,count)
 const results={status:'passed',browser:'Chromium headless shell',realProviderDataSent:false,gtm:'local consent bridge mock; actual GTM import/provider verification remains manual',checks:['no GTM before consent','refusal','analytics-only grant','single GTM script','first UTM attribution','Next.js SPA pageview and product view','canonical URL unchanged','English mobile privacy controls fit','contact lead only after success and no form data','cart remove','verified cart add','checkout success only','no purchase on unconfirmed checkout','withdrawal reload'],eventsBeforeBag:events,bagEvents,errors,requests:requests.filter(u=>/googletagmanager|api\/stripe|api\/contact/.test(u))}
 fs.writeFileSync(output+'/results.json',JSON.stringify(results,null,2));console.log(JSON.stringify({status:'passed',checks:results.checks.length,errors,output},null,2));ws.close()
}
main().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>{browser.once('close',()=>fs.rmSync(profile,{recursive:true,force:true}));browser.kill()})
