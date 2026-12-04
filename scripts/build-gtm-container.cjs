const fs = require('node:fs')
const base = { accountId:'0', containerId:'0' }
const p = (key,value,type='TEMPLATE') => ({type,key,value:String(value)})
const table = (key,values,k='name',v='value') => ({type:'LIST',key,list:Object.entries(values).map(([name,value])=>({type:'MAP',map:[p(k,name),p(v,value)]}))})
const variableNames = {
 'GA4 ID':'tracking_config.ga4_id','Meta ID':'tracking_config.meta_pixel_id','Clarity ID':'tracking_config.clarity_id',
 'Analytics destination':'destinations.analytics','Meta destination':'destinations.marketing','Clarity destination':'destinations.experience',
 'Clarity allowed':'clarity_allowed','Ecommerce':'ecommerce','Event ID':'event_id','Page location':'page_location','Page referrer':'page_referrer',
 'Form ID':'form_id','Campaign source':'campaign.last_touch.utm_source','Campaign medium':'campaign.last_touch.utm_medium',
 'Campaign name':'campaign.last_touch.utm_campaign','Campaign content':'campaign.last_touch.utm_content','Campaign term':'campaign.last_touch.utm_term',
 'First campaign source':'campaign.first_touch.utm_source','First campaign medium':'campaign.first_touch.utm_medium','First campaign name':'campaign.first_touch.utm_campaign',
 'Environment':'tracking_environment',
}
const variables=Object.entries(variableNames).map(([name,key],i)=>({...base,variableId:String(i+1),name:'DYANE - '+name,type:'v',parameter:[p('name',key),p('dataLayerVersion','2','INTEGER')]}))
const dl=name=>'{{DYANE - '+name+'}}'
const eq=(a,b)=>({type:'EQUALS',parameter:[p('arg0',a),p('arg1',b)]})
const trigger=(id,name,pattern,filter=[])=>({...base,triggerId:id,name,type:'CUSTOM_EVENT',customEventFilter:[{type:'MATCH_REGEX',parameter:[p('arg0','{{_event}}'),p('arg1',pattern)]}],filter})
const triggers=[{...base,triggerId:'5',name:'DYANE - Google Initialization',type:'INIT',filter:[eq(dl('Analytics destination'),'true')]},{...base,triggerId:'1',name:'DYANE - Consent Initialization',type:'CONSENT_INIT'},
 trigger('2','DYANE - GA4 events','^(page_view|view_item|add_to_cart|remove_from_cart|begin_checkout|purchase|generate_lead)$',[eq(dl('Analytics destination'),'true')]),
 trigger('3','DYANE - Meta events','^(page_view|view_item|add_to_cart|begin_checkout|purchase|generate_lead)$',[eq(dl('Meta destination'),'true')]),
 trigger('4','DYANE - Clarity on safe pages','^page_view$',[eq(dl('Clarity destination'),'true'),eq(dl('Clarity allowed'),'true')])]
// Validate destinations independently of consent: production may only use the
// official IDs supplied by the site, while TEST must use distinct destinations.
variables.push({...base,variableId:'22',name:'DYANE - Destination isolation',type:'jsm',
 parameter:[p('javascript',fs.readFileSync('config/analytics/destination-guard.js','utf8'))]})
