/* Chromium fixture: verify production spawn geometry at M2 and M25.
 * No player combat, economic measurement or physical device claim. */
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs');
const {chromium}=require('playwright-core');
(async()=>{
 const executablePath=['/usr/bin/google-chrome','/usr/bin/google-chrome-stable','/usr/bin/chromium'].find(fs.existsSync);
 if(!executablePath)throw Error('Chromium required');
 const browser=await chromium.launch({headless:true,executablePath,args:['--no-sandbox','--enable-unsafe-swiftshader','--disable-dev-shm-usage']});
 try{
  for(const stage of [2,25]){
   const page=await browser.newPage({viewport:{width:844,height:390},isMobile:true,hasTouch:true});
   const errors=[];page.on('pageerror',e=>errors.push(String(e)));
   await page.goto('http://127.0.0.1:8765/?contractLab=ct001&ct001Stage='+stage+'&ct001Seed=20261110',{waitUntil:'domcontentloaded'});
   await page.locator('[data-action="sandbox"]').waitFor({timeout:60000});
   await page.locator('[data-action="sandbox"]').click();
   await page.waitForFunction(()=>game.scene.isActive('Game')&&game.scene.getScene('Game').contract?.id==='ct001');
   const result=await page.evaluate(()=>{
     const s=game.scene.getScene('Game'),c=s.contract;
     let ok=false;
     for(let i=0;i<8&&!ok;i++)ok=SEA_CT001.launch(s);
     if(!ok)throw Error('Failed to assemble convoy');
     const t=s.enemies.find(e=>e.id===c.targetEnemyId);
     const guards=s.enemies.filter(e=>!e.dead&&e.ct001Escort);
     const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
     const vessels=[t,...guards];
     const before={stage:c.activeMainMission,guards:guards.length,ids:c.escortIds.length,
       allInRing:guards.every(e=>distance(e,t)>=214&&distance(e,t)<=476),
       noOverlap:vessels.every((e,i)=>vessels.slice(i+1).every(f=>distance(e,f)>=e.radius+f.radius+23)),
       clear:vessels.every(e=>s.islands.every(isl=>distance(e,isl)>=e.radius+isl.radius+43)),
       allHostile:guards.every(e=>!e.neutral),window:c.initialWindow};
     // Controlled endpoint fixture: no hidden earlier expiry.
     t.x=c.exitX;t.y=c.exitY;s.elapsed=c.escapeAt-1;SEA_CT001.update(s);
     before.earlyFailure=c.failed;return before;
   });
   assert.equal(result.stage,stage);
   assert.equal(result.guards,stage===2?2:4);assert.equal(result.ids,result.guards);
   assert(result.allInRing&&result.noOverlap&&result.clear&&result.allHostile);
   assert(result.window>=95&&result.window<=320);
   assert.equal(result.earlyFailure,false);
   assert.deepEqual(errors,[]);
   console.log('PASS real CT-001 spawn M'+stage, result);
   await page.close();
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
