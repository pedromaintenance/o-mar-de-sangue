/* 3.8a — preparacao das baterias e inercia das salvas.
 * Formulas puras: sem DOM, rede, saves ou efeitos colaterais.
 */
const SEA_GUNNERY = Object.freeze({
  chargeMs(level=0) {
    const n=Math.max(0,Math.min(999999,Number(level)||0));
    // 2 segundos no nivel 0; decai exponencialmente e tende a zero.
    // O intervalo de recarga existente ainda limita salvas consecutivas.
    return 2000*Math.exp(-.105*n);
  },
  // Normal fleet doctrine; scripted contracts and special creatures are excluded.
  navalRole(type,contractId,options={}){
    if(contractId||options.capturable||options.forcedHostile||options.huntTarget)return null;
    return ({corsario:{id:'intercept',label:'INTERCEPTADOR',reward:1.15},
      bombardeiro:{id:'standoff',label:'LONGO ALCANCE',reward:1.20},
      galeao:{id:'brace',label:'BATERIA PESADA',reward:1.25},
      ariete:{id:'charge',label:'INVESTIDA',reward:1.20}})[type]||null;
  },
  navalOrder(e,distance,aim,playerVelocity,desired,throttle){
    const id=e?.navalRole?.id;
    if(!id||!Number.isFinite(distance)||!Number.isFinite(aim))return {desired,throttle};
    if(id==='intercept'){
      // Lead the moving hull, capped to avoid chasing an imaginary distant point.
      const vx=Number(playerVelocity?.x)||0,vy=Number(playerVelocity?.y)||0;
      const lead=Math.min(.85,distance/Math.max(1,e.speed||150)*.35);
      let dx=vx*lead,dy=vy*lead;
      const magnitude=Math.hypot(dx,dy),cap=distance*.4;
      if(magnitude>cap){dx*=cap/magnitude;dy*=cap/magnitude;}
      desired=Math.atan2(Math.sin(aim)*distance+dx,Math.cos(aim)*distance-dy);
    }else if(id==='standoff'){
      const ratio=distance/Math.max(1,e.maxRange||670);
      if(ratio<.68){desired=aim+Math.PI;throttle=1;}
      else if(ratio>.85){desired=aim;throttle=.9;}
      else{throttle=.35;}
    }else if(id==='brace'){
      if(e.chargeMs>0&&distance<e.maxRange)throttle=Math.min(throttle,.28);
    }else if(id==='charge'){
      const delta=aim-e.heading;
      if(Math.cos(delta)>.85&&distance<400)throttle*=1.28;
    }
    return {desired,throttle};
  },
  newLocalDamage(contractId,options={}){
    return contractId||options.capturable||options.forcedHostile||options.huntTarget?null:
      {stern:0,battery:0,rudderBroken:false,batteryBroken:false};
  },
  officers(){
    return [
      {id:'gunner',name:'Mestre Artilheiro',effect:'+8% dano base dos canhões',icon:'✹',stat:'cannonDamage',factor:1.08},
      {id:'carpenter',name:'Carpinteiro de Convés',effect:'+0,5 PV/s de reparo fora de combate',icon:'⚒',stat:'repair',add:.5},
      {id:'navigator',name:'Piloto da Maré',effect:'+8% velocidade máxima',icon:'✥',stat:'maxSpeed',factor:1.08},
      {id:'boatswain',name:'Contramestre',effect:'Moral inicial 80 em vez de 70',icon:'⚑',morale:80}
    ];
  },
  officerIdentity(id){
    return ({
      gunner:{name:'Iria Pólvora',trait:'Pragmática e obstinada',bio:'Antiga artilheira de uma escolta mercante da Costa Sul. Confia em pólvora seca, disciplina e contas bem feitas.'},
      carpenter:{name:'Bram Sete-Cavilhas',trait:'Paciente e supersticioso',bio:'Carpinteiro sobrevivente de um naufrágio. Conversa com as tábuas como se fossem velhos amigos.'},
      navigator:{name:'Nair dos Faróis',trait:'Curiosa e metódica',bio:'Piloto que recolhe cartas de navegantes desaparecidos. Anota até os lugares onde as bússolas mentem.'},
      boatswain:{name:'Dália Corda-Firme',trait:'Solidária e intransigente',bio:'Contramestre que conhece o preço de cada mão a bordo. Não admite que a coragem seja confundida com desperdício de vidas.'}
    })[id]||null;
  },
  officerAffinity(id){
    return ({
      gunner:'Valoriza acordos comerciais com a Corte; condena vender vidas, devastação e pactos com o Culto.',
      carpenter:'Apoia os Sobreviventes e a preservação dos abrigos; rejeita devastação e o Culto.',
      navigator:'Valoriza cartas e rotas; rejeita a destruição de marcos e pactos com o Culto.',
      boatswain:'Apoia os Sobreviventes; rejeita a Corte e o Culto quando fortalecidos pelas decisões.'
    })[id]||'';
  },
  officerOpinion(s,choice){
    if(!s?.officerId||s.contractId||!Number.isFinite(s.officerLoyalty)||!choice||choice.contractAction)return null;
    const id=s.officerId,identity=this.officerIdentity(id);
    if(!identity)return null;
    // Use explicit political beneficiaries, including formula-only echoes.
    const formula=typeof choice.formula==='string'?choice.formula:'';
    const factions=['sobreviventes','corte','culto'];
    const codes={FS:'sobreviventes',FC:'corte',FD:'culto'};
    const inferred=[...new Set(formula.split(',').map(x=>/^([A-Z]{2}):([0-9]+(?:\.\d+)?)$/.exec(x.trim())).filter(m=>m&&codes[m[1]]&&Number(m[2])>0).map(m=>codes[m[1]]))];
    const faction=factions.includes(choice.faction)?choice.faction:inferred.length===1?inferred[0]:null;
    const exploitation=['rescue_court','parley_2','parley_5','refugees_2','refugees_5','ritual_5','echo_ref_inform_2','echo_ref_inform_4','echo_ref_shelter_4','echo_ritual_free_4','echo_ritual_free_5','echo_convoy_hide_5','echo_ritual_pact_4'].includes(choice.id)||
      (choice.politicalEvent==='refugees'&&choice.id==='inform');
    const maps=Number(choice.radar)>0||/(?:^|,)R:[1-9]\d*(?:\.\d+)?(?:,|$)/.test(formula);
    let sign=0,reason='';
    if(id==='gunner'){
      if(exploitation||choice.destroysIsland===true||faction==='culto'){sign=-1;reason='Não vendemos gente nem a própria nau por um punhado de pólvora.';}
      else if(faction==='corte'){sign=1;reason='Um acordo comercial calculado vale mais que uma salva perdida.';}
    }else if(id==='carpenter'){
      if(choice.id==='rescue_court'||choice.destroysIsland===true||faction==='culto'){sign=-1;reason='O que destruímos hoje pode ser o abrigo que faltará amanhã.';}
      else if(faction==='sobreviventes'){sign=1;reason='É assim que se mantém gente viva nesta costa.';}
    }else if(id==='navigator'){
      if(choice.destroysIsland===true||faction==='culto'){sign=-1;reason='Cada marco perdido é uma rota a menos para quem vem depois.';}
      else if(maps||choice.id==='rescue_escort'){sign=1;reason='Uma carta compartilhada abre mais caminhos do que um canhão.';}
    }else if(id==='boatswain'){
      if(faction==='sobreviventes'){sign=1;reason='Aqueles que vivem do convés não podem abandonar uns aos outros.';}
      else if(faction==='corte'||faction==='culto'||exploitation){sign=-1;reason='Não entregarei o povo do convés aos senhores da costa ou do abismo.';}
    }
    if(!sign)return null;
    const next=Math.max(0,Math.min(100,s.officerLoyalty+sign*10));
    return {officer:identity.name,sign,delta:next-s.officerLoyalty,next,morale:sign>0?3:-6,line:reason};
  },
  recordOfficerOpinion(s,choice,islandId){
    if(s?.ended||s?.sinking||!Array.isArray(s?.officerOpinions)||!Number.isFinite(s.crewMorale)||
       islandId==null||s.officerOpinions.some(e=>e.islandId===islandId)||s.officerOpinions.length>=8)return null;
    const o=this.officerOpinion(s,choice);
    if(!o)return null;
    s.officerLoyalty=o.next;
    const before=s.crewMorale;
    s.crewMorale=Math.max(0,Math.min(100,before+o.morale));
    const entry={...o,morale:s.crewMorale-before,islandId,choice:String(choice.name||choice.id||'Decisão'),
      time:Math.floor(s.elapsed||0)};
    s.officerOpinions.push(entry);
    s.officerNotice={title:o.sign>0?'OFICIAL APROVA':'OFICIAL DISCORDA',until:(s.elapsed||0)+6};
    return entry;
  },
  officerEventMorale(loyalty){
    return !Number.isFinite(loyalty)?4:loyalty>=80?6:loyalty<=30?2:4;
  },
  officerEvents(id){
    return ({
      gunner:[
        {id:'first-sink',title:'Pólvora bem gasta',line:'Um casco a menos, capitão. Agora contamos os barris.',trigger:'directKill'},
        {id:'counter',title:'Silêncio nos canhões',line:'A melhor salva inimiga é a que nunca sai.',trigger:'counter'}
      ],
      carpenter:[
        {id:'breach',title:'O casco ainda canta',line:'Ainda temos madeira entre nós e o fundo. Às bombas!',trigger:'hullCrisis'},
        {id:'repair',title:'Costuras da nau',line:'Cada cavilha é mais um dia que roubamos do mar.',trigger:'repair'}
      ],
      navigator:[
        {id:'survey',title:'Uma carta menos vazia',line:'Mais um marco. O mar não pode esconder tudo.',trigger:'survey'},
        {id:'island',title:'Memória da costa',line:'Guardarei este lugar na carta, não só na memória.',trigger:'island'}
      ],
      boatswain:[
        {id:'crisis',title:'Ninguém fica para trás',line:'Mãos no convés! Não vamos entregar ninguém ao mar.',trigger:'moraleCrisis'},
        {id:'rally',title:'Uma só tripulação',line:'Ouça o convés, capitão. Ainda temos força para lutar.',trigger:'moraleRally'}
      ]
    })[id]||[];
  },
  recordOfficerEvent(s,trigger){
    if(!s?.officerId||s.contractId||s.ended||s.sinking||!(s.shipHP>0)||
       !Array.isArray(s.officerChronicle)||!Number.isFinite(s.crewMorale)||!Number.isFinite(s.elapsed))return null;
    const identity=this.officerIdentity(s.officerId);
    if(!identity)return null;
    const event=this.officerEvents(s.officerId).find(e=>e.trigger===trigger);
    if(!event||s.officerChronicle.some(e=>e.id===event.id)||s.officerChronicle.length>=2)return null;
    const before=s.crewMorale;
    s.crewMorale=Math.min(100,before+this.officerEventMorale(s.officerLoyalty));
    const entry={id:event.id,officer:identity.name,title:event.title,text:event.line,
      time:Math.floor(s.elapsed),morale:s.crewMorale-before};
    s.officerChronicle.push(entry);
    s.officerNotice={title:event.title,until:s.elapsed+6};
    return entry;
  },
  normalizeOfficerXP(raw){
    return Object.fromEntries(this.officers().map(o=>{
      const n=raw?.[o.id];
      return [o.id,Number.isSafeInteger(n)?Math.max(0,Math.min(75,n)):0];
    }));
  },
  officer(id,xp=0){
    const o=this.officers().find(o=>o.id===id);
    if(!o)return null;
    xp=Number.isSafeInteger(xp)?Math.max(0,Math.min(75,xp)):0;
    const rank=xp>=75?3:xp>=30?2:1;
    const step=rank-1;
    if(id==='gunner'){o.factor=1.08+step*.04;o.effect='+'+(8+step*4)+'% dano base dos canhões';}
    if(id==='carpenter'){o.add=.5+step*.25;o.effect='+'+String(o.add).replace('.',',')+' PV/s de reparo fora de combate';}
    if(id==='navigator'){o.factor=1.08+step*.04;o.effect='+'+(8+step*4)+'% velocidade máxima';}
    if(id==='boatswain'){o.morale=80+step*5;o.effect='Moral inicial '+o.morale+' em vez de 70';}
    if(rank===3)o.effect+=' · '+({gunner:'-10% intervalo de recarga',carpenter:'-5% dano residual de rochas',navigator:'+8% giro',boatswain:'-20% perda de moral por dano'})[id];
    return {...o,xp,rank,next:rank===1?30:rank===2?75:null};
  },
  captainAchievements(p){
    const value=n=>Number.isSafeInteger(n)&&n>=0?n:0;
    const trophies=this.normalizeOfficerTrophies(p?.officerTrophies),xp=this.normalizeOfficerXP(p?.officerXP);
    return [
      ['first-victory','Primeira vitória','Vença uma expedição',value(p?.wins),1],
      ['ten-victories','Capitão do Mar Rubro','Vença 10 expedições',value(p?.wins),10],
      ['fifty-sinks','Cemitério de naus','Afunde 50 inimigos',value(p?.kills),50],
      ['twenty-rams','Proa de ferro','Registre 20 abalroamentos fatais',value(p?.rammings),20],
      ['ten-missions','Além da costa','Conclua a etapa 10 da campanha',value(p?.bestMission),10],
      ['ten-waves','Contra a maré','Alcance a onda 10',value(p?.bestWave),10],
      ['ten-thousand','Cofre dos condenados','Acumule 10.000 ouro creditado',value(p?.earned),10000],
      ['four-relics','Companheiros do mar','Conquiste as quatro relíquias',Object.values(trophies).filter(Boolean).length,4],
      ['four-masters','Conselho de veteranos','Leve os quatro oficiais ao nível 3',Object.values(xp).filter(n=>n===75).length,4]
    ].map(([id,title,goal,current,target])=>({id,title,goal,current:Math.min(current,target),target,unlocked:current>=target}));
  },
  recordCaptainVoyage(p,opts,reward,previousAchievements=[]){
    if(!Number.isSafeInteger(p?.sorties)||p.sorties<1||!['mission','sandbox'].includes(opts?.mode))return null;
    const n=v=>Number.isFinite(v)?Math.min(Number.MAX_SAFE_INTEGER,Math.max(0,Math.floor(v))):0;
    const entry={sortie:p.sorties,mode:opts.officerContract||opts.contractInstance?'contract':opts.mode,
      result:opts.won?'won':opts.withdrawn?'withdrawn':'lost',
      stage:n(opts.stage),wave:n(opts.wave),gold:n(reward),kills:n(opts.kills),
      islands:n(opts.islands),survey:n(opts.surveyCount),captures:n(opts.surrenderCaptures),
      officer:this.officer(opts.officerId)?.id||null};
    const prior=Array.isArray(p.captainChronicle)?p.captainChronicle:[];
    p.captainChronicle=[entry,...prior.filter(e=>e.sortie<entry.sortie)].slice(0,12);
    const newAchievements=this.captainAchievements(p).filter(a=>a.unlocked&&!previousAchievements.includes(a.id));
    return {entry,newAchievements};
  },
  personalQuest(id){
    return ({
      gunner:{title:'A última salva',goal:'Interrompa a salva de 2 navios distintos',relic:'Medalha da Pólvora Silenciosa',story:'Iria grava os nomes das duas naus numa medalha de bronze.',target:2},
      carpenter:{title:'Madeira que resiste',goal:'Repare 20% do casco máximo durante a navegação',relic:'Cavilha do Retorno',story:'Bram guarda uma cavilha do casco reparado como promessa de retorno.',target:20},
      navigator:{title:'Onde as cartas terminam',goal:'Descubra 3 marcos premiados e explore 1 ilha',relic:'Carta dos Faróis Perdidos',story:'Nair costura a nova rota às cartas dos navegantes desaparecidos.',target:4},
      boatswain:{title:'Nenhum homem ao mar',goal:'Obtenha 2 aprovações políticas e termine com moral 85 ou mais',relic:'Nó dos Companheiros',story:'Dália entrega ao capitão um nó feito com cordame de cada posto do convés.',target:3}
    })[id]||null;
  },
  normalizeOfficerTrophies(raw){
    return Object.fromEntries(this.officers().map(o=>[o.id,raw?.[o.id]===true]));
  },
  personalQuestProgress(s){
    const q=this.personalQuest(s?.officerId);
    if(!q||s.contractId)return null;
    const owned=s.profile?.officerTrophies?.[s.officerId]===true;
    let progress=0,detail='';
    if(s.officerId==='gunner'){
      progress=Math.min(2,s.officerQuestCounters?.size||0);detail=progress+'/2 contrabaterias';
    }else if(s.officerId==='carpenter'){
      progress=Math.min(20,Math.floor((s.officerRepairTotal||0)/Math.max(1,s.maxShipHP||1)*100+1e-8));detail=progress+'/20% reparado';
    }else if(s.officerId==='navigator'){
      const charts=Math.min(3,s.surveyPaid?.size||0),islands=Math.min(1,s.islandVisits?.size||0);
      progress=charts+islands;detail=charts+'/3 marcos · '+islands+'/1 ilha';
    }else if(s.officerId==='boatswain'){
      const approvals=Math.min(2,(s.officerOpinions||[]).filter(e=>e.sign>0).length),inspired=s.crewMorale>=85;
      progress=approvals+(inspired?1:0);detail=approvals+'/2 aprovações · moral '+Math.floor(s.crewMorale||0)+'/85';
    }
    return {...q,progress,detail,owned,ready:progress>=q.target};
  },
  personalQuestReward(profile,opts){
    const id=opts?.officerId,q=this.personalQuest(id),progress=opts?.officerQuest;
    if(!q||!progress||opts.officerContract||opts.contractInstance||
       !['mission','sandbox'].includes(opts.mode))return null;
    const trophies=this.normalizeOfficerTrophies(profile.officerTrophies);
    const completed=!trophies[id]&&progress.progress===q.target&&
        (opts.won||(opts.withdrawn&&opts.officerElapsed>=30));
    if(completed){trophies[id]=true;profile.officerTrophies=trophies;}
    return {...q,detail:String(progress.detail||''),progress:Math.min(q.target,Math.max(0,Number(progress.progress)||0)),
        owned:trophies[id],completed:!!completed};
  },
  officerExperience(profile,opts){
    const o=this.officer(opts?.officerId);
    if(!o||opts.contractInstance||opts.officerContract||!['mission','sandbox'].includes(opts.mode))return null;
    const previous=this.normalizeOfficerXP(profile.officerXP),before=this.officer(o.id,previous[o.id]);
    const activity=Math.min(10,Math.max(0,Math.floor(Number(opts.kills)||0))+
      Math.max(0,Math.floor(Number(opts.islands)||0))+Math.max(0,Math.floor(Number(opts.surrenderCaptures)||0)));
    const qualified=Number.isFinite(opts.officerElapsed)&&opts.officerElapsed>=30&&activity>0;
    const earned=opts.won?20+activity:qualified?(opts.withdrawn?10:5)+activity:0;
    const after=this.officer(o.id,Math.min(75,before.xp+earned));
    if(after.xp>before.xp)profile.officerXP={...previous,[o.id]:after.xp};
    return {earned:after.xp-before.xp,xp:after.xp,rank:after.rank,promoted:after.rank>before.rank};
  },
  officerForVoyage(id,contractId,experimental=false){
    return contractId||experimental?null:this.officer(id);
  },
  officerStats(stats,id,xp=0){
    const o=this.officer(id,xp),result={...stats};
    if(o?.stat&&Number.isFinite(result[o.stat]))
      result[o.stat]=result[o.stat]*(o.factor||1)+(o.add||0);
    if(o?.rank===3){
      if(id==='gunner'&&Number.isFinite(result.reload))result.reload*=.9;
      if(id==='carpenter'&&Number.isFinite(result.rockReduction))result.rockReduction=1-(1-result.rockReduction)*.95;
      if(id==='navigator'&&Number.isFinite(result.turnSpeed))result.turnSpeed*=1.08;
    }
    return result;
  },
  // Player crew is voyage-local. Calm recovery approaches neutral morale,
  // never manufactures the high-morale combat bonus by waiting.
  playerMoraleFactor(value){
    return !Number.isFinite(value)?1:value>=85?1.1:value<35?.9:1;
  },
  playerMoraleChange(s,delta){
    if(!Number.isFinite(s?.crewMorale)||!Number.isFinite(delta)||s.ended||s.sinking)return 0;
    const previous=s.crewMorale;
    s.crewMorale=Math.max(0,Math.min(100,previous+delta));
    if(s.officerId==='boatswain'){
      if(previous>=35&&s.crewMorale<35)this.recordOfficerEvent(s,'moraleCrisis');
      else if(delta>0&&s.crewMorale>previous&&s.crewMorale>=85)this.recordOfficerEvent(s,'moraleRally');
    }
    return s.crewMorale-previous;
  },
  playerMoraleHit(s,lostHP){
    if(!Number.isFinite(s?.crewMorale)||!Number.isFinite(lostHP)||lostHP<=0||!(s.maxShipHP>0))return;
    s.crewLastHit=s.elapsed;
    this.playerMoraleChange(s,-Math.min(15,2+50*lostHP/s.maxShipHP)*(s.officerId==='boatswain'&&this.officer(s.officerId,s.officerXP).rank===3?.8:1));
  },
  playerMoraleRest(s,dt){
    if(!Number.isFinite(s?.crewMorale)||!Number.isFinite(dt)||dt<=0||
       s.crewMorale>=70||s.seaEvent!=='calm'||s.elapsed-(s.crewLastHit??0)<10||
       s.pausedByCaptain||s.atlasOpen||s.islandDocked)return;
    this.playerMoraleChange(s,Math.min(70-s.crewMorale,Math.min(dt,.1)*1.5));
  },
  // Crew morale is derived from hull condition and existing system damage.
  crewMorale(e){
    if(!Number.isFinite(e?.hp)||!Number.isFinite(e?.maxhp)||e.maxhp<=0)return 100;
    return Math.max(0,Math.min(100,100*e.hp/e.maxhp-
      (e.localDamage?.rudderBroken?15:0)-(e.localDamage?.batteryBroken?15:0)));
  },
  updateMorale(s,e){
    if(!e?.crewState||e.dead||e.captured||e.neutral||e.provoked||e.boss||e.isMonster||
       e.capturable||!(e.hp>0)||s.ended||s.sinking)return null;
    const morale=this.crewMorale(e);
    if(morale<=20){
      e.crewState='surrendered';e.capturable=true;e.boardingDisabled=true;
      e.vx*=.25;e.vy*=.25;e.chargeMs=0;e.chargeStage=0;e.threatCharging=false;
      e.cooldown=Infinity;e.counterbatteryNoticeUntil=0;
      e.label?.setText('BANDEIRA BRANCA · ABORDÁVEL');e.label?.setColor?.('#d8ebc0');
      s.announce?.('RENDIÇÃO · APROXIME-SE DEVAGAR PARA ACEITAR');
      return 'surrendered';
    }
    if(morale<=45&&e.crewState==='fighting'){
      e.crewState='retreating';e.chargeMs=0;e.chargeStage=0;e.threatCharging=false;
      e.counterbatteryNoticeUntil=0;
      e.label?.setText('TRIPULAÇÃO EM RETIRADA');
      s.announce?.('MORAL ABALADA · INIMIGO EM RETIRADA');
      return 'retreating';
    }
    return null;
  },
  // First contact with the existing circular collision boundary, in hull-local
  // coordinates. Uses physical heading, never the artwork orientation.
  hitZone(e,p){
    if(![e?.x,e?.y,e?.heading,e?.radius,p?.px,p?.py,p?.x,p?.y].every(Number.isFinite)||e.radius<=0)return null;
    const x=p.px-e.x,y=p.py-e.y,dx=p.x-p.px,dy=p.y-p.py;
    const a=dx*dx+dy*dy,r=e.radius+4,c=x*x+y*y-r*r;
    if(a<=1e-9)return null;
    const b=x*dx+y*dy,disc=b*b-a*c;
    if(c>0&&disc<0)return null;
    const t=c<=0?0:(-b-Math.sqrt(disc))/a;
    if(t<0||t>1)return null;
    const hx=x+t*dx,hy=y+t*dy,m=Math.hypot(hx,hy);
    if(m<r*.15)return null;
    const longitudinal=(hx*Math.sin(e.heading)-hy*Math.cos(e.heading))/m;
    return longitudinal<-.55?'stern':longitudinal>.55?'bow':'battery';
  },
  recordLocalHit(e,p){
    const d=e?.localDamage;
    if(!d||e.dead||e.captured||e.boardingDisabled||e.neutral||e.provoked||e.isMonster||e.boss||
       !(e.hp>0)||!Number.isFinite(e.maxhp)||e.maxhp<=0||!Number.isFinite(p?.damage)||p.damage<=0)return null;
    const zone=this.hitZone(e,p);
    if(!zone||zone==='bow'||(zone==='battery'&&e.pattern==='ram'))return null;
    const flag=zone==='stern'?'rudderBroken':'batteryBroken';
    if(d[flag])return null;
    const threshold=e.maxhp*.2;
    d[zone]=Math.min(threshold,d[zone]+p.damage);
    if(d[zone]<threshold)return null;
    d[flag]=true;
    return zone==='stern'?'LEME AVARIADO':'BATERIA AVARIADA';
  },
  // Actual absolute velocity (not just the longitudinal HUD speed).
  // Same threshold for the salvo preview, live volley and salvage attraction.
  steady(s) {
    const v=s?.playerVelocity,cap=s?.shipStats?.maxSpeed;
    return !!v&&Number.isFinite(v.x)&&Number.isFinite(v.y)&&
      Number.isFinite(cap)&&cap>0&&!(s.impulseRemaining>0)&&Math.hypot(v.x,v.y)<=cap*.25;
  },
  // Armar canhões exige reduzir velas e firmar os pés no convés.
  // Uma bateria a preparar: 60% da velocidade máxima; duas: 45%.
  brace(speedSides=0) {
    const sides=Math.max(0,Math.min(2,Math.floor(Number(speedSides)||0)));
    return sides===0
      ? {speed:1,thrust:1,drag:0}
      : sides===1
        ? {speed:.60,thrust:.55,drag:.9}
        : {speed:.45,thrust:.38,drag:1.25};
  },
  recoil(damage=0,balls=1,braces=0,mass=1) {
    // 3.8a.0 gave ~11 speed units to a basic ship: imperceptible
    // because the lateral drag removes most of it in a few frames.
    // A basic battery now transfers ~65 units of lateral velocity.
    const power=Math.min(205,(16+Math.max(0,Number(damage)||0)*.38)*
      Math.sqrt(Math.max(1,Number(balls)||1))*3.2);
    return power*Math.exp(-Math.max(0,Number(braces)||0)/11)/
      Math.sqrt(Math.max(.7,Number(mass)||1));
  },
  // Contrabateria: tiros certeiros desorganizam a salva de navios comuns.
  // A janela comeca em 60% da preparacao e cada casco so pode sofrer
  // uma interrupcao a cada cinco segundos, sem bloqueio permanente.
  // Chefes, monstros e arietes conservam suas regras proprias.
  counterbatteryReady(enemy, now, requiredMs) {
    if(!enemy || enemy.dead || enemy.isMonster || enemy.boss ||
       enemy.pattern==='ram' || !(enemy.hp>0) || !Number.isFinite(now) ||
       !Number.isFinite(requiredMs) || requiredMs<=0)return false;
    const held=Number(enemy.chargeMs);
    if(!Number.isFinite(held) || held<requiredMs*.60)return false;
    const last=Number.isFinite(enemy.lastCounterbatteryAt)
      ? enemy.lastCounterbatteryAt : -Infinity;
    return now-last>=5000;
  },
  // Voyage-local combat prizes. Weak sets prevent duplicate awards without
  // retaining destroyed ships in an endless expedition.
  featLimit:300,
  newFeats(){
    return {gold:0,chains:0,rammings:0,counters:0,chain:[],
      killsSeen:new WeakSet(),countersSeen:new WeakSet()};
  },
  recordFeat(f,event,enemy,elapsed){
    if(!f||!enemy||typeof enemy!=='object'||enemy.neutral||enemy.provoked||
       enemy.captured||!(enemy.reward>0)||!Number.isFinite(elapsed)||elapsed<0||
       f.gold>=this.featLimit)return null;
    const awards=[];
    if(event==='counter'){
      if(enemy.dead||enemy.boardingDisabled||enemy.isMonster||enemy.boss||enemy.pattern==='ram'||f.countersSeen.has(enemy))return null;
      f.countersSeen.add(enemy);
      awards.push(['counters',10,'CONTRABATERIA']);
    }else if(event==='kill'||event==='ram'){
      if(!enemy.dead||f.killsSeen.has(enemy))return null;
      f.killsSeen.add(enemy);
      f.chain=f.chain.filter(t=>elapsed>=t&&elapsed-t<=25);
      f.chain.push(elapsed);
      if(event==='ram')awards.push(['rammings',20,'ABALROAMENTO FATAL']);
      if(f.chain.length>=3){
        f.chain=[];awards.push(['chains',40,'TRÊS ABATES']);
      }
    }else return null;
    let gold=0;const labels=[];
    for(const [key,amount,label] of awards){
      const paid=Math.min(amount,this.featLimit-f.gold);
      if(paid<=0)break;
      f[key]++;f.gold+=paid;gold+=paid;labels.push(label);
    }
    return gold?{gold,text:labels.join(' + ')+' · +'+gold+' OURO AO RETORNAR'}:null;
  },
  // Visual threat state. Charging is flagged only by the actual firing branch.
  threatStatus(enemy,now,requiredMs) {
    if(!enemy||enemy.dead||enemy.captured||(enemy.type==='olho_dagon'&&enemy.eyeHidden))return null;
    if(enemy.boardingDisabled)return {state:'disabled',progress:0};
    if(enemy.neutral)return {state:'ally',progress:0};
    if(!enemy.isMonster&&enemy.pattern!=='ram'&&Number.isFinite(now)&&enemy.counterbatteryNoticeUntil>now)
      return {state:'interrupted',progress:0};
    const duration=Number(requiredMs);
    const held=Number(enemy.chargeMs);
    if(!enemy.isMonster&&enemy.pattern!=='ram'&&enemy.threatCharging===true&&
       Number.isFinite(duration)&&duration>0&&Number.isFinite(held)&&held>0){
      const progress=Math.min(1,held/duration);
      return {state:this.counterbatteryReady(enemy,now,duration)?'counterbattery':'charging',progress};
    }
    return {state:enemy.boss?'boss':'hostile',progress:0};
  },
  // Read-only feedback for the same independent press/charge/fire/release rule.
  batteryStatus({heldMs=0,requiredMs=0,now=0,lastShot=-Infinity,reload=0,
    needsRelease=false,impulse=false}={}) {
    const seconds=ms=>(Math.ceil(Math.max(0,ms)/100)/10).toFixed(1)+'s';
    const required=Math.max(0,Number(requiredMs)||0);
    const held=Math.max(0,Number(heldMs)||0);
    const cooldown=Math.max(0,(Number(reload)||0)-(now-lastShot));
    if(impulse)return {state:'blocked',text:'ARRANCADA'};
    if(needsRelease)return {state:'release',text:'SOLTE BOTÃO'};
    if(held>0&&held<required)return {state:'arming',text:'ARMA '+seconds(Math.max(required-held,cooldown))};
    if(cooldown>0)return {state:'reload',text:'REC. '+seconds(cooldown)};
    if(held>0)return {state:'arming',text:'ARMANDO'};
    return {state:'idle',text:'SEGURE '+seconds(required)};
  },
  ready(heldMs,requiredMs,now,lastShot,reload) {
    return heldMs>=requiredMs &&
      Number.isFinite(now) && now-lastShot>=reload;
  }
});
