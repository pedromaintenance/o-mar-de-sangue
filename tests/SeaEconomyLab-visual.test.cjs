/* Chromium: a real voyage/yard flow, separate from empirical player data. */
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs');
const {chromium}=require('playwright-core');
(async()=>{
 const executablePath=['/usr/bin/google-chrome','/usr/bin/google-chrome-stable','/usr/bin/chromium'].find(fs.existsSync);
 if(!executablePath)throw Error('Chromium required');
 const browser=await chromium.launch({headless:true,executablePath,args:['--no-sandbox','--enable-unsafe-swiftshader','--disable-dev-shm-usage']});
 try{
  const page=await browser.newPage({viewport:{width:844,height:390},isMobile:true,hasTouch:true,acceptDownloads:true});
  const errors=[];page.on('pageerror',e=>errors.push(String(e)));
  const key='carcaca.mar-de-sangue.v4',rollback='carcaca.mar-de-sangue.restore-rollback.v1';
  await page.goto('http://127.0.0.1:8765/economy-lab.html');
  await page.evaluate(({key,rollback})=>{localStorage.setItem(key,'{"sentinel":"campaign"}');localStorage.setItem(rollback,'{"sentinel":"rollback"}')},{key,rollback});
  await page.locator('input[value="moderate"]').check();
  await page.locator('input[value="disciplines"]').check();
  await page.locator('input[name="economyStage"][value="25"]').check();
  await page.locator('button[type="submit"]').click();
  await page.locator('[data-action="yard:armas"]').waitFor({timeout:60000});
  const initial=await page.evaluate(()=>({p:SeaProfile.load(),visual:SEA_PLAYER_SHIP.stage(SeaProfile.load().levels)}));
  assert.equal(initial.p.gold,150000);assert.equal(initial.p.mission,25);assert.equal(initial.visual,12);
  await page.locator('[data-action="yard:armas"]').first().click();
  await page.locator('[data-action="buy:canhoes"]').click();
  assert.equal(await page.evaluate(()=>SeaProfile.load().levels.canhoes),11);
  await page.locator('[data-action="menu"]').first().click();
  await page.locator('[data-action="mission"]').click();
  await page.waitForFunction(()=>game.scene.isActive('Game')&&game.scene.getScene('Game').player);
  await page.evaluate(()=>{const s=game.scene.getScene('Game');s.elapsed=120;s.gold=400;s.finish(false,true)});
  const exportButton=page.locator('[data-action="export-economy-lab"]');
  await exportButton.waitFor({timeout:30000});
  const download=page.waitForEvent('download');await exportButton.click();
  const report=JSON.parse(fs.readFileSync(await (await download).path(),'utf8'));
  assert.equal(report.format,'mar-de-sangue-economy-lab');assert.equal(report.campaignCredit,0);
  assert.equal(report.experimentalCredit,187);assert.equal(report.config.curve,'moderate');
  assert.equal(report.levels.canhoes,11);
  assert.equal(await page.evaluate(k=>localStorage.getItem(k),key),'{"sentinel":"campaign"}');
  assert.equal(await page.evaluate(k=>localStorage.getItem(k),rollback),'{"sentinel":"rollback"}');
  await page.reload();
  await page.locator('[data-action="mission"]').waitFor({timeout:60000});
  assert.equal(await page.evaluate(()=>SeaProfile.load().gold),150000);
  assert.equal(await page.evaluate(()=>SeaProfile.load().levels.canhoes),10);
  await page.locator('[data-action="economy-exit"]').click();
  await page.waitForURL('**/economy-lab.html');
  assert.equal(await page.evaluate(k=>localStorage.getItem(k),key),'{"sentinel":"campaign"}');
  assert.deepEqual(errors,[]);
  console.log('PASS economy laboratory Chromium: actual purchase, voyage, export, reload, exit and campaign isolation.');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
