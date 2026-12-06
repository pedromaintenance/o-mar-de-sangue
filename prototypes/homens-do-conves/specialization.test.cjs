'use strict';
const m=require('./specialization.js');
const verify=function verify(m){
 let n=0;const eq=(a,b,msg)=>{if(!Object.is(a,b))throw Error(msg+": "+a+" != "+b);n++;};
 const start=(id,a="helm",b="gunner")=>{let s=m.create();m.choosePlan(s,id);m.select(s,a);m.select(s,b);m.launch(s);return s;};
 let s=m.create();eq(s.plan,"balanced","default");eq(s.fit,null,"not provisioned");eq(m.choosePlan(s,"invalid"),false,"unknown");eq(m.choosePlan(s,"raider"),true,"choose");eq(s.ammo.chain,6,"no prelaunch refill");eq(m.launch(s),false,"missing officers");eq(s.fit,null,"atomic fail");eq(m.impact(s,10),false,"port");
 for(const id of m.planIds){
  const p=m.previewPlan(id);eq(p.budget,7,"same budget");eq(p.chain,p.scatter,"paired bins");eq(Object.isFrozen(m.plans[id]),true,"immutable");
  const a=start(id);eq(a.fit.name,p.name,"fit");eq(a.kits,p.kits,"kits");eq(a.ammo.chain,p.chain,"chain");eq(a.ammo.scatter,p.scatter,"scatter");eq(a.crew.rests,p.rests,"rest");eq(a.speed,p.speed,"speed");eq(a.orders,3,"orders");eq(a.battery,4,"battery");eq(a.hull,100,"hull");eq(m.choosePlan(a,"balanced"),false,"locked");eq(m.launch(a),false,"no relaunch");
  eq(m.shoot(a,"chain","port").projectiles,4,"normal salvo");eq(a.ammo.chain,p.chain-1,"stock");eq(m.impact(a,10),true,"impact");eq(a.hull,100-10*p.damageFactor,"damage");eq(a.crew.fatigue,18,"same workload");eq(a.crew.safety,60,"risk same");eq(a.fitStats.rawImpact,10,"raw");eq(a.fitStats.absorbed,10-10*p.damageFactor,"absorbed");
  eq(m.helm(a,1),true,"helm");eq(a.speed,p.speed*.8,"composition");eq(a.orders,2,"cost");
  const r=m.report(a);r.ammo.chain=999;r.fit.kits=999;r.officers.pop();eq(a.ammo.chain,p.chain-1,"snapshot");eq(a.fit.kits,p.kits,"fit snapshot");eq(a.officers.length,2,"officer snapshot");
  m.finish(a);eq(m.choosePlan(a,id),false,"ended");eq(m.impact(a,10),false,"ended impact");eq(m.settle(a,"full").captain,0,"settle unchanged");
 }
 const f=start("fortified","carpenter","navigator");for(let i=0;i<3;i++){eq(m.repair(f,"port",false),true,"repair");for(let j=0;j<12;j++)m.tick(f,.25);}
 eq(f.components.port,95,"three repairs");eq(f.kits,0,"empty");eq(m.repair(f,"port",true),false,"cannot refill");
 const r=start("raider");for(let i=0;i<10;i++)eq(m.shoot(r,"chain","port").projectiles,4,"raider salvo");eq(r.ammo.chain,0,"empty");eq(m.shoot(r,"chain","port"),null,"no extra stock");eq(r.crew.fatigue,80,"fatigue");eq(m.arm(r),false,"refusal");
 const e=start("expedition");for(let k=0;k<3;k++){for(let i=0;i<4;i++)m.shoot(e,"ball","port");eq(m.rest(e),true,"rest");}eq(e.crew.rests,0,"rest capacity");eq(e.crew.watch,3,"watches");eq(m.rest(e),false,"no fourth");
 const z=start("fortified");m.encounter(z,"salvage");eq(m.impact(z,125),true,"sink");eq(z.hull,0,"zero");eq(z.crew.settlement.lost,100,"loss");eq(m.settle(z,"full"),null,"no replay");
 eq(m.create().fit,null,"fresh");eq(m.previewPlan("nope"),null,"invalid preview");return n;
};
const matrix=function matrix(m){
 const rows=[];
 for(const plan of m.planIds)for(let i=0;i<m.ids.length;i++)for(let j=i+1;j<m.ids.length;j++)for(const scenario of ["battery","damage","watch"]){
  const s=m.create();m.choosePlan(s,plan);m.select(s,m.ids[i]);m.select(s,m.ids[j]);m.launch(s);
  let successful=0,attempted=0;
  if(scenario==="battery"){
   for(let k=0;k<8;k++){attempted++;if(s.officers.includes("gunner")&&k<3)m.arm(s);if(m.shoot(s,"chain","port"))successful++;}
  }else if(scenario==="damage"){
   for(let k=0;k<3;k++){m.impact(s,20);attempted++;if(m.repair(s,"port",s.officers.includes("carpenter")&&m.ready(s,"carpenter"))){for(let t=0;t<12;t++)if(m.tick(s,.25)){successful++;break;}}}
  }else{
   for(let k=0;k<3;k++){for(let j=0;j<4;j++)m.shoot(s,"ball","port");attempted++;if(m.rest(s))successful++;}
   if(s.officers.includes("navigator"))m.recon(s);
  }
  rows.push({plan,officers:[...s.officers],scenario,attempted,successful,hull:s.hull,fatigue:s.crew.fatigue,orders:s.orders,projectiles:s.stats.projectiles,repairs:s.stats.repairs,rested:s.crew.stats.rested,remainingAmmo:s.ammo.chain,remainingKits:s.kits});
 }
 return rows;
};
console.log(verify(m)+' specialization checks passed');
const rows=matrix(m);
require('node:assert/strict').deepEqual(rows,require('../../docs/homens-do-conves-v140-matrix.json').rows);
console.log(rows.length+' deterministic scenarios reproduced');
