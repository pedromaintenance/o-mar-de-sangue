/* v133 — Chromium controlled fixture, not human gameplay. */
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
  await page.evaluate(k=>localStorage.setItem(k,'{"sentinel":"arsenal"}'),key);
  await page.goto('http://127.0.0.1:8765/?economyLab=current&economyVisual=legacy&economyStage=2&damageLab=1&arsenalLab=1');
  const start=page.locator('[data-action="sandbox"]');await start.waitFor({timeout:60000});assert.match(await start.innerText(),/TESTAR ARSENAL/);await start.click();
  await page.waitForFunction(()=>game.scene.isActive('Game')&&game.scene.getScene('Game').arsenalText);
  const selected=()=>page.evaluate(()=>game.scene.getScene('Game').arsenal.selected);
  assert.equal(await selected(),'ball');
  await page.keyboard.press('t');await page.waitForFunction(()=>game.scene.getScene('Game').arsenal.selected==='chain');
  const pointer=await page.evaluate(()=>{const s=game.scene.getScene('Game');return s.handleCaptainPointer(s.arsenalHitbox.x,s.arsenalHitbox.y)});
  assert.equal(pointer,true);assert.equal(await selected(),'scatter');
  const pad=await page.evaluate(()=>{
   const s=game.scene.getScene('Game'),poll=SEA_GAMEPAD.poll;
   try{SEA_GAMEPAD.poll=()=>({...poll.call(SEA_GAMEPAD),just:{3:true}});s.update(s.time.now,16);return s.arsenal.selected;}finally{SEA_GAMEPAD.poll=poll;}
  });
  assert.equal(pad,'ball');
  const result=await page.evaluate(()=>{
   const s=game.scene.getScene('Game'),a=s.arsenal;
   s.cannonCharge.port=100;const locked=s.cycleArsenal();s.cannonCharge.port=0;
   const changed=s.cycleArsenal();
   s.lastPortShot=-100000;const count=s.shipStats.balls,fire=s.fire('port');
   const projectiles=s.shots.filter(p=>p.ammo==='chain').length;
   const next=s.cycleArsenal();
   return {locked,changed,fire,count,projectiles,next,selected:a.selected,stock:a.stock.chain,stats:a.stats.chain};
  });
  assert.equal(result.locked,false);assert.equal(result.changed,true);assert.equal(result.fire,true);assert.equal(result.projectiles,result.count);assert.equal(result.stock,5);assert.equal(result.stats.salvos,1);assert.equal(result.selected,'scatter');
  fs.mkdirSync('port-artifacts',{recursive:true});await page.screenshot({path:'port-artifacts/arsenal-v133.png'});
  await page.evaluate(()=>game.scene.getScene('Game').finish(false,true));
  const button=page.locator('[data-action="export-economy-lab"]');await button.waitFor({timeout:30000});
  assert.match(await button.innerText(),/EXPORTAR TESTE DE ARSENAL/);
  const download=page.waitForEvent('download');await button.click();const dl=await download;
  assert.match(dl.suggestedFilename(),/^arsenal-lab-/);
  const report=JSON.parse(fs.readFileSync(await dl.path(),'utf8'));
  assert.equal(report.format,'mar-de-sangue-arsenal-lab');assert.equal(report.campaignCredit,0);
  assert.equal(report.arsenal.stock.chain,5);assert.equal(report.arsenal.stats.chain.salvos,1);
  assert.equal(await page.evaluate(k=>localStorage.getItem(k),key),'{"sentinel":"arsenal"}');
  assert.deepEqual(errors,[]);
  console.log('PASS Chromium Arsenal: keyboard, routed touch/pointer, synthetic Xbox edge, charge lock, shot stock, export and save isolation');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
