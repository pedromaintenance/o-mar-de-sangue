'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict');
const read=p=>fs.readFileSync(p,'utf8'),game=read('Game.js');
const stats=new Function('return ({'+game.slice(game.indexOf('    stats(p) {'),game.indexOf('    buy(id) {'))+'}).stats;')();
const upgrades=new Function(game.slice(game.indexOf('const SEA_UPGRADES ='),game.indexOf('const SEA_MISSION_TITLES ='))+'\nreturn SEA_UPGRADES;')();
const gun=new Function(read('SeaGunnery.js')+'\nreturn SEA_GUNNERY;')();
const impulse=new Function(read('SeaImpulse.js')+'\nreturn SEA_IMPULSE;')();
const ui=new Function('SeaProfile','SEA_UPGRADES','SEA_GUNNERY','SEA_IMPULSE',read('PortUI.js')+'\nreturn SEA_PORT_UI;')({stats},upgrades,gun,impulse);
let n=0;const eq=(a,b)=>{assert.deepEqual(a,b);n++;};
const near=(a,b)=>{assert(Math.abs(a-b)<1e-8);n++;};
const p={levels:Object.fromEntries(upgrades.map(u=>[u.id,0])),gold:100};
const empty=stats(p);eq(empty.specializations.filter(x=>x.active).length,0);eq(empty.cannonDamage,23);eq(empty.maxSpeed,198);
const expected={
 artillery:{cannonDamage:[44,1.12]},
 ram:{ramDamage:[1.75,1.15]},
 sailing:{maxSpeed:[258,1.10],turnSpeed:[2.25+3.1*(1-Math.exp(-3/14)),1.08]},
 survey:{radar:[745,1.10],pickup:[79,1.10]}
};
for(const d of empty.specializations){
 for(const id of d.requires)p.levels[id]=3;
 for(const id of d.requires){
   p.levels[id]=2;const a=stats(p);eq(a.specializations.find(x=>x.id===d.id).active,false);
   const preview=ui.upgradePreview(p,id);assert(preview.some(row=>row.includes('DESBLOQUEIA '+d.title)));n++;
   assert(ui.specializationHint(p,d.group).includes('2/3 requisitos'));n++;
   p.levels[id]=3;
 }
 const before=JSON.stringify(p),a=stats(p);
 eq(a.specializations.filter(x=>x.active).map(x=>x.id),[d.id]);
 for(const [key,[base,m]] of Object.entries(expected[d.id]))near(a[key],base*m);
 eq(stats(p),a);eq(JSON.stringify(p),before);
 assert(ui.specializationHint(p,d.group).includes('ATIVA'));n++;
 for(const id of d.requires)p.levels[id]=0;
}
for(const id of Object.keys(p.levels))p.levels[id]=3;
const all=stats(p);eq(all.specializations.filter(x=>x.active).length,4);
for(const attrs of Object.values(expected))for(const [key,[base,m]] of Object.entries(attrs))near(all[key],base*m);
eq(all.maxHP,205);eq(all.goldBonus,1.45);eq(all.balls,2);
eq(all.reload,360/(1+3*.12));eq(p.gold,100);
assert(game.includes('this.shipStats = SeaProfile.stats(this.profile)'));n++;
console.log(n+' ship specialization checks passed');
