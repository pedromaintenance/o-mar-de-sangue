'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict');
const read=p=>fs.readFileSync(p,'utf8');
const {FX,audio}=new Function(read('SeaEffects.js')+'\nreturn {FX:SEA_EMERGENT_FX,audio:SEA_AUDIO};')();
let n=0;const eq=(a,b)=>{assert.deepEqual(a,b);n++;};
let created=0,destroyed=0,redraw=0,shapes=[];
const scene={elapsed:0,add:{graphics(){
 created++;const g={active:true,setDepth(){return this;},setPosition(x,y){this.x=x;this.y=y;return this;},
 clear(){redraw++;shapes=[];return this;},fillStyle(){return this;},lineStyle(){return this;},
 fillCircle(...v){shapes.push(['fill',...v]);return this;},strokeCircle(...v){shapes.push(['stroke',...v]);return this;},
 lineBetween(){return this;},destroy(){this.active=false;destroyed++;}};return g;
}}};
FX.sync(scene);eq(created,0);
scene.rescueState={active:{x:10,y:20}};FX.sync(scene);eq(created,1);eq(scene.emergentFxKind,'rescue');
eq(shapes.some(v=>v[0]==='stroke'&&v[3]===125),true);
for(let i=1;i<=49;i++){scene.elapsed=i/1000;FX.sync(scene);}
eq(created,1);eq(redraw,1);scene.elapsed=.05;FX.sync(scene);eq(redraw,2);
scene.rescueState.active=null;scene.rescueState.escort={x:30,y:40,harbor:{radius:80}};
FX.sync(scene);eq(scene.emergentFxKind,'escort');eq(shapes.some(v=>v[0]==='stroke'&&v[3]===205),true);eq(created,1);
scene.rescueState.escort=null;scene.horrorState={active:{enemy:{x:50,y:60},pulseAt:null,pulseUsed:false}};
FX.sync(scene);eq(scene.emergentFxKind,'horror');eq(scene.emergentFx.x,50);
scene.horrorState.active.enemy.x=90;FX.sync(scene);eq(scene.emergentFx.x,90);eq(created,1);
scene.horrorState.active.pulseAt=2.05;FX.sync(scene);eq(scene.emergentFxKind,'pulse');
eq(shapes.some(v=>v[0]==='stroke'&&v[3]===230),true);
scene.elapsed=1.05;FX.sync(scene);eq(shapes.some(v=>v[0]==='stroke'&&Math.abs(v[3]-115)<1e-8),true);
scene.horrorState.active.pulseUsed=true;FX.sync(scene);eq(scene.emergentFxKind,'horror');
eq(shapes.some(v=>v[0]==='stroke'&&v[3]===230),false);
scene.horrorState.active.enemy.dead=true;FX.sync(scene);eq(destroyed,1);eq(scene.emergentFx,null);FX.clear(scene);eq(destroyed,1);
scene.rescueState.active={x:0,y:0};FX.sync(scene);eq(created,2);scene.ended=true;FX.sync(scene);eq(destroyed,2);
scene.ended=false;scene.rescueState.active={x:NaN,y:0};FX.sync(scene);eq(created,2);
let oscillators=0,unlocks=0;
const param={setValueAtTime(){},exponentialRampToValueAtTime(){}};
const ctx={state:'running',currentTime:10,createOscillator(){oscillators++;return {frequency:param,connect(){},start(){},stop(){}};},createGain(){return {gain:param,connect(){}};}};
audio.unlock=()=>{unlocks++;return audio.enabled?ctx:null;};audio.master={};audio.effectsVolume=1;audio.enabled=true;
for(const kind of ['rescueBeacon','escortBell','horrorEcho','curseWarning','curseRelease']){
 const before=oscillators;audio.play(kind,1);assert(oscillators>before);n++;
 const after=oscillators;audio.play(kind,1);eq(oscillators,after);
}
audio.effectsVolume=0;const u=unlocks;audio.play('rescueBeacon');eq(unlocks,u);
audio.effectsVolume=1;audio.enabled=false;const o=oscillators;audio.play('rescueBeacon');eq(oscillators,o);
const game=read('Game.js');assert(game.includes('SEA_EMERGENT_FX.clear(this)'));n++;
assert(game.includes("SEA_AUDIO.play('curseWarning',.9)"));n++;
assert(read('SeaIslands.js').includes('SEA_EMERGENT_FX.sync(s)'));n++;
console.log(n+' emergent audiovisual checks passed');
