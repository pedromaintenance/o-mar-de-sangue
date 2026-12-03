/* Chromium integration: planned link, actual settlement/export, import and duplicate.
 * Controlled withdrawal fixture, not a human playtest. */
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs');
const {chromium}=require('playwright-core');
(async()=>{
 const executablePath=['/usr/bin/google-chrome','/usr/bin/google-chrome-stable','/usr/bin/chromium'].find(fs.existsSync);
 if(!executablePath)throw Error('Chromium required');
 const browser=await chromium.launch({headless:true,executablePath,args:['--no-sandbox','--enable-unsafe-swiftshader','--disable-dev-shm-usage']});
 try{
  const ctx=await browser.newContext({viewport:{width:844,height:390},isMobile:true,hasTouch:true,acceptDownloads:true});
  const dashboard=await ctx.newPage(),errors=[];
  dashboard.on('pageerror',e=>errors.push(String(e)));
  await dashboard.goto('http://127.0.0.1:8765/ct001-playtests.html');
  assert.equal(await dashboard.locator('#protocol tr').count(),27);
  assert.match(await dashboard.locator('#coverage').textContent(),/0\/27/);
  const key='carcaca.mar-de-sangue.v4';
  await dashboard.evaluate(key=>localStorage.setItem(key,'{"sentinel":"campaign"}'),key);
  const popup=dashboard.waitForEvent('popup');
  await dashboard.locator('#protocol a').first().click();
  const gamePage=await popup;gamePage.on('pageerror',e=>errors.push(String(e)));
  await gamePage.locator('[data-action="sandbox"]').waitFor({timeout:60000});
  await gamePage.locator('[data-action="sandbox"]').click();
  await gamePage.waitForFunction(()=>game.scene.isActive('Game')&&game.scene.getScene('Game').contract?.id==='ct001');
  const config=await gamePage.evaluate(()=>game.scene.getScene('Game').ct001LabConfig);
  assert.equal(config.trialId,'M2-S20261110-free');
  assert.equal(config.intendedRoute,'free');
  await gamePage.evaluate(()=>{const s=game.scene.getScene('Game');s.elapsed=40;s.finish(false,true)});
  const button=gamePage.locator('[data-action="export-ct001"]');
  await button.waitFor({timeout:30000});
  async function download(){
   const p=gamePage.waitForEvent('download');await button.click();
   const d=await p;return fs.readFileSync(await d.path());
  }
  const a=await download(),b=await download();
  const payload=JSON.parse(a);
  assert.equal(payload.trialId,'M2-S20261110-free');
  assert.equal(payload.intendedRoute,'free');assert.equal(payload.route,null);
  assert.equal(payload.result.withdrawn,true);assert.equal(payload.release,'v130');
  assert.equal(a.toString(),b.toString());
  assert.equal(await gamePage.evaluate(k=>localStorage.getItem(k),key),'{"sentinel":"campaign"}');
  await dashboard.locator('#files').setInputFiles([{name:'first.json',mimeType:'application/json',buffer:a},{name:'duplicate.json',mimeType:'application/json',buffer:b}]);
  await dashboard.waitForFunction(()=>document.getElementById('coverage').textContent.startsWith('1/27'));
  assert.match(await dashboard.locator('#status').textContent(),/1 importados; 1 repetidos/);
  assert.equal(await dashboard.locator('#total').textContent(),'1');
  assert.match(await dashboard.locator('#protocol tr').first().textContent(),/1 \/ 0/);
  assert.deepEqual(errors,[]);
  await ctx.close();
  console.log('PASS CT-001 protocol Chromium: planned link, repeated export identity, coverage and campaign bytes.');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
