/* v140 — exclusive predeparture fits, isolated prototype. */
const SEA_CREW_SPECIALIZATION=(function specializationModule(m){
 const budget=7;
 const plans=Object.freeze(Object.fromEntries(Object.entries({
 balanced:{name:"Convés equilibrado",kits:2,ammoSlots:3,rests:2,rig:0,armor:0,speed:80,damageFactor:1},
 rapid:{name:"Nau de manobra",kits:1,ammoSlots:2,rests:2,rig:2,armor:0,speed:96,damageFactor:1},
 fortified:{name:"Fortaleza naval",kits:3,ammoSlots:2,rests:1,rig:0,armor:1,speed:64,damageFactor:.8},
 raider:{name:"Caçadora de presas",kits:1,ammoSlots:5,rests:1,rig:0,armor:0,speed:80,damageFactor:1},
 expedition:{name:"Nau expedicionária",kits:2,ammoSlots:2,rests:3,rig:0,armor:0,speed:80,damageFactor:1}
 }).map(([id,p])=>[id,Object.freeze(p)])));
 const ids=Object.freeze(Object.keys(plans));
 const cost=p=>p.kits+p.ammoSlots+p.rests+p.rig+p.armor;
 function previewPlan(id){if(!ids.includes(id))return null;const p=plans[id];return {...p,chain:p.ammoSlots*2,scatter:p.ammoSlots*2,budget:cost(p)};}
 function create(){return {...m.create(),plan:"balanced",fit:null,fitStats:{rawImpact:0,absorbed:0}};}
 function choosePlan(s,id){if(s.phase!=="port"||!ids.includes(id))return false;s.plan=id;return true;}
 function launch(s){
  const p=previewPlan(s.plan);
  if(!p||p.budget!==budget||!m.launch(s))return false;
  s.fit=Object.freeze({...p});s.kits=p.kits;s.ammo={chain:p.chain,scatter:p.scatter};s.crew.rests=p.rests;s.speed=p.speed;
  s.last=p.name+" · preparação concluída.";return true;
 }
 function impact(s,amount){
  if(s.phase!=="sea"||!s.fit||!Number.isFinite(amount)||amount<=0)return false;
  const actual=amount*s.fit.damageFactor;
  if(!m.impact(s,actual))return false;
  s.fitStats.rawImpact+=amount;s.fitStats.absorbed+=amount-actual;return true;
 }
 function report(s){return {plan:s.plan,fit:s.fit?{...s.fit}:null,officers:[...s.officers],phase:s.phase,hull:s.hull,speed:s.speed,kits:s.kits,ammo:{...s.ammo},rests:s.crew.rests,fatigue:s.crew.fatigue,orders:s.orders,stats:{...s.stats},fitStats:{...s.fitStats},settlement:s.crew.settlement?{...s.crew.settlement}:null};}
 return Object.freeze({...m,budget,plans,planIds:ids,cost,previewPlan,create,choosePlan,launch,impact,report});
})(typeof module!=='undefined'?require('./interests.js'):SEA_CREW_INTERESTS);
if(typeof module!=='undefined')module.exports=SEA_CREW_SPECIALIZATION;
