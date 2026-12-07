'use strict';
const m=require('./history.js');
const verify=function verify(m){
 let n=0;const eq=(a,b,msg)=>{if(!Object.is(a,b))throw Error(msg+": "+a+" != "+b);n++;};
 function ledger(s){const h=s.chronicle;eq(Object.values(s.nodes).reduce((a,v)=>a+v.stock,0)+s.convoys.reduce((a,v)=>a+v.amount,0)+s.totals.spent+s.totals.consumed,s.totals.initial+s.totals.produced,"supplies");eq(s.captain.gold+Object.values(s.captain.tolls).reduce((a,b)=>a+b,0)+h.aidPaid+h.diplomacyPaid,24,"gold");eq(Object.values(h.aidByNode).reduce((a,b)=>a+b,0),h.aidPaid,"aid");eq(new Set(h.events.map(x=>x.id)).size,h.events.length,"unique events");eq(Object.values(h.regions).reduce((a,b)=>a+b.unmet,0),s.totals.unmet,"unmet");}
 const step=s=>{m.dispatch(s);ledger(s);const e=m.resolve(s);ledger(s);return e;};
 let s=m.create();eq(m.respond(s,"relief"),null,"no crisis");eq(m.resolve(s),null,"not dispatched");eq(m.responseQuote(s,"invalid").ok,false,"unknown");for(let i=0;i<3;i++)step(s);
 eq(s.chronicle.events.some(e=>e.kind==="shortage"&&e.subject==="ruin"),true,"shortage");eq(s.chronicle.events.some(e=>e.kind==="authority"&&e.subject==="ruin"&&e.from==="corte"&&e.to===null),true,"loss of authority");
 eq(s.chronicle.events.some(e=>e.kind==="detention"),true,"retention");step(s);eq(s.chronicle.events.some(e=>e.kind==="crisis"&&e.subject==="altar"),true,"consecutive crisis");eq(s.chronicle.events.some(e=>e.kind==="recovery"&&e.subject==="ruin"),true,"recovery");eq(m.respond(s,"relief"),null,"terminal");eq(m.advance(s),null,"terminal advance");ledger(s);
 let a=m.create();m.support(a,"ruin","corte");step(a);eq(a.chronicle.events.filter(e=>e.kind==="blockade").length,2,"two blocks");step(a);eq(a.chronicle.events.filter(e=>e.kind==="blockade").length,2,"no repeat");ledger(a);
 let p=m.create();for(let i=0;i<3;i++){m.dispatch(p);const c=p.convoys.find(c=>m.actionQuote(p,c.convoyId,"protect").ok);if(c)m.intervene(p,c.convoyId,"protect");m.resolve(p);ledger(p);}
 eq(p.chronicle.events.some(e=>e.kind==="authority"&&e.subject==="ruin"),false,"protection avoids authority loss");eq(p.chronicle.regions.ruin.shortage,0,"protected delivery");
 let z=m.create();m.chooseProfile(z,"trusted");m.travel(z,"pr");step(z);step(z);step(z);
 eq(z.captain.location,"ruin","local");eq(z.chronicle.regions.ruin.shortage,1,"local shortage");const gold=z.captain.gold,produced=z.totals.produced;
 eq(m.respond(z,"relief").cost,4,"aid");eq(z.captain.gold,gold-4,"debit");eq(z.chronicle.extraProduction,0,"not yet produced");eq(m.respond(z,"relief"),null,"once");ledger(z);
 m.dispatch(z);eq(z.totals.produced,produced+26,"production 24+2");eq(z.chronicle.extraProduction,2,"extra");eq(m.dispatch(z),null,"no repeat");ledger(z);m.resolve(z);ledger(z);eq(z.chronicle.regions.ruin.shortage,0,"recover");
 let d=m.create();m.chooseProfile(d,"trusted");m.travel(d,"pr");step(d);m.travel(d,"ra");step(d);step(d);
 eq(d.captain.location,"altar","local authority");eq(d.chronicle.regions.altar.shortage,2,"crisis there");eq(m.respond(d,"negotiation").gain,5,"gain");eq(d.captain.alignment.culto,55,"relation");eq(d.chronicle.extraProduction,0,"no production");eq(d.chronicle.diplomacyPaid,2,"paid");ledger(d);step(d);
 let c=m.create();for(let i=0;i<4;i++){m.dispatch(c);const q=c.convoys.find(x=>m.actionQuote(c,x.convoyId,"capture").ok);if(q)m.intervene(c,q.convoyId,"capture");m.resolve(c);ledger(c);}eq(c.chronicle.events.filter(e=>e.kind==="capture").length,1,"capture recorded");eq(c.captain.alignment.corte,20,"penalty retained");const copy=m.summary(c);copy.regions.ruin.unmet=999;eq(c.chronicle.regions.ruin.unmet===999,false,"copy");
 return n;
};
const matrix=function matrix(m){const rows=[];for(const policy of ["none","support-corte","protect","capture","relief","negotiation"]){const s=m.create();if(["relief","negotiation"].includes(policy))m.chooseProfile(s,"trusted");
 for(let i=0;i<m.maxRounds;i++){
  if(policy==="support-corte")m.support(s,"ruin","corte");
  if(["relief","negotiation"].includes(policy)){if(i===0)m.travel(s,"pr");if(i===1&&policy==="negotiation")m.travel(s,"ra");m.respond(s,policy);}
  m.dispatch(s);if(["protect","capture"].includes(policy)){const c=s.convoys.find(c=>m.actionQuote(s,c.convoyId,policy).ok);if(c)m.intervene(s,c.convoyId,policy);}m.resolve(s);
 }
 const h=m.summary(s);rows.push({policy,unmet:h.unmet,events:Object.fromEntries(Object.keys(m.titles).map(k=>[k,h.events.filter(e=>e.kind===k).length])),regions:h.regions,aid:h.aidPaid,diplomacy:h.diplomacyPaid,extra:h.extraProduction,gold:s.captain.gold,alignment:{...s.captain.alignment}});
 }return rows;};
console.log(verify(m)+' history checks passed');
require('node:assert/strict').deepEqual(matrix(m),require('../../docs/guerra-tres-bandeiras-v145-matrix.json').rows);
console.log('6 deterministic history trajectories reproduced');
