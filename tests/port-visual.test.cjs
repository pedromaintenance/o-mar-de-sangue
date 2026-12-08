/* Visual QA of the real Phaser game with the rebuilt HTML port.
 * Runs in GitHub Actions (Google Chrome + playwright-core).
 */
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const {chromium}=require('playwright-core');
(async()=>{
  const bin=['/usr/bin/google-chrome','/usr/bin/google-chrome-stable',
    '/usr/bin/chromium'].find(f=>fs.existsSync(f));
  if(!bin)throw Error('Browser não encontrado; não declarar QA visual aprovado.');
  fs.mkdirSync('port-artifacts',{recursive:true});
  const browser=await chromium.launch({headless:true,executablePath:bin,
    args:['--no-sandbox','--enable-unsafe-swiftshader','--disable-dev-shm-usage']});
  try{
    for(const [label,width,height,isMobile] of [
      ['desktop-1600',1600,900,false],['desktop-1280',1280,720,false],
      ['mobile-390',390,844,true]
    ]){
      const page=await browser.newPage({viewport:{width,height},isMobile,
        deviceScaleFactor:1,hasTouch:isMobile});
      const errors=[];
      page.on('pageerror',e=>errors.push(String(e)));
      await page.goto('http://127.0.0.1:8765/',{waitUntil:'domcontentloaded'});
      await page.locator('#sea-port-ui .port-hero').waitFor({timeout:40000});
      await page.screenshot({path:path.join('port-artifacts',label+'-menu.png'),fullPage:true});
      // Real keyboard arrows must follow the layout, not DOM order.
      const focused=()=>page.evaluate(()=>document.activeElement?.dataset?.action);
      assert.equal(await focused(),'mission',label+': initial focus');
      if(isMobile){
        // V121: retrato estreito usa uma coluna legível. O foco deve
        // percorrer todos os sete atalhos na ordem espacial, inclusive fora da dobra.
        for(const expected of ['sandbox','yard:armas','help','contracts','council','crew']){
          await page.keyboard.press('ArrowDown');
          assert.equal(await focused(),expected,label+': vertical mobile focus');
        }
        for(const expected of ['council','contracts','help','yard:armas','sandbox','mission']){
          await page.keyboard.press('ArrowUp');
          assert.equal(await focused(),expected,label+': vertical mobile return');
        }
      }else{
        for(const [key,expected] of [
          ['ArrowRight','sandbox'],['ArrowDown','help'],
          ['ArrowLeft','yard:armas'],['ArrowUp','mission']]){
          await page.keyboard.press(key);
          assert.equal(await focused(),expected,label+': spatial '+key);
        }
      }
      const ui=page.locator('#sea-port-ui');
      assert.equal(await ui.locator('[data-action="mission"]').count(),1);
      assert.equal(await ui.locator('[data-action="sandbox"]').count(),1);
      const measure=await page.evaluate(()=>{
        const a=document.getElementById('sea-port-ui');
        const hero=a.querySelector('.port-hero').getBoundingClientRect();
        const actions=a.querySelector('.port-actions').getBoundingClientRect();
        return {scrollWidth:a.scrollWidth,clientWidth:a.clientWidth,
          heroWidth:hero.width,actionWidth:actions.width};
      });
      assert(measure.scrollWidth<=measure.clientWidth+2,
        label+': menu tem overflow horizontal '+JSON.stringify(measure));
      assert(measure.heroWidth>width*(isMobile?.75:.32),
        label+': largura de herói insuficiente '+JSON.stringify(measure));
      // V114: administrative controls are on Settings, not the home footer.
      await page.locator('[data-action="settings"]').click();
      await page.locator('.port-settings').waitFor({timeout:10000});
      // 3.6b: browser file download and profile immutability.
      const stateBeforeBackup=await page.evaluate(()=>({
        save:localStorage.getItem('carcaca.mar-de-sangue.v4'),
        profile:SeaProfile.load()
      }));
      const [captainDownload]=await Promise.all([
        page.waitForEvent('download',{timeout:12000}),
        page.locator('[data-action="export-backup"]').click()
      ]);
      assert(/^mar-de-sangue-save-v4-\d{4}-\d{2}-\d{2}\.json$/.test(
        captainDownload.suggestedFilename()),label+': filename must be portable');
      const captainData=JSON.parse(fs.readFileSync(await captainDownload.path(),'utf8'));
      assert.equal(captainData.schema,4,label+': backup schema');
      assert.equal(captainData.format,'mar-de-sangue-captain-backup');
      assert.equal(captainData.profile.version,4);
      assert.deepEqual(captainData.profile,stateBeforeBackup.profile,
        label+': exported profile must match game profile');
      assert.equal(await page.evaluate(()=>localStorage.getItem('carcaca.mar-de-sangue.v4')),
        stateBeforeBackup.save,label+': exporting cannot change the save');
      await page.screenshot({path:path.join('port-artifacts',
        label+'-captain-backup-3-6b.png'),fullPage:true});
      // 3.6c: a real exported file can be previewed, cancelled, applied
      // only with two confirmations, and then undone without losing v4.
      const importedData={...captainData,profile:{
        ...captainData.profile,gold:captainData.profile.gold+91,
        mission:captainData.profile.mission+2
      }};
      const file={name:'captain-v4.json',mimeType:'application/json',
        buffer:Buffer.from(JSON.stringify(importedData))};
      await page.locator('#sea-port-backup').setInputFiles(file);
      await page.locator('.port-restore').waitFor({timeout:10000});
      assert(await page.locator('.port-restore__row').count()>=6);
      assert.equal(await page.evaluate(()=>localStorage.getItem('carcaca.mar-de-sangue.v4')),
        stateBeforeBackup.save,'Preview cannot write save');
      await page.screenshot({path:path.join('port-artifacts',
        label+'-save-restore-preview-3-6c.png'),fullPage:true});
      // 3.6d: the comparison is a proper accessible table, and safe
      // Cancel is the initial keyboard/controller focus.
      const comparison=page.getByRole('table',{name:'Comparação de progresso'});
      assert.equal(await comparison.count(),1);
      assert.equal(await comparison.getByRole('columnheader').count(),3);
      assert.equal(await comparison.getByRole('rowheader').count(),6);
      assert.equal(await comparison.getByRole('cell').count(),12);
      assert.equal(await focused(),'restore-cancel','Unsafe action must never have first focus');
      await page.keyboard.press('Escape');
      await page.locator('.port-hero').waitFor({timeout:10000});
      assert.equal(await page.evaluate(()=>localStorage.getItem('carcaca.mar-de-sangue.v4')),
        stateBeforeBackup.save,'Escape must cancel without writing');
      await page.locator('#sea-port-backup').setInputFiles(file);
      await page.locator('.port-restore').waitFor({timeout:10000});
      await page.evaluate(()=>{
        const previous=SEA_GAMEPAD.poll;
        SEA_GAMEPAD.poll=()=>({connected:true,just:{1:true}});
        try{SEA_PORT_UI.update(99999)}
        finally{SEA_GAMEPAD.poll=previous}
      });
      await page.locator('.port-hero').waitFor({timeout:10000});
      assert.equal(await page.evaluate(()=>localStorage.getItem('carcaca.mar-de-sangue.v4')),
        stateBeforeBackup.save,'Xbox B must cancel without writing');
      await page.locator('#sea-port-backup').setInputFiles(file);
      await page.locator('.port-restore').waitFor({timeout:10000});
      await page.locator('[data-action="restore-cancel"]').click();
      await page.locator('.port-hero').waitFor({timeout:10000});
      assert.equal(await page.evaluate(()=>localStorage.getItem('carcaca.mar-de-sangue.v4')),
        stateBeforeBackup.save,'Cancel must keep progress');
      await page.locator('#sea-port-backup').setInputFiles({
        name:'corrupt.json',mimeType:'application/json',buffer:Buffer.from('{broken')
      });
      await page.locator('.port-toast:not([hidden])').waitFor({timeout:10000});
      assert.equal(await page.evaluate(()=>localStorage.getItem('carcaca.mar-de-sangue.v4')),
        stateBeforeBackup.save,'Corrupted JSON must never change progress');
      await page.locator('#sea-port-backup').setInputFiles(file);
      await page.locator('[data-action="restore-arm"]').click();
      assert.equal(await focused(),'restore-cancel',
        'Final confirmation must still focus Cancel, never the destructive button');
      assert.equal(await page.getByRole('alert').count(),1);
      assert.equal(await page.locator('[data-action="restore-confirm"]').count(),1,
        'Final destructive action only appears after initial confirmation');
      await page.locator('[data-action="restore-confirm"]').click();
      await page.locator('.port-hero').waitFor({timeout:10000});
      const afterRestore=await page.evaluate(()=>({
        profile:SeaProfile.load(),rollback:SEA_SAVE_TRANSFER.lastRollback(),
        stored:localStorage.getItem('carcaca.mar-de-sangue.v4')
      }));
      assert.equal(afterRestore.profile.gold,importedData.profile.gold);
      assert.equal(afterRestore.rollback.profile.gold,stateBeforeBackup.profile.gold);
      await page.locator('[data-action="settings"]').click();
      await page.locator('.port-settings').waitFor({timeout:10000});
      assert.equal(await page.locator('[data-action="restore-rollback"]').count(),1);
      await page.locator('[data-action="restore-rollback"]').click();
      await page.locator('.port-restore').waitFor({timeout:10000});
      await page.locator('[data-action="restore-arm"]').click();
      await page.locator('[data-action="restore-confirm"]').click();
      await page.locator('.port-hero').waitFor({timeout:10000});
      assert.equal(await page.evaluate(()=>SeaProfile.load().gold),
        stateBeforeBackup.profile.gold,'Rollback must recover previous profile');
      assert.deepEqual(await page.evaluate(()=>SeaProfile.load()),stateBeforeBackup.profile);
      // Isolate keyboard navigation from progression prices: fund a temporary QA
      // wallet only after the save/restore equality assertions above.
      const goldBeforeFocusQA=await page.evaluate(()=>{
        const p=SeaProfile.load();
        const affordable=['canhoes','alcance'].map(id=>{
          const u=SEA_UPGRADES.find(x=>x.id===id);
          return SeaProfile.price(u,p.levels[id]||0);
        });
        const previous=p.gold;
        p.gold=Math.max(previous,...affordable);
        SeaProfile.store(p);
        return previous;
      });
      await page.locator('[data-action="yard:armas"]').click();
      await page.locator('.port-upgrades').waitFor({timeout:10000});
      await page.screenshot({path:path.join('port-artifacts',label+'-yard.png'),fullPage:true});
      assert.equal(await page.locator('.port-upgrade').count(),4);
      // The category tab is visible but is NOT a selectable gamepad/keyboard button.
      assert.equal(await page.locator('.port-tabs button[tabindex="-1"]').count(),4);
      assert.equal(await focused(),'buy:canhoes',label+': first affordable upgrade has initial focus');
      assert.equal(await page.locator('.port-tabs .is-controller-focused').count(),0);
      await page.keyboard.press('ArrowDown');
      assert.equal(await focused(),'buy:alcance',label+': ↓ reaches next affordable upgrade, not Return');
      await page.keyboard.press('ArrowDown');
      assert.equal(await focused(),'menu',label+': ↓ from last buy reaches Return');
      await page.keyboard.press('ArrowUp');
      assert.equal(await focused(),'buy:alcance',label+': ↑ from Return reaches upgrade');
      // Q/E mirror the shoulder buttons without putting focus on a tab.
      await page.keyboard.press('e');
      await page.waitForFunction(()=>document.querySelector('.port-tabs button.is-active')?.dataset.action==='yard:apoio');
      assert.notEqual((await focused()||'').slice(0,5),'yard:',label+': E did not select tab');
      assert.equal(await page.locator('.port-tabs .is-controller-focused').count(),0);
      await page.keyboard.press('q');
      await page.waitForFunction(()=>document.querySelector('.port-tabs button.is-active')?.dataset.action==='yard:armas');
      await page.keyboard.press('PageDown'); // RB equivalent: armas -> apoio
      await page.waitForFunction(()=>document.querySelector('.port-tabs button.is-active')?.dataset.action==='yard:apoio');
      assert.equal(await page.locator('.port-tabs button.is-active').getAttribute('data-action'),'yard:apoio');
      await page.keyboard.press('PageUp'); // LB equivalent: apoio -> armas
      await page.waitForFunction(()=>document.querySelector('.port-tabs button.is-active')?.dataset.action==='yard:armas');
      assert.equal(await page.locator('.port-tabs button.is-active').getAttribute('data-action'),'yard:armas');
      // Actual gamepad B is processed through the same Gamepad API code.
      await page.evaluate(()=>{
        const original=SEA_GAMEPAD.poll;
        SEA_GAMEPAD.poll=()=>({connected:true,just:{1:true}});
        try{SEA_PORT_UI.update(99999);}
        finally{SEA_GAMEPAD.poll=original;}
      });
      await page.locator('.port-hero').waitFor({timeout:10000});
      await page.evaluate(previous=>{
        const p=SeaProfile.load();
        p.gold=previous;
        SeaProfile.store(p);
        SEA_PORT_UI.render();
      },goldBeforeFocusQA);
      // 3.5b — real audio mixers, now inside dedicated Settings.
      await page.locator('[data-action="settings"]').click();
      await page.locator('.port-settings').waitFor({timeout:10000});
      const audioBefore=await page.evaluate(()=>({
        music:SEA_MUSIC.volume,fx:SEA_AUDIO.effectsVolume,
        enabled:SEA_AUDIO.enabled,
        profile:localStorage.getItem('carcaca.mar-de-sangue.v4')
      }));
      assert.equal(audioBefore.music,.25);
      assert.equal(audioBefore.fx,1,'Legacy baseline should be 100% SFX');
      await page.locator('[data-action="fx-volume:down"]').click();
      await page.locator('[data-action="volume:up"]').click();
      const audioAfter=await page.evaluate(()=>({
        music:SEA_MUSIC.volume,fx:SEA_AUDIO.effectsVolume,
        sfxSaved:localStorage.getItem('carcaca.mar.sfx.volume'),
        musicSaved:localStorage.getItem('carcaca.mar.music.volume'),
        profile:localStorage.getItem('carcaca.mar-de-sangue.v4')
      }));
      assert(Math.abs(audioAfter.music-.3)<.0001);
      assert(Math.abs(audioAfter.fx-.9)<.0001);
      assert.equal(audioAfter.sfxSaved,'0.9');
      assert.equal(audioAfter.musicSaved,'0.3');
      assert.equal(audioAfter.profile,audioBefore.profile,
        'Mixer actions must leave gameplay progress untouched');
      assert.equal(await page.locator('.port-sound__group').count(),2);
      await page.locator('[data-action="mute"]').click();
      assert.equal(await page.evaluate(()=>SEA_AUDIO.enabled),false);
      assert.equal(await page.evaluate(()=>SEA_AUDIO.effectsVolume),.9,
        'Master mute cannot discard SFX gain');
      await page.locator('[data-action="mute"]').click();
      assert.equal(await page.evaluate(()=>SEA_AUDIO.enabled),true);
      await page.screenshot({path:path.join('port-artifacts',label+'-audio-mixer-3-5b.png'),fullPage:true});
      await page.reload({waitUntil:'domcontentloaded'});
      await page.locator('#sea-port-ui .port-hero').waitFor({timeout:40000});
      const afterReload=await page.evaluate(()=>({music:SEA_MUSIC.volume,fx:SEA_AUDIO.effectsVolume}));
      assert(Math.abs(afterReload.music-.3)<.0001&&Math.abs(afterReload.fx-.9)<.0001,
        'Independent audio preferences must survive page reload');
      // 3.6e: readable typography remains a reversible PORT-only preference.
      await page.locator('[data-action="settings"]').click();
      await page.locator('.port-settings').waitFor({timeout:10000});
      const readingBefore=await page.evaluate(()=>({
        size:parseFloat(getComputedStyle(document.querySelector('.port-choice__copy small')).fontSize),
        save:localStorage.getItem('carcaca.mar-de-sangue.v4'),
        audio:localStorage.getItem('carcaca.mar.sfx.volume')
      }));
      assert.equal(await page.locator('[data-action="readability"]').getAttribute('aria-pressed'),'false');
      await page.locator('[data-action="readability"]').click();
      assert.equal(await page.locator('[data-action="readability"]').getAttribute('aria-pressed'),'true');
      const readable=await page.evaluate(()=>({
        enabled:document.getElementById('sea-port-ui').classList.contains('port-ui--readable'),
        size:parseFloat(getComputedStyle(document.querySelector('.port-choice__copy small')).fontSize),
        key:localStorage.getItem('carcaca.mar.port.readable.v1'),
        save:localStorage.getItem('carcaca.mar-de-sangue.v4'),
        audio:localStorage.getItem('carcaca.mar.sfx.volume'),
        overflow:document.getElementById('sea-port-ui').scrollWidth-document.getElementById('sea-port-ui').clientWidth
      }));
      assert.equal(readable.enabled,true,label+': readable class');
      assert(readable.size>=readingBefore.size+2,label+': text must visibly enlarge');
      assert.equal(readable.key,'1');
      assert.equal(readable.save,readingBefore.save);
      assert.equal(readable.audio,readingBefore.audio);
      assert(readable.overflow<=2,label+': readable home horizontal overflow');
      await page.screenshot({path:path.join('port-artifacts',
        label+'-readable-port-3-6e.png'),fullPage:true});
      await page.locator('[data-action="settings-back"]').first().click();
      await page.locator('.port-hero').waitFor({timeout:15000});
      await page.locator('[data-action="help"]').click();
      await page.locator('.port-help-grid').waitFor();
      assert(await page.locator('.port-help-grid').innerText().then(t=>t.includes('LEITURA AMPLIADA')));
      await page.locator('[data-action="menu"]').first().click();
      // Wait for the newly mounted Port scene before importing a save. An
      // old input may be detached during Phaser's scene transition.
      await page.locator('#sea-port-ui .port-hero').waitFor({timeout:15000});
      await page.locator('#sea-port-backup').setInputFiles(file);
      await page.locator('.port-restore').waitFor({timeout:15000});
      const restoreWidth=await page.evaluate(()=>({
        full:document.getElementById('sea-port-ui').scrollWidth,
        client:document.getElementById('sea-port-ui').clientWidth
      }));
      assert(restoreWidth.full<=restoreWidth.client+2,
        label+': readable restore horizontal overflow '+JSON.stringify(restoreWidth));
      await page.screenshot({path:path.join('port-artifacts',
        label+'-readable-restore-3-6e.png'),fullPage:true});
      await page.locator('[data-action="restore-cancel"]').click();
      await page.reload({waitUntil:'domcontentloaded'});
      await page.locator('#sea-port-ui .port-hero').waitFor({timeout:40000});
      await page.locator('[data-action="settings"]').click();
      await page.locator('.port-settings').waitFor({timeout:10000});
      assert.equal(await page.locator('[data-action="readability"]').getAttribute('aria-pressed'),'true',
        label+': persisted reading preference must survive reload');
      await page.locator('[data-action="readability"]').click();
      assert.equal(await page.locator('[data-action="readability"]').getAttribute('aria-pressed'),'false');
      assert.equal(await page.evaluate(()=>localStorage.getItem('carcaca.mar.port.readable.v1')),'0');
      assert.equal(await page.evaluate(()=>localStorage.getItem('carcaca.mar-de-sangue.v4')),readingBefore.save);
      // 3.6g: opt-in diagnostics from mobile-friendly port controls.
      const priorPerfSave=await page.evaluate(()=>
        localStorage.getItem('carcaca.mar-de-sangue.v4'));
      assert.equal(await page.locator('[data-action="performance"]').getAttribute('aria-pressed'),'false');
      await page.locator('[data-action="performance"]').click();
      assert.equal(await page.locator('[data-action="performance"]').getAttribute('aria-pressed'),'true');
      assert.equal(await page.evaluate(()=>
        localStorage.getItem('carcaca.mar.performance.visible.v1')),'1');
      assert.equal(await page.evaluate(()=>
        localStorage.getItem('carcaca.mar-de-sangue.v4')),priorPerfSave);
      await page.reload({waitUntil:'domcontentloaded'});
      await page.locator('#sea-port-ui .port-hero').waitFor({timeout:40000});
      await page.locator('[data-action="settings"]').click();
      await page.locator('.port-settings').waitFor({timeout:10000});
      assert.equal(await page.locator('[data-action="performance"]').getAttribute('aria-pressed'),'true',
        label+': FPS preference must survive reload');
      await page.locator('[data-action="performance"]').click();
      assert.equal(await page.locator('[data-action="performance"]').getAttribute('aria-pressed'),'false');
      assert.equal(await page.evaluate(()=>
        localStorage.getItem('carcaca.mar-de-sangue.v4')),priorPerfSave);
      // 3.6i: two local reports can be compared without uploading data.
      const compareOriginalSave=await page.evaluate(()=>localStorage.getItem('carcaca.mar-de-sangue.v4'));
      const makeFps=(fps,view,count)=>({
        format:'mar-de-sangue-performance-report',schema:1,
        capturedAt:'2026-10-17T10:22:00.000Z',
        startedAt:'2026-10-17T10:20:00.000Z',
        source:'viagem-concluida',view,metric:'Phaser Game.update delta',
        seconds:count,retainedWindows:count,rollingLimit:180,truncated:false,
        summary:{minFps:fps,medianFps:fps,meanFps:fps,
           worstFrameMs:40,slowFrames:count,updateFrames:fps*count},
        samples:Array.from({length:count},(_,i)=>({
           second:i+1,fps,meanMs:16.7,maxMs:40,slowFrames:1,frames:fps
        }))
      });
      const compareFiles=[
        {name:'calm-sea.json',mimeType:'application/json',
          buffer:Buffer.from(JSON.stringify(makeFps(59,'compact',30)))},
        {name:'battle.json',mimeType:'application/json',
          buffer:Buffer.from(JSON.stringify(makeFps(44,'desktop',12)))}
      ];
      await page.locator('#sea-port-fps-compare').setInputFiles(compareFiles);
      await page.locator('.port-compare').waitFor({timeout:10000});
      const reportTable=page.getByRole('table',{name:'Comparação entre dois relatórios FPS'});
      assert.equal(await reportTable.count(),1);
      assert.equal(await reportTable.getByRole('columnheader').count(),4);
      assert.equal(await reportTable.getByRole('rowheader').count(),7);
       assert((await reportTable.innerText()).includes('LENTOS / 1.000'));
      assert((await reportTable.innerText()).includes('-15'));
      assert((await page.locator('.port-compare__warnings').innerText()).includes('diferentes'));
      const comparisonOverflow=await page.evaluate(()=>({
        scroll:document.querySelector('#sea-port-ui').scrollWidth,
        client:document.querySelector('#sea-port-ui').clientWidth
      }));
      assert(comparisonOverflow.scroll<=comparisonOverflow.client+2,
        label+': comparison overflow '+JSON.stringify(comparisonOverflow));
      await page.screenshot({path:path.join('port-artifacts',
        label+'-fps-comparison-3-6i.png'),fullPage:true});
      assert.equal(await page.evaluate(()=>localStorage.getItem('carcaca.mar-de-sangue.v4')),
        compareOriginalSave,'FPS comparison must be read-only');
      await page.keyboard.press('Escape');
      await page.locator('.port-hero').waitFor({timeout:10000});
      await page.locator('#sea-port-fps-compare').setInputFiles([
        compareFiles[0],
        {name:'corrupt.json',mimeType:'application/json',buffer:Buffer.from('{invalid')}
      ]);
      await page.locator('.port-toast:not([hidden])').waitFor({timeout:10000});
      assert.equal(await page.locator('.port-compare').count(),0);
      assert.equal(await page.evaluate(()=>localStorage.getItem('carcaca.mar-de-sangue.v4')),
        compareOriginalSave,'Invalid FPS files must never touch the save');
      // 3.7a — real contract board, same Phaser voyage and result screen.
      const contractSave=await page.evaluate(()=>localStorage.getItem('carcaca.mar-de-sangue.v4'));
      await page.locator('[data-action="contracts"]').click();
      await page.locator('#port-contract-title').waitFor({timeout:10000});
      assert((await page.locator('#port-main').innerText()).includes('RESGATE DOS AFOGADOS'));
      await page.screenshot({path:path.join('port-artifacts',
        label+'-rescue-contract-board-3-7a.png'),fullPage:true});
      await page.locator('[data-action="contract:rescue"]').click();
      await page.waitForFunction(()=>game.scene.isActive('Game')&&
        !!game.scene.getScene('Game').contract,{timeout:20000});
      const initial=await page.evaluate(()=>{
        const s=game.scene.getScene('Game');
        return {mode:s.mode,contract:s.contract.id,phase:s.contract.phase,
          text:s.objectiveText(),waypoint:s.chartWaypointId,
          revealed:s.chartDiscovered.size,save:SeaProfile.load().version};
      });
      assert.equal(initial.mode,'sandbox');
      assert.equal(initial.contract,'rescue');
      assert.equal(initial.phase,'pickup');
      assert(initial.text.includes('NÁUFRAGOS'));
      assert(initial.waypoint!==null&&initial.revealed>=1);
      assert.equal(initial.save,4);
      const pickupState=await page.evaluate(()=>{
        const s=game.scene.getScene('Game'),island=s.islands.find(i=>i.id===s.contract.pickupId);
        for(const e of s.enemies)e.dead=true;
        s.player.setPosition(island.x+island.radius+s.hullRadius+35,island.y);
        s.playerVelocity.x=0;s.playerVelocity.y=0;
        const docked=SEA_ISLANDS.tryDock(s);
        if(docked)SEA_ISLANDS.select(s);
        return {docked,phase:s.contract.phase,waypoint:s.chartWaypointId,
          outcome:s.islandOutcome,finished:s.ended};
      });
      assert(pickupState.docked&&pickupState.phase==='deliver'&&
        pickupState.waypoint!==null&&!pickupState.finished);
      assert(pickupState.outcome.includes('náufragos'));
      await page.screenshot({path:path.join('port-artifacts',
        label+'-rescue-contract-pickup-3-7a.png'),fullPage:true});
      await page.evaluate(()=>SEA_ISLANDS.close(game.scene.getScene('Game')));
      const delivery=await page.evaluate(()=>{
        const s=game.scene.getScene('Game'),island=s.islands.find(i=>i.id===s.contract.shelterId);
        for(const e of s.enemies)e.dead=true;
        s.player.setPosition(island.x+island.radius+s.hullRadius+35,island.y);
        s.playerVelocity.x=0;s.playerVelocity.y=0;
        const docked=SEA_ISLANDS.tryDock(s);
        const selected=s.islandSelected?.id;
        if(docked)SEA_ISLANDS.select(s);
        return {docked,selected,target:island.id,completed:s.contract.completed,
          bounty:s.contract.bounty,ended:s.ended};
      });
      assert(delivery.docked&&delivery.completed&&!delivery.ended,
        label+': delivery='+JSON.stringify(delivery));
      await page.evaluate(()=>SEA_ISLANDS.close(game.scene.getScene('Game')));
      await page.locator('#sea-port-ui [data-action="contracts"]').waitFor({timeout:20000});
      const report=await page.evaluate(()=>game.scene.getScene('SeaPort').report);
      assert(report.contractCompleted&&report.contractBounty===250);
      assert.equal(report.mode,'sandbox');
      assert.equal(await page.evaluate(()=>SeaProfile.load().version),4);
      assert.equal(await page.evaluate(()=>SeaProfile.load().mission),captainData.profile.mission,
        label+': rescue must not advance regular campaign');
      assert((await page.locator('#port-main').innerText()).includes('PRÊMIO DO CONTRATO'));
      await page.screenshot({path:path.join('port-artifacts',
        label+'-rescue-contract-result-3-7a.png'),fullPage:true});
      // 3.7a.2 — distinct smuggling experience inside the real Phaser game.
      await page.locator('[data-action="contracts"]').click();
      await page.locator('#port-contract-title').waitFor({timeout:10000});
      assert.equal(await page.locator('[data-action="contract:rescue"]').count(),1);
      assert.equal(await page.locator('[data-action="contract:smuggle"]').count(),1);
      const boardWidths=await page.evaluate(()=>{
        const root=document.getElementById('sea-port-ui');
        return {scroll:root.scrollWidth,client:root.clientWidth};
      });
      assert(boardWidths.scroll<=boardWidths.client+2,
        label+': contraband board overflow '+JSON.stringify(boardWidths));
      await page.screenshot({path:path.join('port-artifacts',
        label+'-smuggling-board-3-7a2.png'),fullPage:true});
      await page.locator('[data-action="contract:smuggle"]').click();
      await page.waitForFunction(()=>game.scene.isActive('Game')&&
        game.scene.getScene('Game').contract?.id==='smuggle',{timeout:20000});
      const smuggleIntro=await page.evaluate(()=>{
        const s=game.scene.getScene('Game');
        return {id:s.contract.id,phase:s.contract.phase,
          bounty:s.contract.bounty,suspicion:s.contract.suspicion,
          waypoint:s.chartWaypointId,revealed:s.chartDiscovered.size,
          objective:s.objectiveText(),save:SeaProfile.load().version};
      });
      assert.equal(smuggleIntro.id,'smuggle');
      assert.equal(smuggleIntro.phase,'deliver');
      assert.equal(smuggleIntro.bounty,380);
      assert.equal(smuggleIntro.save,4);
      assert(smuggleIntro.waypoint!==null&&smuggleIntro.revealed>=1);
      assert(smuggleIntro.objective.includes('CONTRABANDO'));
      const inspectorCheck=await page.evaluate(()=>{
        const s=game.scene.getScene('Game');
        s.elapsed=8;
        SEA_CONTRACTS.update(s,.05);
        const e=s.enemies.find(e=>e.smugglingInspector);
        if(e){
          e.x=s.player.x+20;e.y=s.player.y;
          for(let i=0;i<15;i++)SEA_CONTRACTS.update(s,.05);
        }
        return {inspector:!!e,heat:s.contract.suspicion,phase:s.contract.phase};
      });
      assert(inspectorCheck.inspector&&inspectorCheck.heat>0,
        label+': inspector must create measurable detection risk');
      const smuggleDelivery=await page.evaluate(()=>{
        const s=game.scene.getScene('Game'),dest=s.islands.find(i=>i.id===s.contract.destinationId);
        for(const e of s.enemies)e.dead=true;
        s.player.setPosition(dest.x+dest.radius+s.hullRadius+35,dest.y);
        s.playerVelocity.x=0;s.playerVelocity.y=0;
        const docked=SEA_ISLANDS.tryDock(s);
        s.contract.suspicion=75;
        if(docked)SEA_ISLANDS.select(s); // secret delivery must be rejected
        const rejected=!!s.islandError&&s.contract.completed===false;
        if(docked){SEA_ISLANDS.navigate(s,1);SEA_ISLANDS.select(s);}
        return {docked,rejected,completed:s.contract.completed,
          route:s.contract.route,bounty:s.contract.bounty,
          beforeClose:s.ended,choice:s.islandSelected?.id,destination:dest.id};
      });
      assert(smuggleDelivery.docked&&smuggleDelivery.rejected&&
        smuggleDelivery.completed&&smuggleDelivery.route==='bribe'&&
        smuggleDelivery.bounty===230&&!smuggleDelivery.beforeClose,
        label+': smuggling delivery='+JSON.stringify(smuggleDelivery));
      await page.screenshot({path:path.join('port-artifacts',
        label+'-smuggling-delivery-3-7a2.png'),fullPage:true});
      await page.evaluate(()=>SEA_ISLANDS.close(game.scene.getScene('Game')));
      await page.locator('#sea-port-ui [data-action="contracts"]').waitFor({timeout:20000});
      const contrabandReport=await page.evaluate(()=>game.scene.getScene('SeaPort').report);
      assert(contrabandReport.contractCompleted&&contrabandReport.contractBounty===230);
      assert.equal(contrabandReport.contractRoute,'bribe');
      assert.equal(await page.evaluate(()=>SeaProfile.load().version),4);
      assert.equal(await page.evaluate(()=>SeaProfile.load().mission),captainData.profile.mission,
        label+': smuggling must not progress campaign');
      assert((await page.locator('#port-main').innerText()).includes('SUBORNO À CORTE'));
      await page.screenshot({path:path.join('port-artifacts',
        label+'-smuggling-result-3-7a2.png'),fullPage:true});
      if(errors.length)throw Error(label+' browser errors: '+errors.join(' | '));
      console.log('PASS visual '+label,measure);
      await page.close();
    }
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
