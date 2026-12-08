'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict');
const read=p=>fs.readFileSync(p,'utf8'),game=read('Game.js');
const G=new Function(read('SeaGunnery.js')+'\nreturn SEA_GUNNERY;')();
let n=0;const eq=(a,b)=>{assert.deepEqual(a,b);n++;};
const p={};
for(const id of G.officers().map(o=>o.id)){
 const s={officerId:id,profile:p,officerQuestCounters:new Set(),officerRepairTotal:0,maxShipHP:100,surveyPaid:new Set(),islandVisits:new Set(),officerOpinions:[],crewMorale:70};
 eq(G.personalQuestProgress(s).progress,0);
 s.officerQuestCounters.add({});s.officerRepairTotal=19.99;s.surveyPaid.add('a');s.islandVisits.add('a');
 s.officerOpinions=[{sign:1},{sign:-1}];s.crewMorale=85;
 eq(G.personalQuestProgress(s).ready,false);
 s.officerQuestCounters.add({});s.officerRepairTotal=20;s.surveyPaid.add('b');s.surveyPaid.add('c');s.officerOpinions.push({sign:1});
 const q=G.personalQuestProgress(s);eq(q.ready,true);eq(q.owned,false);
 const opts={mode:'sandbox',officerId:id,officerQuest:q,officerElapsed:40};
 eq(G.personalQuestReward(p,opts).completed,false);
 eq(G.personalQuestReward(p,{...opts,withdrawn:true,officerElapsed:29}).completed,false);
 eq(G.personalQuestReward(p,{...opts,won:true,officerContract:true}),null);
 eq(G.personalQuestReward(p,{...opts,withdrawn:true}).completed,true);
 eq(p.officerTrophies[id],true);
 eq(G.personalQuestReward(p,{...opts,won:true}).completed,false);
 eq(G.personalQuestProgress(s).owned,true);
}
eq(G.normalizeOfficerTrophies({gunner:'true',carpenter:true,evil:true}),{gunner:false,carpenter:true,navigator:false,boatswain:false});
eq(G.personalQuestProgress({officerId:'gunner',contractId:'hunt'}),null);
eq(G.personalQuestReward({}, {officerId:'gunner',mode:'mission',won:true,officerQuest:{progress:1}}).completed,false);
const ids=[...game.matchAll(/\{ id: '([^']+)', icon:/g)].map(m=>m[1]);
const basic={version:4,gold:55,levels:Object.fromEntries(ids.map(id=>[id,0])),sorties:0,wins:0,losses:0,kills:0,rammings:0,earned:0,best:0,mission:1,bestMission:0,bestWave:0,mode:'mission'};
const storage=new Map(),localStorage={getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v),removeItem:k=>storage.delete(k)};
const current={...basic,officerTrophies:p.officerTrophies};
const T=new Function('SEA_UPGRADES','localStorage','SeaProfile',read('SeaSaveTransfer.js')+'\nreturn SEA_SAVE_TRANSFER;')(ids.map(id=>({id})),localStorage,{load:()=>current});
eq(T.profile(basic),basic);eq(T.profile(current),current);
for(const v of [{gunner:true},{...p.officerTrophies,gunner:1},{...p.officerTrophies,evil:true}]){
 let bad=false;try{T.profile({...basic,officerTrophies:v});}catch(_){bad=true;}eq(bad,true);
}
T.apply(basic);eq(T.lastRollback().profile,current);
const UI=new Function('SEA_GUNNERY','SeaProfile','SEA_MATH',read('PortUI.js')+'\nreturn SEA_PORT_UI;')(G,{load:()=>current},{nice:String});
assert(UI.crew().includes('Medalha da Pólvora Silenciosa'));n++;
assert(UI.crew(basic).includes('A última salva'));n++;
assert(UI.result({officerId:'gunner',mode:'sandbox',officerQuestResult:{...G.personalQuest('gunner'),completed:true}}).includes('RELÍQUIA CONQUISTADA'));n++;
assert(read('PortUI.js').includes("this.button('crew','TRIPULAÇÃO'"));n++;
assert(!read('PortUI.js').includes('data-action="crew" aria-label="Recrutar oficial"'));n++;
assert(game.includes('SEA_GUNNERY.personalQuestReward(p,opts)'));n++;
assert(game.includes("this.officerLoyalty=70"));n++;
console.log(n+' personal officer quest checks passed');
