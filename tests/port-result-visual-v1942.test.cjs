/* Browser regression: real settlements and three primary actions visible without scrolling. */
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs');
const {chromium}=require('playwright-core');
(async()=>{
 const executablePath=['/usr/bin/google-chrome','/usr/bin/google-chrome-stable','/usr/bin/chromium'].find(fs.existsSync);
 if(!executablePath)throw Error('Chromium required');
 const browser=await chromium.launch({headless:true,executablePath,args:['--no-sandbox','--enable-unsafe-swiftshader','--disable-dev-shm-usage']});
 try{
  fs.mkdirSync('port-artifacts',{recursive:true});
  for(const [width,height,mobile] of [[320,640,true],[390,844,true],[844,390,true],[1280,720,false]]){
   const page=await browser.newPage({viewport:{width,height},isMobile:mobile,hasTouch:mobile,deviceScaleFactor:1});
   const errors=[];page.on('pageerror',e=>errors.push(e.message));
   await page.goto('http://127.0.0.1:8765/');
   await page.locator('.port-hero').waitFor({timeout:60000});
   await page.locator('[data-action="mission"]').click();
   await page.waitForFunction(()=>game.scene.isActive('Game')&&game.scene.getScene('Game').player);
   const controls=await page.evaluate(()=>{
     const s=game.scene.getScene('Game');
     s.toggleCaptainMenu();
     const option=s.pausePadOptions.find(o=>o.text.text.includes('GAMEPAD'));
     const before=s.touchControlObjects.map(x=>x.visible);
     option.onTap();const hidden=s.touchControlObjects.every(x=>!x.visible);
     option.onTap();const restored=s.touchControlObjects.every(x=>x.visible);
     s.toggleCaptainMenu();
     return {before,hidden,restored};
   });
   assert(controls.hidden&&controls.restored);
   assert.equal(controls.before.length,mobile?7:0);
   assert(controls.before.every(Boolean));
   await page.evaluate(()=>{const s=game.scene.getScene('Game');s.gold=400;s.elapsed=120;s.finish(false,true);});
   await page.locator('.port-result-actions').waitFor({timeout:30000});
   const buttons=page.locator('.port-result-actions button');
   assert.deepEqual(await buttons.evaluateAll(nodes=>nodes.map(x=>x.dataset.action)),['yard:armas','next','menu']);
   const geometry=await page.evaluate(()=>{
     const root=document.querySelector('#sea-port-ui');
     return {overflow:root.scrollWidth-root.clientWidth,
       actions:[...root.querySelectorAll('.port-result-actions button')].map(x=>{const r=x.getBoundingClientRect();return {y:r.top,b:r.bottom,h:r.height}})};
   });
   assert(geometry.overflow<=2);
   assert(geometry.actions.every(x=>x.y>=-2&&x.b<=height+2&&(!mobile||x.h>=43.5)),JSON.stringify(geometry));
   assert.equal(await page.locator('[data-action^="export-"]').count(),0);
   await page.screenshot({path:'port-artifacts/result-v1942-'+width+'x'+height+'.png'});
   const details=page.locator('#port-result-details');assert(await details.isHidden());
   await page.locator('[data-action="result-details"]').click();assert(await details.isVisible());
   await page.locator('[data-action="result-details"]').click();assert(await details.isHidden());
   await buttons.nth(0).click();await page.locator('.port-upgrades').waitFor();
   await page.locator('.port-page__foot [data-action="menu"]').click();
   await page.locator('.port-hero').waitFor();
   await page.locator('[data-action="sandbox"]').click();
   await page.waitForFunction(()=>game.scene.isActive('Game')&&game.scene.getScene('Game').player);
   await page.evaluate(()=>game.scene.getScene('Game').finish(false,true));
   await page.locator('.port-result-actions [data-action="next"]').click();
   await page.waitForFunction(()=>game.scene.isActive('Game')&&game.scene.getScene('Game').mode==='sandbox');
   await page.evaluate(()=>game.scene.getScene('Game').finish(false,true));
   await page.locator('.port-result-actions [data-action="menu"]').click();
   await page.locator('.port-hero').waitFor();
   assert.deepEqual(errors,[]);
   console.log('PASS compact result + controls '+width+'x'+height);
   await page.close();
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
