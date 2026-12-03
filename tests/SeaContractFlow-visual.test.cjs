/* Chromium fixture: actual UI and settlement, controlled contract objective.
 * Does not represent an observed combat playtest. */
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs');
const {chromium}=require('playwright-core');
(async()=>{
 const executablePath=['/usr/bin/google-chrome','/usr/bin/google-chrome-stable','/usr/bin/chromium'].find(fs.existsSync);
 if(!executablePath)throw Error('Chromium required');
 const browser=await chromium.launch({headless:true,executablePath,args:['--no-sandbox','--enable-unsafe-swiftshader','--disable-dev-shm-usage']});
 try{
  const page=await browser.newPage({viewport:{width:844,height:390},isMobile:true,hasTouch:true});
  const errors=[];page.on('pageerror',e=>errors.push(String(e)));
  const key='carcaca.mar-de-sangue.v4',rollback='carcaca.mar-de-sangue.restore-rollback.v1';
  await page.goto('http://127.0.0.1:8765/economy-lab.html');
  await page.evaluate(({key,rollback})=>{localStorage.setItem(key,'{"sentinel":"campaign"}');localStorage.setItem(rollback,'{"sentinel":"rollback"}')},{key,rollback});
  await page.goto('http://127.0.0.1:8765/?economyLab=current&economyStage=2&contractFlow=ct001');
  await page.locator('[data-action="contracts"]').waitFor({timeout:60000});
  await page.locator('[data-action="contracts"]').click();
  await page.locator('[data-action="flow-accept"]').click();
  await page.locator('[data-action="flow-depart"]').waitFor();
  const accepted=await page.evaluate(()=>SEA_CONTRACT_FLOW.accepted(SeaProfile.load()).id);
  await page.locator('[data-action="yard:armas"]').first().click();
  await page.locator('[data-action="buy:canhoes"]').click();
  assert.equal(await page.evaluate(()=>SeaProfile.load().levels.canhoes),2);
  await page.locator('[data-action="menu"]').first().click();
  await page.locator('[data-action="contracts"]').click();
  await page.locator('[data-action="flow-depart"]').click();
  await page.waitForFunction(()=>game.scene.isActive('Game')&&game.scene.getScene('Game').contract?.id==='ct001');
  const initial=await page.evaluate(()=>{const s=game.scene.getScene('Game');return {id:s.contract.instanceId,lab:s.contract.lab,phase:s.contract.phase,gold:SeaProfile.load().gold}});
  assert.equal(initial.id,accepted);assert.equal(initial.lab,false);assert.equal(initial.phase,'clue');
  await page.evaluate(()=>{
    const s=game.scene.getScene('Game');
    // Controlled fixture for the final delivery; real record() and finish().
    s.contract.phase='deliver';s.contract.route='free';s.elapsed=120;s.gold=40;
    if(!SEA_CT001.record(s,'free','TEST DELIVERY','TEST FIXTURE'))throw Error('Contract not completed');
    s.finish(true);
  });
  await page.locator('[data-action="export-economy-lab"]').waitFor({timeout:30000});
  const completed=await page.evaluate(()=>{const p=SeaProfile.load(),o=SEA_CONTRACT_FLOW.offer(p);return {status:o.status,gold:p.gold,effects:p.contractProgress.pendingEffects}});
  assert.equal(completed.status,'done');assert(completed.gold>initial.gold);
  assert.equal(completed.effects[0].id,'fx-ct001-demeter-abrigo');
  await page.locator('[data-action="contracts"]').first().click();
  assert.equal(await page.locator('[data-action="flow-accept"]').count(),0);
  await page.locator('[data-action="menu"]').first().click();
  await page.locator('[data-action="sandbox"]').click();
  await page.waitForFunction(()=>game.scene.isActive('Game')&&game.scene.getScene('Game').player&&game.scene.getScene('Game').contractEffects?.length===1);
  const effect=await page.evaluate(()=>game.scene.getScene('Game').contractEffects[0].id);
  assert.equal(effect,'fx-ct001-demeter-abrigo');
  await page.evaluate(()=>game.scene.getScene('Game').finish(false,true));
  await page.locator('[data-action="export-economy-lab"]').waitFor();
  assert.equal(await page.evaluate(()=>SeaProfile.load().contractProgress.pendingEffects.length),0);
  assert.equal(await page.evaluate(k=>localStorage.getItem(k),key),'{"sentinel":"campaign"}');
  assert.equal(await page.evaluate(k=>localStorage.getItem(k),rollback),'{"sentinel":"rollback"}');
  await page.reload();
  await page.locator('[data-action="contracts"]').waitFor({timeout:60000});
  await page.locator('[data-action="contracts"]').click();
  await page.locator('[data-action="flow-accept"]').click();
  await page.locator('[data-action="flow-abandon"]').click();
  assert.equal(await page.evaluate(()=>SEA_CONTRACT_FLOW.offer(SeaProfile.load()).status),'failed');
  assert.equal(await page.locator('[data-action="flow-depart"]').count(),0);
  assert.equal(await page.evaluate(k=>localStorage.getItem(k),key),'{"sentinel":"campaign"}');
  assert.deepEqual(errors,[]);
  console.log('PASS CT-001 flow: accept, yard, departure, controlled delivery, settlement, next effect, expiry, reload and abandonment.');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
