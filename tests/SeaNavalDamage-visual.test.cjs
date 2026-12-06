/* Controlled Chromium fixture; not a human playtest. */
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
  await page.evaluate(k=>localStorage.setItem(k,'{"sentinel":"campaign"}'),key);
  await page.goto('http://127.0.0.1:8765/?economyLab=current&economyVisual=legacy&economyStage=2&damageLab=1');
  const start=page.locator('[data-action="sandbox"]');
  await start.waitFor({timeout:60000});assert.match(await start.innerText(),/TESTAR AVARIAS/);await start.click();
  await page.waitForFunction(()=>game.scene.isActive('Game')&&game.scene.getScene('Game').player);
  const result=await page.evaluate(()=>{
    const s=game.scene.getScene('Game'),m=SEA_NAVAL_DAMAGE;
    if(!s.navalDamage)throw Error('Lab not active');
    const enemy=s.enemies.find(e=>e.navalDamage&&!e.dead)||s.spawnEnemy('fragata',600);
    if(!enemy?.navalDamage)throw Error('No eligible foe');
    const islands=s.islands,enemies=s.enemies,shots=s.shots;
    s.islands=[];s.enemies=[enemy];s.shots=[];
    try{
      enemy.heading=0;
      const hp=enemy.hp,damage=Math.min(18,Math.floor(hp/2));
      s.makeShot(enemy.x,enemy.y-enemy.radius-20,0,800,true,damage,1);
      s.updateShots(.05);
      const enemyResult={hull:hp-enemy.hp,expected:damage,velas:enemy.navalDamage.sails,leme:enemy.navalDamage.rudder};
      s.enemies=[];s.player.rotation=0;s.elapsed=Math.max(4,s.elapsed);s.lastImpact=-100000;
      const before=s.shipHP;
      s.makeShot(s.player.x+s.hullRadius+20,s.player.y,-800,0,false,18,1,true);
      s.updateShots(.05);
      const playerResult={hull:before-s.shipHP,port:s.navalDamage.port,starboard:s.navalDamage.starboard};
      s.navalDamage.port=0;s.lastPortShot=s.lastStarboardShot=-100000;
      const disabled=s.fire('port'),working=s.fire('starboard');
      for(const p of s.shots)p.object?.destroy();
      s.shots=[];
      s.updateHUD();
      return {enemyResult,playerResult,disabled,working,hud:s.hudConditions.text};
    }finally{s.islands=islands;s.enemies=enemies;s.shots=shots;}
  });
  assert.equal(result.enemyResult.hull,result.enemyResult.expected);
  assert(result.enemyResult.velas<100);assert.equal(result.enemyResult.leme,100);
  assert(result.playerResult.hull>0);assert.equal(result.playerResult.port,100);assert(result.playerResult.starboard<100);
  assert.equal(result.disabled,false);assert.equal(result.working,true);assert.match(result.hud,/AVARIAS/);
  fs.mkdirSync('port-artifacts',{recursive:true});await page.screenshot({path:'port-artifacts/naval-damage-v132.png'});
  await page.evaluate(()=>game.scene.getScene('Game').finish(false,true));
  const exportButton=page.locator('[data-action="export-economy-lab"]');await exportButton.waitFor({timeout:30000});
  const download=page.waitForEvent('download');await exportButton.click();const dl=await download;
  assert.match(dl.suggestedFilename(),/^avarias-lab-/);
  const report=JSON.parse(fs.readFileSync(await dl.path(),'utf8'));
  assert.equal(report.format,'mar-de-sangue-damage-lab');assert.equal(report.campaignCredit,0);assert.equal(report.components.port,0);
  assert.equal(await page.evaluate(k=>localStorage.getItem(k),key),'{"sentinel":"campaign"}');
  assert.deepEqual(errors,[]);
  console.log('PASS Chromium damage lab: real shots, side disable, HUD, export and save isolation');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
