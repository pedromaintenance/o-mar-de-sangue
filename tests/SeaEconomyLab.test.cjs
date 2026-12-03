/* Real profile and settlement code exercised with a forbidden-storage spy. */
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const read=f=>fs.readFileSync(f,'utf8');
const game=read('Game.js'),block=game.slice(game.indexOf('const SEA_SAVE_V4'),game.indexOf('const SEA_MISSION_TITLES'))+
 game.slice(game.indexOf('const SEA_PLAYER_SHIP ='),game.indexOf('// Corrige o posicionamento'));
function make(query){
 const writes=[],reads=[],real=new Map();
 const ctx={URLSearchParams,location:{search:query},localStorage:{
  getItem(k){reads.push(k);return real.get(k)||null},
  setItem(k,v){writes.push(k);real.set(k,v)},
  removeItem(k){writes.push(k);real.delete(k)}
 }};
 vm.runInNewContext(['SeaContractState.js','SeaFactions.js','SeaEconomyLab.js','SeaSaveTransfer.js'].map(read).join('\n')+'\n'+block+
 '\nthis.X={P:SeaProfile,L:SEA_ECONOMY_LAB,U:SEA_UPGRADES,S:SEA_PLAYER_SHIP,E:SEA_ECONOMY,T:SEA_SAVE_TRANSFER};',ctx);
 return {...ctx.X,reads,writes,real};
}
for(const curve of ['current','moderate','compressed']){
 const x=make('?economyLab='+curve+'&economyVisual=disciplines&economyStage=25');
 x.real.set('carcaca.mar-de-sangue.v4','REAL SAVE MUST NOT BE TOUCHED');
 x.real.set('carcaca.mar-de-sangue.restore-rollback.v1','REAL ROLLBACK');
 const p=x.P.load();
 assert.equal(p.gold,150000);assert.equal(p.mission,25);assert.equal(p.levels.canhoes,10);
 assert.equal(x.S.stage(p.levels),12);
 p.gold=0;assert.equal(x.P.load().gold,150000,'copy not mutable');
 const price=x.P.price(x.U.find(u=>u.id==='canhoes'),10);
 const bought=x.P.buy('canhoes');
 assert.equal(bought.ok,true);assert.equal(bought.level,11);
 assert.equal(x.P.load().gold,150000-price);
 const report=x.P.settle({won:true,mode:'mission',stage:25,wave:1,collected:400,kills:0,rammings:0});
 assert.equal(report.reward,250);assert.equal(x.P.load().mission,26);
 assert.equal(x.P.load().gold,150000-price+250);
 const telemetry=x.L.capture({stage:25,mode:'mission',elapsed:120,profile:p,gold:300},report,x.S.stage(p.levels));
 assert.equal(telemetry.campaignCredit,0);assert.equal(telemetry.experimentalCredit,250);
 assert.equal(telemetry.format,'mar-de-sangue-economy-lab');assert.equal(telemetry.config.curve,curve);
 const max=x.P.load();max.levels.canhoes=20;max.gold=999999999;x.P.store(max);
 assert.equal(x.P.buy('canhoes').ok,false);
 assert.throws(()=>x.T.apply({}));assert.throws(()=>x.T.clearRollback());assert.equal(x.T.lastRollback(),null);
 assert.equal(x.reads.length,0);assert.equal(x.writes.length,0);
 assert.equal(x.real.get('carcaca.mar-de-sangue.v4'),'REAL SAVE MUST NOT BE TOUCHED');
 assert.equal(x.real.get('carcaca.mar-de-sangue.restore-rollback.v1'),'REAL ROLLBACK');
}
const normal=make('');
assert.equal(normal.L.active,false);
const p=normal.P.defaults();p.gold=10000;normal.P.store(p);
assert.equal(normal.P.buy('canhoes').cost,120);
assert.equal(normal.P.load().levels.canhoes,1);
assert(normal.writes.length>0&&normal.reads.length>0);
assert.equal(make('?economyLab=invalid').L.active,false);
assert.equal(make('?economyLab=moderate&economyStage=999').L.config.stage,1);
assert.equal(make('?economyLab=moderate&economyVisual=invalid').L.config.visual,'legacy');
console.log('PASS laboratory: all three curves, actual purchase/settle, RAM copy, backup guards and canonical save path.');
