/* Real CSS pixel dimensions and lifecycle in Chromium, not just canvas text. */
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {chromium}=require('playwright-core');
(async()=>{
 const executablePath=['/usr/bin/google-chrome','/usr/bin/google-chrome-stable','/usr/bin/chromium'].find(fs.existsSync);
 if(!executablePath)throw Error('Chromium required');
 const browser=await chromium.launch({headless:true,executablePath,args:['--no-sandbox','--enable-unsafe-swiftshader','--disable-dev-shm-usage']});
 fs.mkdirSync('port-artifacts',{recursive:true});
 try{
  for(const size of [{width:844,height:390},{width:667,height:375}]){
   const page=await browser.newPage({viewport:size,isMobile:true,hasTouch:true,deviceScaleFactor:1,
    userAgent:'Mozilla/5.0 (Linux; Android 14; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Mobile Safari/537.36'});
   const errors=[];page.on('pageerror',e=>errors.push(String(e)));
   await page.goto('http://127.0.0.1:8765/',{waitUntil:'domcontentloaded'});
   await page.locator('[data-action="settings"]').waitFor({timeout:60000});
   const save=await page.evaluate(()=>localStorage.getItem('carcaca.mar-de-sangue.v4'));
   await page.locator('[data-action="settings"]').click();
   const pref=page.locator('[data-action="hull-size"]');
   assert.equal(await pref.getAttribute('aria-pressed'),'false');
   await pref.click();assert.equal(await pref.getAttribute('aria-pressed'),'true');
   assert.equal(await page.evaluate(()=>localStorage.getItem('carcaca.mar-de-sangue.v4')),save);
   await page.locator('[data-action="settings-back"]').first().click();
   await page.locator('[data-action="mission"]').click();
   const hud=page.locator('#sea-hull-hud');
   await hud.waitFor({state:'visible',timeout:30000});
   const state=await page.evaluate(()=>{
    const s=game.scene.getScene('Game');
    s.shipHP=128;s.maxShipHP=170;s.updateHUD();
    const h=document.getElementById('sea-hull-hud');
    const r=h.getBoundingClientRect(),c=s.game.canvas.getBoundingClientRect();
    const value=h.querySelector('.sea-hull-hud__value');
    return {text:value.textContent,font:parseFloat(getComputedStyle(value).fontSize),
     pointer:getComputedStyle(h).pointerEvents,visible:s.hud.visible,
     rect:{left:r.left,top:r.top,right:r.right,bottom:r.bottom},
     canvas:{left:c.left,top:c.top,right:c.right,bottom:c.bottom},
     tone:h.dataset.tone};
   });
   assert.equal(state.text,'128 / 170');
   assert.equal(state.font,24,'CSS pixels must not shrink with canvas');
   assert.equal(state.pointer,'none');
   assert.equal(state.visible,false,'No duplicate canvas hull text');
   assert(state.rect.left>=state.canvas.left-1&&state.rect.right<=state.canvas.right+1);
   assert(state.rect.top>=state.canvas.top&&state.rect.bottom<=state.canvas.bottom);
   assert.equal(state.tone,'normal');
   await page.evaluate(()=>{const s=game.scene.getScene('Game');s.shipHP=30;s.updateHUD()});
   assert.equal(await hud.getAttribute('data-tone'),'critical');
   assert.equal(await hud.locator('.sea-hull-hud__value').textContent(),'30 / 170');
   await page.screenshot({path:path.join('port-artifacts','v123-hull-'+size.width+'.png')});
   await page.evaluate(()=>game.scene.getScene('Game').toggleCaptainMenu());
   await hud.waitFor({state:'hidden'});
   await page.evaluate(()=>game.scene.getScene('Game').toggleCaptainMenu());
   await hud.waitFor({state:'visible'});
   await page.evaluate(()=>SEA_ATLAS.toggle(game.scene.getScene('Game')));
   await hud.waitFor({state:'hidden'});
   await page.evaluate(()=>SEA_ATLAS.close(game.scene.getScene('Game')));
   await hud.waitFor({state:'visible'});
   await page.evaluate(()=>{const s=game.scene.getScene('Game');s.scene.start('SeaPort',{page:'menu'})});
   await hud.waitFor({state:'detached'});
   await page.locator('[data-action="settings"]').waitFor();
   await page.locator('[data-action="settings"]').click();
   assert.equal(await pref.getAttribute('aria-pressed'),'true');
   await pref.click();assert.equal(await pref.getAttribute('aria-pressed'),'false');
   await page.locator('[data-action="settings-back"]').first().click();
   await page.locator('[data-action="mission"]').click();
   await hud.waitFor({state:'visible'});
   assert.equal(await hud.locator('.sea-hull-hud__value').evaluate(e=>parseFloat(getComputedStyle(e).fontSize)),20);
   await page.setViewportSize({width:size.height,height:size.width});
   await hud.waitFor({state:'hidden'});
   await page.setViewportSize(size);
   await hud.waitFor({state:'visible'});
   assert.deepEqual(errors,[]);
   console.log('PASS hull HUD '+size.width+'x'+size.height,state);
   await page.close();
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
