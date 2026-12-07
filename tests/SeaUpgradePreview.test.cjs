'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs');
const read=p=>fs.readFileSync(p,'utf8');
const game=read('Game.js');
const upgrades=new Function(game.slice(game.indexOf('const SEA_UPGRADES ='),game.indexOf('const SEA_MISSION_TITLES ='))+'\nreturn SEA_UPGRADES;')();
const stats=new Function('return ({'+game.slice(game.indexOf('    stats(p) {'),game.indexOf('    buy(id) {'))+'}).stats;')();
const G=new Function(read('SeaGunnery.js')+'\nreturn SEA_GUNNERY;')();
const I=new Function(read('SeaImpulse.js')+'\nreturn SEA_IMPULSE;')();
const UI=new Function('SeaProfile','SEA_UPGRADES','SEA_GUNNERY','SEA_IMPULSE',read('PortUI.js')+'\nreturn SEA_PORT_UI;')({stats},upgrades,G,I);
let n=0;function eq(a,b){assert.deepEqual(a,b);n++;}
const p={gold:1000,levels:Object.fromEntries(upgrades.map(u=>[u.id,0]))};
for(const level of [0,2,3,17,18,20,56,100,999998,999999]){
 for(const u of upgrades){p.levels[u.id]=level;const before=JSON.stringify(p);
 const rows=UI.upgradePreview(p,u.id);assert(rows.length>0&&rows.every(row=>typeof row==='string'&&!/NaN|Infinity|undefined/.test(row)));n++;
 eq(JSON.stringify(p),before);p.levels[u.id]=0;}
}
eq(UI.upgradePreview(p,'invalid'),[]);
assert.match(UI.upgradePreview(p,'casco')[0],/100 → 135 PV/);n++;
assert.match(UI.upgradePreview(p,'canhoes')[0],/23 → 30 PV/);n++;
assert.match(UI.upgradePreview(p,'bateria').join(' '),/Próximo projétil: nível 3/);n++;
p.levels.bateria=2;assert.match(UI.upgradePreview(p,'bateria')[0],/1 → 2/);n++;
p.levels.bateria=18;assert.match(UI.upgradePreview(p,'bateria').join(' '),/Máximo de 7/);n++;
assert.match(UI.upgradePreview(p,'ima')[0],/96 \(sem ganho neste nível\)/);n++;
assert.match(UI.upgradePreview(p,'ima')[1],/0 → 145 u/);n++;
assert.match(UI.upgradePreview(p,'cofre')[0],/1 → 1,15×/);n++;
console.log(n+' upgrade preview checks passed');
