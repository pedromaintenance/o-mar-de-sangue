/* Browser integration: manual JSON export after an actual settlement.
 * Controlled fixture in a fresh browser context, NOT empirical player data.
 */
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs');
const {chromium}=require('playwright-core');
(async()=>{
 const executablePath=['/usr/bin/google-chrome','/usr/bin/google-chrome-stable','/usr/bin/chromium'].find(fs.existsSync);
 if(!executablePath)throw Error('Chromium required');
 const browser=await chromium.launch({headless:true,executablePath,args:['--no-sandbox','--enable-unsafe-swiftshader','--disable-dev-shm-usage']});
 try{
  const page=await browser.newPage({viewport:{width:844,height:390},hasTouch:true,isMobile:true,acceptDownloads:true});
  const errors=[];page.on('pageerror',e=>errors.push(String(e)));
  await page.goto('http://127.0.0.1:8765/?debug=1',{waitUntil:'domcontentloaded'});
  await page.locator('[data-action="mission"]').waitFor({timeout:60000});
  await page.locator('[data-action="mission"]').click();
  await page.waitForFunction(()=>game.scene.isActive('Game')&&game.scene.getScene('Game').player);
  await page.evaluate(()=>{
   const s=game.scene.getScene('Game');
   s.elapsed=120;s.gold=400;
   s.finish(false,true);
  });
  const exportButton=page.locator('[data-action="export-economy"]');
  await exportButton.waitFor({timeout:30000});
  const save=await page.evaluate(()=>localStorage.getItem('carcaca.mar-de-sangue.v4'));
  const downloadPromise=page.waitForEvent('download');
  await exportButton.click();
  const dl=await downloadPromise;
  assert(dl.suggestedFilename().startsWith('mar-de-sangue-economia-'));
  const data=JSON.parse(fs.readFileSync(await dl.path(),'utf8'));
  assert.equal(data.format,'mar-de-sangue-economy-playtest');
  assert.equal(data.mode,'mission');
  assert.equal(data.outcome,'withdrawn');
  assert.equal(data.activeSeconds,120);
  assert.equal(data.economy.loot,400);
  assert.equal(data.economy.credited,75);
  assert.equal(data.economy.gross,300);
  assert.equal(data.economy.campaignCost,225);
  assert.equal(data.economy.simulated,null);
  assert.equal(data.laboratory,false);
  assert.equal(data.bank,undefined);
  assert.equal(data.profile,undefined);
  assert.equal(await page.evaluate(()=>localStorage.getItem('carcaca.mar-de-sangue.v4')),save);
  assert.deepEqual(errors,[]);
  console.log('PASS economy export: 400 gold, withdrawal 75%, campaign 25%, 75 credited, unchanged save on export');
  await page.close();
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
