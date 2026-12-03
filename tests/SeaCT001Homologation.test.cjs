/* Homologation matrix: controlled damage/boarding/route fixtures, NOT player combat.
 * Uses actual ship stats and CT001 benchmark presets. Spawn geometry is simulated.
 */
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const read=p=>fs.readFileSync(p,'utf8');
const g=read('Game.js');
const block=g.slice(g.indexOf('const SEA_MATH ='),g.indexOf('const SEA_MISSION_TITLES'))+
 g.slice(g.indexOf('const SEA_FOES ='),g.indexOf('// Corrige o posicionamento'));
const ctx={Math,SEA_ISLANDS:{render(){}}};
vm.runInNewContext(block+['SeaGunnery.js','SeaContractLab.js','SeaConvoyNavigation.js','SeaContractCT001.js','SeaBoarding.js','SeaContracts.js'].map(read).join('\n')+
 '\nthis.X={CT:SEA_CT001,B:SEA_BOARDING,L:SEA_CT001_LAB,P:SeaProfile,G:SEA_GUNNERY,F:SEA_FOES};',ctx);
const {CT,B,L,P,G,F}=ctx.X;
function scenario(stage){
 const profile={mission:stage,levels:{...L.presets[stage]}};
 const s={W:8800,H:6800,profile,shipStats:P.stats(profile),player:{x:4400,y:3400},
  hullRadius:55,playerVelocity:{x:0,y:0},elapsed:0,enemies:[],chartDiscovered:new Set(),islandVisits:new Set(),
  islands:[{id:1,kind:'wreck',x:2000,y:1500,radius:70},{id:2,kind:'demeter',x:2400,y:1700,radius:70},{id:3,kind:'ruin',x:2800,y:1900,radius:70}],
  alignment:{sobreviventes:20,corte:20,culto:20},politicalEvents:[],
  announce(){},touchReset(){},updateHUD(){},finish(won,withdrawn){this.finished={won,withdrawn}},
  spawnEnemy(type,spacing,opts={}){
    const foe=F[type],n=this.enemies.length+1,origin=opts.origin||this.player;
    // Same HP scaling as sandbox CT-001, no elite multipliers in these bands.
    const maxhp=Math.round(foe.hp*(1+(stage-1)*.24));
    const e={id:n,type,x:origin.x+Math.cos(n*1.7)*(spacing+40),y:origin.y+Math.sin(n*1.7)*(spacing+40),
      radius:foe.radius,hp:maxhp,maxhp,speed:foe.speed*(1+Math.min(.85,stage*.014)),
      heading:0,vx:0,vy:0,capturable:!!opts.capturable,reward:0,dead:false};
    this.enemies.push(e);return e;
  }};
 assert(CT.init(s));assert(CT.launch(s));return s;
}
const results=[];
for(const stage of [2,10,25]){
 for(const route of ['free','loot','sell']){
  const s=scenario(stage),c=s.contract,t=s.enemies.find(e=>e.id===c.targetEnemyId);
  // Controlled landed salvos at charge cadence: no aim, approach or hostile fire.
  const damage=s.shipStats.cannonDamage*s.shipStats.balls;
  const cadence=G.chargeMs(s.profile.levels.cadencia)/1000;
  let salvos=0;
  while(!t.boardingDisabled&&salvos<100){
    salvos++;s.elapsed+=cadence;t.hp-=damage;B.onDamage(s,t);
  }
  assert(t.boardingDisabled);assert(s.elapsed<c.escapeAt);
  CT.update(s);assert.equal(c.phase,'board');
  const disabledAt=s.elapsed;
  s.player.x=t.x-t.radius-s.hullRadius-20;s.player.y=t.y;
  s.playerVelocity.x=100;assert.equal(B.nearest(s).allowed,false);
  assert.equal(B.board(s,t),false);
  s.playerVelocity.x=0;s.elapsed+=5;
  assert(B.board(s,t));assert.equal(c.phase,'choose');
  assert.equal(c.boarded,true);
  assert(CT.apply(s,{contractAction:'ct001-'+route}));
  s.elapsed+=15;
  if(route==='loot'){for(const e of s.enemies)if(c.ambushIds.includes(e.id))e.dead=true;CT.update(s);}
  else{s.islandSelected=CT.target(s);assert(CT.apply(s,{contractAction:route==='free'?'ct001-deliver':'ct001-manifest'}));}
  assert.equal(c.completed,true);
  const m=CT.metrics(s);
  assert.equal(m.disableSeconds,Math.round(disabledAt));
  assert.equal(m.boardingSeconds,5);assert.equal(m.routeSeconds,15);
  assert.equal(m.failurePhase,null);assert.equal(m.choice,route);
  assert.equal(m.escortsInitial,CT.band(stage).escorts.length);
  assert.equal(m.bounty,Math.round(c.baseBounty*({free:.8,loot:1.25,sell:1}[route])));
  results.push({stage,route,hull:t.maxhp,damage,salvos,chargeSeconds:cadence,disableSeconds:m.disableSeconds,window:c.initialWindow});
 }
 // Two independent timeout fixtures per stage.
 const a=scenario(stage);a.elapsed=a.contract.escapeAt;CT.update(a);
 assert.equal(CT.metrics(a).failurePhase,'chase');assert.equal(a.finished.won,false);
 const b=scenario(stage),t=b.enemies.find(e=>e.id===b.contract.targetEnemyId);
 t.hp=1;B.onDamage(b,t);CT.update(b);b.elapsed=b.contract.boardUntil;CT.update(b);
 assert.equal(CT.metrics(b).failurePhase,'board');assert.equal(b.finished.won,false);
}
assert.equal(results.length,9);
console.log('CONTROLLED_MATRIX '+JSON.stringify(results));
console.log('PASS CT-001: nine successful route fixtures, six timeouts and phase diagnostics. No empirical balance approval.');
