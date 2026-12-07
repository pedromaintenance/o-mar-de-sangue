/* v135 — controlled Chromium fixture, not a human playtest. */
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
  await page.evaluate(k=>localStorage.setItem(k,'{"sentinel":"prize"}'),key);
  await page.goto('http://127.0.0.1:8765/?economyLab=current&economyVisual=legacy&economyStage=2&damageLab=1&arsenalLab=1&repairLab=1&prizeLab=1');
  const start=page.locator('[data-action="sandbox"]');await start.waitFor({timeout:60000});assert.match(await start.innerText(),/TESTAR PRESAS/);await start.click();
  await page.waitForFunction(()=>game.scene.isActive('Game')&&!!game.scene.getScene('Game').prizeTexts);
  const result=await page.evaluate(()=>{
   const s=game.scene.getScene('Game');
   // Fixture: isolated target and controlled projectile trajectories, not natural play.
   for(const e of s.enemies){e.ship?.destroy();e.wake?.destroy();e.bar?.destroy();e.label?.destroy();}s.enemies=[];
   for(const p of s.shots)p.object?.destroy();s.shots=[];s.islands=[];s.nextSpawnTime=1e9;
   // Isolate capture payout from unrelated map treasure pickups (v142 transient gold failure).
   for(const t of s.treasures){if(!t.taken)t.coin?.destroy();}s.treasures=[];
   const e=s.spawnEnemy('corsario',400);if(!e?.navalDamage)throw Error('Target unavailable');
   e.heading=0;e.hp=e.maxhp; e.neutral=false;
   function hit(ammo,dx,dy){const r=e.radius+40,x=e.x+dx*r,y=e.y+dy*r;
    s.makeShot(x,y,-dx*r*20,-dy*r*20,true,e.maxhp*.18,1,false,ammo);s.updateShots(.05);}
   for(let i=0;i<3;i++)hit('chain',0,-1);
   for(let i=0;i<3;i++){hit('scatter',-1,0);hit('scatter',1,0);}
   const before={surrendered:e.prizeSurrendered,hull:e.hp/e.maxhp*100,gold:s.gold,kills:s.kills};
   s.player.x=e.x+e.radius+s.hullRadius+40;s.player.y=e.y;s.playerVelocity.x=s.playerVelocity.y=0;e.vx=e.vy=0;
   const boarded=SEA_ISLANDS.tryDock(s);
   return {...before,boarded,dead:e.dead,captured:e.captured,afterGold:s.gold,afterKills:s.kills,pending:s.prizeLab.pending,alignment:s.alignment.sobreviventes};
  });
  assert(result.surrendered);assert(Math.abs(result.hull-52)<1e-7);assert(result.boarded&&result.dead&&result.captured);assert.equal(result.gold,result.afterGold);assert.equal(result.kills,result.afterKills);assert(result.pending.captives);
  await page.keyboard.press('j');await page.waitForFunction(()=>game.scene.getScene('Game').prizeLab.selected==='free');
  await page.keyboard.press('k');await page.waitForFunction(()=>!game.scene.getScene('Game').prizeLab.pending);
  const decided=await page.evaluate(()=>{const s=game.scene.getScene('Game');return {gold:s.gold,alignment:s.alignment.sobreviventes,stats:s.prizeLab.stats}});
  assert.equal(decided.gold,result.gold);assert.equal(decided.alignment,Math.min(100,result.alignment+6));assert.equal(decided.stats.freed,1);assert.equal(decided.stats.captured,1);
  fs.mkdirSync('port-artifacts',{recursive:true});await page.screenshot({path:'port-artifacts/prize-v135.png'});
  await page.evaluate(()=>game.scene.getScene('Game').finish(false,true));
  const button=page.locator('[data-action="export-economy-lab"]');await button.waitFor({timeout:30000});
  assert.match(await button.innerText(),/EXPORTAR TESTE DE PRESAS/);
  const download=page.waitForEvent('download');await button.click();const dl=await download;
  assert.match(dl.suggestedFilename(),/^presas-lab-/);
  const report=JSON.parse(fs.readFileSync(await dl.path(),'utf8'));
  assert.equal(report.format,'mar-de-sangue-prize-lab');assert.equal(report.campaignCredit,0);
  assert.equal(report.prizes.stats.captured,1);assert.equal(report.prizes.stats.freed,1);assert.equal(report.prizes.history[0].route,'free');
  assert.equal(await page.evaluate(k=>localStorage.getItem(k),key),'{"sentinel":"prize"}');
  assert.deepEqual(errors,[]);
  console.log('PASS Chromium Prize: controlled actual shots, surrender, approach router, political choice, no duplicate loot and isolated export');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
