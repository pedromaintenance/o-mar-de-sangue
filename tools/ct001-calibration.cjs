/* Compare actual mission credits with CT-001 simulated credits.
 * No imported data means no recommendation; never changes runtime rewards.
 * Run: node tools/ct001-calibration.cjs report1.json report2.json ...
 */
'use strict';
const {load}=require('./economy-model.cjs');
function compare(T,samples,minSamples=5){
 if(!Number.isSafeInteger(minSamples)||minSamples<1)throw Error('Invalid sample minimum');
 const groups=new Map(),seen=new Set();
 let excluded=0,duplicates=0;
 for(const raw of samples){
   const o=T.validate(raw);
   const id=JSON.stringify([o.generatedAt,o.mode,o.stage,o.outcome,o.activeSeconds,o.economy]);
   if(seen.has(id)){duplicates++;continue;}seen.add(id);
   const mission=o.mode==='mission'&&!o.laboratory;
   const contract=o.mode==='laboratory'&&o.contractId==='ct001'&&o.laboratory;
   if((!mission&&!contract)||!o.activeSeconds||!Number.isFinite(o.ship.maxHP)||o.ship.maxHP<=0||
      o.stage!==o.activeMission){excluded++;continue;}
   // Comparable by observable fields, not proof of identical builds.
   const key=JSON.stringify([o.activeMission,o.ship.cofre,o.ship.visualStage,o.ship.maxHP]);
   if(!groups.has(key))groups.set(key,{mission:o.activeMission,cofre:o.ship.cofre,
     visualStage:o.ship.visualStage,maxHP:o.ship.maxHP,main:[],ct001:[]});
   groups.get(key)[mission?'main':'ct001'].push(o);
 }
 const median=a=>{if(!a.length)return null;const b=[...a].sort((x,y)=>x-y),i=b.length>>1;
   return b.length%2?b[i]:(b[i-1]+b[i])/2;};
 function stats(rows,isLab){
   const won=rows.filter(r=>r.outcome==='won');
   const seconds=rows.reduce((s,r)=>s+r.activeSeconds,0);
   const credit=r=>isLab?r.economy.simulated:r.economy.credited;
   return {n:rows.length,wins:won.length,successRate:rows.length?won.length/rows.length:null,
     seconds,creditPerMinute:seconds?60*rows.reduce((s,r)=>s+credit(r),0)/seconds:null,
     medianVictoryCredit:median(won.map(credit)),medianVictoryBounty:isLab?
       median(won.map(r=>Math.floor(r.economy.contractBounty*(1+r.ship.cofre*.15)))):null};
 }
 const result=[...groups.values()].map(g=>{
   const main=stats(g.main,false),ct001=stats(g.ct001,true);
   const ready=main.n>=minSamples&&ct001.n>=minSamples&&main.wins>=3&&ct001.wins>=3&&main.medianVictoryCredit>0;
   const routes=['free','loot','sell','unknown'].map(route=>{
     const r=stats(g.ct001.filter(o=>(['free','loot','sell'].includes(o.contractRoute)?o.contractRoute:'unknown')===route),true);
     return {route,...r,bountyToMainVictory:r.medianVictoryBounty!==null&&main.medianVictoryCredit>0?
       r.medianVictoryBounty/main.medianVictoryCredit:null};
   });
   return {mission:g.mission,cofre:g.cofre,visualStage:g.visualStage,maxHP:g.maxHP,
     main,ct001,routes,ready,
     bountyToMainVictory:ready?ct001.medianVictoryBounty/main.medianVictoryCredit:null,
     returnRateRatio:ready&&main.creditPerMinute>0?ct001.creditPerMinute/main.creditPerMinute:null,
     status:ready?'exploratory_sample_only':'insufficient_samples'};
 });
 return {format:'ct001-calibration',schema:1,minimumSamples:minSamples,
   excluded,duplicates,groups:result,approval:false,
   notes:['Actual mission credits vs simulated CT-001 credits; never merge their balances.',
     'Groups match mission, vault, visual stage and max hull only; other equipment and skill may differ.',
     'Rates include all timed outcomes; route stats are conditional on reaching a choice.',
     'Nominal bounty target 4–8 times typical successful mission credit; no automatic approval.']};
}
module.exports={compare};
if(require.main===module){
 const fs=require('node:fs'),model=load();
 console.log(JSON.stringify(compare(model.SEA_ECONOMY_TELEMETRY,process.argv.slice(2).map(p=>JSON.parse(fs.readFileSync(p,'utf8')))),null,2));
}
