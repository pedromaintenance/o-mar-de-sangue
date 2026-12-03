'use strict';
const assert=require('node:assert/strict');
const {load,analyze}=require('../tools/economy-model.cjs');
const m=load(),report=analyze(m,1000),T=m.SEA_ECONOMY_TELEMETRY;
assert.equal(report.observed,false);
assert.equal(report.upgrades.length,15);
assert.equal(report.milestones.find(x=>x.allLevels===10).total,361572);
assert.equal(report.milestones.find(x=>x.allLevels===20).total,27833670);
assert.equal(report.milestones.find(x=>x.allLevels===20).purchases,300);
assert.equal(report.milestones.find(x=>x.allLevels===20).visualStage,20);
assert.equal(report.vaultPayback[0].additionalBaseEligibleGoldNeeded,1300);
assert.equal(report.missionProxies[1].actualObjective,'boss');
assert.throws(()=>analyze(m,0));
const s={mode:'mission',stage:2,wave:1,elapsed:120,objective:'cargo',gold:126,
  maxShipHP:170,shipHP:100,profile:{mission:2,levels:Object.fromEntries(m.SEA_UPGRADES.map(u=>[u.id,0]))}};
const r={won:true,collected:168,retention:1,grossReward:168,campaignCost:126,reward:42};
const a=T.capture(s,r,42,0);
assert.equal(a.economy.credited,42);
assert.equal(a.economy.simulated,null);
assert.equal(a.mode,'mission');
assert.equal(T.summarize([a,a])[0].n,1);
assert.equal(T.summarize([a])[0].creditedPerMinute,21);
const lost={...a,generatedAt:'2026-12-03T00:00:01.000Z',outcome:'lost',activeSeconds:60,
 economy:{...a.economy,retention:.4,gross:67,campaignCost:51,credited:16}};
assert.equal(T.summarize([a,lost])[0].successRate,.5);
assert.equal(T.summarize([a,lost])[0].creditedPerMinute,58/3);
const lab=T.capture({...s,mode:'sandbox',contract:{id:'ct001'},ct001LabConfig:{benchmark:true}},
 {...r,laboratory:true,reward:0,previewReward:168,campaignCost:0},0,42);
const grouped=T.summarize([a,lab]);
assert.equal(grouped.length,2);
assert.equal(grouped[1].creditedPerMinute,0);
assert.equal(grouped[1].simulatedPerMinute,84);
assert.throws(()=>T.validate({...lab,economy:{...lab.economy,credited:10}}));
assert.throws(()=>T.validate({...a,economy:{...a.economy,credited:999}}));
assert.throws(()=>T.validate({...a,activeSeconds:-1}));
assert.equal(T.summarize([{...a,activeSeconds:0}])[0].creditedPerMinute,null);
assert.equal(T.summarize([a,{...a,activeSeconds:0}])[0].creditedPerMinute,21);
console.log('PASS economy model and telemetry: production costs, actual settlement, laboratory isolation, weighted rates and duplicates.');
