/* CT-001 v0.7: contract resolution and economic comparison, controlled fixtures. */
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const {load}=require('../tools/economy-model.cjs');
const {compare}=require('../tools/ct001-calibration.cjs');
const ctx={};
vm.runInNewContext(fs.readFileSync('SeaContractState.js','utf8')+
 '\nthis.S=SEA_CONTRACT_STATE;',ctx);
const S=ctx.S,ids=['CT-001','CT-002','CT-003'];
const enabled=Object.create(S,{approvedTemplates:{value:ids}});
function make(){
 const p={mission:2,sorties:0,contractProgress:S.defaults()};
 p.contractProgress.board=enabled.generate(2,ids,123);
 const offer=p.contractProgress.board.offers.find(o=>o.templateId==='CT-001');
 assert(enabled.accept(p,offer.id));
 return {p,contract:{instanceId:offer.id,templateId:'CT-001',route:'free'}};
}
for(const outcome of ['won','withdrawn','lost','abandon']){
 const {p,contract}=make();
 const opts={mode:'sandbox',won:outcome==='won',withdrawn:outcome==='withdrawn',contractInstance:contract};
 assert.equal(S.canResolve(p,opts),false,'production catalog remains locked');
 assert.equal(enabled.canResolve(p,opts),true);
 assert.equal(enabled.canResolve({...p,mission:3},opts),false);
 assert.equal(enabled.canResolve(p,{...opts,mode:'mission'}),false);
 assert.equal(enabled.canResolve(p,{...opts,won:true,withdrawn:true}),false);
 assert.equal(enabled.canResolve(p,{...opts,won:true,withdrawn:false,contractInstance:{...contract,route:'invalid'}}),false);
 if(outcome==='abandon')assert(enabled.abandon(p,contract.instanceId));
 else{p.sorties++;enabled.afterSortie(p,opts,2);}
 const offer=p.contractProgress.board.offers.find(o=>o.id===contract.instanceId);
 assert.equal(offer.status,outcome==='won'?'done':'failed');
 assert.equal(enabled.hasSettled(p,contract.instanceId),true);
 assert.equal(enabled.canResolve(p,opts),false);
 assert.equal(enabled.accept(p,contract.instanceId),false);
 assert.equal(enabled.abandon(p,contract.instanceId),false);
 assert.equal(p.contractProgress.pendingEffects.length,outcome==='won'?1:0);
 if(outcome==='won')assert.equal(p.contractProgress.pendingEffects[0].expiresOnSortie,2);
}
const T=load().SEA_ECONOMY_TELEMETRY;
function sample(i,lab,won=true,route='free'){
 const credited=lab?0:won?100:20;
 const simulated=lab?(won?600:40):null;
 return {format:T.format,schema:1,generatedAt:new Date(1800000000000+i*1000).toISOString(),
 mode:lab?'laboratory':'mission',laboratory:lab,stage:2,activeMission:2,contractId:lab?'ct001':null,
 contractRoute:lab?route:null,outcome:won?'won':'lost',activeSeconds:lab?120:60,
 ship:{cofre:0,visualStage:1,maxHP:135},economy:{loot:0,missionCommission:0,
 contractBounty:lab&&won?500:0,collected:lab?simulated:credited,retention:won?1:.4,
 gross:lab?simulated:credited,campaignCost:0,credited,simulated}};
}
const mains=Array.from({length:5},(_,i)=>sample(i,false,i!==4));
const labs=Array.from({length:5},(_,i)=>sample(i+10,true,i!==4,['free','loot','sell','free',null][i]));
assert.equal(compare(T,[]).groups.length,0);
const short=compare(T,[mains[0],labs[0]]);
assert.equal(short.groups[0].ready,false);
assert.equal(short.groups[0].bountyToMainVictory,null);
const result=compare(T,[...mains,...labs,mains[0],{...labs[0],generatedAt:new Date(1800000100000).toISOString(),ship:{...labs[0].ship,maxHP:170}}]);
assert.equal(result.duplicates,1);assert.equal(result.groups.length,2);
assert.equal(result.approval,false);
const g=result.groups[0];
assert.equal(g.ready,true);assert.equal(g.main.n,5);assert.equal(g.ct001.n,5);
assert.equal(g.main.creditPerMinute,84);assert.equal(g.ct001.creditPerMinute,244);
assert.equal(g.bountyToMainVictory,5);
assert.equal(g.returnRateRatio,244/84);
assert.equal(g.routes.find(x=>x.route==='unknown').n,1);
assert.equal(result.groups[1].ready,false);
console.log('PASS CT-001 resolution and calibration: terminal states, replay, wrong mission/mode, matched samples and no automatic approval.');
