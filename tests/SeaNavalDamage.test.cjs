'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const m=require('../SeaNavalDamage.js');
const verify=function verify(m){
 let n=0;const eq=(a,b,msg)=>{if(!Object.is(a,b))throw Error(msg+": "+a+" != "+b);n++;};
 const q=o=>({get:k=>o[k]??null,has:k=>Object.hasOwn(o,k)});
 const lab={active:true,config:{curve:"current",visual:"legacy"}};
 eq(m.enabled(q({damageLab:"1"}),lab,"sandbox",null),true,"opt-in");
 for(const o of [{},{damageLab:"0"},{damageLab:"1",contractLab:"ct001"},{damageLab:"1",contractFlow:"ct001"},{damageLab:"1",boardingLab:"1"}])eq(m.enabled(q(o),lab,"sandbox",null),false,"excluded query");
 eq(m.enabled(q({damageLab:"1"}),{active:false},"sandbox",null),false,"RAM required");
 eq(m.enabled(q({damageLab:"1"}),lab,"mission",null),false,"sandbox only");
 eq(m.enabled(q({damageLab:"1"}),lab,"sandbox","ct001"),false,"contract excluded");
 eq(m.eligible({type:"fragata"}),true,"frigate");
 for(const o of [{boss:true},{isMonster:true},{capturable:true},{pattern:"ram"},{dead:true},{elite:true},{captured:true}])eq(m.eligible({type:"fragata",...o}),false,"excluded actor");
 const shot=(x,y)=>({px:x,py:y,x:0,y:0});
 for(const [x,y,h,part] of [[0,-20,0,"sails"],[0,20,0,"rudder"],[-20,0,0,"port"],[20,0,0,"starboard"],[20,0,Math.PI/2,"sails"],[0,20,Math.PI/2,"starboard"],[0,-20,Math.PI/2,"port"],[0,20,Math.PI,"sails"]])eq(m.component(shot(x,y),0,0,10,h),part,"rotated entry");
 eq(m.component({px:0,py:0,x:0,y:0},0,0,10,0),null,"center ambiguous");
 eq(m.entry(-20,11,20,11,0,0,10),null,"miss");
 eq(m.entry(-20,0,20,0,0,0,10).x,-10,"first entry on long segment");
 const s=m.create();eq(m.apply(s,shot(0,-20),0,0,10,0,18,100).after,92,"prototype ratio");
 eq(s.rudder,100,"independent");eq(s.port,100,"independent battery");eq(m.effects(s).speed,.952,"sail effect");
 const e=m.create();m.apply(e,shot(20,0),0,0,10,0,45,100);eq(e.starboard,80,"right damage");eq(m.reload(e,"port"),1,"left independent");eq(m.reload(e,"starboard")>1,true,"right reload");
 m.apply(e,shot(20,0),0,0,10,0,1000,100);eq(e.starboard,0,"floor");eq(m.available(e,"starboard"),false,"disabled");eq(m.available(e,"port"),true,"other fires");
 eq(m.apply(e,shot(20,0),0,0,10,0,10,100),null,"no repeat damage");
 eq(m.apply(e,shot(-20,0),0,0,10,0,0,100),null,"no actual damage");
 eq(m.apply(null,shot(-20,0),0,0,10,0,10,100),null,"no state");
 eq(m.effects(null).speed,1,"legacy speed");eq(m.reload(null,"port"),1,"legacy reload");
 eq(m.side(0,-1,0),"port","AI port");eq(m.side(0,1,0),"starboard","AI starboard");
 return n;
};
console.log(verify(m)+' pure checks passed');
const src=fs.readFileSync('Game.js','utf8');
function method(name,next){const p=src.indexOf('    '+name+'('),q=src.indexOf('    '+next+'(',p);assert(p>=0&&q>p);return src.slice(p,q);}
const ctx={SEA_NAVAL_DAMAGE:m,SEA_FOES:{fragata:{name:'Fragata'}},SEA_GUNNERY:{chargeMs:()=>2000,counterbatteryReady:()=>false},SEA_FACTION_POLITICS:{provoke(){}},SEA_BOARDING:{onDamage(){}},SEA_COMBAT:{hitEnemy(){}},SEA_MATH:{clamp:(v,a,b)=>Math.max(a,Math.min(b,v))}};
vm.createContext(ctx);vm.runInContext('this.shots={'+method('updateShots','collectTreasures')+'};',ctx);
function shot(friendly,navalSource=true){return {x:0,y:-30,vx:0,vy:600,ttl:1,damage:18,friendly,navalSource,object:{setPosition(){},destroy(){}}};}
function world(p,e,active=true){return {shots:[p],enemies:e?[e]:[],islands:[],player:{x:0,y:0,rotation:0},hullRadius:10,shipHP:100,maxShipHP:100,navalDamage:active?m.create():null,time:{now:10000},currentDifficulty:1,segmentNear(){return true},splash(){},announce(){},damageShip(d){this.shipHP-=d;return true},sinkEnemy(e){e.dead=true}};}
let e={type:'fragata',x:0,y:0,radius:10,heading:0,hp:100,maxhp:100,navalDamage:m.create()};let w=world(shot(true),e);ctx.shots.updateShots.call(w,.05);assert.equal(e.hp,82);assert.equal(e.navalDamage.sails,92);assert.equal(e.navalDamage.port,100);assert.equal(w.shots.length,0);
w=world(shot(false),null);ctx.shots.updateShots.call(w,.05);assert.equal(w.shipHP,82);assert.equal(w.navalDamage.sails,92);
w=world(shot(false,false),null);ctx.shots.updateShots.call(w,.05);assert.equal(w.navalDamage.sails,100);
w=world(shot(false),null);w.damageShip=()=>false;ctx.shots.updateShots.call(w,.05);assert.equal(w.navalDamage.sails,100);
w=world(shot(false),null,false);ctx.shots.updateShots.call(w,.05);assert.equal(w.shipHP,82);assert.equal(w.navalDamage,null);
assert(src.includes('SEA_NAVAL_DAMAGE.enabled'));assert(fs.readFileSync('sw.js','utf8').includes('./SeaNavalDamage.js'));console.log('PASS live shot method: ordinary hull damage, localized enemy/player impacts, immune/monster/legacy cases');
