'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict');
const read=p=>fs.readFileSync(p,'utf8'),game=read('Game.js');
const G=new Function(read('SeaGunnery.js')+'\nreturn SEA_GUNNERY;')();
const stats=new Function('return ({'+game.slice(game.indexOf('    stats(p) {'),game.indexOf('    buy(id) {'))+'}).stats;')();
const levels=Object.fromEntries(['casco','blindagem','velas','leme','impulso','canhoes','cadencia','bateria','alcance','esporao','reforco','oficina','ima','cofre','cartas'].map(id=>[id,3]));
const spec=stats({levels}),basic=stats({levels:Object.fromEntries(Object.keys(levels).map(id=>[id,0]))});
let n=0;const eq=(a,b)=>{assert.deepEqual(a,b);n++;};const near=(a,b)=>{assert(Math.abs(a-b)<1e-8);n++;};
eq(spec.tactics,{steadyDamage:1.15,impulseRam:1.2,impulseTurn:1.25,steadyHaul:1.5});
eq(basic.tactics,{steadyDamage:1,impulseRam:1,impulseTurn:1,steadyHaul:1});
const steady=(x,y,impulseRemaining=0)=>G.steady({playerVelocity:{x,y},shipStats:{maxSpeed:200},impulseRemaining});
eq(steady(30,40),true);eq(steady(30,40.01),false);eq(steady(0,0,1),false);eq(steady(NaN,0),false);eq(G.steady({}),false);
const method=(start,end)=>game.slice(game.indexOf(start),game.indexOf(end,game.indexOf(start)+start.length));
const fire=new Function('SEA_GUNNERY','SEA_MATH','SEA_AUDIO','return ({'+method('    fire(side =','    v15Burst(x,y,')+'}).fire;')(G,{clamp:(x,a,b)=>Math.max(a,Math.min(b,x))},{play(){}});
function volley(shipStats,speed){
 const shots=[],messages=[],scene={player:{x:0,y:0,rotation:0},playerVelocity:{x:0,y:speed},shipStats,time:{now:1000},lastPortShot:0,lastStarboardShot:0,profile:{levels},makeShot(...a){shots.push(a[5]);},splash(){},v15Burst(){},triggerCannonUiFx(){},announce(x){messages.push(x);}};
 eq(fire.call(scene,'both'),true);eq(shots.length,shipStats.balls*2);near(scene.playerVelocity.x,0);
 return {shots,messages};
}
const firm=volley(spec,0);for(const damage of firm.shots)near(damage,spec.cannonDamage*1.15);eq(firm.messages.length,1);
for(const damage of volley(spec,spec.maxSpeed*.26).shots)near(damage,spec.cannonDamage);
for(const damage of volley(basic,0).shots)near(damage,basic.cannonDamage);
const collect=new Function('SEA_GUNNERY','SEA_MATH','SEA_FACTION_POLITICS','SEA_AUDIO','return ({'+method('    collectTreasures(dt) {','    progressBattle(dt) {')+'}).collectTreasures;')(G,{safe:Math.floor},{treasure:(s,v)=>v},{play(){}});
function haul(speed,impulseRemaining=0){
 const t={x:150,y:0,value:20,coin:{setPosition(){},destroy(){}}};
 const scene={shipStats:spec,player:{x:0,y:0},playerVelocity:{x:speed,y:0},impulseRemaining,profile:{levels},treasures:[t],gold:0,burst(){},splash(){}};
 collect.call(scene,.05);eq(scene.gold,0);return 150-t.x;
}
near(haul(0),haul(spec.maxSpeed*.5)*1.5);near(haul(0,1),haul(spec.maxSpeed*.5));
const collide=new Function('Phaser','SEA_FACTION_POLITICS','SEA_BOARDING','return ({'+method('    collideShips(a, b) {','    sinkEnemy(enemy,')+'}).collideShips;')({Math:{Clamp:(v,a,b)=>Math.max(a,Math.min(b,v))}},{provoke(){}},{onDamage(){}});
function ram(heading,impulseRemaining,swap=false,tactics=spec.tactics){
 const player={x:0,y:0,radius:50,mass:1.5,isPlayer:true,heading};
 const enemy={x:70,y:0,radius:50,mass:1.5,heading:0,vx:0,vy:0,hp:1000};
 const scene={playerVelocity:{x:200,y:0},time:{now:1000},currentDifficulty:1,impactCount:0,impulseRemaining,shipStats:{...spec,tactics},damageShip(){return true;},impactFX(...a){this.impact=a[3];}};
 eq(collide.call(scene,...(swap?[enemy,player]:[player,enemy])),true);
 return {damage:1000-enemy.hp,label:scene.impact};
}
const normal=ram(Math.PI/2,0),boosted=ram(Math.PI/2,.5),swapped=ram(Math.PI/2,.5,true);
assert(boosted.damage>normal.damage);n++;assert(boosted.label.startsWith('INVESTIDA'));n++;
// Existing side-dependent collision damage stays intact; both orientations receive the bonus.
assert(swapped.damage>ram(Math.PI/2,0,true).damage);n++;
eq(ram(0,.5).damage,ram(0,0).damage);eq(ram(Math.PI/2,.5,false,basic.tactics).damage,normal.damage);
const movement=method('        const keyboardTurn = Number(this.keys.RIGHT.isDown','        this.player.x += this.playerVelocity.x * dt;');
const step=new Function('SEA_MATH','SEA_GUNNERY','SEA_IMPULSE','return function(dt,pad){'+movement+'}')({clamp:(x,a,b)=>Math.max(a,Math.min(b,x))},G,{speedFactor:()=>1});
function turn(impulseRemaining,tactics){
 const keys=Object.fromEntries(['RIGHT','D','LEFT','A','UP','W','DOWN','S'].map(k=>[k,{isDown:k==='RIGHT'}]));
 const scene={keys,player:{rotation:0},playerVelocity:{x:0,y:0},shipStats:{...spec,tactics},impulseRemaining,joystick:{x:0,y:0},updateCannonCharge(){}};
 step.call(scene,.05,{x:0,y:0});return scene.player.rotation;
}
near(turn(.5,spec.tactics),turn(0,spec.tactics)*1.25);near(turn(.5,basic.tactics),turn(0,spec.tactics));
assert(read('PortUI.js').includes("d.effect+' · '+d.tactical"));n++;
console.log(n+' tactical specialization checks passed');
