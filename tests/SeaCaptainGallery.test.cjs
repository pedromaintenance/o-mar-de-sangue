'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict');
const read=p=>fs.readFileSync(p,'utf8'),game=read('Game.js');
const G=new Function(read('SeaGunnery.js')+'\nreturn SEA_GUNNERY;')();
let count=0;const eq=(a,b)=>{assert.deepEqual(a,b);count++;};
const ids=[...game.matchAll(/\{ id: '([^']+)', icon:/g)].map(m=>m[1]);
const basic={version:4,gold:55,levels:Object.fromEntries(ids.map(id=>[id,0])),sorties:0,wins:0,losses:0,kills:0,rammings:0,earned:0,best:0,mission:1,bestMission:0,bestWave:0,mode:'mission'};
const profile=JSON.parse(JSON.stringify(basic)),opts={mode:'mission',won:true,stage:1,wave:1,kills:3,islands:2,surveyCount:1,surrenderCaptures:0,officerId:'gunner'};
eq(G.captainAchievements(profile).filter(a=>a.unlocked).length,0);
const before=G.captainAchievements(profile).filter(a=>a.unlocked).map(a=>a.id);
profile.sorties=1;profile.wins=1;
const record=G.recordCaptainVoyage(profile,opts,150,before);
eq(record.entry,{sortie:1,mode:'mission',result:'won',stage:1,wave:1,gold:150,kills:3,islands:2,survey:1,captures:0,officer:'gunner'});
eq(record.newAchievements.map(a=>a.id),['first-victory']);
for(let i=2;i<=20;i++){profile.sorties=i;G.recordCaptainVoyage(profile,{...opts,won:false,withdrawn:i%2===0,officerContract:i===20},0,['first-victory']);}
eq(profile.captainChronicle.length,12);eq(profile.captainChronicle.map(e=>e.sortie),Array.from({length:12},(_,i)=>20-i));
eq(profile.captainChronicle[0].mode,'contract');eq(profile.captainChronicle[0].result,'withdrawn');eq(profile.captainChronicle[1].result,'lost');
eq(G.recordCaptainVoyage(profile,{mode:'invalid'},0),null);
const veteran={...basic,wins:10,kills:50,rammings:20,earned:10000,bestMission:10,bestWave:10,
 officerXP:{gunner:75,carpenter:75,navigator:75,boatswain:75},officerTrophies:{gunner:true,carpenter:true,navigator:true,boatswain:true}};
eq(G.captainAchievements(veteran).filter(a=>a.unlocked).length,9);
const storage=new Map(),localStorage={getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v),removeItem:k=>storage.delete(k)};
const T=new Function('SEA_UPGRADES','localStorage','SeaProfile',read('SeaSaveTransfer.js')+'\nreturn SEA_SAVE_TRANSFER;')(ids.map(id=>({id})),localStorage,{load:()=>profile});
eq(T.profile(basic),basic);eq(T.profile(profile),profile);
const e=profile.captainChronicle[0];
for(const invalid of [[{...e,evil:1}],[{...e,gold:-1}],[{...e,officer:'invalid'}],[{...e,sortie:21}],[e,e],Array(13).fill(e),[{...e,result:'unknown'}]]){
 let rejected=false;try{T.profile({...profile,captainChronicle:invalid});}catch(_){rejected=true;}eq(rejected,true);
}
T.apply(basic);eq(T.lastRollback().profile,profile);
const UI=new Function('SEA_GUNNERY','SeaProfile','SEA_MATH',read('PortUI.js')+'\nreturn SEA_PORT_UI;')(G,{load:()=>profile},{nice:String});
assert(UI.gallery(profile).includes('DIÁRIO DE BORDO · 12/12'));count++;
eq((UI.gallery(profile).match(/aria-label="Diário de bordo"/g)||[]).length,1);
assert(UI.gallery(veteran).includes('CONQUISTAS · 9/9'));count++;
assert(UI.gallery(basic).includes('Nenhuma expedição registrada desde a v188'));count++;
assert(UI.crew().includes('data-action="gallery"'));count++;
assert(UI.result({mode:'mission',newAchievements:record.newAchievements}).includes('CONQUISTAS DESBLOQUEADAS'));count++;
const settle=new Function('SEA_GUNNERY','SEA_MATH','SEA_ECONOMY','SEA_CONTRACT_STATE','return ({'+game.slice(game.indexOf('    settle(opts) {'),game.indexOf('    reset() { this.store(this.defaults()); }'))+'}).settle;')(G,{safe:n=>Math.floor(n)},{missionPayoutMultiplier:.25},{afterSortie(){}});
const p2=JSON.parse(JSON.stringify(basic)),holder={load:()=>p2,store:p=>{holder.saved=p;}};
const result=settle.call(holder,{...opts,officerId:null,collected:400,rammings:0});
eq(result.reward,100);eq(holder.saved.captainChronicle[0].gold,100);eq(result.newAchievements.map(a=>a.id),['first-victory']);
assert(holder.saved.gold===155);count++;
console.log(count+' captain gallery checks passed');
