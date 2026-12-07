'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs');
const {chromium}=require('playwright-core');
(async()=>{
 const executablePath=['/usr/bin/google-chrome','/usr/bin/google-chrome-stable','/usr/bin/chromium'].find(fs.existsSync);
 if(!executablePath)throw Error('Chromium required');
 const browser=await chromium.launch({headless:true,executablePath,args:['--no-sandbox','--disable-dev-shm-usage']});
 try{
  for(const viewport of [{width:1280,height:720},{width:390,height:844}]){
   const ctx=await browser.newContext({viewport,hasTouch:viewport.width<500});
   const page=await ctx.newPage(),errors=[];page.on('pageerror',e=>errors.push(String(e)));
   await page.goto('http://127.0.0.1:8765/prototypes/homens-do-conves/index.html');
   const btn=id=>page.locator('[data-action="'+id+'"]');
   await btn('plan:fortified').click();assert.equal(await btn('plan:fortified').getAttribute('aria-pressed'),'true');
   await btn('select:carpenter').click();await btn('select:navigator').click();
   await btn('launch').click();assert(await btn('plan:balanced').isDisabled());
   assert.equal(await page.evaluate(()=>s.kits),3);
   await btn('impact').click();assert.equal(await page.evaluate(()=>s.hull),92);
   await btn('assisted').click();for(let i=0;i<6;i++)await btn('tick').click();
   assert.equal(await page.evaluate(()=>s.kits),2);assert.equal(await page.evaluate(()=>s.components.port),45);
   await btn('encounter:rescue').click();await btn('finish').click();await btn('settle:full').click();
   assert.equal(await page.evaluate(()=>s.crew.settlement.paid),12);
   assert.equal(await page.evaluate(()=>s.crew.settlement.captain),28);
   assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
   assert.equal(await page.evaluate(()=>localStorage.length),0);assert.deepEqual(errors,[]);
   fs.mkdirSync('port-artifacts',{recursive:true});await page.screenshot({path:'port-artifacts/crew-v141-'+viewport.width+'.png',fullPage:true});
   await btn('next').click();assert.equal(await page.evaluate(()=>s.society.voyage),2);
   assert.equal(await page.evaluate(()=>s.society.treasury),28);
   await btn('select:helm').click();await btn('select:gunner').click();await btn('launch').click();
   await btn('encounter:salvage').click();await btn('finish').click();await btn('settle:none').click();
   assert.equal(await page.evaluate(()=>s.society.debt),30);
   await btn('next').click();await btn('repay:all').click();
   assert.equal(await page.evaluate(()=>s.society.debt),0);
   assert.equal(await page.evaluate(()=>s.society.treasury),98);
   assert.equal(await page.evaluate(()=>s.crew.confidence),55);
   assert.equal(await page.evaluate(()=>localStorage.length),0);assert.deepEqual(errors,[]);
   await btn('reset').click();assert.equal(await page.evaluate(()=>s.plan),'balanced');
   await ctx.close();
  }
 }finally{await browser.close()}
 console.log('PASS crew prototype: desktop and mobile, fit lock, impact, repair, settlement, continuity, restitution, reset and no storage');
})().catch(e=>{console.error(e);process.exitCode=1});
