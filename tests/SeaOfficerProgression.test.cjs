'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict');
const read=p=>fs.readFileSync(p,'utf8'),game=read('Game.js');
const G=new Function(read('SeaGunnery.js')+'\nreturn SEA_GUNNERY;')();
let n=0;const eq=(a,b)=>{assert.deepEqual(a,b);n++;};const near=(a,b)=>{assert(Math.abs(a-b)<1e-8);n++;};
for(const id of G.officers().map(o=>o.id)){
 for(const [xp,rank] of [[0,1],[29,1],[30,2],[74,2],[75,3],[100,3],[-1,1],[NaN,1]])eq(G.officer(id,xp).rank,rank);
}
eq(G.normalizeOfficerXP({gunner:999,carpenter:-1,navigator:1.5,boatswain:30,evil:4}),{gunner:75,carpenter:0,navigator:0,boatswain:30});
const p={},opts={officerId:'gunner',mode:'mission',won:true,kills:5,islands:2,officerElapsed:60};
eq(G.officerExperience(p,opts),{earned:27,xp:27,rank:1,promoted:false});
eq(G.officerExperience(p,opts),{earned:27,xp:54,rank:2,promoted:true});
eq(G.officerExperience(p,opts),{earned:21,xp:75,rank:3,promoted:true});
eq(G.officerExperience(p,opts),{earned:0,xp:75,rank:3,promoted:false});
const rest={officerId:'navigator',mode:'sandbox',withdrawn:true,officerElapsed:30,kills:2};
eq(G.officerExperience(p,{...rest,officerElapsed:29}).earned,0);
eq(G.officerExperience(p,{...rest,kills:0}).earned,0);
eq(G.officerExperience(p,{...rest,officerContract:true}),null);
eq(G.officerExperience(p,{...rest,contractInstance:{}}),null);
eq(G.officerExperience(p,rest).earned,12);
eq(G.officerExperience(p,{...rest,withdrawn:false}).earned,7);
eq(p.officerXP,{gunner:75,carpenter:0,navigator:19,boatswain:0});
const stats={cannonDamage:100,reload:400,repair:1,maxSpeed:200,turnSpeed:2,rockReduction:.2};
near(G.officerStats(stats,'gunner',75).cannonDamage,116);near(G.officerStats(stats,'gunner',75).reload,360);
near(G.officerStats(stats,'carpenter',75).repair,2);near(G.officerStats(stats,'carpenter',75).rockReduction,.24);
near(G.officerStats(stats,'navigator',75).maxSpeed,232);near(G.officerStats(stats,'navigator',75).turnSpeed,2.16);
eq(G.officer('boatswain',75).morale,90);
const crew={officerId:'boatswain',officerXP:75,crewMorale:70,maxShipHP:100,elapsed:5};
G.playerMoraleHit(crew,10);near(crew.crewMorale,64.4);
eq(stats,{cannonDamage:100,reload:400,repair:1,maxSpeed:200,turnSpeed:2,rockReduction:.2});
const ids=[...game.matchAll(/\{ id: '([^']+)', icon:/g)].map(m=>m[1]);
const basic={version:4,gold:55,levels:Object.fromEntries(ids.map(id=>[id,0])),sorties:0,wins:0,losses:0,kills:0,rammings:0,earned:0,best:0,mission:1,bestMission:0,bestWave:0,mode:'mission'};
const storage=new Map(),localStorage={getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v),removeItem:k=>storage.delete(k)};
let current={...basic,officerXP:p.officerXP};
const T=new Function('SEA_UPGRADES','localStorage','SeaProfile',read('SeaSaveTransfer.js')+'\nreturn SEA_SAVE_TRANSFER;')(ids.map(id=>({id})),localStorage,{load:()=>current});
eq(T.profile(basic),basic);eq(T.profile(current),current);
for(const xp of [{gunner:0},{...p.officerXP,evil:0},{...p.officerXP,gunner:76},{...p.officerXP,gunner:1.5},{...p.officerXP,gunner:'75'}]){
 let rejected=false;try{T.profile({...basic,officerXP:xp});}catch(_){rejected=true;}eq(rejected,true);
}
T.apply(basic);eq(T.lastRollback().profile,current);
eq(JSON.parse(storage.get(T.saveKey)),basic);
assert(game.includes('SEA_GUNNERY.officerExperience(p,opts)'));n++;
assert(read('PortUI.js').includes('EXPERIÊNCIA DO OFICIAL'));n++;
console.log(n+' officer progression checks passed');
