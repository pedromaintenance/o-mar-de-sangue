'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict');
const read=p=>fs.readFileSync(p,'utf8'),game=read('Game.js');
const G=new Function(read('SeaGunnery.js')+'\nreturn SEA_GUNNERY;')();
let n=0;const eq=(a,b)=>{assert.deepEqual(a,b);n++;};
const near=(a,b)=>{assert(Math.abs(a-b)<1e-8);n++;};
for(const [type,id,reward] of [['corsario','intercept',1.15],['bombardeiro','standoff',1.2],['galeao','brace',1.25],['ariete','charge',1.2]]){
 const role=G.navalRole(type,null);eq(role.id,id);eq(role.reward,reward);
 for(const options of [{capturable:true},{forcedHostile:true},{huntTarget:true}])eq(G.navalRole(type,null,options),null);
 for(const contract of ['ct001','rescue','hunt','smuggle'])eq(G.navalRole(type,contract),null);
}
for(const type of ['patrulha','fragata','espectral','kraken','dagon','cultista','tartaruga','unknown'])eq(G.navalRole(type,null),null);
const order=(type,distance,aim=0,velocity={x:0,y:0},extra={})=>G.navalOrder({navalRole:G.navalRole(type,null),speed:150,maxRange:670,heading:0,...extra},distance,aim,velocity,.5,.8);
near(order('corsario',300,0,{x:100,y:0}).desired,Math.atan2(70,300));
near(order('corsario',300).desired,0);
assert(order('corsario',300,0,{x:1e6,y:0}).desired<=Math.atan(.4)+1e-8);n++;
eq(order('bombardeiro',400),{desired:Math.PI,throttle:1});
eq(order('bombardeiro',500),{desired:.5,throttle:.35});
eq(order('bombardeiro',600),{desired:0,throttle:.9});
eq(order('galeao',500,0,{}, {chargeMs:100}),{desired:.5,throttle:.28});
eq(order('galeao',500),{desired:.5,throttle:.8});
eq(order('galeao',700,0,{}, {chargeMs:100}),{desired:.5,throttle:.8});
near(order('ariete',300).throttle,1.024);near(order('ariete',400).throttle,.8);near(order('ariete',300,Math.PI).throttle,.8);
eq(G.navalOrder({},100,0,{},.5,.8),{desired:.5,throttle:.8});
const start=game.indexOf('    updateEnemies(dt) {'),end=game.indexOf('    cultBargeRitual(e) {',start);
const wrap=x=>Math.atan2(Math.sin(x),Math.cos(x));
const foes=new Function(game.slice(game.indexOf('const SEA_FOES ='),game.indexOf('// One mission specification'))+'\nreturn SEA_FOES;')();
const update=new Function('SEA_GUNNERY','SEA_FOES','SEA_BOARDING','SEA_CONTRACTS','SEA_FACTION_POLITICS','SEA_WEATHER','Phaser','SEA_MATH','return ({'+game.slice(start,end)+'}).updateEnemies;')(G,foes,{updateDisabled:()=>false},{evade:()=>false},{neutralSail:()=>false},{enemyCurrent(){}},{Math:{Distance:{Between:(x,y,a,b)=>Math.hypot(a-x,b-y)},Angle:{Wrap:wrap}}},{clamp:(v,a,b)=>Math.max(a,Math.min(b,v))});
function step(type,role,distance,heading,chargeMs=0,velocity={x:0,y:0}){
 const f=foes[type],e={type,navalRole:role?G.navalRole(type,null):null,x:0,y:0,heading,vx:0,vy:0,speed:f.speed,maxRange:f.range,pattern:f.pattern,chargeMs,chargeStage:0,cooldown:10000,hp:f.hp,maxhp:f.hp,label:{setText(){}}};
 const scene={enemies:[e],player:{x:0,y:-distance},playerVelocity:velocity,currentDifficulty:1,elapsed:1,time:{now:1000},islands:[],collideWorldBounds(){},collideRock(){}};
 update.call(scene,.05);return e;
}
assert(step('corsario',true,300,0,0,{x:100,y:0}).heading>step('corsario',false,300,0,0,{x:100,y:0}).heading);n++;
assert(Math.abs(step('galeao',true,300,Math.PI/2,100).vx)<Math.abs(step('galeao',false,300,Math.PI/2,100).vx));n++;
assert(Math.abs(step('ariete',true,250,0).vy)>Math.abs(step('ariete',false,250,0).vy));n++;
assert(Math.abs(step('bombardeiro',true,400,Math.PI).heading-Math.PI)<Math.abs(step('bombardeiro',false,400,Math.PI).heading-Math.PI));n++;
assert(game.includes('enemy.reward=Math.round(enemy.reward*enemy.navalRole.reward)'));n++;
assert(game.includes('2 * SEA_FACTION_POLITICS.treasure(this,t.value)'));n++;
console.log(n+' enemy doctrine checks passed');
