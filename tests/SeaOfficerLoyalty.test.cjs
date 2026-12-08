'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict');
const read=p=>fs.readFileSync(p,'utf8');
const G=new Function(read('SeaGunnery.js')+'\nreturn SEA_GUNNERY;')();
const catalog=JSON.parse(read('laboratorio-ilhas/catalog.json'));
let n=0;const eq=(a,b)=>{assert.deepEqual(a,b);n++;};
const scene=id=>({officerId:id,officerLoyalty:60,officerOpinions:[],officerChronicle:[],crewMorale:70,shipHP:100,elapsed:10,gold:100,officerXP:30});
const choice=id=>{const o=catalog.events.flatMap(e=>e.options).find(o=>o.id===id);return {...o,name:o.title,destroysIsland:['demeter_4','daegon_4','reef_4'].includes(o.id)};};
for(const [id,c,sign] of [['gunner','convoy_2',1],['gunner','refugees_2',-1],['gunner','ritual_3',-1],['carpenter','refugees_1',1],['carpenter','demeter_4',-1],['navigator','reef_1',1],['navigator','echo_ref_pilot_5',-1],['boatswain','echo_ref_inform_1',1],['boatswain','echo_ref_inform_2',-1],['boatswain','ritual_3',-1]]){
 const s=scene(id),before=JSON.stringify(s),o=G.officerOpinion(s,choice(c));
 eq(o.sign,sign);eq(JSON.stringify(s),before);
 const e=G.recordOfficerOpinion(s,choice(c),1);
 eq(e.delta,10*sign);eq(s.officerLoyalty,60+10*sign);eq(s.crewMorale,70+(sign>0?3:-6));
 eq(s.gold,100);eq(s.officerXP,30);eq(G.recordOfficerOpinion(s,choice(c),1),null);
}
for(const o of G.officers()){
 assert(G.officerAffinity(o.id));n++;
 const s=scene(o.id);
 for(const c of catalog.events.flatMap(e=>e.options)){
  const before=JSON.stringify(s),op=G.officerOpinion(s,c);eq(JSON.stringify(s),before);
  if(op){assert([-1,1].includes(op.sign));n++;}
 }
}
const s=scene('boatswain');
for(let i=0;i<9;i++)G.recordOfficerOpinion(s,choice('refugees_1'),i);
eq(s.officerLoyalty,100);eq(s.officerOpinions.length,8);eq(s.crewMorale,94);
eq(G.officerEventMorale(80),6);eq(G.officerEventMorale(79),4);eq(G.officerEventMorale(30),2);eq(G.officerEventMorale(31),4);eq(G.officerEventMorale(undefined),4);
for(const [loyalty,amount] of [[20,2],[60,4],[90,6]]){
 const t=scene('gunner');t.officerLoyalty=loyalty;eq(G.recordOfficerEvent(t,'directKill').morale,amount);
}
for(const extra of [{officerId:null},{contractId:'hunt'},{ended:true},{sinking:true}]){
 const t={...scene('boatswain'),...extra};eq(G.recordOfficerOpinion(t,choice('refugees_1'),1),null);eq(t.crewMorale,70);
}
eq(G.officerOpinion(scene('boatswain'),{contractAction:'deliver',faction:'sobreviventes'}),null);
const UI=new Function('SEA_GUNNERY','SeaProfile','SEA_MATH',read('PortUI.js')+'\nreturn SEA_PORT_UI;')(G,{load:()=>({})},{nice:String});
assert(UI.crew().includes('Valoriza cartas e rotas'));n++;
const html=UI.result({mode:'sandbox',officerId:'boatswain',officerLoyalty:100,officerOpinions:s.officerOpinions});
assert(html.includes('DILEMAS DO CAPITÃO')&&html.includes('LEALDADE FINAL DO OFICIAL')&&html.includes('APROVAÇÃO'));n++;
const island=read('SeaIslands.js');
assert(island.indexOf('recordOfficerOpinion?.(s,choice')>island.indexOf('SEA_ISLAND_RULES.commit(s,choice)'));n++;
assert(island.includes('SEA_GUNNERY.officerOpinion?.(s,choice)'));n++;
assert(read('Game.js').includes('this.officerLoyalty=this.officerId?60:null'));n++;
console.log(n+' officer loyalty checks passed');