for(const item of triggers) {
 if(item.type !== 'CONSENT_INIT') item.filter.push(eq('{{DYANE - Destination isolation}}','true'))
}
const consentTypes=['analytics_storage','ad_storage','ad_user_data','ad_personalization','clarity_storage','functionality_storage','security_storage','personalization_storage']
const mapValue=(entries)=>({type:3,mapKey:Object.keys(entries).map(string=>({type:1,string})),mapValue:Object.values(entries).map(value=>typeof value==='boolean'?{type:8,boolean:value}:{type:1,string:value})})
const permissions=[
 {instance:{key:{publicId:'access_globals',versionId:'1'},param:[{key:'keys',value:{type:2,listItem:['dyaneSubscribeConsent','dyaneConsentApplied'].map(key=>mapValue({key,read:false,write:false,execute:true}))}}]},clientAnnotations:{isEditedByUser:true},isRequired:true},
 {instance:{key:{publicId:'access_consent',versionId:'1'},param:[{key:'consentTypes',value:{type:2,listItem:consentTypes.map(consentType=>mapValue({consentType,read:true,write:true}))}}]},clientAnnotations:{isEditedByUser:true},isRequired:true},
]
const sandbox=`const setDefaultConsentState = require('setDefaultConsentState');
const updateConsentState = require('updateConsentState');
const callInWindow = require('callInWindow');
setDefaultConsentState({analytics_storage:'denied',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied',clarity_storage:'denied',personalization_storage:'denied',functionality_storage:'granted',security_storage:'granted'});
callInWindow('dyaneSubscribeConsent', function(state) {
  updateConsentState(state);
  callInWindow('dyaneConsentApplied');
});
data.gtmOnSuccess();`
const templateData=`___TERMS_OF_SERVICE___\nBy creating or modifying this file you agree to Google Tag Manager's Community Template Gallery Developer Terms of Service.\n\n___INFO___\n${JSON.stringify({type:'TAG',id:'cvt_temp_public_id',version:1,securityGroups:[],displayName:'DYANE - Consent bridge v1',description:'Fail-closed consent bridge for Dyane Paris; uses synchronous GTM consent APIs.',containerContexts:['WEB']},null,2)}\n\n___TEMPLATE_PARAMETERS___\n[]\n\n___SANDBOXED_JS_FOR_WEB_TEMPLATE___\n${sandbox}\n\n___WEB_PERMISSIONS___\n${JSON.stringify(permissions,null,2)}\n\n___TESTS___\nscenarios: []\n\n___NOTES___\nOriginal Dyane Paris consent bridge, 2026-12-03.\n`
const consent=(...types)=>({consentStatus:'NEEDED',consentType:{type:'LIST',list:types.map(value=>({type:'TEMPLATE',value}))}})
const tag=(id,name,type,parameter,trigger,consentSettings,extra={})=>({...base,tagId:id,name,type,parameter,firingTriggerId:trigger,tagFiringOption:'ONCE_PER_EVENT',consentSettings,...extra})
const meta=`<script>
(function(){
 if(!window.dyaneTrackingPermission || !window.dyaneTrackingPermission('marketing')) return;
 var id=${dl('Meta ID')}; if(!/^\\d+$/.test(id || ''))return;
 var name={page_view:'PageView',view_item:'ViewContent',add_to_cart:'AddToCart',begin_checkout:'InitiateCheckout',purchase:'Purchase',generate_lead:'Lead'}[{{Event}}];
 if(!name)return;
 if(!window.fbq){var n=window.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!window._fbq)window._fbq=n;n.push=n;n.loaded=true;n.version='2.0';n.queue=[];n.disablePushState=true;
 var script=document.createElement('script');script.async=true;script.src='https://connect.facebook.net/en_US/fbevents.js';document.head.appendChild(script);}
 window.dyaneMetaInitialized=window.dyaneMetaInitialized||{};
 if(!window.dyaneMetaInitialized[id]){fbq('set','autoConfig',false,id);fbq('init',id);window.dyaneMetaInitialized[id]=true;}
 fbq('consent','grant');
 var e=${dl('Ecommerce')};var params={};
 if(e && e.items){params={currency:'EUR',value:name==='Purchase'?e.paid_total:e.value,content_type:'product',content_category:'Cocktails en porcelaine',content_ids:e.items.map(function(i){return i.item_id}),contents:e.items.map(function(i){return {id:i.item_id,quantity:i.quantity}}),num_items:e.items.reduce(function(n,i){return n+i.quantity},0)};}
 fbq('trackSingle',id,name,params,{eventID:${dl('Event ID')}});
})();
</script>`
const clarity=`<script>
(function(){
 if(!window.dyaneTrackingPermission || !window.dyaneTrackingPermission('experience'))return;
 var id=${dl('Clarity ID')};if(!/^[a-z0-9]+$/.test(id || ''))return;
 if(window.dyaneClarityInitialized)return;window.dyaneClarityInitialized=true;
 window.clarity=window.clarity||function(){(window.clarity.q=window.clarity.q||[]).push(arguments)};
 window.clarity('consentv2',{analytics_Storage:'granted',ad_Storage:'denied'});
 var script=document.createElement('script');script.async=true;script.src='https://www.clarity.ms/tag/'+id;document.head.appendChild(script);
})();
</script>`
const campaign={'campaign_source':dl('Campaign source'),'campaign_medium':dl('Campaign medium'),'campaign_name':dl('Campaign name'),'campaign_content':dl('Campaign content'),'campaign_term':dl('Campaign term')}
const settings={send_page_view:'false',page_location:dl('Page location'),page_referrer:dl('Page referrer'),allow_google_signals:'false',allow_ad_personalization_signals:'false',cookie_expires:'15552000',cookie_update:'false',...campaign}
const tags=[
 tag('1','DYANE - Consent bridge','cvt_0_1',[],['1'],{consentStatus:'NOT_NEEDED'},{tagFiringOption:'ONCE_PER_LOAD'}),
 tag('2','DYANE - Google tag','googtag',[p('tagId',dl('GA4 ID')),table('configSettingsTable',settings,'parameter','parameterValue')],['5'],consent('analytics_storage'),{tagFiringOption:'ONCE_PER_LOAD'}),
 tag('3','DYANE - GA4 event','gaawe',[p('eventName','{{Event}}'),p('measurementIdOverride',dl('GA4 ID')),p('sendEcommerceData',true,'BOOLEAN'),p('getEcommerceDataFrom','dataLayer'),p('enhancedUserId',false,'BOOLEAN'),
 table('eventSettingsTable',{event_id:dl('Event ID'),page_location:dl('Page location'),page_referrer:dl('Page referrer'),form_id:dl('Form ID'),first_campaign_source:dl('First campaign source'),first_campaign_medium:dl('First campaign medium'),first_campaign_name:dl('First campaign name'),tracking_environment:dl('Environment'),...campaign},'parameter','parameterValue')],['2'],consent('analytics_storage'),{setupTag:[{tagName:'DYANE - Google tag',stopOnSetupFailure:true}]}),
 tag('4','DYANE - Meta Pixel events','html',[p('html',meta),p('supportDocumentWrite',false,'BOOLEAN')],['3'],consent('ad_storage','ad_user_data','ad_personalization')),
 tag('5','DYANE - Microsoft Clarity','html',[p('html',clarity),p('supportDocumentWrite',false,'BOOLEAN')],['4'],consent('clarity_storage','analytics_storage'),{tagFiringOption:'ONCE_PER_LOAD'}),
]
const output={exportFormatVersion:2,exportTime:'2026-12-03 00:00:00',containerVersion:{...base,containerVersionId:'0',name:'DYANE - Production consent and ecommerce with destination isolation',container:{...base,name:'Dyane Paris',publicId:'GTM-5C9N4K6J',usageContext:['WEB']},tag:tags,trigger:triggers,variable:variables,builtInVariable:[{...base,name:'Event',type:'EVENT'}],customTemplate:[{...base,templateId:'1',name:'DYANE - Consent bridge v1',templateData}]}}
fs.writeFileSync('config/analytics/GTM-DYANE-import.json',JSON.stringify(output,null,2)+'\n')
fs.writeFileSync('config/analytics/DYANE-consent.tpl',templateData)
fs.writeFileSync('config/analytics/meta-pixel.html',meta+'\n')
fs.writeFileSync('config/analytics/clarity.html',clarity+'\n')
console.log('Generated 5 tags, 5 triggers, '+variables.length+' variables and 1 consent template.')
