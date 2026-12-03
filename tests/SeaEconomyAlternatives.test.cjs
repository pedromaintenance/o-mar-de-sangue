'use strict';
const assert=require('node:assert/strict');
const {load}=require('../tools/economy-model.cjs');
const A=require('../tools/economy-alternatives.cjs');
const m=load(),r=A.compare(m);
assert.equal(r.experimental,true);
assert.equal(r.observed,false);
for(const u of m.SEA_UPGRADES){
 for(let l=0;l<20;l++){
  const old=m.SeaProfile.price(u,l);
  assert.equal(A.price(m,u,l,'current'),old);
  const moderate=A.price(m,u,l,'moderate'),compressed=A.price(m,u,l,'compressed');
  assert(moderate<=old&&compressed<=old);
  if(l<=4)assert.equal(moderate,old);
  if(l>0){
   assert(moderate>A.price(m,u,l-1,'moderate'));
   assert(compressed>A.price(m,u,l-1,'compressed'));
  }
 }
}
assert.equal(r.milestones[4].costs.current,27833670);
assert.equal(r.milestones[4].costs.moderate,1594227);
assert.equal(r.milestones[4].costs.compressed,1124667);
const zero=A.levelsFor(m),full=A.levelsFor(m,{casco:20,motor:20,armas:20,apoio:20});
assert.equal(A.visual(m,zero).stage,1);
assert.equal(A.visual(m,full).stage,20);
assert.equal(A.visual(m,{...full,bateria:18,cartas:19}).stage,20);
assert.equal(A.visual(m,{...zero,canhoes:999999}).stage,1);
for(const b of r.builds.slice(0,4))assert.equal(b.stage,20,b.name);
assert.equal(r.builds[4].stage,13);
assert.equal(r.builds[5].stage,1);
assert.equal(r.builds[1].purchases,228);
assert.equal(r.builds[1].costs.moderate,887550);
let seed=125;
const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
for(let i=0;i<300;i++){
 const lv=Object.fromEntries(m.SEA_UPGRADES.map(u=>[u.id,Math.floor(random()*21)]));
 const prev=A.visual(m,lv).stage;
 assert(prev>=1&&prev<=20);
 for(const u of m.SEA_UPGRADES)assert(A.visual(m,{...lv,[u.id]:lv[u.id]+1}).stage>=prev,'No regression from a purchase');
}
assert.throws(()=>A.price(m,m.SEA_UPGRADES[0],20,'moderate'));
assert.throws(()=>A.compare(m,-1));
assert.throws(()=>A.visual(m,{canhoes:-1}));
console.log('PASS economic alternatives: canonical prices, monotonic costs and visual stages, specialization, effective caps.');
