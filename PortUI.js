/* O MAR DE SANGUE — Porto 2.1
 * O menu é uma interface HTML responsiva INDEPENDENTE do canvas Phaser.
 * Mantém as funções canônicas de SeaProfile, SEA_UPGRADES, SEA_MUSIC e cenas.
 * Não desenha, redimensiona nem quantiza sprites existentes.
 */
const SEA_PORT_UI = {
  root:null, scene:null, lastPadAt:0, lastPadDir:'', lastYardFocus:null,
  readable:false, controllerMode:false,
  readableKey:'carcaca.mar.port.readable.v1',
  // A ordem das abas é uma regra de navegação, não depende da posição no DOM.
  yardTabs:['casco','motor','armas','apoio'],
  text(value) {
    return String(value??'').replace(/[&<>"']/g,
      ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
  },
  num(v) { return SEA_MATH.nice(Number(v)||0); },
  img(name) { return './assets/v15/'+name+'.png'; },
  button(action,title,description='',icon='✦',kind='') {
    return '<button class="port-choice '+kind+'" data-action="'+this.text(action)+'" type="button">'+
      '<span class="port-choice__icon" aria-hidden="true">'+icon+'</span>'+
      '<span class="port-choice__copy"><strong>'+this.text(title)+'</strong>'+
      (description?'<small>'+this.text(description)+'</small>':'')+'</span>'+
      '<span class="port-choice__arrow" aria-hidden="true">↗</span></button>';
  },
  mount(scene) {
    if(typeof document==='undefined')return false;
    this.unmount();
    const shell=document.getElementById('app-shell');
    if(!shell)return false;
    this.scene=scene;this.renderedPage=null;
    // Independent accessibility preference; never part of SeaProfile v4.
    try{this.readable=localStorage.getItem(this.readableKey)==='1';}
    catch(_){this.readable=false;}
    this.pendingRestore=null;this.restoreArmed=false;this.comparedFps=null;
    const root=document.createElement('div');
    root.id='sea-port-ui';
    root.className='port-ui';
    root.classList.toggle('port-ui--readable',this.readable);
    root.classList.toggle('port-ui--controller',this.controllerMode);
    this.onPointerDown=()=>this.setControllerMode(false);
    root.addEventListener('pointerdown',this.onPointerDown,{passive:true});
    root.setAttribute('aria-label','Porto de O Mar de Sangue');
    shell.append(root);this.root=root;
    document.body.classList.add('port-ui-open');
    this.onClick=e=>{
      const target=e.target.closest('[data-action]');
      if(!target||!root.contains(target)||target.disabled)return;
      e.preventDefault();
      if(target.dataset.nav==='pointer'){
        // Mouse/touch may change tabs, but tabs never enter keyboard/gamepad focus.
        this.paintFocus(null);
        target.blur?.();
      }else this.focusTarget(target);
      this.action(target.dataset.action);
    };
    this.onFocusIn=e=>{
      const button=e.target?.closest?.('button[data-action]:not(:disabled)');
      if(button&&root.contains(button)){
        if(button.dataset.nav==='pointer'){
          this.paintFocus(null);
          return;
        }
        this.paintFocus(button);
      }
    };
    root.addEventListener('focusin',this.onFocusIn);
    this.onKey=e=>{
      if(!this.root||!this.scene)return;
      if(['Tab','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Enter',' ','Escape','Backspace','PageUp','PageDown','q','Q','e','E'].includes(e.key))this.setControllerMode(true);
      if(e.key==='Escape'||e.key==='Backspace'){
        if(this.scene.page!=='menu'){e.preventDefault();this.goto('menu');}
        return;
      }
      // At the port only: Q/E mirror LB/RB. A held key must not spin tabs.
      if(this.scene.page==='yard'&&!e.repeat&&!e.altKey&&!e.ctrlKey&&!e.metaKey){
        const key=e.key.toLowerCase();
        if(key==='q'||key==='e'){
          e.preventDefault();
          this.switchYardTab(key==='q'?-1:1);
          return;
        }
      }
      const directions={ArrowUp:'up',ArrowDown:'down',ArrowLeft:'left',ArrowRight:'right'};
      if(directions[e.key]){
        e.preventDefault();
        this.moveFocus(directions[e.key]);
        return;
      }
      // Atalho equivalente aos bumpers quando o usuário está no teclado.
      if(this.scene.page==='yard'&&(e.key==='PageUp'||e.key==='PageDown')){
        e.preventDefault();
        this.switchYardTab(e.key==='PageDown'?1:-1);
      }
    };
    this.onChange=async e=>{
      const input=e.target;
      if(input.id==='sea-port-backup'){
        if(typeof SEA_ECONOMY_LAB!=='undefined'&&SEA_ECONOMY_LAB.active){input.value='';this.notify('Backups bloqueados no laboratório.');return;}
        const file=input.files?.[0];
        if(!file)return;
        try{
          if(file.size>SEA_SAVE_TRANSFER.maxSize)throw Error('Arquivo maior que 256 KB.');
          const data=SEA_SAVE_TRANSFER.parse(await file.text());
          if(!this.scene||!this.root)return;
          this.pendingRestore={...data,source:'file'};
          this.restoreArmed=false;
          this.scene.page='restore';
          this.render('restore-cancel');
        }catch(err){
          if(this.root)this.notify(err.message||'Backup inválido.');
        }
        input.value='';return;
      }
      if(input.id==='sea-port-fps-compare'){
        try{
          const files=Array.from(input.files||[]);
          if(files.length!==2)throw Error('Selecione exatamente dois relatórios FPS JSON.');
          const parsed=[];
          for(const file of files){
            if(file.size>SEA_PERFORMANCE_COMPARE.maxFileBytes)
              throw Error('Cada relatório deve ter no máximo 256 KB.');
            parsed.push(SEA_PERFORMANCE_COMPARE.parse(await file.text()));
          }
          if(!this.root||!this.scene)return;
          this.comparedFps=SEA_PERFORMANCE_COMPARE.compare(parsed[0],parsed[1]);
          this.scene.page='fps-compare';
          this.render('compare-back');
        }catch(err){
          this.comparedFps=null;
          if(this.root)this.notify(err.message||'Relatórios FPS inválidos.');
        }
        input.value='';return;
      }
      if(input.id!=='sea-port-tracks'||!input.files?.length)return;
      try{
        const count=await SEA_MUSIC.importFiles(input.files);
        if(this.scene&&this.root)this.notify(count?'Trilhas importadas.':'Nenhuma trilha reconhecida.');
      }catch(err){this.notify('Não foi possível importar as trilhas.');}
      input.value='';
    };
    root.addEventListener('click',this.onClick);
    root.addEventListener('change',this.onChange);
    window.addEventListener('keydown',this.onKey);
    this.render();
    scene.events.once(Phaser.Scenes.Events.SHUTDOWN,()=>this.unmount(scene));
    this.lastPadAt=0;this.lastPadDir='';
    this.lastYardFocus=null;
    this.focusByAction(scene.page==='menu'?'mission':null);
    SEA_MUSIC.load().then(()=>{
      if(this.root&&this.scene===scene){
        const status=this.root.querySelector('[data-music-status]');
        if(status)status.textContent=SEA_MUSIC.status();
      }
    }).catch(()=>{});
    return true;
  },
  unmount(scene=null) {
    if(scene&&this.scene!==scene)return;
    if(this.root){
      this.root.removeEventListener('click',this.onClick);
      this.root.removeEventListener('change',this.onChange);
      this.root.removeEventListener('focusin',this.onFocusIn);
      this.root.removeEventListener('pointerdown',this.onPointerDown);
      this.root.remove();
    }
    if(this.onKey&&typeof window!=='undefined')window.removeEventListener('keydown',this.onKey);
    if(typeof document!=='undefined')document.body.classList.remove('port-ui-open');
    this.root=null;this.scene=null;this.renderedPage=null;
    this.pendingRestore=null;this.restoreArmed=false;this.comparedFps=null;
    this.lastYardFocus=null;
  },
  goto(page,group) {
    const scene=this.scene;if(!scene)return;
    if(page!=='restore'){this.pendingRestore=null;this.restoreArmed=false;}
    if(page!=='fps-compare')this.comparedFps=null;
    scene.scene.start('SeaPort',{page,group:group||scene.yardGroup});
  },
  start(mode,contract=null) {
    const scene=this.scene;if(!scene)return;
    if(typeof SEA_CONTRACT_FLOW!=='undefined'&&SEA_CONTRACT_FLOW.active){
      const accepted=SEA_CONTRACT_FLOW.accepted(SeaProfile.load());
      if(contract==='ct001-flow'){
        if(!accepted){this.notify('Aceite a oferta antes de partir.');return;}
        SeaProfile.selectMode('sandbox');
        scene.scene.start('Game',{mode:'sandbox',stage:accepted.mission,contractFlow:accepted.id});return;
      }
      if(accepted){this.notify('Há um contrato aceito. Parta ou abandone-o no quadro de contratos.');return;}
    }
    SeaProfile.selectMode(mode);
    const profile=SeaProfile.load();
    const officer=!contract&&this.activeOfficer()?{officer:this.activeOfficer().id}:{};
    scene.scene.start('Game',mode==='mission'?
      {mode:'mission',stage:profile.mission,...officer}:
      {mode:'sandbox',...officer,...((['rescue','smuggle','hunt'].includes(contract)||Object.hasOwn(SEA_FACTION_POLITICS.commissions,contract||''))?{contract}:{})});
  },
  notify(message) {
    if(!this.root)return;
    const n=this.root.querySelector('.port-toast');
    if(n){n.textContent=message;n.hidden=false;}
  },
  ct001Telemetry(report) {
    if(!report?.laboratory||!report.contractDiagnostics)return null;
    const d=report.contractDiagnostics;
    // Whitelist: nunca exportar conta, dispositivo, saves ou histórico político.
    const n=value=>typeof value==='number'&&Number.isFinite(value)?
      Math.max(0,Math.round(value)):null;
    return {
      format:'mar-de-sangue-ct001-playtest',schema:2,
      generatedAt:new Date().toISOString(),
      contractId:'CT-001',version:'0.8',
      stage:n(d.stage),actualSaveMission:n(d.actualSaveMission),
      benchmark:!!d.benchmark,seed:n(d.seed),
      routeLength:n(d.routeLength),
      routeNodes:n(d.routeNodes),interceptionWindowSeconds:n(d.initialWindow),
      captureSeconds:n(d.captureSeconds),escapeSeconds:n(d.escapeSeconds),
      disableSeconds:n(d.disableSeconds),boardingSeconds:n(d.boardingSeconds),routeSeconds:n(d.routeSeconds),
      failurePhase:report.won&&report.contractCompleted?null:(d.failurePhase||d.phase||null),
      escortsInitial:n(d.escortsInitial),escortsRemaining:n(d.escortsRemaining),
      phase:String(d.phase||''),route:d.choice||null,
      failureReason:d.failureReason||null,
      result:{won:!!report.won,withdrawn:!!report.withdrawn,
        completed:!!report.contractCompleted,
        elapsedSeconds:n(report.labElapsedSeconds),
        hullMax:n(report.labShip?.maxHP),
        hullRemaining:n(report.labShip?.remainingHP),
        cannonDamage:n(report.labShip?.cannonDamage),
        cannonBalls:n(report.labShip?.balls),
        kills:n(report.kills),rammings:n(report.rammings),
        collectedGold:n(report.collected),
        contractBounty:n(report.contractBounty),
        simulatedReward:n(report.previewReward)}
    };
  },
  exportCT001Report() {
    const payload=this.ct001Telemetry(this.scene?.report);
    if(!payload){this.notify('Nenhum teste CT-001 disponível para exportar.');return false;}
    let anchor=null,url=null;
    try{
      const blob=new Blob([JSON.stringify(payload,null,2)+'\n'],
        {type:'application/json;charset=utf-8'});
      url=URL.createObjectURL(blob);
      anchor=document.createElement('a');
      anchor.href=url;
      anchor.download='mar-de-sangue-ct001-teste-'+
        payload.generatedAt.slice(0,10)+'.json';
      anchor.style.display='none';document.body.append(anchor);
      anchor.click();
      this.notify('Relatório CT-001 preparado. O save não foi alterado.');
      return true;
    }catch(_){
      this.notify('Não foi possível exportar o teste CT-001.');
      return false;
    }finally{
      anchor?.remove();
      if(url)setTimeout(()=>URL.revokeObjectURL(url),3000);
    }
  },
  exportEconomyLab() {
    const data=this.scene?.report?.economyLab;
    if(!data)return false;
    let url=null,a=null;
    try{url=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)+'\n'],{type:'application/json'}));
      a=document.createElement('a');a.href=url;a.download='economia-lab-'+data.generatedAt.replace(/[:.]/g,'-')+'.json';
      document.body.append(a);a.click();this.notify('Amostra experimental exportada.');return true;
    }catch(_){this.notify('Falha na exportação experimental.');return false;}
    finally{a?.remove();if(url)setTimeout(()=>URL.revokeObjectURL(url),3000);}
  },
  exportEconomyReport() {
    const data=this.scene?.report?.economyTelemetry;
    if(!data){this.notify('Nenhum registro econômico disponível.');return false;}
    let url=null,anchor=null;
    try{
      SEA_ECONOMY_TELEMETRY.validate(data);
      url=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)+'\n'],{type:'application/json'}));
      anchor=document.createElement('a');anchor.href=url;
      anchor.download='mar-de-sangue-economia-'+data.generatedAt.replace(/[:.]/g,'-')+'.json';
      anchor.style.display='none';document.body.append(anchor);anchor.click();
      this.notify('Registro econômico exportado. O save não foi alterado.');
      return true;
    }catch(_){this.notify('Não foi possível exportar o registro econômico.');return false;}
    finally{anchor?.remove();if(url)setTimeout(()=>URL.revokeObjectURL(url),3000);}
  },
  exportBackup() {
    if(typeof SEA_ECONOMY_LAB!=='undefined'&&SEA_ECONOMY_LAB.active){this.notify('O perfil experimental não é um backup da campanha.');return false;}
    // A portable copy of the normalized v4 profile. Never touch game saves.
    let objectUrl=null,anchor=null;
    try {
      const now=new Date();
      const profile=SeaProfile.load();
      const backup={format:'mar-de-sangue-captain-backup',schema:4,
        exportedAt:now.toISOString(),profile};
      const blob=new Blob([JSON.stringify(backup,null,2)+'\n'],
        {type:'application/json;charset=utf-8'});
      objectUrl=URL.createObjectURL(blob);
      anchor=document.createElement('a');
      anchor.href=objectUrl;
      anchor.download='mar-de-sangue-save-v4-'+now.toISOString().slice(0,10)+'.json';
      anchor.style.display='none';
      document.body.append(anchor);
      anchor.click();
      this.notify('Cópia do progresso preparada. Guarde o arquivo JSON em local seguro.');
      return true;
    } catch(_) {
      this.notify('Não foi possível exportar o progresso neste navegador.');
      return false;
    } finally {
      anchor?.remove();
      if(objectUrl)setTimeout(()=>URL.revokeObjectURL(objectUrl),3000);
    }
  },
  exportPerformance() {
    const report=SEA_PERFORMANCE.report();
    if(!report){this.notify('Ative MOSTRAR FPS, faça uma viagem e retorne ao Porto.');return false;}
    let anchor=null,objectUrl=null;
    try{
      const timestamp=new Date().toISOString().slice(0,10);
      // Diagnostics only: excludes game progression, accounts and device IDs.
      const blob=new Blob([JSON.stringify(report,null,2)+'\n'],
        {type:'application/json;charset=utf-8'});
      objectUrl=URL.createObjectURL(blob);
      anchor=document.createElement('a');
      anchor.href=objectUrl;
      anchor.download='mar-de-sangue-fps-'+timestamp+'.json';
      anchor.style.display='none';
      document.body.append(anchor);
      anchor.click();
      this.notify('Relatório FPS preparado. Nenhum save foi alterado.');
      return true;
    }catch(_){
      this.notify('Não foi possível exportar o relatório FPS.');
      return false;
    }finally{
      anchor?.remove();
      if(objectUrl)setTimeout(()=>URL.revokeObjectURL(objectUrl),3000);
    }
  },
  action(value) {
    const scene=this.scene;if(!scene)return;
    const [name,id]=value.split(':');
    if(typeof SEA_ECONOMY_LAB!=='undefined'&&SEA_ECONOMY_LAB.active){
      if(['export-backup','restore-file','restore-rollback','restore-confirm','restore-arm','reset','reset-confirm','ct001-scenario'].includes(name)){
        this.notify('Ação bloqueada no laboratório. Recarregue para reiniciar o perfil experimental.');return;
      }
      if(name==='economy-exit'){location.assign('./economy-lab.html');return;}
      if(name==='export-economy-lab'){this.exportEconomyLab();return;}
    }
    if(typeof SEA_CONTRACT_FLOW!=='undefined'&&SEA_CONTRACT_FLOW.active&&name.startsWith('flow-')){
      if(scene.page!=='contracts')return;
      if(name==='flow-depart'){this.start('sandbox','ct001-flow');return;}
      const p=SeaProfile.load();
      const ok=name==='flow-accept'?SEA_CONTRACT_FLOW.accept(p):
        name==='flow-abandon'?SEA_CONTRACT_FLOW.abandon(p):false;
      if(ok){SeaProfile.store(p);this.render();this.notify(name==='flow-accept'?'Contrato aceito. Prepare a nau antes de partir.':'Contrato abandonado. A instância foi encerrada.');}
      else this.notify('Ação indisponível para esta oferta.');
      return;
    }
    if(name==='settings'){this.goto('settings');return;}
    if(name==='settings-back'){this.goto('menu');return;}
    if(name==='mission'||name==='sandbox'){this.start(name);return;}
    if(name==='ct001-scenario'&&SEA_CT001_LAB.scenarios.includes(Number(id))&&
        typeof location!=='undefined'&&
        new URLSearchParams(location.search).get('contractLab')==='ct001'){
      const params=new URLSearchParams(location.search);
      params.set('ct001Stage',id);
      if(!params.has('ct001Seed'))params.set('ct001Seed',String(SEA_CT001_LAB.seedDefault));
      location.assign(location.pathname+'?'+params.toString());return;
    }
    if(name==='contracts'){this.goto('contracts');return;}
    if(name==='council'){this.goto('council');return;}
    if(name==='crew'){this.goto('crew');return;}
    if(name==='gallery'){this.goto('gallery');return;}
    if(name==='officer'&&scene.page==='crew'){
      if(id!=='none'&&!(typeof SEA_GUNNERY!=='undefined'&&SEA_GUNNERY.officer?.(id)))return;
      this.selectedOfficer=id==='none'?null:id;
      this.render('officer:'+id);
      this.notify(id==='none'?'Vaga de oficial liberada.':'Oficial recrutado para as próximas expedições desta sessão.');
      return;
    }
    if(name==='faction'&&id){
      const result=SeaProfile.joinFaction(id);
      this.render('faction:'+id);
      this.notify(result.ok?'O juramento foi aceito. A nau mudou de bandeira.':result.reason);
      return;
    }
    if(name==='desert'){
      const result=SeaProfile.leaveFaction();
      this.render('council');
      this.notify(result.ok?'A bandeira foi retirada. Uma expedição independente será exigida.':result.reason);
      return;
    }
    if(name==='contract'&&(['rescue','smuggle','hunt'].includes(id)||
        Object.hasOwn(SEA_FACTION_POLITICS.commissions,id))){
      if(scene.page!=='contracts')return;
      this.start('sandbox',id);return;
    }
    if(name==='menu'){this.goto('menu');return;}
    if(name==='yard'){
      if(scene.page==='yard'){
        if(!this.changeYardTab(id||'armas'))
          this.focusByAction(this.lastYardFocus);
      }else this.goto('yard',id||'armas');
      return;
    }
    if(name==='help'||name==='reset'){this.goto(name);return;}
    if(name==='buy'){
      const result=SeaProfile.buy(id);
      if(result.ok){this.render('buy:'+id);this.notify(result.evolved ?
        'A nau evoluiu para o estágio '+result.stage+'/20!' :
        (typeof SEA_ECONOMY_LAB!=='undefined'&&SEA_ECONOMY_LAB.active?'Melhoria experimental adquirida.':'Melhoria adquirida. A evolução depende da menor melhoria.'));}
      else this.notify(result.error||'Não foi possível concluir a compra.');
      return;
    }
    if(name==='compare-fps'){this.root.querySelector('#sea-port-fps-compare')?.click();return;}
    if(name==='export-fps'){this.exportPerformance();return;}
    if(name==='performance'){
      SEA_PERFORMANCE.toggle();this.render('performance');return;
    }
    if(name==='hull-size'&&typeof SEA_HULL_HUD!=='undefined'){
      SEA_HULL_HUD.togglePreference();this.render('hull-size');return;
    }
    if(name==='readability'){
      this.readable=!this.readable;
      try{localStorage.setItem(this.readableKey,this.readable?'1':'0');}
      catch(_){/* Still apply during this session on restricted browsers. */}
      this.render('readability');return;
    }
    if(name==='export-backup'){this.exportBackup();return;}
    if(name==='export-ct001'){this.exportCT001Report();return;}
    if(name==='export-economy'){this.exportEconomyReport();return;}
    if(name==='restore-file'){
      this.root.querySelector('#sea-port-backup')?.click();return;
    }
    if(name==='restore-rollback'){
      const snapshot=SEA_SAVE_TRANSFER.lastRollback();
      if(!snapshot){this.notify('Cópia anterior indisponível.');return;}
      this.pendingRestore=snapshot;this.restoreArmed=false;
      scene.page='restore';this.render('restore-cancel');return;
    }
    if(name==='restore-cancel'){
      this.pendingRestore=null;this.restoreArmed=false;
      this.goto('menu');return;
    }
    if(name==='restore-arm'){
      if(!this.pendingRestore||scene.page!=='restore')return;
      this.restoreArmed=true;this.render('restore-cancel');return;
    }
    if(name==='restore-confirm'){
      if(!this.pendingRestore||!this.restoreArmed||scene.page!=='restore')return;
      try{
        SEA_SAVE_TRANSFER.apply(this.pendingRestore.profile);
        this.pendingRestore=null;this.restoreArmed=false;
        scene.page='menu';this.render('mission');
        this.notify('Progresso restaurado. Save anterior guardado neste navegador.');
      }catch(err){
        this.restoreArmed=false;this.render('restore-cancel');
        this.notify(err.message||'Não foi possível restaurar o save.');
      }
      return;
    }
    if(name==='reset-confirm'){
      try{SEA_SAVE_TRANSFER.clearRollback();}
      catch(_){this.notify('Não foi possível apagar a cópia anterior. Reset cancelado.');return;}
      SeaProfile.reset();this.goto('menu');return;
    }
    if(name==='result-details'){
      const toggle=this.root?.querySelector('[data-action="result-details"]');
      const detail=this.root?.querySelector('#port-result-details');
      if(scene.page!=='result'||!toggle||!detail)return;
      detail.hidden=!detail.hidden;
      toggle.setAttribute('aria-expanded',String(!detail.hidden));
      toggle.textContent=detail.hidden?'VER RELATÓRIO DA VIAGEM ▾':'RECOLHER RELATÓRIO ▴';
      return;
    }
    if(name==='next'){
      const report=scene.report;
      const mode=report?.mode==='sandbox'?'sandbox':'mission';this.start(mode);
      return;
    }
    if(name==='gamepad'){SEA_CONTROL_MODE.toggle();this.render('gamepad');return;}
    if(name==='mute'){SEA_AUDIO.toggle();this.render('mute');return;}
    if(name==='volume'){
      SEA_MUSIC.setVolume(SEA_MUSIC.volume+(id==='up'?.05:-.05));
      this.render('volume:'+id);return;
    }
    if(name==='fx-volume'){
      SEA_AUDIO.setEffectsVolume(SEA_AUDIO.effectsVolume+(id==='up'?.1:-.1));
      this.render('fx-volume:'+id);return;
    }
    if(name==='import'){
      this.root.querySelector('#sea-port-tracks')?.click();return;
    }
  },
  navigableButtons() {
    return Array.from(this.root?.querySelectorAll('button[data-action]:not(:disabled)')||[])
      .filter(b=>{
        // Tabs are mouse/touch targets only. LB/RB and Q/E switch tabs.
        if(b.dataset.nav==='pointer')return false;
        const r=b.getBoundingClientRect?.();
        if(!r||r.width<=1||r.height<=1)return false;
        // Avoid buttons hidden by responsive layouts or any ancestor.
        return typeof b.getClientRects!=='function'||b.getClientRects().length>0;
      });
  },
  navigationZone(button) {
    // Keep primary screen controls together; audio and header controls are
    // intentionally secondary, accessible when navigating beyond the page.
    if(button.closest?.('#port-main'))return 'main';
    if(button.closest?.('.port-footer'))return 'footer';
    if(button.closest?.('.port-top'))return 'header';
    return 'other';
  },
  paintFocus(target) {
    if(!this.root)return;
    for(const previous of this.root.querySelectorAll('.is-controller-focused'))
      previous.classList.remove('is-controller-focused');
    target?.classList.add('is-controller-focused');
    if(this.scene?.page==='yard'&&target&&this.navigationZone(target)==='main'){
      this.lastYardFocus=target.dataset.action||null;
    }
  },
  focusTarget(target) {
    if(!target||!this.root)return false;
    this.paintFocus(target);
    target.focus({preventScroll:true});
    if(this.controllerMode||!window.matchMedia?.('(pointer:coarse)').matches)target.scrollIntoView({block:'nearest',inline:'nearest',behavior:'instant'});
    return true;
  },
  focusByAction(action) {
    const buttons=this.navigableButtons();
    const target=(action&&buttons.find(b=>b.dataset.action===action&&this.navigationZone(b)==='main'))||
      (action&&buttons.find(b=>b.dataset.action===action))||
      (this.scene?.page==='yard'&&buttons.find(b=>b.dataset.action?.startsWith('buy:')))||
      buttons.find(b=>b.dataset.action==='mission')||
      buttons.find(b=>this.navigationZone(b)==='main')||buttons[0];
    if(target)this.focusTarget(target);
  },
  moveFocus(direction) {
    const buttons=this.navigableButtons();
    if(!buttons.length)return false;
    const current=document.activeElement;
    if(!buttons.includes(current)){
      this.focusByAction(this.scene?.page==='menu'?'mission':
        this.scene?.page==='yard'?'yard:'+this.scene.yardGroup:null);
      return true;
    }
    const a=current.getBoundingClientRect();
    const ax=a.left+a.width/2,ay=a.top+a.height/2;
    const horizontal=direction==='left'||direction==='right';
    const sign=direction==='left'||direction==='up'?-1:1;
    const zone=this.navigationZone(current);
    const choices=[];
    for(const candidate of buttons){
      if(candidate===current)continue;
      const b=candidate.getBoundingClientRect();
      const bx=b.left+b.width/2,by=b.top+b.height/2;
      const along=sign*(horizontal?bx-ax:by-ay);
      if(along<=5)continue;
      const across=horizontal?by-ay:bx-ax;
      const overlap=horizontal?
        Math.max(0,Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)):
        Math.max(0,Math.min(a.right,b.right)-Math.max(a.left,b.left));
      const crossGap=horizontal?
        Math.max(0,b.top-a.bottom,a.top-b.bottom):
        Math.max(0,b.left-a.right,a.left-b.right);
      // Respect cardinal intent. Large diagonals, e.g. a faraway footer
      // button off to the right, should not hijack ↓ from the main grid.
      const purchaseNav=this.scene?.page==='yard'&&!horizontal&&
        candidate.dataset?.action?.startsWith('buy:')&&
        (current.dataset?.action?.startsWith('buy:')||current.dataset?.action==='menu');
      const returnNav=this.scene?.page==='yard'&&direction==='down'&&
        current.dataset?.action?.startsWith('buy:')&&candidate.dataset?.action==='menu'&&
        this.navigationZone(candidate)==='main';
      if(!purchaseNav&&!returnNav&&!overlap&&Math.abs(across)>Math.max(55,along*1.12))continue;
      const mainGap=horizontal?
        sign>0?Math.max(0,b.left-a.right):Math.max(0,a.left-b.right):
        sign>0?Math.max(0,b.top-a.bottom):Math.max(0,a.top-b.bottom);
      const category=this.navigationZone(candidate);
      const same=category===zone;
      // A straight line wins, then distance. Page controls take priority
      // over header/footer even when DOM positions happen to be closer.
      const score=mainGap+crossGap*3+Math.abs(across)*.12+
        (overlap?0:25);
      choices.push({candidate,same,score,along});
    }
    if(!choices.length)return false;
    const sameZone=choices.filter(c=>c.same);
    // In the yard, moving vertically among upgrade cards must not jump
    // straight to "VOLTAR" while another affordable purchase lies below.
    const buyCandidates=this.scene?.page==='yard'&&!horizontal&&
      (current.dataset?.action?.startsWith('buy:')||current.dataset?.action==='menu')?
      sameZone.filter(c=>c.candidate.dataset?.action?.startsWith('buy:')):[];
    const candidates=buyCandidates.length?buyCandidates:sameZone.length?sameZone:
      // Leaving the main page horizontally is usually an accidental
      // diagonal; use vertical movement to reach secondary controls.
      (horizontal&&zone==='main'?[]:choices);
    if(!candidates.length)return false;
    candidates.sort(buyCandidates.length?
      ((a,b)=>a.along-b.along||a.score-b.score):
      ((a,b)=>a.score-b.score||a.along-b.along));
    return this.focusTarget(candidates[0].candidate);
  },
  changeYardTab(target) {
    if(!this.scene||this.scene.page!=='yard'||!this.yardTabs.includes(target))return false;
    if(target===this.scene.yardGroup)return false;
    // Remember the gameplay selection even after a mouse click focused a
    // pointer-only tab. Never store a tab itself as a focus destination.
    const active=document.activeElement;
    const current=active?.dataset?.nav==='pointer'?
      this.lastYardFocus:(active?.dataset?.action||this.lastYardFocus||'');
    const source=SEA_UPGRADES.filter(u=>u.group===this.scene.yardGroup);
    const dest=SEA_UPGRADES.filter(u=>u.group===target);
    let nextFocus=null;
    if(current.startsWith('buy:')){
      const index=source.findIndex(u=>'buy:'+u.id===current);
      if(index>=0&&dest.length){
        const p=SeaProfile.load();
        const indexes=[Math.min(index,dest.length-1),...dest.map((_,i)=>i)];
        for(const i of indexes){
          const u=dest[i];
          if(p.gold>=SeaProfile.price(u,p.levels[u.id]||0)&&!(typeof SEA_ECONOMY_LAB!=='undefined'&&SEA_ECONOMY_LAB.active&&p.levels[u.id]>=20)){
            nextFocus='buy:'+u.id;break;
          }
        }
      }
    }else if(current==='menu')nextFocus='menu';
    this.scene.yardGroup=target;
    // Default picks the first affordable purchase or the in-page return,
    // never a tab. Avoid scene.start() and preserve scroll/focus.
    this.render(nextFocus);
    this.lastPadAt=0;this.lastPadDir='';
    return true;
  },
  switchYardTab(step) {
    if(!this.scene||this.scene.page!=='yard'||!step)return false;
    const tabs=this.yardTabs,index=tabs.indexOf(this.scene.yardGroup);
    return this.changeYardTab(tabs[((index<0?2:index)+step+tabs.length)%tabs.length]);
  },
  setControllerMode(active) {
    this.controllerMode=active;
    this.root?.classList?.toggle('port-ui--controller',active);
  },
  update(time) {
    const pad=SEA_GAMEPAD.poll();
    if(!pad.connected||!this.root)return;
    if(pad.left||pad.right||pad.up||pad.down||[0,1,4,5,9].some(i=>pad.just?.[i]))this.setControllerMode(true);
    if(pad.just?.[1]||pad.just?.[9]){
      if(this.scene?.page!=='menu')this.goto('menu');
      return;
    }
    if(this.scene?.page==='yard'){
      if(pad.just?.[4]&&!pad.just?.[5]){this.switchYardTab(-1);return;}
      if(pad.just?.[5]&&!pad.just?.[4]){this.switchYardTab(1);return;}
    }
    if(pad.just?.[0]){
      let current=document.activeElement;
      if(!this.navigableButtons().includes(current)){
        this.focusByAction(this.scene?.page==='menu'?'mission':
          this.scene?.page==='yard'?'yard:'+this.scene.yardGroup:null);
        current=document.activeElement;
      }
      if(current&&this.root.contains(current)&&!current.disabled)current.click();
      return;
    }
    let direction='';
    if((pad.left||pad.right)&&(pad.up||pad.down)){
      direction=Math.abs(pad.x||0)>Math.abs(pad.y||0)?
        (pad.left?'left':'right'):(pad.up?'up':'down');
    }else if(pad.left)direction='left';
    else if(pad.right)direction='right';
    else if(pad.up)direction='up';
    else if(pad.down)direction='down';
    if(!direction){this.lastPadDir='';return;}
    if(direction!==this.lastPadDir||time>=this.lastPadAt){
      this.moveFocus(direction);
      this.lastPadAt=time+(direction===this.lastPadDir?165:300);
      this.lastPadDir=direction;
    }
  },
  header(page,p) {
    const titles={menu:'O MAR DE SANGUE',yard:'ESTALEIRO',help:'DIÁRIO DE BORDO',
      reset:'O ESQUECIMENTO',result:'FIM DA EXPEDIÇÃO',
      contracts:'CONTRATOS DA COSTA SUL',crew:'HOMENS DO CONVÉS',gallery:'CRÔNICAS DO CAPITÃO',settings:'CONFIGURAÇÕES'};
    return '<header class="port-top">'+
      '<div class="port-top__brand"><span class="port-top__sigil" aria-hidden="true">✥</span>'+
      '<div><span class="port-eyebrow">CRÔNICAS DA CARCAÇA</span>'+
      '<span class="port-top__title"><span class="port-top__long">'+(titles[page]||titles.menu)+'</span><span class="port-top__short">'+(page==='menu'?'PORTO':page==='contracts'?'CONTRATOS':page==='crew'?'TRIPULAÇÃO':page==='gallery'?'CRÔNICAS':page==='result'?'EXPEDIÇÃO':page==='council'?'CONSELHO':titles[page]||'PORTO')+'</span></span></div></div>'+
      '<div class="port-top__right">'+
      '<span class="port-top__coins"><span aria-hidden="true">◈</span> '+this.num(p.gold)+' OURO</span>'+
      (page==='result'?'':page==='settings'?
        '<button type="button" class="port-mini" data-action="settings-back"><span class="port-top__long">← VOLTAR AO PORTO</span><span class="port-top__short">← Voltar</span></button>':
        '<button type="button" class="port-mini port-mini--settings" data-action="settings" aria-label="Abrir configurações"><span class="port-top__long">⚙ CONFIGURAÇÕES</span><span class="port-top__short" aria-hidden="true">⚙</span></button>'+
        (page!=='menu'?'<button type="button" class="port-mini" data-action="menu"><span class="port-top__long">← VOLTAR AO PORTO</span><span class="port-top__short">← Voltar</span></button>':''))+
      '</div></header>';
  },
  music() {
    const musicPercent=Math.round(SEA_MUSIC.volume*100);
    const effectsPercent=Math.round(SEA_AUDIO.effectsVolume*100);
    return '<div class="port-sound" aria-label="Controles de áudio">'+
      '<div class="port-sound__group" aria-label="Volume da música">'+
        '<span class="port-sound__label">♫ MÚSICA</span>'+
        '<button data-action="volume:down" type="button" aria-label="Diminuir volume da música">−</button>'+
        '<span class="port-sound__volume" aria-label="Volume da música: '+musicPercent+'%">'+musicPercent+'%</span>'+
        '<button data-action="volume:up" type="button" aria-label="Aumentar volume da música">+</button>'+
      '</div>'+
      '<div class="port-sound__group" aria-label="Volume dos efeitos">'+
        '<span class="port-sound__label">✹ EFEITOS</span>'+
        '<button data-action="fx-volume:down" type="button" aria-label="Diminuir volume dos efeitos">−</button>'+
        '<span class="port-sound__volume" aria-label="Volume dos efeitos: '+effectsPercent+'%">'+effectsPercent+'%</span>'+
        '<button data-action="fx-volume:up" type="button" aria-label="Aumentar volume dos efeitos">+</button>'+
      '</div>'+
      '<button data-action="mute" type="button" aria-pressed="'+(!SEA_AUDIO.enabled)+'" aria-label="Ligar ou desligar todo o áudio">'+
        (SEA_AUDIO.enabled?'SILENCIAR TUDO':'ATIVAR SOM')+'</button>'+
      '<button data-action="import" type="button">TROCAR TRILHAS</button>'+
      '<small data-music-status>'+this.text(SEA_MUSIC.status())+'</small>'+
      '</div>';
  },
  settings() {
    const rollback=SEA_SAVE_TRANSFER.lastRollback();
    const hasHullHUD=typeof SEA_HULL_HUD!=='undefined';
    const largeHull=hasHullHUD&&SEA_HULL_HUD.readPreference();
    const card=(label,subtitle,content,extra='')=>
      '<section class="port-settings__card '+extra+'" aria-label="'+label+'">'+
      '<div class="port-settings__heading"><h2>'+label+'</h2><p>'+subtitle+'</p></div>'+
      content+'</section>';
    const controls=(action,label,desc='',disabled='')=>
      '<button class="port-settings__button" type="button" data-action="'+action+'" '+disabled+'>'+
      '<strong>'+label+'</strong>'+(desc?'<small>'+desc+'</small>':'')+'</button>';
    return '<main class="port-page port-settings" id="port-main">'+
      '<section class="port-page__header"><span class="port-eyebrow">MESA DO CAPITÃO · PREFERÊNCIAS</span>'+
      '<h1>CONFIGURAÇÕES</h1>'+
      '<p>Áudio, acessibilidade, relatórios e arquivos da viagem em um só lugar.</p></section>'+
      '<div class="port-settings__grid">'+
      card('ÁUDIO','Ajustes independentes de música, efeitos e trilhas.',this.music())+
      card('INTERFACE','Leitura e controles de navegação no celular.',
        '<div class="port-settings__buttons">'+
        '<button class="port-settings__button" type="button" data-action="readability" aria-pressed="'+this.readable+'">'+
        '<strong>'+(this.readable?'TEXTO PADRÃO':'AMPLIAR TEXTO')+'</strong>'+
        '<small>'+(this.readable?'Restaurar o tamanho compacto':'Aumentar textos e legendas do menu')+'</small></button>'+
        (hasHullHUD?'<button class="port-settings__button" type="button" data-action="hull-size" aria-pressed="'+largeHull+'">'+
          '<strong>'+(largeHull?'CASCO: AMPLIADO':'CASCO: PADRÃO')+'</strong><small>Valor atual / máximo · tamanho independente do menu · celular</small></button>':'')+
         '<button class="port-settings__button" type="button" data-action="gamepad" aria-pressed="'+SEA_CONTROL_MODE.gamepad+'">'+
         '<strong>GAMEPAD: '+(SEA_CONTROL_MODE.gamepad?'ATIVADO':'DESATIVADO')+'</strong>'+
         '<small>'+(SEA_CONTROL_MODE.gamepad?'Mostrar controles táteis novamente':'Ocultar leme e botões de combate no celular')+'</small></button>'+
        '</div><p class="port-settings__note">A preferência é guardada apenas neste navegador.</p>')+
      card('DESEMPENHO','Diagnóstico opcional; não altera jogo nem progresso.',
        '<div class="port-settings__buttons">'+
        '<button class="port-settings__button" type="button" data-action="performance" aria-pressed="'+SEA_PERFORMANCE.enabled+'">'+
        '<strong>'+(SEA_PERFORMANCE.enabled?'OCULTAR FPS':'MOSTRAR FPS')+'</strong>'+
        '<small>Indicador durante a navegação · atalho F3</small></button>'+
        controls('export-fps','BAIXAR RELATÓRIO FPS','Última viagem disponível',
          SEA_PERFORMANCE.report()?'':'disabled title="Ative o diagnóstico e conclua uma viagem"')+
        controls('compare-fps','COMPARAR FPS .JSON','Comparação local de dois relatórios')+'</div>')+
      card('DADOS E PROGRESSO','Faça uma cópia antes de trocar ou apagar o progresso.',
        '<div class="port-settings__buttons">'+
        controls('export-backup','↓ GUARDAR SAVE .JSON','Exportar progresso atual (v4)')+
        controls('restore-file','↑ RESTAURAR SAVE .JSON','Conferir e confirmar importação')+
        (rollback?controls('restore-rollback','↶ DESFAZER RESTAURAÇÃO','Recuperar o save anterior'):'')+
        '</div><div class="port-settings__danger">'+
        controls('reset','REINICIAR PROGRESSO','Apagar o progresso deste dispositivo, com confirmação')+
        '</div>','port-settings__card--data')+
      '</div><div class="port-page__foot">'+
      this.button('settings-back','VOLTAR AO PORTO','Continuar a sua jornada','←','port-choice--return')+
      '</div></main>';
  },
  yardSummary(p) {
    const experimental=typeof SEA_ECONOMY_LAB!=='undefined'&&SEA_ECONOMY_LAB.active;
    const prices=SEA_UPGRADES.filter(u=>!experimental||(p.levels[u.id]||0)<20)
      .map(u=>SeaProfile.price(u,p.levels[u.id]||0));
    const affordable=prices.filter(cost=>cost<=p.gold).length;
    if(affordable)return affordable+' '+(affordable===1?'melhoria disponível':'melhorias disponíveis')+' · com seu ouro atual';
    if(!prices.length)return 'Todas as melhorias disponíveis no limite';
    return 'Faltam '+this.num(Math.max(0,Math.min(...prices)-p.gold))+' ouro para a próxima melhoria';
  },
  missionBrief(p) {
    const stage=p.mission||1;
    if(typeof seaMissionPlan!=='function'||typeof SEA_ECONOMY==='undefined')
      return 'Etapa '+this.num(stage)+' · 25% do saque ao cofre';
    const plan=seaMissionPlan(stage);
    const goal=plan.objective==='boss'?'Derrote '+(SEA_FOES[plan.boss]?.name||'o chefe'):
      plan.objective==='kill'?'Afunde '+this.num(plan.targetKills)+' inimigos':
      plan.objective==='cargo'?'Recupere '+this.num(plan.targetGold)+' ouro':
      plan.objective==='survive'?'Sobreviva '+this.num(plan.survivalTime)+'s':
      'Afunde '+this.num(plan.huntTarget)+' '+(plan.huntTarget===1?'fragata':'fragatas');
    // Commission only, if victorious, with the same retention and vault formula.
    const gross=SEA_MATH.safe(Math.floor(SEA_ECONOMY.missionCommission(stage)*(1+(p.levels?.cofre||0)*.15)));
    const net=SEA_MATH.safe(Math.floor(gross*SEA_ECONOMY.missionPayoutMultiplier));
    return 'Etapa '+this.num(stage)+' · '+goal+' · Comissão líquida '+this.num(net)+' ouro + 25% do saque';
  },
  activeOfficer(){
    return typeof SEA_GUNNERY!=='undefined'?SEA_GUNNERY.officer?.(this.selectedOfficer)||null:null;
  },
  crew(p=SeaProfile.load()){
    const active=this.activeOfficer(),officers=typeof SEA_GUNNERY!=='undefined'?SEA_GUNNERY.officers?.().map(o=>SEA_GUNNERY.officer(o.id,p.officerXP?.[o.id]))||[]:[];
    return '<main class="port-page" id="port-main">'+
      '<div class="port-page__header"><span class="port-eyebrow">COMPANHEIROS DO MAR RUBRO</span>'+
      '<h1>HOMENS DO CONVÉS</h1><p>Uma vaga de oficial. Recrutamento gratuito; a escolha vale pela sessão, a experiência fica no save. Nível 2: 30 XP; nível 3: 75 XP. Missões e Mar Sem Fim; contratos e laboratórios não recebem o bônus.</p>'+
      '<p role="status">A BORDO: '+this.text(active?.name||'NENHUM OFICIAL')+'</p></div>'+
      '<section class="port-actions" aria-label="Recrutar oficial">'+officers.map(o=>{
        const identity=SEA_GUNNERY.officerIdentity(o.id),quest=SEA_GUNNERY.personalQuest(o.id);
        const mission=p.officerTrophies?.[o.id]===true?'RELÍQUIA: '+quest.relic+' · Lealdade inicial 70':
            'MISSÃO: '+quest.title+' — '+quest.goal;
        return this.button('officer:'+o.id,(identity?.name||o.name).toUpperCase()+' · N'+o.rank,
          o.name+' · '+(o.next===null?'MESTRE · ':o.xp+'/'+o.next+' XP · ')+o.effect+
          ' · '+(identity?.trait||'')+'. '+(identity?.bio||'')+' '+SEA_GUNNERY.officerAffinity(o.id)+' · '+mission+(active?.id===o.id?' · A BORDO':''),o.icon,active?.id===o.id?'port-choice--primary':'');
      }).join('')+
        this.button('officer:none','DISPENSAR OFICIAL','Navegar sem bônus de oficial','×','')+
        this.button('gallery','GALERIA DO CAPITÃO','Relíquias, conquistas e últimas expedições','✦','')+
        '</section><div class="port-page__foot">'+this.button('menu','VOLTAR AO PORTO','','←','port-choice--return')+'</div></main>';
  },
  gallery(p){
    const g=typeof SEA_GUNNERY!=='undefined'?SEA_GUNNERY:null;
    const relics=g?.officers?.()||[],achievements=g?.captainAchievements?.(p)||[];
    const history=Array.isArray(p.captainChronicle)?p.captainChronicle.slice(0,12):[];
    const section=(title,items,empty,label=title)=>'<section class="port-chronicle" aria-label="'+this.text(label)+'"><h2>'+this.text(title)+'</h2>'+
      (items.length?'<ol>'+items.map(([a,b])=>'<li><strong>'+this.text(a)+'</strong><span>'+this.text(b)+'</span></li>').join('')+'</ol>':'<p>'+this.text(empty)+'</p>')+'</section>';
    return '<main class="port-page" id="port-main"><div class="port-page__header"><span class="port-eyebrow">O MAR NÃO ESQUECE</span>'+
      '<h1>GALERIA DO CAPITÃO</h1><p>Relíquias permanentes, marcos da campanha e as últimas 12 expedições reais. Conquistas reconhecem o progresso anterior; o diário começa na v188.</p></div>'+
      section('RELÍQUIAS · '+relics.filter(o=>p.officerTrophies?.[o.id]===true).length+'/'+relics.length,
        relics.map(o=>{const q=g.personalQuest(o.id),owned=p.officerTrophies?.[o.id]===true;
          return [(owned?'✦ ':'○ ')+q.relic,(g.officerIdentity(o.id)?.name||o.name)+' · '+(owned?q.story+' · Lealdade inicial 70':q.goal)];}),'Nenhuma relíquia disponível.')+
      section('CONQUISTAS · '+achievements.filter(a=>a.unlocked).length+'/'+achievements.length,
        achievements.map(a=>[(a.unlocked?'✦ ':'○ ')+a.title,a.goal+' · '+this.num(a.current)+'/'+this.num(a.target)]),'Nenhuma conquista disponível.')+
      section('DIÁRIO DE BORDO · '+history.length+'/12',history.map(e=>{
        const mode=e.mode==='contract'?'CONTRATO':e.mode==='mission'?'MISSÃO '+e.stage:'MAR SEM FIM · ONDA '+e.wave;
        const outcome=({won:'VITÓRIA',withdrawn:'RETIRADA',lost:'DERROTA'})[e.result]||'RETORNO';
        return ['#'+e.sortie+' · '+mode+' · '+outcome,
          this.num(e.gold)+' ouro creditado · '+e.kills+' abates · '+e.islands+' ilhas · '+e.survey+' marcos · '+e.captures+' rendições'+
          (e.officer?' · '+(g?.officerIdentity(e.officer)?.name||'Oficial'):'')];
      }),'Nenhuma expedição registrada desde a v188.','Diário de bordo')+
      '<div class="port-page__foot">'+this.button('crew','VOLTAR À TRIPULAÇÃO','','←','port-choice--return')+'</div></main>';
  },
  home(p) {
    const stats=SeaProfile.stats(p);
    const labActive=typeof location!=='undefined'&&
      new URLSearchParams(location.search).get('contractLab')==='ct001';
    const labSettings=labActive?SEA_CT001_LAB.config(location.search,p.mission):null;
    const progression=SEA_CONTRACT_STATE.normalize(p.contractProgress);
    const coming=progression.pendingEffects.filter(e=>e.expiresOnSortie===p.sorties+1)
      .map(e=>SEA_CONTRACT_EFFECTS.descriptions[e.id]||e.id);
    return '<div class="port-layout port-layout--home'+(labActive?' port-layout--lab':'')+'">'+
      '<aside class="port-aside port-aside--l">'+
        '<div class="port-aside__frame"><span class="port-eyebrow">ÁGUAS PROIBIDAS</span>'+
          '<h2>A costa dos condenados</h2>'+
          '<img loading="lazy" alt="" class="port-aside__ship" src="'+this.img('ship_spectral')+'">'+
          '<p>Além da última luz, pactos, naufrágios e cidades submersas disputam o mesmo horizonte.</p>'+
          '<span class="port-aside__line">✦ O mar sempre cobra seu preço</span>'+
        '</div></aside>'+
      '<main class="port-center" id="port-main">'+
        '<section class="port-hero" aria-labelledby="port-title">'+
          '<div class="port-hero__haze" aria-hidden="true"></div>'+
          '<div class="port-hero__copy"><span class="port-eyebrow">UM ROGUELITE NAVAL EM CARCAÇA</span>'+
            '<h1 id="port-title">O MAR<br><em>DE SANGUE</em></h1>'+
            '<p>RECOMPENSAS EM DOBRO.<br>O oceano cobra cada erro.</p>'+
          '</div>'+
          '<img class="port-hero__ship" src="'+
            (p.faction?.allegiance?('./'+SEA_FACTIONS.visualPreview(p.faction.allegiance,SEA_PLAYER_SHIP.stage(p.levels))):this.img('ship_flagship'))+
            '" alt="Navio do capitão navegando pelas águas malditas">'+
          '<span class="port-hero__seal" aria-hidden="true">✦</span>'+
        '</section>'+
        '<div class="port-section-label"><span>ESCOLHA O TEU DESTINO</span><span>✣</span></div>'+ 
        (coming.length?'<p class="port-contract-card__ledger" role="status"><strong>PRÓXIMA VIAGEM:</strong> '+
          coming.map(text=>this.text(text)).join(' · ')+'</p>':'')+
        '<div class="port-actions">'+
          this.button('mission','MISSÕES',this.missionBrief(p),'⚔','port-choice--primary')+
          this.button('sandbox',labActive?'TESTAR CT-001 · M'+labSettings.stage:'MAR SEM FIM',
            labActive?(labSettings.benchmark?'Navio de referência · save protegido':'Navio do capitão · save protegido'):
              'Saque integral · onda '+this.num(p.bestWave),'∞','')+
          (labActive?SEA_CT001_LAB.scenarios.map(stage=>
            this.button('ct001-scenario:'+stage,'CENÁRIO M'+stage,
              'Equipamento temporário · posição inicial reproduzível','⚑','')
          ).join(''):'')+
          this.button('yard:armas','ESTALEIRO',this.yardSummary(p),'⚒','')+
          this.button('help','DIÁRIO DE BORDO','Comandos, regras e navegação','☷','')+
          this.button('contracts','CONTRATOS DA COSTA SUL','Três dossiês · escolhas, riscos e comissões','⚓','port-choice--contract')+
          this.button('council','CONSELHO DAS TRÊS BANDEIRAS',
            p.faction?.allegiance?'Bandeira atual: '+SEA_FACTIONS.definitions[p.faction.allegiance].label:
            'Faça alianças e transforme a sua embarcação','⚑','')+
          this.button('crew','TRIPULAÇÃO',this.activeOfficer()?this.activeOfficer().name+' · Oficiais, relíquias e galeria do capitão':'Recrute um oficial · Relíquias e galeria do capitão','⚑','port-choice--crew')+
        '</div>'+
        '<div class="port-statbar" aria-label="Estado da embarcação">'+
          '<div><span>CASCO</span><strong>'+this.num(stats.maxHP)+'</strong></div>'+
          '<div><span>CANHÕES</span><strong>'+this.num(stats.cannonDamage)+'</strong></div>'+
          '<div><span>VELAS</span><strong>'+this.num(stats.maxSpeed)+'</strong></div>'+
          '<div><span>EXPEDIÇÕES</span><strong>'+this.num(p.sorties)+'</strong></div>'+
        '</div>'+
        '<div class="port-bottom port-bottom--quiet"><span>O PODER TEM UM PREÇO. O MAR, OUTRO.</span></div>'+
      '</main>'+
      '<aside class="port-aside port-aside--r">'+
        '<div class="port-aside__frame"><span class="port-eyebrow">DIÁRIO DA FROTA</span>'+
          '<h2>Sobreviventes do mar rubro</h2>'+
          '<img loading="lazy" alt="" class="port-aside__ship port-aside__ship--right" src="'+this.img('ship_royal')+'">'+
          '<div class="port-tally"><div><span>VITÓRIAS</span><strong>'+this.num(p.wins)+'</strong></div>'+
            '<div><span>NAVIOS AFUNDADOS</span><strong>'+this.num(p.kills)+'</strong></div>'+
            '<div><span>ABALROAMENTOS</span><strong>'+this.num(p.rammings)+'</strong></div>'+
          '</div>'+
          '<p>O ouro está seguro no cofre. A próxima viagem não tem essa garantia.</p>'+
        '</div></aside></div>';
  },
  council(p) {
    const f=SEA_FACTIONS.normalize(p.faction);
    const level=SEA_PLAYER_SHIP.stage(p.levels);
    const active=f.allegiance?SEA_FACTIONS.definitions[f.allegiance].label:'NAVEGAÇÃO INDEPENDENTE';
    const cards=SEA_FACTIONS.ids.map(id=>{
      const def=SEA_FACTIONS.definitions[id],score=p.alignment[id]||0,
        eligible=SEA_FACTIONS.status(p,id),joined=f.allegiance===id;
      const col=(level-1)%5,row=Math.floor((level-1)/5);
      const tasks=[
        ['RECONHECIMENTO',score>=20],
        ['CONFIANÇA · '+score+'/40',score>=40],
        ['PROVA DE LEALDADE',f.proofs[id]===true]
      ];
      return '<article class="port-faction-card" style="--faction-color:'+def.color+'">'+
        '<div class="port-faction-card__icon">'+def.sigil+'</div>'+
        '<h2>'+this.text(def.name)+'</h2>'+
        '<p>'+this.text(def.subtitle)+'</p>'+
        '<p class="port-faction-card__perk">'+this.text(
          id==='sobreviventes'?'+10% de cura nos templos · caçado pela Corte':
          id==='corte'?'10% mais ouro recolhido · patrulhas comuns aliadas':
          '+7% de dano dos canhões · rituais geram 10% mais maldição')+'</p>'+
        '<div class="port-faction-card__ship"><div class="port-faction-card__atlas" role="img" '+
        'aria-label="Navio da facção '+this.text(def.label)+' no estágio '+level+'" '+
        ((id==='sobreviventes'||id==='culto'||id==='corte')&&level===20 ?
          'style="background-image:url(./'+SEA_FACTIONS.visualPreview(id,level)+
          ');background-position:center;background-size:contain"' :
          'style="background-image:url(./'+def.atlas+');background-position:-'+
            (col*150)+'px -'+(row*200)+'px"')+'></div></div>'+
        '<p class="port-faction-card__trial"><strong>PROVA</strong> '+this.text(def.trial)+'</p>'+
        '<div class="port-faction-card__meter"><span style="width:'+Math.min(100,score)+'%"></span></div>'+
        '<div class="port-faction-card__tasks">'+tasks.map(([label,done])=>
          '<div><span aria-hidden="true">'+(done?'◆':'◇')+'</span> '+this.text(label)+'</div>').join('')+'</div>'+
        (joined?'<div class="port-faction-card__active">✦ SUA BANDEIRA ATUAL</div>':
          '<button class="port-faction-card__join" type="button" data-action="faction:'+id+
          '" '+(!eligible.ok?'disabled ':'')+'>'+
          (eligible.ok?'PRESTAR JURAMENTO':'JURAMENTO INDISPONÍVEL')+'</button>')+
        (!joined&&!eligible.ok?'<p class="port-faction-card__reason">'+
          this.text(eligible.reason)+'</p>':'')+
        '</article>';
    }).join('');
    return '<main class="port-page port-council" id="port-main">'+
      '<section class="port-page__header"><span class="port-eyebrow">PORTOMONTE · PODERES DA COSTA</span>'+
      '<h1>O CONSELHO DAS TRÊS BANDEIRAS</h1>'+
      '<p>A reputação abre portas. Uma prova demonstra seu compromisso. Só um juramento transforma sua nau.</p>'+
      '<p class="port-council__current">BANDEIRA: <strong>'+this.text(active)+'</strong>'+
        ' · EVOLUÇÃO VISUAL <strong>'+level+'/20</strong></p></section>'+
      '<section class="port-council__grid">'+cards+'</section>'+
      '<section class="port-council__footer"><p>Um único juramento de cada vez. Os estágios e as melhorias permanecem. '+
      'Renunciar custa 20 pontos de confiança da facção abandonada e exige uma expedição sem bandeira.</p>'+
      (f.allegiance?this.button('desert','RENUNCIAR AO JURAMENTO',
        'Perder 20 pontos de reputação · uma viagem independente','⚑',''):'')+
      this.button('menu','VOLTAR AO PORTO','','←','port-choice--return')+
      '</section></main>';
  },
  contracts(){
    const rescue=SEA_CONTRACTS.offers.rescue,smuggle=SEA_CONTRACTS.offers.smuggle,
      hunt=SEA_CONTRACTS.offers.hunt,profile=SeaProfile.load();
    const flow=typeof SEA_CONTRACT_FLOW!=='undefined'&&SEA_CONTRACT_FLOW.active;
    const progress=(flow?SEA_CONTRACT_FLOW.model:SEA_CONTRACT_STATE).normalize(profile.contractProgress);
    if(flow){
      const offer=SEA_CONTRACT_FLOW.offer(profile);
      const status={offered:'DISPONÍVEL',accepted:'ACEITO',done:'CONCLUÍDO',failed:'FRACASSADO'};
      const effects=progress.pendingEffects.filter(e=>e.expiresOnSortie===profile.sorties+1);
      return '<main class="port-page port-contracts" id="port-main">'+
        '<section class="port-contracts__intro"><span class="port-eyebrow">LABORATÓRIO · PERFIL TEMPORÁRIO</span>'+
        '<h1>CONTRATAÇÃO EXPERIMENTAL</h1><p>Uma oferta de teste. Ouro, reputação e efeitos valem apenas nesta sessão; recarregar descarta tudo.</p>'+
        (effects.length?'<p class="port-contract-card__ledger"><strong>PRÓXIMA EXPEDIÇÃO:</strong> '+effects.map(e=>this.text(SEA_CONTRACT_EFFECTS.descriptions[e.id])).join(' · ')+'</p>':'')+
        '</section><section class="port-contracts__grid">'+
        '<article class="port-contract-card port-contract-card--rescue"><h2>O DÍZIMO DOS AFOGADOS</h2>'+
        '<p>'+this.text(offer?status[offer.status]:'SEM OFERTA')+' · MISSÃO '+this.num(profile.mission)+'</p>'+
        '<p>Intercepte um transporte de tributos da Corte. Escolha entre libertar prisioneiros, tomar o cofre ou negociar o manifesto.</p>'+
        '<div class="port-contract-card__terms"><div><span>PRÊMIO BASE EXPERIMENTAL</span><strong>◈ '+this.num(SEA_CT001.baseBounty(profile.mission))+' OURO</strong></div></div>'+
        (offer?.status==='offered'?this.button('flow-accept','ACEITAR OFERTA','Preparar a embarcação antes da partida','⚑','port-choice--primary'):
          offer?.status==='accepted'?this.button('flow-depart','PARTIR PARA O CONTRATO','Interceptar o comboio','⚓','port-choice--primary')+
            this.button('yard:armas','PREPARAR A NAU','Abrir o estaleiro','⚒','')+
            this.button('flow-abandon','ABANDONAR OFERTA','Encerra a instância sem prêmio','×',''):
          '<p>Oferta encerrada. Sem repetição nesta missão. Uma nova vitória na campanha experimental gera outra oferta.</p>')+
        '</article>'+this.button('menu','VOLTAR AO PORTO','Escolha a próxima expedição','←','')+'</section></main>';
    }
    const nextEffects=progress.pendingEffects.filter(e=>e.expiresOnSortie===profile.sorties+1);
    const effectInfo=nextEffects.map(e=>SEA_CONTRACT_EFFECTS.descriptions[e.id]||e.id);
    const politics=typeof SEA_FACTION_POLITICS!=='undefined'?SEA_FACTION_POLITICS:null;
    const factionId=politics?.allegiance(profile);
    const assignment=politics?Object.entries(politics.commissions)
      .find(([id])=>politics.commission(id,profile)):null;
    const commission=assignment?assignment[1]:null;
    const commissionBounty=assignment?politics.bounty(profile,assignment[0]):0;
    const dossier=(type,code,icon,short,offer,stake,prize,ledger,action)=>
      '<article class="port-contract-card port-contract-card--'+type+'" aria-label="'+this.text(offer.title)+'">'+
        '<div class="port-contract-card__top"><span class="port-contract-card__icon" aria-hidden="true">'+icon+'</span>'+
          '<div><span class="port-contract-card__file">PROCESSO '+code+' · '+this.text(short)+'</span>'+
          '<h2>'+this.text(offer.title)+'</h2></div></div>'+
        '<p class="port-contract-card__pitch">'+this.text(offer.description)+'</p>'+
        '<div class="port-contract-card__terms"><div><span>RECOMPENSA BASE</span><strong>◈ '+this.num(prize)+' OURO</strong></div>'+
        '<div><span>CONDIÇÃO</span><strong>'+stake+'</strong></div></div>'+
        '<p class="port-contract-card__ledger">'+ledger+'</p>'+
        action+'</article>';
    return '<main class="port-page port-contracts" id="port-main">'+
      '<section class="port-contracts__intro" role="region" aria-labelledby="port-contract-title">'+
        '<span class="port-eyebrow">ARQUIVO DOS MORTOS · LICITAÇÕES DO MAR RUBRO</span>'+
        '<h1 id="port-contract-title">CONTRATOS DA COSTA SUL</h1>'+
        '<p>O mesmo mar alimenta comunidades, sustenta a Corte e esconde seus contrabandistas. Não há trabalho neutro: escolha quem vai cobrar o preço da viagem.</p>'+
        '<div class="port-contracts__rules"><span>⚑ EXPEDIÇÕES INDEPENDENTES</span>'+
          '<span>◈ PRÊMIO SOMENTE COM OBJETIVO CUMPRIDO</span>'+
          '<span>⚓ SUA DECISÃO MUDA A ROTA</span></div>'+
        (effectInfo.length?'<p class="port-contract-card__ledger"><strong>EFEITOS DA PRÓXIMA VIAGEM:</strong> '+
          effectInfo.map(x=>this.text(x)).join(' · ')+'</p>':'')+
      '</section>'+
      '<section class="port-contracts__grid" aria-label="Dossiês disponíveis">'+
      dossier('rescue','01','⚓','REFUGIADOS',rescue,'DOIS PORTOS',rescue.bounty,
        '<strong>QUEM GANHA:</strong> os náufragos e Deméter. <strong>O DILEMA:</strong> evacuação seletiva ou todos a bordo por +160 ouro, com corsário no encalço.',
        this.button('contract:rescue','ACEITAR RESGATE','Salvar os feridos ou arriscar a nau por todos','⚓','port-choice--primary'))+
      dossier('smuggle','02','✥','CARGA PROIBIDA',smuggle,'FISCALIZAÇÃO',smuggle.bounty,
        '<strong>QUEM GANHA:</strong> compradores ocultos ou a Corte. <strong>O DILEMA:</strong> entregar na sombra (+12 maldição), subornar fiscais ou denunciar os compradores.',
        this.button('contract:smuggle','ACEITAR CONTRABANDO','Fugir da inspeção e escolher o destino da carga','✥',''))+
      dossier('hunt','03','⚔','MANDADO DE CAÇA',hunt,'PERSEGUIÇÃO',hunt.bounty,
        '<strong>QUEM GANHA:</strong> quem silenciar o desertor. <strong>O DILEMA:</strong> perseguição rápida ou investigar provas para ganhar 55 segundos e abrir mão de 28% do prêmio.',
        this.button('contract:hunt','ACEITAR CAÇADA','Investigar o naufrágio e escolher a abordagem','⚔',''))+
      '<article class="port-contract-card port-contract-card--commission" aria-label="Comissão de facção">'+
        '<div class="port-contract-card__top"><span class="port-contract-card__icon" aria-hidden="true">⚑</span>'+
        '<div><span class="port-contract-card__file">PROCESSO 04 · JURAMENTO</span>'+
        '<h2>COMISSÃO DA BANDEIRA</h2></div></div>'+
        (commission?
          '<p class="port-contract-card__pitch"><strong>'+this.text(commission.title)+'</strong> · '+this.text(commission.desc)+'</p>'+
          '<div class="port-contract-card__terms"><div><span>PAGAMENTO</span><strong>◈ '+
            this.num(commissionBounty)+' OURO</strong></div><div><span>EFEITO</span><strong>+8 CONFIANÇA SE CUMPRIDA</strong></div></div>'+
          '<p class="port-contract-card__ledger">Sua bandeira paga por resultados, não por promessas. Trair compradores em uma comissão do Culto não concede a confiança prometida.</p>'+
          this.button('contract:'+assignment[0],'ACEITAR COMISSÃO DA BANDEIRA',
            'Missão exclusiva para '+SEA_FACTIONS.definitions[factionId].label,'⚑','port-choice--primary'):
          '<p class="port-contract-card__pitch">A Corte, o Culto e os Sobreviventes oferecem contratos diferentes. Nenhuma facção emprega capitães que ainda não prestaram juramento.</p>'+
          this.button('council','CONHECER AS TRÊS BANDEIRAS',
            'Escolher um juramento desbloqueia uma comissão exclusiva','⚑',''))+
      '</article></section>'+
      '<div class="port-page__foot">'+this.button('menu','VOLTAR AO PORTO','','←','port-choice--return')+'</div>'+
    '</main>';
  },
  // Pure next-level comparison, using the same formulas as departure.
  upgradePreview(p,id) {
    if(!p?.levels||typeof SeaProfile.stats!=='function'||!SEA_UPGRADES.some(u=>u.id===id))return [];
    const level=p.levels[id]||0;
    if(level>=999999)return ['LIMITE DE NÍVEL CARREGADO PELO SAVE'];
    const next={...p,levels:{...p.levels,[id]:level+1}};
    const a=SeaProfile.stats(p),b=SeaProfile.stats(next);
    const fmt=(v,d=2)=>Number(v).toLocaleString('pt-BR',{maximumFractionDigits:d});
    const line=(label,x,y,unit='',d=2)=>{
      if(!Number.isFinite(x)||!Number.isFinite(y))return null;
      const from=fmt(x,d),to=fmt(y,d);
      return label+': '+from+(from===to?(x===y?' (sem ganho neste nível)':' → '+to+' (ganho inferior à precisão)'):' → '+to)+unit;
    };
    const stat=(label,key,unit='',scale=1,d=2)=>line(label,a[key]*scale,b[key]*scale,unit,d);
    const gun=typeof SEA_GUNNERY!=='undefined'?SEA_GUNNERY:null;
    const impulse=typeof SEA_IMPULSE!=='undefined'?SEA_IMPULSE:null;
    let rows=[];
    switch(id){
      case 'casco':rows=[stat('Integridade','maxHP',' PV',1,0),stat('Proteção de rochas','rockReduction','%',100)];break;
      case 'blindagem':rows=[stat('Proteção de projéteis','armor','%',100),stat('Proteção de rochas','rockReduction','%',100)];break;
      case 'velas':rows=[stat('Velocidade máxima','maxSpeed',' u/s',1,0),stat('Aceleração','accel',' u/s²',1,0)];break;
      case 'leme':rows=[stat('Giro','turnSpeed',' rad/s',1,3)];break;
      case 'impulso':if(impulse)rows=[line('Recarga da arrancada',impulse.cooldown(level),impulse.cooldown(level+1),' s',3)];break;
      case 'canhoes':rows=[stat('Dano base por projétil','cannonDamage',' PV',1,0)];break;
      case 'cadencia':rows=[gun?line('Preparação',gun.chargeMs(level)/1000,gun.chargeMs(level+1)/1000,' s',3):null,stat('Intervalo mínimo','reload',' ms',1,1)];break;
      case 'bateria':
        rows=[stat('Projéteis por bordo','balls','',1,0)];
        if(b.balls===a.balls&&b.balls<7)rows.push('Próximo projétil: nível '+(Math.floor(level/3)+1)*3);
        if(b.balls===7)rows.push('Máximo de 7 projéteis por bordo');
        break;
      case 'alcance':rows=[stat('Velocidade do projétil','shotSpeed',' u/s',1,0),stat('Duração do projétil','shotTTL',' s')];break;
      case 'esporao':rows=[stat('Multiplicador de abalroamento','ramDamage','×')];break;
      case 'reforco':rows=[stat('Proteção de choque','ramProtection','%',100),gun?line('Recuo base',gun.recoil(a.cannonDamage,a.balls,level,1.5),gun.recoil(b.cannonDamage,b.balls,level+1,1.5),' u/s'):null];break;
      case 'oficina':rows=[stat('Reparo fora de combate','repair',' PV/s')];break;
      case 'ima':rows=[line('Raio efetivo de coleta',Math.max(96,a.pickup+16),Math.max(96,b.pickup+16),' u',0),
        line('Raio de atração',a.pickup>50?a.pickup+90:0,b.pickup>50?b.pickup+90:0,' u',0)];break;
      case 'cofre':rows=[stat('Multiplicador de ouro','goldBonus','×')];break;
      case 'cartas':rows=[stat('Alcance do radar','radar',' u',1,0)];break;
    }
    const unlocked=(b.specializations||[]).filter(d=>d.active&&!(a.specializations||[]).some(x=>x.id===d.id&&x.active));
    for(const d of unlocked)rows.push('DESBLOQUEIA '+d.title+' · '+d.effect);
    return rows.filter(Boolean);
  },
  specializationHint(p,group) {
    const d=SeaProfile.stats(p).specializations?.find(x=>x.group===group);
    if(!d)return '';
    if(d.active)return d.title+' ATIVA · '+d.effect+' · '+d.tactical;
    const missing=d.requires.filter(id=>(p.levels[id]||0)<3).map(id=>{
      const item=SEA_UPGRADES.find(u=>u.id===id);
      return (item?.name||id)+' '+(p.levels[id]||0)+'/3';
    });
    return d.title+' · '+d.met+'/3 requisitos · '+d.effect+' · '+d.tactical+' · Falta: '+missing.join(', ');
  },
  yard(p) {
    const group=this.scene?.yardGroup||'armas';
    const tabs=[['casco','CASCO'],['motor','NAVEGAÇÃO'],['armas','ARMAMENTO'],['apoio','APOIO']];
    const list=SEA_UPGRADES.filter(u=>u.group===group);
    const visual=SEA_PLAYER_SHIP.progress(p.levels);
    const discipline=this.specializationHint(p,group);
    return '<main class="port-page port-page--yard" id="port-main">'+
      '<div class="port-page__header"><span class="port-eyebrow">FERRARIA, MADEIRA E RUNAS</span>'+
        '<h1>O ESTALEIRO</h1><p>Não existe teto para a ambição. Apenas um preço crescente.</p>'+
        '<div class="port-page__balance">◈ COFRE DO CAPITÃO <strong>'+this.num(p.gold)+'</strong></div>'+
        '<div class="port-ship-evolution" role="status">NAVIO · ESTÁGIO <strong>'+this.num(visual.stage)+'/20</strong>'+ 
          '<p>'+(visual.experimental?'DISCIPLINAS · média '+Math.round(visual.average*100)+'% · segunda disciplina '+Math.round(visual.second*100)+'% · alvo final 75% / 80%.':visual.next===null?'EVOLUÇÃO VISUAL CONCLUÍDA · melhorias continuam ilimitadas.':
            'Próximo estágio: todas as melhorias no nível '+this.num(visual.next)+
            ' · '+this.num(visual.missing)+' de '+this.num(SEA_UPGRADES.length)+' ainda abaixo do requisito.')+'</p></div></div>'+
      '<nav class="port-tabs" aria-label="Grupos de melhorias">'+
        '<span class="port-tabs__hint" aria-hidden="true">LB / Q ◀ TROCAR ABA ▶ RB / E</span>'+
        tabs.map(([id,label])=>'<button type="button" tabindex="-1" data-nav="pointer" data-action="yard:'+id+'" '+
          'class="'+(id===group?'is-active':'')+'">'+label+'</button>').join('')+'</nav>'+
      (discipline?'<p class="port-contract-card__ledger" role="status">'+this.text(discipline)+'</p>':'')+
      '<section class="port-upgrades">'+
        list.map(u=>{
          const level=p.levels[u.id]||0,cost=SeaProfile.price(u,level),capped=typeof SEA_ECONOMY_LAB!=='undefined'&&SEA_ECONOMY_LAB.active&&level>=20,can=!capped&&p.gold>=cost;
          return '<article class="port-upgrade">'+
            '<span class="port-upgrade__symbol">'+this.text(u.icon)+'</span>'+
            '<div class="port-upgrade__head"><span>NÍVEL '+this.num(level)+'</span><h2>'+this.text(u.name)+'</h2></div>'+
            '<p>'+this.text(u.desc)+(capped?'':this.upgradePreview(p,u.id).map(row=>'<br><strong class="port-upgrade__preview">'+this.text(row)+'</strong>').join(''))+'</p>'+
            '<div class="port-upgrade__foot"><span>PRÓXIMA MELHORIA<br><strong>◈ '+this.num(cost)+' OURO</strong></span>'+
            '<button type="button" data-action="buy:'+this.text(u.id)+'" '+(!can?'disabled ':'')+'>'+
            (capped?'LIMITE DO TESTE':can?'ADQUIRIR ↗':'OURO INSUFICIENTE')+'</button></div>'+
          '</article>';
        }).join('')+
      '</section><div class="port-page__foot">'+this.button('menu','VOLTAR AO PORTO','','←','port-choice--return')+
      '</div></main>';
  },
  help() {
    const entries=[
      ['NAVEGAÇÃO','W / ↑ acelerar · S / ↓ frear / ré · A/D ou ←/→ virar · Durante a preparação, a velocidade cai (mais com ambos os bordos). Escoras amortecem o recuo.'],
      ['CANHÕES','SEGURE Q/E ou ESPAÇO até a salva sair (2 s no início). Soltar antes CANCELA. Segurar após o tiro não recarrega: solte e pressione novamente.'],
      ['CONTRABATERIA','Acerte os navios comuns nos 40% finais de sua preparação para interromper a salva. Cada alvo só pode ser interrompido uma vez a cada 5 s. Chefes e monstros são imunes.'],
      ['DOUTRINAS INIMIGAS','No mar comum: corsários antecipam sua trajetória (+15% saque), bombardeiros mantêm distância (+20%), galeões reduzem a marcha ao preparar salvas (+25%) e aríetes investem com maior aceleração quando alinhados (+20%). Contratos roteirizados, monstros e chefes conservam suas regras.'],
      ['SINAIS DA MARÉ','Lanterna e círculo verde: SOS (125u). Losango dourado no radar e círculo dourado no abrigo: escolta. Aura violeta: eco sobrenatural; anel violeta de 230u mostra o limite real do pulso durante o aviso de 2s. Os sons respeitam o volume de efeitos e o mute.'],
      ['ECOS SOBRENATURAIS','No Mar Sem Fim, após 100s podem surgir duas caçadas sobrenaturais. Siga o círculo violeta no radar e derrote o alvo em 55s para receber 160 ou 220 ouro no retorno, além do saque normal. Ao se aproximar a 230 unidades, um pulso é anunciado com 2s para se afastar; se permanecer próximo, +10 maldição (modificada pela facção). Sem sobreposição a pedidos de socorro ou início durante chefes.'],
      ['DILEMAS DA MARÉ','Após um resgate, escolha acolher (+5 Sobreviventes e +5 moral), escoltar até um templo/mosteiro (+12 Sobreviventes e +3 moral na chegada) ou entregar à Corte (+8 Corte e -5 moral). A escolta dura até 60s; aproxime-se do abrigo, desacelere e mantenha 3s sem hostis. Oficiais reagem; cancelar não dá benefício adicional. Nenhuma opção aumenta o ouro do salvamento.'],
      ['SOCORRO EM ALTO-MAR','No Mar Sem Fim, após 45s surgem até 3 pedidos de socorro. Cada um dura 45s. Siga o sinal verde no radar, fique até 125 unidades do naufrágio a no máximo 70 unidades/s, sem arrancada ou hostis a menos de 170 unidades do local. Mantenha a posição por 3s. Prêmios de 120, 150 e 180 ouro são liquidados no retorno, além da moral recuperada. Contratos e laboratórios não participam.'],
      ['GALERIA DO CAPITÃO','Na Tripulação, abra a Galeria do Capitão para consultar as relíquias, conquistas permanentes e últimas 12 expedições. Conquistas são honoríficas e não alteram ouro ou atributos; o diário não inventa viagens anteriores à v188.'],
      ['MISSÕES PESSOAIS','Cada oficial tem um objetivo próprio por viagem. Cumpra-o e vença ou retorne voluntariamente após 30s para receber uma relíquia permanente. A relíquia eleva a lealdade inicial desse oficial de 60 para 70. Progresso parcial não passa para a próxima viagem. Contratos e laboratórios não participam.'],
      ['LEALDADE','Oficiais começam cada viagem com 60 de lealdade (70 após obter sua relíquia). Decisões afins: +10 lealdade e +3 moral; discordâncias: -10 lealdade e -6 moral, até 8 reações por viagem. A partir de 80, seus acontecimentos recuperam 6 moral; até 30, recuperam 2; nos demais casos, 4. A indicação L nas escolhas antecipa o efeito. Sem deserção, perda de XP ou alteração de ouro.'],
      ['VOZES DO CONVÉS','Cada oficial tem nome, personalidade e dois acontecimentos narrativos ligados às suas funções. Cada acontecimento ocorre uma vez por viagem, recupera 2, 4 ou 6 pontos de moral conforme a lealdade e é registrado no relatório. Não há custo, ouro extra ou interrupção da navegação.'],
      ['OFICIAIS','Na tela do porto, abra TRIPULAÇÃO para escolher gratuitamente um oficial por viagem. A escolha dura até recarregar a página, mas a experiência é permanente. Vitória: 20 XP + até 10 por feitos; retirada: 10 + feitos; derrota: 5 + feitos. Retirada e derrota exigem 30s de viagem e ao menos um abate, ilha ou rendição. Níveis 2 (30 XP) e 3 (75 XP); o terceiro desbloqueia uma habilidade avançada. Contratos e laboratórios não concedem XP.'],
      ['MORAL A BORDO','Cada viagem começa com moral 70. Danos reais ao casco reduzem a moral; saques, abates diretos, rendições e primeiras decisões nas ilhas recuperam. Após 10s sem dano em mar sereno, a moral volta gradualmente até 70. A partir de 85: +10% dano dos canhões; abaixo de 35: -10%. Sem custos extras ou deserções.'],
      ['MORAL E RENDIÇÃO','No Mar Sem Fim, a moral acompanha o percentual de casco restante, menos 15 pontos por sistema avariado. Com 45 ou menos o inimigo foge e para de atirar; com 20 ou menos baixa a bandeira. Aproxime-se devagar e aceite a rendição para recolher um baú com 25% de saque adicional. Não conta como afundamento. Chefes, monstros, aliados traídos e contratos não participam.'],
      ['AVARIAS LOCALIZADAS','Nos navios comuns, acumule dano de canhão equivalente a 20% do casco máximo na popa para avariar o leme (-30% velocidade máxima, -20% giro); nos bordos, avarie a bateria (-25% dano dos projéteis). Não há dano extra ao casco. Aríetes não têm bateria; chefes, monstros, aliados traídos e navios roteirizados não recebem avarias.'],
      ['CONTROLE XBOX','Analógico esquerdo · LT/LB ou RT/RB seguram os canhões · X dá IMPULSO · A confirma · B retorna'],
      ['IMPULSO NAVAL','R no teclado, X no Xbox, ou botão IMPULSO na tela. Arrancada curta para atacar/fugir; recarga começa em 10s e aproxima-se de 2s com Mestres da Arrancada. Cancela o preparo dos canhões; não concede invulnerabilidade.'],
      ['DIÁRIOS E ENCONTROS','Em pausa, ilhas e Carta: setas / direcional para escolher, Enter / A para confirmar, ESC / B para voltar. Pausa: ESC / P / Menu. Carta: M / View. Atracação: F / A / toque.'],
      ['ABALROAMENTO','Velocidade e ângulo da proa determinam o impacto. Rochas danificam o casco.'],
      ['MISSÕES','Escolta, caçada, sobrevivência e chefes. Avançam a campanha, mas 75% do ouro recuperável financia a guerra; 25% chega ao cofre.'],
      ['SANDBOX','Mar Sem Fim: ondas sucessivas, inimigos mais fortes e saque integral ao retornar vitorioso. Retirada conserva 75%; derrota, 40%.'],
      ['ATRACAÇÃO','Aproxime-se devagar e afaste inimigos. F, botão A ou toque para atracar.'],
      ['CARTOGRAFIA','Cada novo marco descoberto navegando rende 30 ouro, até 10 por viagem. O prêmio entra na liquidação normal ao retornar, não conta como carga nem pode ser gasto nas ilhas. Locais iniciais e revelados por pistas não pagam.'],
      ['FEITOS NAVAIS','Três abates diretos em 25s: 40 ouro. Abalroamento fatal: 20. Contrabateria: 10 por inimigo. Até 300 ouro por viagem, liquidado no retorno. Mortes ambientais e aliados traídos não pagam.'],
      ['ESPECIALIZAÇÕES','Combine três melhorias indicadas no estaleiro no nível 3. As quatro especializações podem coexistir, sem custo adicional. Além dos bônus passivos: salva firme (+15% dano, ✦ no HUD) e rede firme (+50% atração) a até 25% da velocidade máxima, sem arrancada; investida frontal (+20% dano) e manobra (+25% giro) durante a arrancada.'],
      ['ESTALEIRO','Quinze melhorias sem limite artificial; custos triplicados e crescimento por nível mantido. LB/RB ou Q/E trocam as abas.'],
      ['ÁUDIO E PROGRESSO','ESC/P pausa. M abre a carta. N silencia. FLAC automático. O ouro só é consolidado ao retornar ao porto.'],
      ['SALVAR E RESTAURAR','Em CONFIGURAÇÕES, GUARDAR SAVE baixa o JSON; RESTAURAR compara o progresso e exige duas confirmações. ESC, Backspace ou B cancelam. DESFAZER recupera a última cópia local.'],
       ['LEITURA AMPLIADA','Em CONFIGURAÇÕES, use AMPLIAR TEXTO para aumentar textos de menus, Diário e comparações. A escolha fica salva apenas neste navegador.'],
      ['DESEMPENHO','MOSTRAR FPS em CONFIGURAÇÕES ativa um indicador de FPS aproximado e tempos de quadro somente durante viagens. F3 alterna com teclado. Ele não modifica o navio, os inimigos ou o save.'],
      ['RELATÓRIO FPS','Ative MOSTRAR FPS, navegue e retorne ao Porto. Use BAIXAR RELATÓRIO FPS para exportar até 180 janelas de um segundo em JSON. Os dados ficam só na memória e desaparecem ao recarregar.'],
      ['CONTRATOS','No Porto, aceite Resgate dos Afogados. A Carta revela primeiro o naufrágio; recolha os sobreviventes e leve-os ao santuário de Deméter. O pagamento só acontece se concluir a entrega.'],
      ['COMPARAR RELATÓRIOS','Selecione dois relatórios FPS JSON. Além das contagens, veja quadros lentos por 1.000 atualizações e saturação FX por 1.000 quando disponível. Tudo permanece no aparelho, sem modificar saves.']
    ];
    return '<main class="port-page" id="port-main"><div class="port-page__header">'+
      '<span class="port-eyebrow">DOUTRINA DO CAPITÃO</span><h1>DIÁRIO DE BORDO</h1>'+
      '<p>As regras que nenhum náufrago viveu para ensinar.</p></div>'+
      '<section class="port-help-grid">'+entries.map(([name,desc],i)=>
        '<article class="port-help"><span class="port-help__number">'+String(i+1).padStart(2,'0')+'</span>'+
        '<div><h2>'+name+'</h2><p>'+this.text(desc)+'</p></div></article>').join('')+
      '</section><div class="port-page__foot">'+this.button('menu','VOLTAR AO PORTO','','←','port-choice--return')+
      '</div></main>';
  },
  fpsCompare(){
    const data=this.comparedFps;
    if(!data)return this.home(SeaProfile.load());
    const number=v=>Number(v).toLocaleString('pt-BR',{maximumFractionDigits:1});
    const readout=(v,u)=>number(v)+(u==='ms'?' ms':u==='fps'?' FPS':'');
    const flags=(v)=>v.view==='compact'?'TELA COMPACTA':'TELA DESKTOP';
    return '<main class="port-page port-page--narrow" id="port-main">'+
      '<section class="port-warning port-compare" role="region" aria-labelledby="port-compare-title">'+
      '<span class="port-eyebrow">DIAGNÓSTICO · COMPARAÇÃO LOCAL</span>'+
      '<h1 id="port-compare-title">DOIS MARES, DOIS RITMOS</h1>'+
      '<p>Relatório A: '+flags(data.a)+' · '+number(data.a.sampleCount)+' janelas. '+
        'Relatório B: '+flags(data.b)+' · '+number(data.b.sampleCount)+' janelas.</p>'+
      '<div class="port-restore__grid port-compare__grid" role="table" aria-label="Comparação entre dois relatórios FPS">'+
        '<div class="port-restore__row port-compare__row port-restore__row--head" role="row">'+
          '<span role="columnheader">MÉTRICA</span>'+
          '<span role="columnheader">A</span><span role="columnheader">B</span>'+
          '<span role="columnheader">B − A</span></div>'+
        data.metrics.map(m=>
          '<div class="port-restore__row port-compare__row" role="row">'+
            '<span role="rowheader">'+this.text(m.label)+'</span>'+
            '<strong role="cell">'+readout(m.a,m.unit)+'</strong>'+
            '<strong role="cell">'+readout(m.b,m.unit)+'</strong>'+
            '<strong role="cell">'+(m.delta>0?'+':'')+readout(m.delta,m.unit)+'</strong>'+
          '</div>').join('')+
      '</div>'+
      '<p>Taxas por 1.000 consideram apenas as atualizações retidas em cada captura; '+
        'servem para comparar viagens de durações diferentes. FPS maior costuma ser melhor; '+
        'isso não demonstra qual efeito gráfico causou uma queda.</p>'+
      (data.warnings.length?'<div class="port-compare__warnings" role="status"><strong>ATENÇÃO À COMPARAÇÃO</strong>'+
        '<ul>'+data.warnings.map(w=>'<li>'+this.text(w)+'</li>').join('')+'</ul></div>':'')+
      '<div class="port-page__foot">'+this.button('menu','VOLTAR AO PORTO','Nenhum progresso foi alterado','←','port-choice--primary')+'</div>'+
      '</section></main>';
  },
  restore() {
    const incoming=this.pendingRestore?.profile;
    if(!incoming)return this.home(SeaProfile.load());
    const present=SeaProfile.load();
    const oldUpgrades=Object.values(present.levels||{}).reduce((n,v)=>n+(Number(v)||0),0);
    const newUpgrades=Object.values(incoming.levels).reduce((n,v)=>n+v,0);
    const rows=[
      ['OURO',present.gold,incoming.gold],
      ['MISSÃO ATUAL',present.mission,incoming.mission],
      ['EXPEDIÇÕES',present.sorties,incoming.sorties],
      ['VITÓRIAS',present.wins,incoming.wins],
      ['MELHOR ONDA',present.bestWave,incoming.bestWave],
      ['NÍVEIS DE MELHORIAS',oldUpgrades,newUpgrades]
    ];
    return '<main class="port-page port-page--narrow" id="port-main">'+
      '<section class="port-warning port-restore" role="region" aria-labelledby="port-restore-title" aria-describedby="port-restore-guidance">'+
        '<span class="port-warning__sigil" aria-hidden="true">⚓</span>'+
        '<span class="port-eyebrow">ARQUIVOS DO CAPITÃO · SAVE V4</span>'+
        '<h1 id="port-restore-title">RECUPERAR O PASSADO?</h1>'+
        '<p id="port-restore-guidance">Compare antes de substituir. ESC, Backspace ou B cancelam. A última versão deste navegador ficará guardada localmente para permitir desfazer.</p>'+
        '<div class="port-restore__grid" role="table" aria-label="Comparação de progresso">'+
          '<div class="port-restore__row port-restore__row--head" role="row">'+
            '<span role="columnheader">REGISTRO</span><span role="columnheader">ATUAL</span><span role="columnheader">IMPORTADO</span></div>'+
          rows.map(([key,oldValue,newValue])=>
            '<div class="port-restore__row" role="row"><span role="rowheader">'+this.text(key)+'</span>'+
            '<strong role="cell">'+this.num(oldValue)+'</strong><strong role="cell">'+this.num(newValue)+'</strong></div>').join('')+
        '</div>'+
        '<p class="port-restore__notice">A substituição muda o progresso consolidado, não as músicas importadas nem as opções de som. Apenas backup v4 é aceito.</p>'+
        (this.restoreArmed?
          '<strong role="alert">CONFIRMAÇÃO FINAL: o progresso atual será substituído. ESC, Backspace ou B cancelam.</strong>'+
          '<div class="port-restore__actions">'+
            this.button('restore-cancel','CANCELAR','Manter o save atual','←','port-choice--primary')+
            this.button('restore-confirm','SIM, RESTAURAR SAVE','Salvar cópia local do atual e usar o backup','⚠','port-choice--danger')+
          '</div>'
          :'<div class="port-restore__actions">'+
            this.button('restore-cancel','CANCELAR','Não alterar o progresso','←','port-choice--primary')+
            this.button('restore-arm','CONTINUAR RESTAURAÇÃO','Ver confirmação final','⚓','')+
          '</div>')+
      '</section></main>';
  },
  reset() {
    return '<main class="port-page port-page--narrow" id="port-main">'+
      '<section class="port-warning" role="region" aria-labelledby="port-reset-title"><span class="port-warning__sigil" aria-hidden="true">☠</span>'+
      '<span class="port-eyebrow">O PACTO É IRREVERSÍVEL</span><h1 id="port-reset-title">ESQUECER O MAR?</h1>'+
      '<p>O capitão abandonará o ouro, os navios aperfeiçoados, as missões, os recordes e o histórico de expedições deste dispositivo.</p>'+
      '<strong>ESTA ESCOLHA NÃO PODE SER DESFEITA.</strong>'+
      '<p>Antes de apagar, baixe uma cópia local. O arquivo JSON não modifica nem restaura automaticamente o jogo.</p>'+
      '<div class="port-warning__actions">'+this.button('export-backup','GUARDAR CÓPIA DO SAVE','Baixar o progresso v4 sem modificar a campanha','↓','')+
        this.button('menu','NÃO. VOLTAR AO PORTO','','←','port-choice--primary')+
        this.button('reset-confirm','SIM. APAGAR TUDO','','☠','port-choice--danger')+
      '</div></section></main>';
  },
  result(r) {
    if(!r)return this.home(SeaProfile.load());
    const won=!!r.won,withdrawn=!!r.withdrawn;
    const isHunt=!!r.contractHunt;
    const state=r.contractSeized?'CARGA APREENDIDA':r.contractEscaped?'PRESA ESCAPOU':
      isHunt&&won?'CAÇADA CONCLUÍDA':won?'MISSÃO CUMPRIDA':withdrawn?'DE VOLTA AO PORTO':'O MAR TE RECLAMOU';
    const desc=r.contractSeized?'A Corte confiscou a pólvora. O contrato não será pago.':
      r.contractEscaped?'A fragata abandonou o arquipélago. Nenhuma comissão será paga.':
      isHunt&&won?'A presa foi encontrada e o capitão condenado não voltou ao mar.':won?'As velas ainda conhecem o caminho.':
      withdrawn?'Quem retorna ainda pode contar a história.':'O oceano nunca esquece os seus.';
    const chronicle=Array.isArray(r.politicalChronicle)?
      r.politicalChronicle.filter(entry=>entry&&typeof entry.text==='string').slice(0,8):[];
    const chronicleHtml=chronicle.length?
      '<section class="port-chronicle" role="region" aria-label="Crônica política da expedição">'+
        '<h2>AS MARCAS DA VIAGEM</h2>'+
        '<p>O mar se lembra das escolhas, mesmo que a expedição termine aqui.</p>'+
        '<ol>'+chronicle.map(entry=>'<li><strong>'+this.text(entry.text)+
        '</strong><span>'+this.text(entry.terms||'Consequência registrada')+
        '</span></li>').join('')+'</ol></section>':'';
    const officer=typeof SEA_GUNNERY!=='undefined'?SEA_GUNNERY.officer?.(r.officerId):null;
    const officerIdentity=officer?SEA_GUNNERY.officerIdentity?.(officer.id):null;
    const officerChronicle=Array.isArray(r.officerChronicle)?r.officerChronicle.slice(0,2):[];
    const officerHtml=officerChronicle.length?'<section class="port-chronicle" role="region" aria-label="Diário dos oficiais">'+
      '<h2>VOZES DO CONVÉS</h2><ol>'+officerChronicle.map(e=>'<li><strong>'+this.text(e.officer+' · '+e.title)+
        '</strong><span>'+this.text(e.text)+' · '+this.text(e.time)+'s · +'+this.text(Math.round(e.morale*10)/10)+' moral</span></li>').join('')+
      '</ol></section>':'';
    const opinions=Array.isArray(r.officerOpinions)?r.officerOpinions.slice(0,8):[];
    const opinionsHtml=opinions.length?'<section class="port-chronicle" aria-label="Dilemas do capitão">'+
      '<h2>DILEMAS DO CAPITÃO</h2><ol>'+opinions.map(e=>'<li><strong>'+this.text(e.choice)+' · '+(e.sign>0?'APROVAÇÃO':'DISCORDÂNCIA')+
      '</strong><span>'+this.text(e.line)+' · Lealdade '+this.text((e.delta>=0?'+':'')+e.delta)+' · Moral '+this.text((e.morale>=0?'+':'')+Math.round(e.morale*10)/10)+'</span></li>').join('')+'</ol></section>':'';
    const rescues=Array.isArray(r.rescueChronicle)?r.rescueChronicle.slice(0,3):[];
    const rescueHtml=rescues.length?'<section class="port-chronicle"><h2>SOCORRO EM ALTO-MAR</h2><ol>'+rescues.map(e=>'<li><strong>'+this.text(e.title)+'</strong><span>'+this.text(e.result==='rescued'?'SALVO · +'+e.gold+' ouro a liquidar'+(e.decision?' · '+({rescue_welcome:'ACOLHIDOS',rescue_escort:e.decisionStatus==='completed'?'ESCOLTADOS':'ESCOLTA INCONCLUSA',rescue_court:'ENTREGUES À CORTE',defer:'SEM ACORDO'})[e.decision]:''):'SOCORRO PERDIDO')+'</span></li>').join('')+'</ol></section>':'';
    const horrors=Array.isArray(r.horrorChronicle)?r.horrorChronicle.slice(0,2):[];
    const horrorHtml=horrors.length?'<section class="port-chronicle"><h2>ECOS SOBRENATURAIS</h2><ol>'+horrors.map(e=>'<li><strong>'+this.text(e.title)+'</strong><span>'+this.text(e.result==='defeated'?'VENCIDO · +'+e.gold+' ouro a liquidar':'DISSIPADO · SEM PRÊMIO')+'</span></li>').join('')+'</ol></section>':'';
    const unlocked=Array.isArray(r.newAchievements)?r.newAchievements:[];
    const achievementsHtml=unlocked.length?'<section class="port-chronicle" aria-label="Novas conquistas"><h2>CONQUISTAS DESBLOQUEADAS</h2><ol>'+unlocked.map(a=>'<li><strong>'+this.text(a.title)+'</strong><span>'+this.text(a.goal)+'</span></li>').join('')+'</ol></section>':'';
    const quest=r.officerQuestResult;
    const questHtml=quest?'<section class="port-chronicle" aria-label="Missão pessoal"><h2>MISSÃO PESSOAL · '+this.text(quest.title)+'</h2>'+
      '<p>'+this.text(quest.completed?'RELÍQUIA CONQUISTADA: '+quest.relic+' · '+quest.story:
        quest.owned?'RELÍQUIA JÁ CONQUISTADA: '+quest.relic:quest.detail+' · NÃO CONCLUÍDA NO RETORNO')+'</p></section>':'';
    const data=[
      ...(officer?[[ 'OFICIAL A BORDO',officerIdentity?officerIdentity.name+' · '+officer.name:officer.name ],
        ...(Number.isFinite(r.officerLoyalty)?[[ 'LEALDADE FINAL DO OFICIAL',r.officerLoyalty ]]:[]),
        ...(r.officerProgress?[[ 'EXPERIÊNCIA DO OFICIAL','+'+r.officerProgress.earned+' XP · N'+r.officerProgress.rank+' · '+r.officerProgress.xp+'/75'+(r.officerProgress.promoted?' · PROMOVIDO':'') ]]:[])]:[]),
      ...(r.contractTitle?[[r.contractTitle,r.contractCompleted?(r.contractCapture?'CONTRATO CUMPRIDO':isHunt?'ALVO ABATIDO':'ENTREGUE'):
        r.contractEscaped?'FUGIU':r.contractSeized?'APREENDIDA':'NÃO ENTREGUE'],
        ['PRÊMIO DO CONTRATO',r.contractBounty||0],
        ...(r.contractDecision?[[ 'DECISÃO DO CAPITÃO',r.contractDecision ]]:[]),
        ...(r.contractRoute?[[ 'FORMA DA ENTREGA',
          r.contractRoute==='hidden'?'CLANDESTINA':
          r.contractRoute==='inform'?'DENÚNCIA À CORTE':'SUBORNO À CORTE' ]]:[])]:[]),
      ...(r.laboratory?[[ 'PAGAMENTO SIMULADO (NÃO CREDITADO)',r.previewReward||0 ]]:[]),
      ...(r.laboratory&&r.contractDiagnostics?.initialWindow?[ 
        ['CENÁRIO DE QA', 'MISSÃO '+r.contractDiagnostics.stage+
          (r.contractDiagnostics.benchmark?' · NAVIO SIMULADO':' · NAVIO REAL')],
        ['SEMENTE DO TESTE',r.contractDiagnostics.seed??'PADRÃO'],
        ['DURAÇÃO DA EXPEDIÇÃO', (r.labElapsedSeconds??0)+'s'],
        ['CASCO RESTANTE', (r.labShip?.remainingHP??0)+' / '+(r.labShip?.maxHP??0)],
        ['ROTA DO COMBOIO (UNIDADES)',r.contractDiagnostics.routeLength],
        ['PONTOS DE NAVEGAÇÃO',r.contractDiagnostics.routeNodes],
        ['JANELA DE INTERCEPTAÇÃO',r.contractDiagnostics.initialWindow+'s'],
        ['TEMPO ATÉ A CAPTURA',r.contractDiagnostics.captureSeconds===null?
          'NÃO CAPTURADO':r.contractDiagnostics.captureSeconds+'s'],
        ...(r.contractDiagnostics.failureReason?[[
          'MOTIVO DA FALHA',r.contractDiagnostics.failureReason]]:[])
      ]:[]),
      ...(r.contractEffectPreview?[[ 'EFEITO PREVISTO — NÃO CONCEDIDO',r.contractEffectPreview ]]:[]),
      ...((r.economyLab?.nextEffects||[]).map(e=>['PRÓXIMA EXPEDIÇÃO · TEMPORÁRIO',SEA_CONTRACT_EFFECTS.descriptions[e.id]||e.id])),
      ...((r.contractEffectsUsed||[]).map(x=>[
        'EFEITO DA EXPEDIÇÃO · '+(x.used?'ATIVADO':'EXPIRADO'),x.description||x.id])),
      ...(r.surveyCount>0?[[ 'CARTOGRAFIA · '+this.num(r.surveyCount)+' MARCOS (INCLUSA NO TOTAL)',r.surveyGold||0 ]]:[]),
      ...(r.rescueCount>0?[[ 'SALVAMENTOS · '+this.num(r.rescueCount)+' (INCLUSOS NO TOTAL)',r.rescueGold||0 ]]:[]),
      ...(r.rescueMissed>0?[[ 'PEDIDOS DE SOCORRO PERDIDOS',r.rescueMissed ]]:[]),
      ...(r.horrorCount>0?[[ 'HORRORES VENCIDOS · '+this.num(r.horrorCount)+' (INCLUSOS NO TOTAL)',r.horrorGold||0 ]]:[]),
      ...(r.horrorMissed>0?[[ 'ECOS DISSIPADOS',r.horrorMissed ]]:[]),
      ...(r.featGold>0?[[ 'FEITOS NAVAIS (INCLUSOS NO TOTAL)',r.featGold ],
        ['SEQUÊNCIAS DE TRÊS ABATES',r.featChains||0],['ABALROAMENTOS PREMIADOS',r.featRammings||0],
        ['CONTRABATERIAS PREMIADAS',r.featCounters||0]]:[]),
      ['OURO ENCONTRADO',r.collected],
      ...(r.mode==='mission'?[['CUSTO DA CAMPANHA',r.campaignCost??0]]:[]),
      [r.economyLab?'CRÉDITO EXPERIMENTAL':'OURO RECUPERADO',r.reward],
      ...(r.surrenderCaptures>0?[[ 'RENDIÇÕES ACEITAS',r.surrenderCaptures ]]:[]),
      ...(Number.isFinite(r.crewMorale)?[[ 'MORAL FINAL DA TRIPULAÇÃO (%)',r.crewMorale ]]:[]),
      ['INIMIGOS AFUNDADOS',r.kills],['ABALROAMENTOS',r.rammings],
      [r.economyLab?'COFRE TEMPORÁRIO':'COFRE DO CAPITÃO',r.bank],
      [r.laboratory?'CENÁRIO':r.mode==='mission'?'ETAPA':'ONDA',
        r.laboratory?(r.contractDiagnostics?.stage||r.stage):
          r.mode==='mission'?r.stage:r.wave],
      ['ILHAS EXPLORADAS',r.islands]
    ];
    const rewardLabel=r.economyLab?'CRÉDITO EXPERIMENTAL':'OURO RECUPERADO';
    const bankLabel=r.economyLab?'COFRE TEMPORÁRIO':'COFRE DO CAPITÃO';
    const summary=[[rewardLabel,r.reward],[bankLabel,r.bank],['INIMIGOS AFUNDADOS',r.kills],
      ...(r.contractTitle?[[r.contractTitle,r.contractCompleted?(r.contractCapture?'CONTRATO CUMPRIDO':isHunt?'ALVO ABATIDO':'ENTREGUE'):
        r.contractEscaped?'FUGIU':r.contractSeized?'APREENDIDA':'NÃO ENTREGUE'],['PRÊMIO DO CONTRATO',r.contractBounty||0]]:[])];
    const metric=([title,value])=>'<div><span>'+this.text(title)+'</span><strong>'+
      (typeof value==='string'?this.text(value):this.num(value))+'</strong></div>';
    const summaryLabels=new Set(summary.map(([title])=>title));
    // A telemetria continua disponível exclusivamente em ambientes de teste opt-in.
    const debug=typeof location!=='undefined'&&new URLSearchParams(location.search).get('debug')==='1';
    const debugActions=(r.laboratory&&r.contractDiagnostics?
      this.button('export-ct001','EXPORTAR TESTE CT-001 (JSON)','','↓',''):'')+
      (r.economyLab?this.button('export-economy-lab','EXPORTAR TESTE ECONÔMICO (JSON)','','↓',''):'')+
      (debug&&r.economyTelemetry?this.button('export-economy','EXPORTAR ECONOMIA (JSON)','','↓',''):'');
    return '<main class="port-page port-page--result" id="port-main">'+
      '<div class="port-page__header"><h1>'+this.text(state)+'</h1><p>'+this.text(desc)+'</p></div>'+
      '<nav class="port-result-actions" aria-label="Próxima ação">'+
        this.button('yard:armas','MELHORAR NAVIO','Estaleiro','⚒','port-choice--primary')+
        this.button(r.contractTitle?'contracts':'next','JOGAR DE NOVO',r.contractTitle?'Escolher contrato':r.mode==='mission'?(won?'Próxima missão':'Tentar novamente'):'Nova jornada','⚔','')+
        this.button('menu','MENU PRINCIPAL','','←','')+
      '</nav>'+
      '<footer class="port-result-footer" aria-label="Resumo da expedição">'+
      '<div class="port-result-grid port-result-summary">'+summary.map(metric).join('')+'</div>'+
      (r.laboratory?'<p class="port-result-note">LABORATÓRIO CT-001 · Resultado experimental; nenhum progresso da campanha foi gravado.</p>':'')+
      '<button type="button" class="port-result-toggle" data-action="result-details" aria-expanded="false" aria-controls="port-result-details">VER RELATÓRIO DA VIAGEM ▾</button>'+
      '<section id="port-result-details" hidden>'+
        '<div class="port-result-grid">'+data.filter(([title])=>!summaryLabels.has(title)).map(metric).join('')+'</div>'+
        chronicleHtml+officerHtml+opinionsHtml+questHtml+achievementsHtml+rescueHtml+horrorHtml+
      '</section>'+
      (debugActions?'<aside class="port-result-debug" aria-label="Ferramentas do laboratório">'+debugActions+'</aside>':'')+
      '</footer></main>';
  },
  render(preferred=null) {
    if(!this.root||!this.scene)return;
    const ui=this.root;
    ui.classList.toggle('port-ui--readable',this.readable);
    const p=SeaProfile.load(),page=this.scene.page;
    const samePage=this.renderedPage===page;
    const scroll=samePage?ui.scrollTop:0;
    const active=preferred||(samePage?document.activeElement?.dataset?.action:null)||null;
    this.renderedPage=page;
    const body=page==='yard'?this.yard(p):page==='help'?this.help():
      page==='settings'?this.settings():
      page==='reset'?this.reset():page==='restore'?this.restore():
      page==='fps-compare'?this.fpsCompare():page==='contracts'?this.contracts():
      page==='council'?this.council(p):page==='crew'?this.crew(p):page==='gallery'?this.gallery(p):
       page==='result'?this.result(this.scene.report):this.home(p);
    ui.innerHTML='<div class="port-background" aria-hidden="true">'+
      '<span class="port-background__moon"></span><span class="port-background__sea"></span>'+
      '<span class="port-background__vignette"></span></div>'+
      '<div class="port-container">'+this.header(page,p)+
      (typeof SEA_ECONOMY_LAB!=='undefined'&&SEA_ECONOMY_LAB.active?
        '<aside role="status" style="padding:8px 12px;border:1px solid #bd9160;background:#2b1c24;color:#f4d6af;font-size:13px;line-height:1.3">LABORATÓRIO ECONÔMICO · '+this.text(SEA_ECONOMY_LAB.config.curve.toUpperCase())+' / '+this.text(SEA_ECONOMY_LAB.config.visual.toUpperCase())+' · PERFIL TEMPORÁRIO · recarregar reinicia o teste. <button class="port-mini" data-action="economy-exit">SAIR DO TESTE</button></aside>':'')+body+
      '<footer class="port-footer port-footer--quiet"><span>O MAR DE SANGUE · CARCAÇA</span>'+
      '<span class="port-pad-hint">✥ DIRECIONAL: NAVEGAR · A: CONFIRMAR · B: VOLTAR</span>'+
      '<span class="port-footer__version">PORTO RECONSTRUÍDO</span></footer>'+
      '</div><div class="port-toast" hidden role="status"></div>'+
      '<input id="sea-port-tracks" hidden type="file" multiple accept=".flac,.mp3,audio/*">'+
       '<input id="sea-port-backup" hidden type="file" accept=".json,application/json">'+
       '<input id="sea-port-fps-compare" hidden type="file" multiple accept=".json,application/json">';
    ui.scrollTop=scroll;
    if(active)this.focusByAction(active);
    else if(!samePage&&page==='result')this.focusByAction('yard:armas');
  }
};