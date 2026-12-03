/* Run: node tools/economy-model.cjs [assumed gold/minute] [playtest JSON ...]
 * Reads the actual production model. No duplicated price formulas or save access.
 * Assumed rate is a sensitivity scenario, never an observed player result.
 */
'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.resolve(__dirname,'..');
function load(){
 const src=fs.readFileSync(path.join(root,'Game.js'),'utf8');
 const block=(a,b)=>{
   const start=src.indexOf(a),end=src.indexOf(b,start+1);
   if(start<0||end<=start)throw Error('Model source anchors changed: '+a);
   return src.slice(start,end);
 };
 const ctx={};
 vm.runInNewContext(block('const SEA_MATH =','const SEA_MISSION_TITLES')+
   block('const SEA_PLAYER_SHIP =','// Corrige o posicionamento')+
   fs.readFileSync(path.join(root,'SeaGunnery.js'),'utf8')+
   fs.readFileSync(path.join(root,'SeaImpulse.js'),'utf8')+
   fs.readFileSync(path.join(root,'SeaEconomyTelemetry.js'),'utf8')+
   '\nthis.model={SEA_MATH,SEA_ECONOMY,SEA_UPGRADES,SEA_PLAYER_SHIP,SeaProfile,SEA_GUNNERY,SEA_IMPULSE,SEA_ECONOMY_TELEMETRY};',ctx);
 return ctx.model;
}
function analyze(model,rate=1000){
 if(!Number.isFinite(rate)||rate<=0)throw Error('Positive assumed gold/minute required');
 const {SEA_UPGRADES:U,SeaProfile:P,SEA_PLAYER_SHIP:SHIP,SEA_GUNNERY:G,SEA_IMPULSE:I,SEA_ECONOMY:E}=model;
 const cost=(u,n)=>Array.from({length:n},(_,i)=>P.price(u,i)).reduce((a,b)=>a+b,0);
 const levels=n=>Object.fromEntries(U.map(u=>[u.id,n]));
 const milestones=[0,1,2,5,10,15,20].map(n=>{
   const p={levels:levels(n)},stats=P.stats(p),total=U.reduce((s,u)=>s+cost(u,n),0);
   return {allLevels:n,visualStage:SHIP.stage(p.levels),purchases:U.length*n,total,
    nextRound:U.reduce((s,u)=>s+P.price(u,n),0),hoursAtAssumedRate:total/rate/60,
    maxHP:stats.maxHP,armor:stats.armor,damagePerBroadside:stats.cannonDamage*stats.balls,
    chargeSeconds:G.chargeMs(n)/1000,impulseCooldown:I.cooldown(n),goldBonus:stats.goldBonus};
 });
 const upgrades=U.map(u=>({id:u.id,name:u.name,group:u.group,factor:u.factor,
   first:P.price(u,0),to5:cost(u,5),to10:cost(u,10),to20:cost(u,20)}));
 const cofre=U.find(u=>u.id==='cofre');
 const vaultPayback=[0,5,10,15,19].map(n=>{
   const price=P.price(cofre,n);
   return {currentLevel:n,price,additionalBaseEligibleGoldNeeded:Math.ceil(price/.15),
    note:'Ignoring rounding; base eligible gold is after retention and payout factor, before cofre bonus.'};
 });
 const missionProxies=[2,10,25].map(stage=>{
   const commission=E.missionCommission(stage),cargoTarget=70+28*stage;
   const reference=(commission+cargoTarget)*E.missionPayoutMultiplier;
   return {stage,commission,cargoTarget,cargoEquivalentNetProxy:reference,
    actualObjective:stage%5===0?'boss':stage%4===1?'kill':stage%4===2?'cargo':stage%4===3?'survive':'hunt',
    note:'Hypothetical cargo-equivalent only; not measured loot or a forecast for boss missions.'};
 });
 return {model:'production Game.js',assumedGoldPerMinute:rate,observed:false,milestones,upgrades,vaultPayback,missionProxies};
}
module.exports={load,analyze};
if(require.main===module){
 const model=load(),rate=Number(process.argv[2]||1000);
 const report=analyze(model,rate);
 const files=process.argv.slice(3);
 report.measuredSamples=files.length?model.SEA_ECONOMY_TELEMETRY.summarize(files.map(f=>JSON.parse(fs.readFileSync(f,'utf8')))):[];
 console.log(JSON.stringify(report,null,2));
}
