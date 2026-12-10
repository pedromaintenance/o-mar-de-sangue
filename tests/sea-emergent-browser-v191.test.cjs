'use strict';
// Real Phaser + Chromium; accelerate voyage time deterministically to exercise
// the actual scene methods, not a second implementation of event rules.
const assert=require('node:assert/strict'),fs=require('node:fs');
const {chromium}=require('playwright-core');
(async()=>{
 const bin=['/usr/bin/google-chrome','/usr/bin/google-chrome-stable','/usr/bin/chromium'].find(f=>fs.existsSync(f));
 if(!bin)throw Error('Chromium indisponível');
 fs.mkdirSync('port-artifacts',{recursive:true});
 const browser=await chromium.launch({headless:true,executablePath:bin,args:['--no-sandbox','--enable-unsafe-swiftshader','--disable-dev-shm-usage']});
 try{
 for(const [name,width,height,mobile] of [['desktop',1280,720,false],['mobile-landscape',844,390,true]]){
  const page=await browser.newPage({viewport:{width,height},isMobile:mobile,hasTouch:mobile,deviceScaleFactor:1});
  const errors=[];page.on('pageerror',e=>errors.push(String(e)));
  await page.goto('http://127.0.0.1:8765/',{waitUntil:'domcontentloaded'});
  await page.locator('[data-action="sandbox"]').waitFor({timeout:40000});
  await page.locator('[data-action="sandbox"]').click();
  await page.waitForFunction(()=>game.scene.isActive('Game')&&!!game.scene.getScene('Game').rescueState,null,{timeout:30000});
  const spawn=await page.evaluate(()=>{
   const s=game.scene.getScene('Game');s.pausedByCaptain=true;
   // Suspend autonomous simulation while exercising real event functions.
   s.enemies.forEach(e=>{if(!e.dead){e.dead=true;for(const o of [e.ship,e.wake,e.bar,e.label])o?.destroy();}});
   s.player.setPosition(s.W/2,s.H/2);s.playerVelocity.x=s.playerVelocity.y=0;
   s.islands=[];s.elapsed=45;s.pausedByCaptain=false;s.updateSeaRescue(.05);s.pausedByCaptain=true;s.updateHUD();
   const a=s.rescueState.active;
   if(s.emergentFxKind!=='rescue'||!s.emergentFx?.active)throw Error('Lanterna SOS ausente');
   return {active:!!a,marker:!!s.rescueMarker,visible:s.rescueReadout.visible,text:s.rescueReadout.text};
  });
  assert(spawn.active&&spawn.marker&&spawn.visible&&spawn.text.includes('SOS'),name+': rescue spawn '+JSON.stringify(spawn));
  await page.screenshot({path:'port-artifacts/v194-'+name+'-rescue.png'});
  // Measure rendered frames with the event visible and simulation paused.
  // This is an indicative headless sample, not a hardware FPS acceptance gate.
  const renderSample=await page.evaluate(()=>new Promise(resolve=>{
    const s=game.scene.getScene('Game'),start=performance.now();let frames=0;
    const tick=now=>{frames++;if(now-start<1100)requestAnimationFrame(tick);
      else resolve({frames,ms:Math.round(now-start),fxObjects:s.emergentFx?.active?1:0});};
    requestAnimationFrame(tick);
  }));
  assert(renderSample.frames>0&&renderSample.fxObjects===1,name+': event render sample');
  console.log('v194 render sample (paused, headless):',name,JSON.stringify(renderSample));
  const result=await page.evaluate(()=>{
   const s=game.scene.getScene('Game'),a=s.rescueState.active;s.player.setPosition(a.x,a.y);
   s.playerVelocity.x=s.playerVelocity.y=0;s.impulseRemaining=0;
   s.updateSeaRescue(.05);const paused=a.hold===0;
   s.pausedByCaptain=false;for(let i=0;i<60;i++)s.updateSeaRescue(.05);
   const rescued=s.rescueState.rescued,gold=s.rescueState.gold;
   const modal=s.islandDocked&&s.islandSelected.kind==='rescueDilemma'&&s.islandOptions.length===4;
   if(!modal)throw Error('Dilema não abriu');
   if(s.emergentFx||s.rescueMarker)throw Error('Marcador de SOS não removido');
   const priorReputation=s.alignment.sobreviventes;SEA_ISLANDS.select(s);
   if(s.islandDocked||s.alignment.sobreviventes!==Math.min(100,priorReputation+5)||s.rescueState.gold!==gold)throw Error('Decisão não aplicada');
   s.elapsed=100;s.updateSeaHorror();const h=s.horrorState.active;
   if(!h){s.pausedByCaptain=true;return {paused,rescued,gold,spawn:false};}
   s.elapsed=105;s.updateSeaRescue(.05);const exclusive=!s.rescueState.active;
   s.player.setPosition(h.enemy.x,h.enemy.y);s.updateSeaHorror();s.updateHUD();
   const warning=s.rescueReadout.text.includes('PULSO')&&s.emergentFxKind==='pulse'&&s.emergentFx?.active;
   s.elapsed=107;const before=s.curse;s.updateSeaHorror();const curse=s.curse-before;
   if(s.emergentFxKind!=='horror')throw Error('Anel de pulso não removido');
   s.pausedByCaptain=true;s.updateHUD();return {paused,rescued,gold,spawn:true,exclusive,warning,curse};
  });
  assert.deepEqual(result,{paused:true,rescued:1,gold:120,spawn:true,exclusive:true,warning:true,curse:10},name);
  await page.screenshot({path:'port-artifacts/v191-'+name+'-horror.png'});
  const expected=await page.evaluate(()=>{
   const s=game.scene.getScene('Game'),e=s.horrorState.active.enemy;
   s.pausedByCaptain=false;e.featDirectKill=true;e.hp=0;s.sinkEnemy(e);
   if(s.horrorState.gold!==160||s.emergentFx)throw Error('Recompensa ou limpeza do horror incorreta');
   // Expire the second horror in the real scene without a kill or extra reward.
   s.elapsed=s.horrorState.nextAt;s.updateSeaHorror();
   const second=s.horrorState.active;
   if(!second||second.type!=='afogados')throw Error('Segundo eco não apareceu');
   const kills=s.kills;
   s.elapsed=second.expires;s.updateSeaHorror();
   if(s.horrorState.active||s.emergentFx||!second.enemy.dead||s.horrorState.missed!==1||s.horrorState.gold!==160||s.kills!==kills)
     throw Error('Expiração do segundo eco incorreta');
   // Start the second distress call, then leave without completing it.
   s.updateSeaRescue(.05);
   if(!s.rescueState.active)throw Error('Segundo SOS não apareceu');
   // Drop normal loot but do not collect it; inspect actual settlement.
   const total=s.gold+(s.surveyGold||0)+(s.combatFeats?.gold||0)+280;
   const bank=SeaProfile.load().gold,cofre=s.profile.levels.cofre;
   s.finish(false,true);return {bank,reward:Math.floor(total*.75*(1+cofre*.15))};
  });
  await page.locator('.port-page--result').waitFor({timeout:20000});
  const report=await page.evaluate(()=>game.scene.getScene('SeaPort').report);
  assert.equal(report.rescueGold,120);assert.equal(report.horrorGold,160);assert.equal(report.reward,expected.reward);
  assert.equal(report.rescueMissed,1);assert.equal(report.horrorMissed,1);
  assert.deepEqual(report.rescueChronicle.map(e=>e.result),['rescued','missed']);
  assert.equal(report.rescueChronicle[0].decision,'rescue_welcome');
  assert.equal(report.rescueChronicle[0].decisionStatus,'completed');
  assert((await page.locator('.port-page--result').textContent()).includes('ACOLHIDOS'));
  assert.deepEqual(report.horrorChronicle.map(e=>e.result),['defeated','lost']);
  assert.equal(await page.evaluate(()=>SeaProfile.load().gold),expected.bank+expected.reward);
  assert.deepEqual(errors,[]);await page.screenshot({path:'port-artifacts/v191-'+name+'-result.png'});await page.close();
  console.log('PASS v191 real-scene emergent events:',name);
 }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
