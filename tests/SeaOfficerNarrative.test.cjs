'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict');
const read=p=>fs.readFileSync(p,'utf8'),game=read('Game.js');
const G=new Function(read('SeaGunnery.js')+'\nreturn SEA_GUNNERY;')();
let n=0;const eq=(a,b)=>{assert.deepEqual(a,b);n++;};
const scene=id=>({officerId:id,crewMorale:70,shipHP:100,maxShipHP:100,elapsed:12,officerChronicle:[],gold:20,officerXP:30});
for(const o of G.officers()){
 const identity=G.officerIdentity(o.id),events=G.officerEvents(o.id),s=scene(o.id);
 assert(identity.name&&identity.trait&&identity.bio);n++;
 eq(events.length,2);eq(G.recordOfficerEvent(s,'unknown'),null);
 for(const e of events){
  const prev=s.crewMorale,entry=G.recordOfficerEvent(s,e.trigger);
  eq(entry.officer,identity.name);eq(entry.text,e.line);eq(entry.time,12);eq(entry.morale,4);
  eq(s.crewMorale,prev+4);eq(s.officerNotice.until,18);
  eq(G.recordOfficerEvent(s,e.trigger),null);
 }
 eq(s.officerChronicle.length,2);eq(s.gold,20);eq(s.officerXP,30);
}
for(const extra of [{ended:true},{sinking:true},{contractId:'hunt'},{shipHP:0},{officerId:null},{officerChronicle:null}]){
 const s={...scene('gunner'),...extra};eq(G.recordOfficerEvent(s,'directKill'),null);eq(s.crewMorale,70);
}
let s=scene('gunner');s.crewMorale=98;eq(G.recordOfficerEvent(s,'directKill').morale,2);eq(s.crewMorale,100);
s=scene('boatswain');s.crewMorale=36;G.playerMoraleChange(s,-3);eq(s.crewMorale,37);eq(s.officerChronicle[0].id,'crisis');
G.playerMoraleChange(s,-4);eq(s.crewMorale,33);G.playerMoraleChange(s,53);eq(s.crewMorale,90);eq(s.officerChronicle[1].id,'rally');
const UI=new Function('SEA_GUNNERY','SeaProfile','SEA_MATH',read('PortUI.js')+'\nreturn SEA_PORT_UI;')(G,{load:()=>({officerXP:{gunner:30}})},{nice:String});
assert(UI.crew().includes('IRIA PÓLVORA')&&UI.crew().includes('Pragmática e obstinada'));n++;
const html=UI.result({officerId:'boatswain',mode:'sandbox',officerChronicle:s.officerChronicle});
assert(html.includes('VOZES DO CONVÉS')&&html.includes('Dália Corda-Firme')&&html.includes('Uma só tripulação'));n++;
assert(!UI.result({mode:'sandbox'}).includes('VOZES DO CONVÉS'));n++;
for(const [p,anchor] of [['Game.js',"recordOfficerEvent(this,'directKill')"],['Game.js',"recordOfficerEvent(this,'counter')"],['Game.js',"recordOfficerEvent(this,'hullCrisis')"],['Game.js',"recordOfficerEvent(this,'repair')"],['Game.js',"recordOfficerEvent(this,'survey')"],['SeaIslands.js',"recordOfficerEvent?.(s,'island')"],['Game.js','report.officerChronicle=']]){
 assert(read(p).includes(anchor));n++;
}
console.log(n+' officer narrative checks passed');
