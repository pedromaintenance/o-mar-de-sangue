/* Deterministic upper-bound fixture: not a gameplay simulation. */
'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const {types}=require('../SeaArsenal.js'),{presets}=require('../SeaEconomyLab.js');
const src=fs.readFileSync('Game.js','utf8');
const start=src.indexOf('const SEA_FOES = {'),end=src.indexOf('\n};',start);
assert(start>=0&&end>start);
const foes=vm.runInNewContext(src.slice(start,end+3)+'\nSEA_FOES');
const p=src.indexOf('    stats(p) {'),q=src.indexOf('    buy(id) {',p);
assert(p>=0&&q>p);
const profile=vm.runInNewContext('({'+src.slice(p,q)+'})');
const estimate=function estimate(hp,damage,balls,types){
 const shots=(f)=>Math.ceil((.75*hp)/(damage*f)-1e-12);
 const c=shots(types.chain.part),d=shots(types.scatter.part);
 const raw= c*damage*types.chain.hull+2*d*damage*types.scatter.hull;
 const cSalvos=Math.ceil(c/balls),dSalvos=2*Math.ceil(d/balls);
 const full=cSalvos*balls*damage*types.chain.hull+dSalvos*balls*damage*types.scatter.hull;
 return {chainShots:c,scatterShotsEach:d,chainSalvos:cSalvos,scatterSalvos:dSalvos,idealHull:Math.round((1-raw/hp)*1000)/10,fullHull:Math.round((1-full/hp)*1000)/10,idealPossible:raw<hp&&c<=6*balls&&2*d<=6*balls,fullPossible:full<hp&&cSalvos<=6&&dSalvos<=6};
};
const rows=[];
for(const [stage,preset] of Object.entries(presets)){
 const levels=new Proxy({},{get:()=>preset.level});
 const {cannonDamage:damage,balls}=profile.stats({levels});
 for(const wave of [1,5,10])for(const type of ['patrulha','corsario','fragata','bombardeiro','espectral','galeao']){
  const hp=Math.round(foes[type].hp*(1+(wave-1)*.24));
  rows.push({stage:Number(stage),wave,type,hp,damage,balls,...estimate(hp,damage,balls,types)});
 }
}
if(require.main===module)console.log(JSON.stringify({kind:'analytical-bound-not-playtest',rows},null,2));
module.exports={estimate,rows};
