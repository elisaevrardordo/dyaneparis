/* Local compiled preview only. No real payment and no analytics collection. */
const {chromium}=require(process.env.DYANE_PLAYWRIGHT_PATH||'playwright')
const fs=require('node:fs/promises'),assert=require('node:assert/strict')
const origin='http://localhost:3000',out=process.env.CRO_OUTPUT
if(!out)throw Error('CRO_OUTPUT required')
const results=[],errors=[],trackers=[]
async function check(name,run){console.log('CHECK',name);try{await run();results.push({name,pass:true});console.log('PASS',name)}catch(e){results.push({name,pass:false,error:e.message});console.error('FAIL',name,e.message)}}
async function shot(page,name){await page.screenshot({path:out+'/'+name+'.png',animations:'disabled'})}
async function visit(page,url){const response=await page.goto(origin+url,{waitUntil:'domcontentloaded',timeout:30000});assert.equal(response.status(),200)}
;(async()=>{
 await fs.mkdir(out,{recursive:true});const browser=await chromium.launch()
 try{
  for(const locale of ['fr','en'])for(const width of [390,1440]){
   const prefix=locale==='en'?'/en':'',label=locale+'-'+width
   const context=await browser.newContext({viewport:{width,height:width===390?844:1000}})
   context.on('page',p=>{p.setDefaultTimeout(15000);p.on('pageerror',e=>errors.push(e.message))})
   await context.route(/https:\/\/(?:[^/]*\.)?(?:google-analytics\.com|googletagmanager\.com|facebook\.com|facebook\.net|clarity\.ms|bing\.com)\//,route=>{trackers.push(route.request().url());return route.abort()})
   let page=await context.newPage()
   await check(label+' compact cookie notice, brand and preferences',async()=>{
    await visit(page,prefix||'/')
    await page.getByRole('button',{name:locale==='fr'?"J'ai l'âge légal":'I Am of Legal Age',exact:true}).click()
    const notice=page.getByRole('dialog',{name:locale==='fr'?'Vos choix de confidentialité':'Your privacy choices',exact:true})
    await notice.waitFor()
    assert.equal(await notice.locator('img[alt="Dyane Paris"]').count(),1)
    await page.waitForFunction(()=>Array.from(document.querySelectorAll('dialog img')).some(img=>img.alt==='Dyane Paris'&&img.complete&&img.naturalWidth>0))
    const rect=await notice.boundingBox();assert(rect.width<=640&&rect.height<(width===390?780:600))
    assert.equal(await notice.getByRole('button').count(),3)
    await shot(page,'collection-'+label+'-cookies')
    await notice.getByRole('button',{name:locale==='fr'?'Personnaliser mes choix':'Customise my choices',exact:true}).click()
    const preferences=page.getByRole('dialog')
    await preferences.getByRole('heading',{name:locale==='fr'?'Centre de préférences de la confidentialité':'Privacy preference centre',exact:true}).waitFor()
    assert((await preferences.boundingBox()).width<=660)
    await shot(page,'collection-'+label+'-preferences')
    await preferences.getByRole('button',{name:locale==='fr'?'Tout refuser':'Reject all',exact:true}).click()
    await preferences.waitFor({state:'hidden'})
   })
   // The age gate is per tab. Later isolated product tabs represent the already-confirmed journey.
   await context.addInitScript(()=>{if(location.origin==='http://localhost:3000')sessionStorage.setItem('age-confirmed','true')})
   await context.route(origin+'/api/**',route=>route.continue({headers:{...route.request().headers(),'x-forwarded-for':'192.0.2.'+(locale==='fr'?(width===390?1:2):(width===390?3:4))}}))
   await check(label+' home features exactly three 1.5 L works and black banner under header',async()=>{
    const cards=page.locator('[data-product-card]')
    assert.equal(await cards.count(),3)
    const text=await page.locator('#home-creations').innerText()
    for(const word of ['Dyane No.1','Dyane No.2','Dyane No.3','Moscow Mule','Basil Smash'])assert(text.toLowerCase().includes(word.toLowerCase()),word)
    assert(!text.includes('25 cl')&&!text.includes('55'))
    const banner=page.locator('[data-seasonal-banner]'),header=page.locator('header[data-theme]').first()
    await banner.waitFor({state:'visible'})
    const b=await banner.boundingBox(),h=await header.boundingBox()
    assert(Math.abs(b.y-h.y-h.height)<2,'Banner must sit immediately below header')
    const colour=await banner.evaluate(e=>({background:getComputedStyle(e).backgroundColor,color:getComputedStyle(e).color}))
    assert.equal(colour.background,'rgb(17, 17, 17)');assert.equal(colour.color,'rgb(255, 255, 255)')
    assert.match(await banner.innerText(),/16/)
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth+1),false)
    assert(!/[↗↑⬆]|\p{Emoji_Presentation}/u.test(await page.locator('body').innerText()))
    await shot(page,'collection-'+label+'-home')
   })
   for(const [number,slug,recipe] of [[1,'dyane-no1-pornstar-martini-150cl','Pornstar Martini'],[2,'dyane-no2-moscow-mule-150cl','Moscow Mule'],[3,'dyane-no3-basil-smash-150cl','Basil Smash']]){
    await page.close();page=await context.newPage()
    await check(label+' No.'+number+' product, allergens, stock and real preview add-to-bag API',async()=>{
     await visit(page,prefix+'/sculptures/'+slug)
     await page.getByRole('button',{name:locale==='fr'?'AJOUTER AU PANIER':'ADD TO BAG',exact:true}).waitFor()
     await page.getByText(locale==='fr'?'Disponible.':'In stock.',{exact:true}).waitFor()
     assert.match(await page.locator('h1').innerText(),new RegExp('No\\.'+number))
     assert((await page.locator('h1').innerText()).includes(recipe))
     await page.getByRole('button',{name:locale==='fr'?'Personnaliser':'Personalise',exact:true}).waitFor()
     await page.waitForFunction(()=>Array.from(document.querySelectorAll('main img')).filter(img=>img.getBoundingClientRect().width>0&&img.getBoundingClientRect().top<innerHeight).every(img=>img.complete&&img.naturalWidth>0))
     await shot(page,'collection-'+label+'-no'+number+'-hero')
     await page.getByText(locale==='fr'?'COMPOSITION & INFORMATIONS ALIMENTAIRES':'COMPOSITION & FOOD INFORMATION',{exact:true}).click()
     assert.match(await page.locator('main').innerText(),/1169\/2011/)
     await shot(page,'collection-'+label+'-no'+number)
     await page.getByRole('button',{name:locale==='fr'?'AJOUTER AU PANIER':'ADD TO BAG',exact:true}).click()
     await page.getByRole('dialog',{name:locale==='fr'?'Ajouté à votre panier':'Added to your bag',exact:true}).waitFor()
     await page.getByRole('button',{name:locale==='fr'?'Continuer mes achats':'Continue shopping',exact:true}).click()
    })
   }
   await check(label+' preserved cart and three independent references',async()=>{
    await visit(page,prefix+'/panier')
    await page.getByRole('heading',{name:locale==='fr'?'Mon panier (3)':'My shopping bag (3)',exact:true}).waitFor()
    const saved=await page.evaluate(()=>JSON.parse(localStorage.getItem('dyane-cart-v1')))
    assert.equal(saved.length,3);assert.equal(new Set(saved.map(i=>i.sku)).size,3)
    await shot(page,'collection-'+label+'-bag')
    // Without configured TEST Stripe services, no false operational checkout.
    const pay=page.getByRole('button',{name:locale==='fr'?'Procéder au paiement':'Proceed to checkout',exact:true})
    assert.equal(await pay.isEnabled(),false)
    await page.reload({waitUntil:'domcontentloaded'})
    await page.getByRole('heading',{name:locale==='fr'?'Mon panier (3)':'My shopping bag (3)',exact:true}).waitFor()
   })
   await context.close()
  }
  await check('availability error modal is compact and uses Maison typography',async()=>{
   const c=await browser.newContext({viewport:{width:1440,height:1000}})
   await c.addInitScript(()=>{if(location.origin==='http://localhost:3000'){sessionStorage.setItem('age-confirmed','true');localStorage.setItem('dyane-consent-v1',JSON.stringify({version:1,analytics:false,marketing:false,experience:false,updatedAt:Date.now(),expiresAt:Date.now()+86400000}))}})
   await c.route(origin+'/api/stripe/cart-summary',route=>route.fulfill({status:503,body:'Unavailable'}))
   const p=await c.newPage();await visit(p,'/sculptures/dyane-no1-pornstar-martini-150cl')
   await p.getByRole('button',{name:'AJOUTER AU PANIER',exact:true}).click()
   const modal=p.getByRole('dialog',{name:'Disponibilité de votre sélection',exact:true});await modal.waitFor()
   const rect=await modal.boundingBox();assert(rect.width<=520&&rect.height<500)
   await shot(p,'collection-availability-error')
   await c.close()
  })
  assert.equal(errors.length,0,errors.join('\n'));assert.equal(trackers.length,0)
 }finally{await browser.close();await fs.writeFile(out+'/collection-browser.json',JSON.stringify({results,errors,trackers,method:'Compiled local preview, actual preview inventory endpoint, no real Stripe payment or production analytics'},null,2))}
 if(results.some(r=>!r.pass))process.exitCode=1
})().catch(e=>{console.error(e);process.exitCode=1})
