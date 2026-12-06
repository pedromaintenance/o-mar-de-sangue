/* v134 — controlled Chromium fixture; not a human playtest. */
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs');
const {chromium}=require('playwright-core');
(async()=>{
 const executablePath=['/usr/bin/google-chrome','/usr/bin/google-chrome-stable','/usr/bin/chromium'].find(fs.existsSync);
 if(!executablePath)throw Error('Chromium required');
 const browser=await chromium.launch({headless:true,executablePath,args:['--no-sandbox','--enable-unsafe-swiftshader','--disable-dev-shm-usage']});
 try{
  const page=await browser.newPage({viewport:{width:1280,height:720},acceptDownloads:true});
  const errors=[];page.on('pageerror',e=>errors.push(String(e)));
  const key='carcaca.mar-de-sangue.v4';
  await page.goto('http://127.0.0.1:8765/economy-lab.html');
  await page.evaluate(k=>localStorage.setItem(k,'{"sentinel":"repair"}'),key);
  await page.goto('http://127.0.0.1:8765/?economyLab=current&economyVisual=legacy&economyStage=2&damageLab=1&arsenalLab=1&repairLab=1');
  const start=page.locator('[data-action="sandbox"]');await start.waitFor({timeout:60000});assert.match(await start.innerText(),/TESTAR REPAROS/);await start.click();
  await page.waitForFunction(()=>game.scene.isActive('Game')&&game.scene.getScene('Game').repairActionText);
  await page.evaluate(()=>{
   const s=game.scene.getScene('Game');s.navalDamage.sails=30;s.navalDamage.rudder=60;
   // Remove hazards from this controlled fixture, not from the game.
   for(const e of s.enemies){e.ship?.destroy();e.wake?.destroy();e.bar?.destroy();e.label?.destroy();}s.enemies=[];
   for(const p of s.shots)p.object?.destroy();s.shots=[];
   s.nextSpawnTime=1e9;s.waveClock=0;
   s.updateHUD();
  });
  await page.keyboard.press('g');await page.waitForFunction(()=>game.scene.getScene('Game').repairLab.selected==='rudder');
  await page.keyboard.press('h');await page.waitForFunction(()=>game.scene.getScene('Game').repairLab.active?.part==='rudder');
  const interrupted=await page.evaluate(()=>{
   const s=game.scene.getScene('Game');const fire=s.fire('port');
   s.elapsed=Math.max(4,s.elapsed);s.lastImpact=-100000;
   const hit=s.damageShip(1,s.player.x,s.player.y,'cannon');
   return {fire,hit,kits:s.repairLab.kits,active:s.repairLab.active,interruptions:s.repairLab.stats.interrupted,rudder:s.navalDamage.rudder};
  });
  assert.equal(interrupted.fire,false);assert.equal(interrupted.hit,true);assert.equal(interrupted.active,null);assert.equal(interrupted.kits,2);assert.equal(interrupted.interruptions,1);assert.equal(interrupted.rudder,60);
  const pointer=await page.evaluate(()=>{const s=game.scene.getScene('Game'),h=s.repairActionHitbox;return s.handleCaptainPointer(h.x,h.y)});
  assert.equal(pointer,true);await page.waitForFunction(()=>!!game.scene.getScene('Game').repairLab.active);
  await page.keyboard.press('p');await page.waitForFunction(()=>game.scene.getScene('Game').pausedByCaptain);
  const paused=()=>page.evaluate(()=>game.scene.getScene('Game').repairLab.active?.elapsed);
  const before=await paused();await page.waitForTimeout(250);assert.equal(await paused(),before);
  await page.keyboard.press('p');await page.waitForFunction(()=>!game.scene.getScene('Game').pausedByCaptain);
  // Advance via the real game update; no manual completion or direct integrity assignment.
  await page.waitForFunction(()=>game.scene.getScene('Game').repairLab.stats.completed===1,{},{timeout:20000});
  const completed=await page.evaluate(()=>{const s=game.scene.getScene('Game');return {kits:s.repairLab.kits,rudder:s.navalDamage.rudder,restored:s.repairLab.stats.restored,active:s.repairLab.active}});
  assert.equal(completed.kits,1);assert.equal(completed.rudder,85);assert.equal(completed.restored,25);assert.equal(completed.active,null);
  const pad=await page.evaluate(()=>{
   const s=game.scene.getScene('Game'),poll=SEA_GAMEPAD.poll;
   try{SEA_GAMEPAD.poll=()=>({...poll.call(SEA_GAMEPAD),just:{14:true}});s.update(s.time.now,16);return s.repairLab.selected;}finally{SEA_GAMEPAD.poll=poll;}
  });
  assert.equal(pad,'port');
  fs.mkdirSync('port-artifacts',{recursive:true});await page.screenshot({path:'port-artifacts/repair-v134.png'});
  await page.evaluate(()=>game.scene.getScene('Game').finish(false,true));
  const button=page.locator('[data-action="export-economy-lab"]');await button.waitFor({timeout:30000});
  assert.match(await button.innerText(),/EXPORTAR TESTE DE REPAROS/);
  const download=page.waitForEvent('download');await button.click();const dl=await download;
  assert.match(dl.suggestedFilename(),/^reparos-lab-/);
  const report=JSON.parse(fs.readFileSync(await dl.path(),'utf8'));
  assert.equal(report.format,'mar-de-sangue-repair-lab');assert.equal(report.campaignCredit,0);
  assert.equal(report.repairs.kits,1);assert.equal(report.repairs.stats.completed,1);assert.equal(report.repairs.stats.interrupted,1);
  assert.equal(await page.evaluate(k=>localStorage.getItem(k),key),'{"sentinel":"repair"}');
  assert.deepEqual(errors,[]);
  console.log('PASS Chromium Repair: keyboard, pointer router, synthetic Xbox, fire guard, damage, pause, active completion and isolated export');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
