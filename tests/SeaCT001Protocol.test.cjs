/* Planned CT-001 attempts, stable re-export identity and coverage.
 * Fixtures only; this does not perform empirical playtests. */
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const ctx={URLSearchParams};
vm.runInNewContext(['SeaContractLab.js','SeaContractAnalytics.js','PortUI.js'].map(p=>fs.readFileSync(p,'utf8')).join('\n')+
 '\nthis.X={L:SEA_CT001_LAB,A:SEA_CT001_ANALYTICS,P:SEA_PORT_UI};',ctx);
const {L,A,P}=ctx.X,plan=L.plan();
assert.equal(plan.length,27);assert.equal(new Set(plan.map(p=>p.id)).size,27);
for(const p of plan){
 const cfg=L.config('?ct001Stage='+p.stage+'&ct001Seed='+p.seed+'&ct001Trial='+p.id,1);
 assert.equal(cfg.trialId,p.id);assert.equal(cfg.intendedRoute,p.route);
 assert.equal(cfg.benchmark,true);
}
assert.equal(L.config('?ct001Stage=10&ct001Seed=1234&ct001Trial=M2-S1234-free',1).trialId,undefined);
assert.equal(L.config('?ct001Stage=2&ct001Seed=0&ct001Trial=M2-S1234-free',1).trialId,undefined);
assert.equal(L.config('?ct001Trial=M2-S1234-free',2).trialId,undefined);
const p=plan[0],q=plan[1];
function fixture(slot,route,won=false){
 return {laboratory:true,labIdentity:L.identity(),labTrialId:slot.id,labIntendedRoute:slot.route,
  won,withdrawn:!won,contractCompleted:won,labElapsedSeconds:70,
  labShip:{maxHP:135,remainingHP:80,cannonDamage:30,balls:1},
  kills:0,rammings:0,collected:40,contractBounty:won?200:0,previewReward:30,
  contractDiagnostics:{stage:slot.stage,benchmark:true,seed:slot.seed,actualSaveMission:1,
   phase:won?'complete':'chase',choice:route,initialWindow:95,disableSeconds:null,captureSeconds:null}};
}
const failure=fixture(p,null),one=P.ct001Telemetry(failure),two=P.ct001Telemetry(failure);
assert.equal(one.runId,two.runId);assert.equal(one.generatedAt,two.generatedAt);
assert.equal(one.trialId,p.id);assert.equal(one.intendedRoute,p.route);
assert.equal(A.validate(one).key,A.validate(two).key);
const won=P.ct001Telemetry(fixture(p,p.route,true));
assert.notEqual(won.runId,one.runId);
const deviation=P.ct001Telemetry(fixture(q,p.route,true));
const old={...won,release:'v129',runId:L.identity().runId};
const rows=[one,two,won,deviation,old].map(x=>A.validate(x));
const c=A.coverage(rows,plan);
assert.equal(c.covered,1);assert.equal(c.attempts,3);assert.equal(c.valid,2);
assert.equal(c.deviations,1);assert.equal(c.slots[0].beforeChoice,1);
assert.equal(c.slots[0].wins,1);assert.equal(c.slots[1].covered,false);
assert.equal(c.approval,false);assert.equal(A.coverage([],plan).covered,0);
assert.throws(()=>A.validate({...one,trialId:q.id}));
assert.throws(()=>A.validate({...one,runId:'bad'}));
assert.throws(()=>A.validate({...one,benchmark:false}));
assert.throws(()=>A.validate({...one,result:{...one.result,won:true,completed:true}}));
const html=fs.readFileSync('ct001-playtests.html','utf8');
assert(html.includes('id="protocol"'));assert(html.includes('ct001Trial:p.id'));
console.log('PASS CT-001 protocol: 27 planned scenarios, stable run identity, deviations, duplicates and legacy isolation.');
