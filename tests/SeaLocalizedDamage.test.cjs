'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict');
const read=p=>fs.readFileSync(p,'utf8'),game=read('Game.js');
const G=new Function(read('SeaGunnery.js')+'\nreturn SEA_GUNNERY;')();
let n=0;const eq=(a,b)=>{assert.deepEqual(a,b);n++;};
const near=(a,b)=>{assert(Math.abs(a-b)<1e-8);n++;};
const make=(o={})=>({type:'fragata',x:100,y:100,radius:50,heading:0,hp:100,maxhp:100,pattern:'broadside',localDamage:G.newLocalDamage(null),...o});
const shot=(px,py,x,y,damage=10)=>({px,py,x,y,damage});
const stern=shot(100,200,100,100),bow=shot(100,0,100,100),port=shot(0,100,100,100),star=shot(200,100,100,100);
eq(G.hitZone(make(),stern),'stern');eq(G.hitZone(make(),bow),'bow');eq(G.hitZone(make(),port),'battery');eq(G.hitZone(make(),star),'battery');
eq(G.hitZone(make({heading:Math.PI/2}),port),'stern');
eq(G.hitZone(make({heading:Math.PI/2}),star),'bow');
eq(G.hitZone(make(),shot(100,200,100,0)),'stern'); // fast projectile crossing entire hull
eq(G.hitZone(make(),shot(100,200,100,199)),null);
eq(G.hitZone(make(),shot(100,100,101,100)),null);
eq(G.hitZone(make(),shot(100,100,100,100)),null);
let e=make();
eq(G.recordLocalHit(e,stern),null);eq(e.localDamage.stern,10);
eq(G.recordLocalHit(e,bow),null);eq(e.localDamage.stern,10);
eq(G.recordLocalHit(e,stern),'LEME AVARIADO');eq(e.localDamage.rudderBroken,true);
eq(G.recordLocalHit(e,stern),null);
eq(G.recordLocalHit(e,port),null);eq(G.recordLocalHit(e,star),'BATERIA AVARIADA');
eq(e.localDamage,{stern:20,battery:20,rudderBroken:true,batteryBroken:true});eq(e.hp,100);
for(const o of [{dead:true},{boss:true},{isMonster:true},{neutral:true},{provoked:true},{captured:true},{boardingDisabled:true},{hp:0},{localDamage:null}]){
 e=make(o);eq(G.recordLocalHit(e,shot(100,200,100,100,100)),null);
}
e=make({pattern:'ram'});eq(G.recordLocalHit(e,port),null);eq(e.localDamage.battery,0);
for(const o of [{capturable:true},{forcedHostile:true},{huntTarget:true}])eq(G.newLocalDamage(null,o),null);
for(const c of ['rescue','hunt','ct001','smuggle'])eq(G.newLocalDamage(c),null);
const method=(a,b)=>game.slice(game.indexOf(a),game.indexOf(b,game.indexOf(a)+a.length));
const F=new Function(game.slice(game.indexOf('const SEA_FOES ='),game.indexOf('// One mission specification'))+'\nreturn SEA_FOES;')();
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const AI=new Function('SEA_GUNNERY','SEA_FOES','SEA_BOARDING','SEA_CONTRACTS','SEA_FACTION_POLITICS','SEA_WEATHER','Phaser','SEA_MATH','return ({'+method('    updateEnemies(dt) {','    cultBargeRitual(e) {')+'}).updateEnemies;')(G,F,{updateDisabled:()=>false},{evade:()=>false},{neutralSail:()=>false},{enemyCurrent(){}},{Math:{Distance:{Between:(x,y,a,b)=>Math.hypot(a-x,b-y)},Angle:{Wrap:x=>Math.atan2(Math.sin(x),Math.cos(x))}}},{clamp});
function movement(broken){
 const e=make({heading:0,speed:100,vx:0,vy:-200,maxRange:510,cooldown:9999,chargeMs:0,chargeStage:0});
 e.localDamage.rudderBroken=broken;
 const scene={enemies:[e],player:{x:100,y:-200},playerVelocity:{x:0,y:0},currentDifficulty:1,elapsed:1,time:{now:1000},islands:[],collideWorldBounds(){},collideRock(){}};
 AI.call(scene,.05);return e;
}
let normal=movement(false),damaged=movement(true);near(Math.hypot(normal.vx,normal.vy),100);near(Math.hypot(damaged.vx,damaged.vy),70);near(damaged.heading,normal.heading*.8);
const fire=new Function('SEA_GUNNERY','SEA_AUDIO','return ({'+method('    enemyFire(e, distance) {','    spawnDagonEyes(')+'}).enemyFire;')(G,{play(){}});
function attack(broken){const e=make({atk:20,mass:1.5,vx:0,vy:0});e.localDamage.batteryBroken=broken;const damage=[];fire.call({player:{x:100,y:0},makeShot(...a){damage.push(a[5]);},splash(){}},e,100);return damage;}
eq(attack(false),[20]);eq(attack(true),[15]);
// Actual projectile update applies local damage while leaving HP loss unchanged.
const update=new Function('SEA_GUNNERY','SEA_FOES','SEA_FACTION_POLITICS','SEA_BOARDING','SEA_COMBAT','return ({'+method('    updateShots(dt) {','    collectTreasures(dt) {')+'}).updateShots;')(G,F,{provoke(){}},{onDamage(){}},{hitEnemy(){}});
e=make();const msgs=[];const scene={enemies:[e],islands:[],currentDifficulty:1,time:{now:1000},W:500,H:500,segmentNear(){return true;},splash(){},announce(msg){msgs.push(msg);},sinkEnemy(){throw Error('unexpected sink');}};
for(let i=0;i<2;i++){scene.shots=[{x:100,y:160,vx:0,vy:-400,damage:10,ttl:1,friendly:true,object:{setPosition(){},destroy(){}}}];update.call(scene,.05);}
eq(e.hp,80);eq(e.localDamage.rudderBroken,true);eq(msgs.length,1);eq(scene.shots.length,0);
assert(game.includes('SEA_GUNNERY.newLocalDamage?.(this.contractId,options)'));n++;
assert(game.includes("const suffix=' · AVARIA: '"));n++;
console.log(n+' localized damage checks passed');
