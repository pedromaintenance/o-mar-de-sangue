/* Lifecycle integration: real profile settlement, single-offer lab, actual effects.
 * Controlled fixtures are not observed playtests. */
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const read=p=>fs.readFileSync(p,'utf8');
const source=read('Game.js'),profileCode=source.slice(source.indexOf('const SEA_SAVE_V4'),source.indexOf('const SEA_MISSION_TITLES'))+
 source.slice(source.indexOf('const SEA_PLAYER_SHIP ='),source.indexOf('// Corrige o posicionamento'));
function env(query){
 const reads=[],writes=[],ctx={URLSearchParams,location:{search:query},localStorage:{
  getItem(k){reads.push(k);return null},setItem(k){writes.push(k)},removeItem(k){writes.push(k)}
 }};
 vm.runInNewContext(['SeaContractState.js','SeaFactions.js','SeaEconomyLab.js','SeaContractFlow.js','SeaContractEffects.js','SeaContractLab.js','SeaContractCT001.js','SeaIslands.js'].map(read).join('\n')+'\n'+profileCode+
 '\nthis.X={P:SeaProfile,S:SEA_CONTRACT_STATE,F:SEA_CONTRACT_FLOW,E:SEA_CONTRACT_EFFECTS,C:SEA_CT001,I:SEA_ISLANDS};',ctx);
 return {...ctx.X,reads,writes};
}
const query='?economyLab=current&economyStage=2&contractFlow=ct001';
for(const route of ['free','loot','sell',null]){
 const {P,S,F,E,C,I,reads,writes}=env(query);
 assert.equal(F.active,true);assert.equal(S.approvedTemplates.length,0);
 const p=P.load(),o=F.offer(p);
 assert.equal(p.contractProgress.board.offers.length,1);
 assert.equal(o.status,'offered');assert.equal(S.normalize(p.contractProgress).board,null);
 assert.equal(F.accept(p),true);assert.equal(F.accept(p),false);P.store(p);
 const accepted=F.accepted(P.load(),o.id);
 assert.equal(accepted.id,o.id);
 assert.equal(F.accepted(P.load(),'wrong'),null);
 const s={profile:P.load(),contractFlowOffer:accepted,player:{x:0,y:0},
  islands:[{id:1,kind:'wreck',x:100,y:0},{id:2,kind:'demeter',x:200,y:0},{id:3,kind:'ruin',x:300,y:0}],
  elapsed:10,alignment:{sobreviventes:20,corte:20,culto:20},politicalEvents:[]};
 assert.equal(C.init(s),true);assert.equal(s.contract.lab,false);assert.equal(s.contract.instanceId,o.id);
 assert.equal(s.contract.labSeed,o.seed);
 s.contract.phase='choose';s.contract.deckIsland={id:'ct001-deck',radius:88,x:100,y:100};
 s.playerVelocity={x:0,y:0};
 const resume=I.nearest(s);assert.equal(resume.resumeChoice,true);assert.equal(resume.allowed,true);
 s.playerVelocity.x=100;assert.equal(I.nearest(s).allowed,false);
 assert.equal(C.record(s,'free','invalid','invalid'),false);
 const won=route!==null;
 if(won){
   s.contract.phase={free:'deliver',loot:'ambush',sell:'manifest'}[route];s.contract.route=route;
   assert(C.record(s,route,'choice','terms'));assert.equal(C.record(s,route,'duplicate','terms'),false);
 }
 const before=P.load().gold;
 const opts={mode:'sandbox',stage:2,wave:1,won,withdrawn:!won,kills:0,rammings:0,
  collected:40+(won?s.contract.bounty:0),alignment:s.alignment,
  contractInstance:{instanceId:o.id,templateId:'CT-001',route}};
 const r=P.settle(opts);
 assert.equal(P.load().gold,before+r.reward);
 assert.equal(F.offer(P.load()).status,won?'done':'failed');
 assert.equal(F.model.hasSettled(P.load(),o.id),true);
 assert.throws(()=>P.settle(opts));
 assert.equal(F.accept(P.load()),false);
 const next={profile:P.load(),contractId:null,elapsed:16,lastDamageTime:1000,time:{now:8000},
  player:{x:0,y:0},enemies:[],shipHP:100,maxShipHP:200,spawnEnemy(){return {type:'corsario'};}};
 assert.equal(E.enter(next).length,won?1:0);
 if(route==='free'){E.update(next,.016);assert.equal(next.shipHP,130);E.update(next,.016);assert.equal(next.shipHP,130);}
 if(route==='loot'){E.update(next,.016);assert.equal(next.contractEffects[0].used,true);}
 if(route==='sell'){const patrol={type:'patrulha'};assert(E.onSpawn(next,patrol));assert.equal(patrol.neutral,true);assert.equal(E.onSpawn(next,{type:'patrulha'}),false);}
 P.settle({mode:'sandbox',stage:2,wave:1,won:false,withdrawn:true,collected:0,kills:0,rammings:0});
 assert.equal(F.model.normalize(P.load().contractProgress).pendingEffects.length,0);
 assert.equal(reads.length,0);assert.equal(writes.length,0);
}
const {P,F}=env(query),p=P.load();assert(F.accept(p));assert(F.abandon(p));assert.equal(F.offer(p).status,'failed');assert.equal(F.accept(p),false);
P.store(p);P.settle({mode:'mission',stage:2,wave:1,won:true,collected:10,kills:0,rammings:0});
assert.equal(F.offer(P.load()).mission,3);assert.equal(F.offer(P.load()).status,'offered');
assert.equal(env('?contractFlow=ct001').F.active,false);
assert.equal(env('?economyLab=current&economyStage=1&contractFlow=ct001').F.active,false);
assert.equal(env('?economyLab=current&economyStage=2').F.active,false);
console.log('PASS lifecycle: all routes, duplicate settlement, abandonment, next effects, expiry, no real save I/O.');
