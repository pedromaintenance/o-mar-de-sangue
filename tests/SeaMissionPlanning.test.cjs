'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict');
const g=fs.readFileSync('Game.js','utf8'),port=fs.readFileSync('PortUI.js','utf8');
const shared=g.slice(g.indexOf('const SEA_MATH ='),g.indexOf('/** Quinze melhorias independentes'));
const models=new Function(shared+'\nreturn {seaMissionPlan,SEA_FOES,SEA_MATH,SEA_ECONOMY};')();
const {seaMissionPlan,SEA_FOES,SEA_MATH,SEA_ECONOMY}=models;
const ui=new Function('seaMissionPlan','SEA_FOES','SEA_MATH','SEA_ECONOMY',port+'\nreturn SEA_PORT_UI;')(seaMissionPlan,SEA_FOES,SEA_MATH,SEA_ECONOMY);
let checks=0;const eq=(a,b)=>{assert.deepEqual(a,b);checks++;};
for(let stage=1;stage<=250;stage++){
 const expected=stage%5===0?'boss':stage%4===1?'kill':stage%4===2?'cargo':stage%4===3?'survive':'hunt';
 const boss=expected==='boss'?(stage>=40&&(stage-40)%100===0?'dagon_senhor':stage%50===25?'cultista':['almirante','kraken','dagon','nauabissal'][(Math.floor(stage/5)-1)%4]):null;
 const p=seaMissionPlan(stage);
 eq(p,{objective:expected,boss,targetKills:expected==='boss'?1:3+Math.ceil(stage*.75),targetGold:70+stage*28,survivalTime:50+stage*3,huntTarget:1+Math.floor(stage/9)});
 for(const cofre of [0,3,20]){
   const profile={mission:stage,levels:{cofre}},before=JSON.stringify(profile);
   const result=ui.missionBrief(profile);
   const reward=Math.floor(Math.floor(SEA_ECONOMY.missionCommission(stage)*(1+cofre*.15))*.25);
   assert(result.includes('Comissão líquida '+reward+' ouro'));checks++;
   assert(result.includes(expected==='boss'?SEA_FOES[boss].name:expected==='kill'?String(p.targetKills):expected==='cargo'?String(p.targetGold):expected==='hunt'?String(p.huntTarget):String(p.survivalTime)));checks++;
   eq(JSON.stringify(profile),before);
 }
}
assert(g.includes('const plan=seaMissionPlan(this.stage)')&&port.includes("this.button('mission','MISSÕES',this.missionBrief(p)"));checks++;
console.log(checks+' mission planning checks passed');
