/* Experimental economy / visual evolution. Research only; never loaded by game.
 * Run: node tools/economy-alternatives.cjs [assumed credited gold/minute]
 * Prices read canonical data, no save writes. All levels after 20 outside scope.
 */
'use strict';
const {load}=require('./economy-model.cjs');
const caps=Object.freeze({bateria:18,cartas:19});
const groups=['casco','motor','armas','apoio'];
const curveIds=['current','moderate','compressed'];
function cap(u){return caps[u.id]??20;}
function price(m,u,level,curve='current'){
 if(!Number.isInteger(level)||level<0||level>=20||!curveIds.includes(curve))throw Error('Invalid price scenario');
 if(curve==='current'||curve==='moderate'&&level<=4)return m.SeaProfile.price(u,level);
 const exponent=curve==='moderate'?u.factor**4*1.22**(level-4):u.factor**(level*.55);
 return m.SEA_MATH.safe(Math.ceil(u.base*exponent)*m.SEA_ECONOMY.upgradePriceMultiplier);
}
function levelsFor(m,groupLevels={},overrides={}){
 return Object.fromEntries(m.SEA_UPGRADES.map(u=>{
  const level=overrides[u.id]??groupLevels[u.group]??0;
  if(!Number.isSafeInteger(level)||level<0||level>20)throw Error('Invalid build level');
  return [u.id,level];
 }));
}
function visual(m,levels){
 const progress=groups.map(group=>{
   const upgrades=m.SEA_UPGRADES.filter(u=>u.group===group);
   const mean=upgrades.reduce((sum,u)=>{
     const n=levels[u.id]??0;
     if(!Number.isSafeInteger(n)||n<0)throw Error('Invalid visual level');
     return sum+Math.min(n,cap(u))/cap(u);
   },0)/upgrades.length;
   return {group,progress:mean};
 });
 const average=progress.reduce((sum,g)=>sum+g.progress,0)/groups.length;
 const second=[...progress].sort((a,b)=>b.progress-a.progress)[1].progress;
 const score=Math.min(1,average/.75,second/.8);
 const stage=Math.max(1,Math.min(20,Math.floor(20*score+1e-9)));
 return {stage,average,second,progress,legacy:m.SEA_PLAYER_SHIP.stage(levels)};
}
function investment(m,levels,curve){
 return m.SEA_UPGRADES.reduce((sum,u)=>{
   const n=levels[u.id]??0;
   if(!Number.isSafeInteger(n)||n<0||n>20)throw Error('Invalid investment level');
   for(let l=0;l<n;l++)sum+=price(m,u,l,curve);
   return sum;
 },0);
}
function compare(m,rate=1000){
 if(!Number.isFinite(rate)||rate<=0)throw Error('Positive hypothetical rate required');
 const scenario=(name,levels)=>{
  const costs=Object.fromEntries(curveIds.map(id=>[id,investment(m,levels,id)]));
  const stats=m.SeaProfile.stats({levels});
  return {name,levels,purchases:Object.values(levels).reduce((a,b)=>a+b,0),
   ...visual(m,levels),costs,hours:Object.fromEntries(curveIds.map(id=>[id,costs[id]/rate/60])),
   ship:{maxHP:stats.maxHP,armor:stats.armor,maxSpeed:stats.maxSpeed,
   broadsideDamage:stats.cannonDamage*stats.balls,balls:stats.balls,
   chargeSeconds:m.SEA_GUNNERY.chargeMs(levels.cadencia)/1000,goldBonus:stats.goldBonus,radar:stats.radar}};
 };
 const milestones=[2,5,10,15,20].map(n=>scenario('Uniforme '+n,levelsFor(m,Object.fromEntries(groups.map(g=>[g,n])))));
 const build=(name,values)=>scenario(name,levelsFor(m,values,
   Object.fromEntries(m.SEA_UPGRADES.filter(u=>caps[u.id]).map(u=>[u.id,Math.min(cap(u),values[u.group]??0)]))));
 const builds=[
 build('Equilibrado 16',{casco:16,motor:16,armas:16,apoio:16}),
 build('Artilharia',{casco:20,motor:10,armas:20,apoio:10}),
 build('Corsário',{casco:10,motor:20,armas:20,apoio:10}),
 build('Explorador',{casco:10,motor:20,armas:10,apoio:20}),
 build('Duas disciplinas sem apoio',{casco:20,motor:0,armas:20,apoio:0}),
 scenario('Somente canhões',levelsFor(m,{}, {canhoes:20})),
 build('Todos os limites visuais',{casco:20,motor:20,armas:20,apoio:20})
 ];
 return {experimental:true,observed:false,assumedGoldPerMinute:rate,
  scope:'Prices for purchases 1–20, visual credits capped, no runtime changes',milestones,builds};
}
module.exports={price,cap,levelsFor,visual,investment,compare};
if(require.main===module)console.log(JSON.stringify(compare(load(),Number(process.argv[2]||1000)),null,2));
