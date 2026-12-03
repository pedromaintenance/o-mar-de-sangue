/* CT-001 v0.8 — deadline, local escort steering and atomic spawn fixtures. */
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const ctx={SEA_FOES:Object.fromEntries(['patrulha','corsario','fragata','galeao','bombardeiro'].map(x=>[x,{name:x}]))};
vm.runInNewContext(fs.readFileSync('SeaConvoyNavigation.js','utf8')+'\n'+fs.readFileSync('SeaContractCT001.js','utf8')+'\nthis.CT=SEA_CT001;',ctx);
const CT=ctx.CT;
function scene(stage=2,failAt=-1){
 let calls=0;
 const s={W:8800,H:6800,profile:{mission:stage},player:{x:4400,y:3400},
  islands:[{id:1,kind:'wreck',x:800,y:600,radius:65},{id:2,kind:'ruin',x:900,y:900,radius:65},{id:3,kind:'demeter',x:1000,y:1200,radius:65}],
  elapsed:0,enemies:[],chartDiscovered:new Set(),shipStats:{cannonDamage:23,balls:1},
  announce(){},finish(won,withdrawn){this.finished={won,withdrawn}},
  spawnEnemy(type,spacing,options){
   calls++;if(calls===failAt)return null;
   const p=options.origin||this.player;
   const angle=calls*1.7,dist=spacing+40;
   const e={id:calls,type,x:p.x+Math.cos(angle)*dist,y:p.y+Math.sin(angle)*dist,
     radius:70,speed:110,maxhp:200,hp:200,vx:0,vy:0,heading:0,
     capturable:!!options.capturable,reward:24,options,spacing,dead:false,label:{setText(){},destroy(){this.destroyed=true}}};
   this.enemies.push(e);return e;
  }
 };
 assert(CT.init(s));return s;
}
for(const stage of [2,10,15,25]){
 const s=scene(stage);assert(CT.launch(s));
 const target=s.enemies[0],guards=s.enemies.slice(1);
 assert.equal(guards.length,CT.band(stage).escorts.length);
 assert.equal(s.contract.escortIds.length,guards.length);
 assert.equal(target.options.strictSpawn,true);
 for(const g of guards){
  assert.equal(g.options.origin,target);assert.equal(g.options.strictSpawn,true);
  assert.equal(g.ct001Escort,true);
  assert(Math.hypot(g.x-target.x,g.y-target.y)<=475);
 }
 // Physically reaching the exit cannot end the operation before the displayed deadline.
 const c=s.contract;target.x=c.exitX;target.y=c.exitY;s.elapsed=c.escapeAt-1;
 CT.update(s);assert.equal(c.failed,false);
 s.elapsed=c.escapeAt;CT.update(s);assert.equal(c.failed,true);
 assert.equal(s.finished.won,false);
}
{
 const s=scene(25,4);assert.equal(CT.launch(s),false);
 assert.equal(s.contract.phase,'clue');assert.equal(s.contract.targetEnemyId,null);
 assert.equal(s.enemies.filter(x=>!x.dead).length,0);
 for(const e of s.enemies){assert.equal(e.reward,0);assert(e.label.destroyed);}
 assert(CT.launch(s));assert.equal(s.enemies.filter(e=>!e.dead).length,5);
}
{
 const s=scene(2,2);
 s.contract.phase='choose';s.contract.deckIsland={id:'deck'};s.islandSelected=s.contract.deckIsland;
 assert.equal(CT.apply(s,{contractAction:'ct001-loot'}),false);
 assert.equal(s.contract.phase,'choose');assert.equal(s.enemies[0].dead,true);
 assert.equal(s.enemies[0].reward,0);
 assert(CT.apply(s,{contractAction:'ct001-loot'}));assert.equal(s.contract.ambushIds.length,2);
}
{
 const s=scene();assert(CT.launch(s));const target=s.enemies[0],c=s.contract;
 // Pacing constrains a short remaining distance even at high initial speed.
 c.routeWaypoints=[{x:7000,y:3000}];c.routeIndex=0;c.exitX=7000;c.exitY=3000;
 target.x=6900;target.y=3000;target.heading=Math.PI/2;target.vx=120;
 c.escapeAt=100;s.elapsed=20;s.islands=[];
 CT.evade(s,target,.05);assert(Math.hypot(target.vx,target.vy)<=.5);
 // Guard far from the transport follows its station, not the distant player.
 target.x=4400;target.y=3400;target.heading=0;target.vx=0;
 const g=s.enemies[1];g.x=3200;g.y=3400;g.heading=Math.PI/2;g.vx=g.vy=0;
 s.player={x:1000,y:1000};const before=Math.hypot(g.x-target.x,g.y-target.y);
 for(let i=0;i<160;i++)assert(CT.evade(s,g,.05));
 assert(Math.hypot(g.x-target.x,g.y-target.y)<before-300);
 assert.equal(g.chargeMs,0);
 // In range, use original enemy combat AI instead of bypassing gun charging.
 g.x=target.x-250;g.y=target.y;s.player={x:g.x+100,y:g.y};
 assert.equal(CT.evade(s,g,.05),false);
 // Once captured, guards and reinforcement ships keep pursuing the player.
 c.phase='deliver';g.x=2000;g.y=3000;g.heading=Math.PI/2;g.vx=g.vy=0;
 s.player={x:5000,y:3000};const start=g.x;
 for(let i=0;i<80;i++)assert(CT.evade(s,g,.05));
 assert(g.x>start+100);
}
console.log('PASS CT-001 tactics: complete formations, exact deadline, pace, rollback, pursuit, combat handoff.');
