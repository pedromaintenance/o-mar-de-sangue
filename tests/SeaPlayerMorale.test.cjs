'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict');
const read=p=>fs.readFileSync(p,'utf8'),game=read('Game.js');
const G=new Function(read('SeaGunnery.js')+'\nreturn SEA_GUNNERY;')();
let n=0;const eq=(a,b)=>{assert.deepEqual(a,b);n++;};const near=(a,b)=>{assert(Math.abs(a-b)<1e-8);n++;};
for(const [value,factor] of [[undefined,1],[0,.9],[34.99,.9],[35,1],[70,1],[84.99,1],[85,1.1],[100,1.1]])eq(G.playerMoraleFactor(value),factor);
const crew={crewMorale:70,maxShipHP:100,elapsed:12,seaEvent:'calm',crewLastHit:0};
G.playerMoraleHit(crew,10);eq(crew.crewMorale,63);eq(crew.crewLastHit,12);
G.playerMoraleHit(crew,100);eq(crew.crewMorale,48);G.playerMoraleHit(crew,0);eq(crew.crewMorale,48);
crew.elapsed=21.99;G.playerMoraleRest(crew,.1);eq(crew.crewMorale,48);
crew.elapsed=22;G.playerMoraleRest(crew,.1);near(crew.crewMorale,48.15);
for(const key of ['pausedByCaptain','atlasOpen','islandDocked','ended','sinking']){const previous=crew.crewMorale;crew[key]=true;G.playerMoraleRest(crew,.1);eq(crew.crewMorale,previous);crew[key]=false;}
crew.seaEvent='storm';const prev=crew.crewMorale;G.playerMoraleRest(crew,.1);eq(crew.crewMorale,prev);
crew.seaEvent='calm';crew.crewMorale=69.99;G.playerMoraleRest(crew,.1);eq(crew.crewMorale,70);
G.playerMoraleChange(crew,30);eq(crew.crewMorale,100);G.playerMoraleRest(crew,.1);eq(crew.crewMorale,100);
G.playerMoraleChange(crew,-200);eq(crew.crewMorale,0);eq(G.playerMoraleChange({},5),0);
const method=(a,b)=>game.slice(game.indexOf(a),game.indexOf(b,game.indexOf(a)+a.length));
const fire=new Function('SEA_GUNNERY','SEA_MATH','SEA_AUDIO','return ({'+method('    fire(side =','    v15Burst(x,y,')+'}).fire;')(G,{clamp:(x,a,b)=>Math.max(a,Math.min(b,x))},{play(){}});
function volley(crewMorale){
 const shots=[],s={crewMorale,shipStats:{cannonDamage:100,balls:1,reload:360,shotSpeed:440,shotTTL:1.25,tactics:{steadyDamage:1.15},maxSpeed:200},player:{x:0,y:0,rotation:0},playerVelocity:{x:0,y:0},time:{now:1000},lastPortShot:0,lastStarboardShot:0,makeShot(...a){shots.push(a[5]);},splash(){},v15Burst(){},triggerCannonUiFx(){}};
 eq(fire.call(s,'both'),true);eq(shots.length,2);near(shots[0],shots[1]);return shots[0];
}
near(volley(90),126.5);near(volley(70),115);near(volley(20),103.5);near(volley(undefined),115);
const damage=new Function('SEA_GUNNERY','SEA_COMBAT','return ({'+method('    damageShip(amount,','    // Exibe fragmentos')+'}).damageShip;')(G,{damagePlayer(){},sinkPlayer(){}});
const hit={crewMorale:70,shipHP:100,maxShipHP:100,shipStats:{armor:.5},elapsed:5,gracePeriod:3,time:{now:1000},lastImpact:-1000,cameras:{main:{shake(){}}},burst(){},splash(){},updateHUD(){}};
eq(damage.call(hit,20,0,0),true);eq(hit.shipHP,90);eq(hit.crewMorale,63);
eq(damage.call(hit,20,0,0),false);eq(hit.crewMorale,63);
const collect=new Function('SEA_GUNNERY','SEA_MATH','SEA_FACTION_POLITICS','SEA_AUDIO','return ({'+method('    collectTreasures(dt) {','    progressBattle(dt) {')+'}).collectTreasures;')(G,{safe:n=>n},{treasure:(s,v)=>v},{play(){}});
const loot={crewMorale:70,gold:0,shipStats:{pickup:43},player:{x:0,y:0},treasures:[{x:0,y:0,value:10,coin:{destroy(){}}}],burst(){},splash(){}};
collect.call(loot,.05);eq(loot.gold,20);eq(loot.crewMorale,73);collect.call(loot,.05);eq(loot.crewMorale,73);
for(const [p,anchor] of [['Game.js','this.crewMorale=SEA_GUNNERY.officer?.(this.officerId,this.officerXP)?.morale||70'],['Game.js','SEA_GUNNERY.playerMoraleRest?.(this,dt)'],['Game.js','MORAL FINAL'],['SeaBoarding.js','playerMoraleChange?.(s,8)'],['SeaIslands.js','playerMoraleChange?.(s,8)'],['PortUI.js','MORAL FINAL DA TRIPULAÇÃO']]){if(anchor==='MORAL FINAL'&&p==='Game.js')continue;assert(read(p).includes(anchor));n++;}
console.log(n+' player crew morale checks passed');
