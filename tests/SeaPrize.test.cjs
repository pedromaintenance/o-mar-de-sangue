'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const m=require('../SeaPrize.js'),d=require('../SeaNavalDamage.js'),a=require('../SeaArsenal.js');
const verify=function verify(m){
 let n=0;const eq=(a,b,msg)=>{if(!Object.is(a,b))throw Error(msg+": "+a+" != "+b);n++;};
 const foe=(x={})=>({id:1,type:"corsario",hp:52,maxhp:100,reward:101,x:100,y:0,radius:20,vx:0,vy:0,navalDamage:{sails:4,rudder:100,port:22,starboard:22},...x});
 const world=e=>({player:{x:0,y:0},playerVelocity:{x:0,y:0},hullRadius:20,enemies:[e]});
 const q={get:k=>k==="prizeLab"?"1":null};eq(m.enabled(q,{}),true,"opt in");eq(m.enabled(q,null),false,"requires repair");eq(m.enabled({get:()=>null},{}),false,"off");
 const s=m.create(),e=foe();
 for(const x of [{hp:0},{boss:true},{elite:true},{isMonster:true},{capturable:true},{neutral:true},{type:"ariete"},{pattern:"ram"},{dead:true},{navalDamage:{sails:26,port:0,starboard:0}}])eq(m.surrender(s,foe(x)),false,"excluded");
 eq(m.surrender(s,e),true,"surrender");eq(e.hp,52,"no hull change");eq(e.boardingDisabled,true,"drift");eq(e.cooldown,Infinity,"guns");eq(m.surrender(s,e),false,"once");eq(s.stats.surrendered,1,"metric");
 const w=world(e);eq(m.nearest(s,w).allowed,true,"near");w.playerVelocity.x=68;eq(m.nearest(s,w).allowed,false,"speed");eq(m.board(s,w,e),false,"too fast");w.playerVelocity.x=0;e.vx=75;eq(m.nearest(s,w).allowed,false,"relative");e.vx=0;
 w.repairLab={active:{}};eq(m.nearest(s,w),null,"repair gate");w.repairLab=null;e.x=179;eq(m.nearest(s,w),null,"distance");e.x=100;
 eq(m.board(s,w,e),true,"capture");eq(e.dead,true,"removed");eq(e.captured,true,"flag");eq(s.stats.captured,1,"metric");eq(m.board(s,w,e),false,"once");eq(m.sink(s,e),false,"not sink");
 eq(m.cycle(s),true,"free available");eq(s.selected,"free","route");let row=m.decide(s,"free");eq(row.gold,0,"no gold");eq(row.delta.sobreviventes,6,"political");eq(row.freed,true,"release");eq(s.stats.freed,1,"release count");eq(m.decide(s,"loot"),null,"no duplicate");
 let f=foe({id:2,type:"fragata"});eq(m.surrender(s,f),true,"other type");eq(m.board(s,world(f),f),true,"board");eq(m.decide(s,"free"),null,"no captive manifest");eq(m.cycle(s),true,"skip free");eq(s.selected,"manifest","manifest");row=m.decide(s,"loot");eq(row.gold,50,"bounded loot");eq(s.stats.lootGold,50,"loot once");
 let t=foe({id:3});m.surrender(s,t);eq(m.sink(s,t),true,"sunk surrendered");eq(m.sink(s,t),false,"once");eq(s.stats.sunkAfterSurrender,1,"sink metric");
 let z=foe({id:4});m.surrender(s,z);m.board(s,world(z),z);eq(m.finish(s),true,"unresolved");eq(m.finish(s),false,"once");eq(s.stats.unresolved,1,"unresolved metric");eq(s.stats.lootGold,50,"no extra loot");
 let r=m.report(s);r.history[0].gold=999;eq(s.history[0].gold,0,"report copy");return n;
};
console.log(verify(m)+' prize model checks passed');
const src=fs.readFileSync('Game.js','utf8');
function method(name,next){const p=src.indexOf('    '+name+'('),q=src.indexOf('    '+next+'(',p);assert(p>=0&&q>p);return src.slice(p,q);}
const ctx={SEA_PRIZE:m,SEA_ARSENAL:a,SEA_NAVAL_DAMAGE:d,SEA_BOARDING:{onDamage(){}},SEA_GUNNERY:{chargeMs:()=>2000,counterbatteryReady:()=>false},SEA_FACTION_POLITICS:{provoke(){}},SEA_COMBAT:{hitEnemy(){}},SEA_MATH:{safe:n=>Math.floor(n),clamp:(n,l,h)=>Math.max(l,Math.min(h,n))}};
vm.createContext(ctx);vm.runInContext('this.methods={'+[method('updateShots','collectTreasures'),method('boardPrize','cyclePrize'),method('cyclePrize','resolvePrize'),method('resolvePrize','cycleRepair')].join(',')+'};',ctx);
const e={id:1,type:'corsario',x:0,y:0,radius:10,heading:0,hp:100,maxhp:100,reward:100,vx:0,vy:0,navalDamage:d.create()};
const w={prizeLab:m.create(),arsenal:a.create(),player:{x:0,y:60},playerVelocity:{x:0,y:0},hullRadius:10,shots:[],enemies:[e],islands:[],time:{now:10000},currentDifficulty:1,segmentNear(){return true},splash(){},announce(){},updateHUD(){},sinkEnemy(){throw Error('unexpected sink')},gold:10,alignment:{sobreviventes:0,corte:0,culto:5},politicalEvents:[],kills:0};
function hit(ammo,x,y){w.shots.push({x,y,vx:-x*20,vy:-y*20,ttl:1,damage:18,ammo,friendly:true,object:{setPosition(){},destroy(){}}});ctx.methods.updateShots.call(w,.05);}
for(let i=0;i<3;i++)hit('chain',0,-30);
for(let i=0;i<3;i++){hit('scatter',-30,0);hit('scatter',30,0);}
assert.equal(e.hp,52);assert(e.prizeSurrendered);assert.equal(w.prizeLab.stats.surrendered,1);
assert(ctx.methods.boardPrize.call(w,e));assert.equal(w.kills,0);assert.equal(w.gold,10);assert(e.dead&&e.captured);
assert(ctx.methods.cyclePrize.call(w));assert(ctx.methods.resolvePrize.call(w));assert.equal(w.gold,10);assert.equal(w.alignment.sobreviventes,6);assert.equal(w.alignment.culto,2);assert.equal(w.politicalEvents.length,1);
assert.equal(ctx.methods.resolvePrize.call(w),false);assert.equal(w.prizeLab.stats.captured,1);
assert(src.includes('if(this.impulseRemaining>0){'));assert(fs.readFileSync('sw.js','utf8').includes('./SeaPrize.js'));
console.log('PASS real projectile path, surrender, board, political decision and no double settlement');
