'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs');
const {chromium}=require('playwright-core');
(async()=>{const executablePath=['/usr/bin/google-chrome','/usr/bin/google-chrome-stable','/usr/bin/chromium'].find(fs.existsSync);if(!executablePath)throw Error('Chromium required');
const browser=await chromium.launch({headless:true,executablePath,args:['--no-sandbox','--disable-dev-shm-usage']});
try{for(const viewport of [{width:1280,height:720},{width:390,height:844}]){
const ctx=await browser.newContext({viewport,hasTouch:viewport.width<500}),page=await ctx.newPage(),errors=[];page.on('pageerror',e=>errors.push(String(e)));
await page.goto('http://127.0.0.1:8765/prototypes/guerra-tres-bandeiras/index.html');const btn=id=>page.locator('[data-action="'+id+'"]');
await btn('profile:trusted').click();await btn('support:ruin:corte').click();assert(await btn('travel:pr').isDisabled());await btn('advance').click();await btn('advance').click();await btn('escort:pr').click();await btn('travel:pr').click();
assert.equal(await page.evaluate(()=>s.captain.location),'ruin');assert.equal(await page.evaluate(()=>s.captain.gold),22);assert(await btn('refuge').isDisabled());await btn('reset').click();await btn('profile:sobreviventes').click();assert(await btn('travel:pr').isDisabled());await btn('refuge').click();assert.equal(await page.evaluate(()=>s.captain.hull),80);assert.equal(await page.evaluate(()=>s.nodes.porto.stock),10);
await btn('reset').click();
let exposed=null;
for(let i=0;i<4;i++){await btn('advance').click();assert.equal(await page.evaluate(()=>s.phase),'transit');exposed=await page.evaluate(()=>s.convoys.find(c=>m.actionQuote(s,c.convoyId,'capture').ok)?.convoyId);if(exposed)break;await btn('advance').click();}
assert(exposed);await btn('capture:'+exposed).click();assert(await btn('capture:'+exposed).isDisabled());
await btn('advance').click();assert(await page.evaluate(()=>s.convoyStats.captured>0));assert(await page.evaluate(()=>s.phase!=='transit'));
assert(await page.locator('#chronicle').innerText().then(t=>t.includes('Carga confiscada')));
await btn('reset').click();await btn('profile:trusted').click();await btn('travel:pr').click();
for(let i=0;i<3;i++){await btn('advance').click();await btn('advance').click();}
assert(await btn('respond:relief').isEnabled());await btn('respond:relief').click();assert(await btn('respond:relief').isDisabled());
assert.equal(await page.evaluate(()=>s.chronicle.aidPaid),4);
await btn('advance').click();assert.equal(await page.evaluate(()=>s.chronicle.extraProduction),2);await btn('advance').click();
assert(await page.locator('#chronicle').innerText().then(t=>t.includes('Mutirão comunitário')));assert.equal(await page.evaluate(()=>s.ended),true);
assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));assert.equal(await page.evaluate(()=>localStorage.length),0);assert.deepEqual(errors,[]);fs.mkdirSync('port-artifacts',{recursive:true});await page.screenshot({path:'port-artifacts/history-v145-'+viewport.width+'.png',fullPage:true});await ctx.close();
}}finally{await browser.close()}console.log('PASS borders, convoys and history: profile, refusal, escort, toll, refuge, mobile and no storage');})().catch(e=>{console.error(e);process.exitCode=1});
