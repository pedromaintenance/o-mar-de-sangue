'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict');
const read=p=>fs.readFileSync(p,'utf8');
const G=new Function(read('SeaGunnery.js')+'\nreturn SEA_GUNNERY;')();
const A=new Function('SEA_GUNNERY',read('SeaAtlas.js')+'\nreturn SEA_ATLAS;')(G);
let n=0;const eq=(a,b)=>{assert.deepEqual(a,b);n++;};
function scene(id='boatswain'){
 const island={id:1,kind:'demeter',x:500,y:0,radius:80};
 return {mode:'sandbox',player:{x:0,y:0},playerVelocity:{x:0,y:0},elapsed:50,crewMorale:70,shipHP:100,
 officerId:id,officerLoyalty:60,officerOpinions:[],officerChronicle:[],alignment:{sobreviventes:0,corte:0,culto:0},
 islands:[island],enemies:[],rescueState:{spawned:1,gold:120,rescued:1,missed:0,chronicle:[{title:'SOS',result:'rescued',gold:120}],active:null,nextAt:105}};
}
let s=scene(),r=s.rescueState;
eq(A.beginRescueDilemma(s),true);eq(A.beginRescueDilemma(s),false);
eq(A.chooseRescueDilemma(s,'invalid'),false);eq(A.chooseRescueDilemma(s,'rescue_welcome'),true);
eq(s.alignment.sobreviventes,5);eq(s.crewMorale,78);eq(s.officerLoyalty,70);eq(r.gold,120);
eq(A.chooseRescueDilemma(s,'rescue_welcome'),false);eq(A.beginRescueDilemma(s),false);
s=scene('gunner');A.beginRescueDilemma(s);eq(A.chooseRescueDilemma(s,'rescue_court'),true);
eq(s.alignment.corte,8);eq(s.officerLoyalty,50);eq(s.crewMorale,59);
s=scene('navigator');r=s.rescueState;A.beginRescueDilemma(s);eq(A.chooseRescueDilemma(s,'rescue_escort'),true);
eq(s.alignment.sobreviventes,0);eq(s.crewMorale,70);eq(r.escort.expires,110);
eq(A.rescueUpdate(s,.05),null);eq(r.escort.hold,0);s.player.x=400;
s.enemies=[{x:400,y:0}];A.rescueUpdate(s,.05);eq(r.escort.hold,0);
s.enemies=[];s.pausedByCaptain=true;A.rescueUpdate(s,.05);eq(r.escort.hold,0);s.pausedByCaptain=false;
for(let i=0;i<59;i++)eq(A.rescueUpdate(s,.05),null);
eq(A.rescueUpdate(s,.05).kind,'escortCompleted');eq(s.alignment.sobreviventes,12);eq(s.crewMorale,76);
eq(s.officerLoyalty,70);eq(r.gold,120);eq(r.escort,null);eq(r.chronicle[0].decisionStatus,'completed');
for(const reason of ['timeout','destroyed','return','cancel','no-harbor']){
 s=scene();r=s.rescueState;A.beginRescueDilemma(s);
 if(reason==='cancel'){eq(A.chooseRescueDilemma(s,'defer'),true);}
 else if(reason==='no-harbor'){s.islands=[];eq(A.chooseRescueDilemma(s,'rescue_escort'),false);A.finishEmergent(s);}
 else {A.chooseRescueDilemma(s,'rescue_escort');if(reason==='timeout'){s.elapsed=110;eq(A.rescueUpdate(s,.05).kind,'escortFailed');}
 else if(reason==='destroyed'){s.islands[0].destroyed=true;eq(A.rescueUpdate(s,.05).kind,'escortFailed');}
 else A.finishEmergent(s);}
 eq(s.alignment.sobreviventes,0);eq(r.gold,120);eq(r.escort??null,null);eq(r.pending,null);
}
const UI=new Function('SEA_MATH',read('PortUI.js')+'\nreturn SEA_PORT_UI;')({nice:String});
assert(UI.result({mode:'sandbox',rescueChronicle:[{title:'SOS',result:'rescued',gold:120,decision:'rescue_escort',decisionStatus:'completed'}]}).includes('ESCOLTADOS'));n++;
assert(read('Game.js').includes('SEA_ISLANDS.openRescueDilemma?.(this)'));n++;
assert(read('SeaIslands.js').includes("if(type==='rescueDilemma')return this.renderRescueDilemma(s)"));n++;
console.log(n+' rescue dilemma checks passed');
