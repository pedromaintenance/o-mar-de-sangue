/* Unit coverage of the independent hull HUD, including exact values and
 * visibility/lifecycle in a minimal DOM. No Phaser or player-save writes. */
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const writes=[],storage=new Map(),listeners=new Set(),docListeners=new Set();
function elem(){
 const o={children:[],dataset:{},style:{},hidden:false,removed:false,attrs:{},
  classList:{toggle(){},contains(){return false}},
  setAttribute(k,v){this.attrs[k]=v},append(...x){this.children.push(...x)},
  remove(){this.removed=true}};
 return o;
}
const shell=elem(),body=elem();
const window={innerWidth:844,innerHeight:390,addEventListener(k,f){listeners.add(k+String(f))},removeEventListener(k,f){listeners.delete(k+String(f))}};
const document={body,getElementById:id=>id==='app-shell'?shell:null,createElement:elem,
 addEventListener(k,f){docListeners.add(k+String(f))},removeEventListener(k,f){docListeners.delete(k+String(f))}};
const localStorage={getItem:k=>storage.get(k)||null,setItem(k,v){writes.push(k);storage.set(k,v)}};
const ctx={window,document,localStorage};
vm.runInNewContext(fs.readFileSync('SeaHullHUD.js','utf8')+'\nthis.H=SEA_HULL_HUD;',ctx);
const H=ctx.H;
assert.equal(H.values(127.1,170).hp,128);
assert.equal(H.values(-1,170).hp,0);
assert.equal(H.values(190,170).hp,170);
assert.equal(H.values(45,170).tone,'critical');
assert.equal(H.values(80,170).tone,'warning');
assert.equal(H.values(100,170).tone,'normal');
assert.equal(H.values(0,0).max,1);
assert.equal(H.values(NaN,NaN).hp,0);
const rect={left:75,top:0,width:694,height:390,right:769,bottom:390};
const pos=H.geometry(rect,844,390);
assert(pos.left>=75&&pos.top>=55&&pos.maxWidth<=250);
assert.equal(H.geometry(rect,390,844),null);
assert.equal(H.geometry({...rect,width:0},844,390),null);
assert.equal(H.readPreference(),false);
assert.equal(H.togglePreference(),true);
assert.equal(H.togglePreference(),false);
assert.deepEqual(writes,[H.preferenceKey,H.preferenceKey]);
let visibility=true;
const eventHandlers=new Map();
const scene={shipHP:128,maxShipHP:170,game:{canvas:{getBoundingClientRect:()=>rect}},
 hud:{setVisible(v){visibility=v}},
 events:{on(k,f){eventHandlers.set(k,f)},once(k,f){eventHandlers.set(k,f)},off(k,f){if(eventHandlers.get(k)===f)eventHandlers.delete(k)}}};
const state=H.attach(scene);
assert(state&&state.shown);
assert.equal(visibility,false);
assert.equal(state.value.textContent,'128 / 170');
assert.equal(state.root.hidden,false);
assert.equal(state.root.dataset.tone,'normal');
const oldWrites=writes.length;
scene.shipHP=32;H.sync(scene);
assert.equal(state.value.textContent,'32 / 170');
assert.equal(state.root.dataset.tone,'critical');
assert.equal(state.fill.style.width,(32/170*100)+'%');
for(const flag of ['atlasOpen','islandDocked','pausedByCaptain','ended','sinking']){
 scene[flag]=true;H.sync(scene);assert(state.root.hidden,flag);assert(visibility,flag);
 scene[flag]=false;H.sync(scene);assert(!state.root.hidden,flag);assert(!visibility,flag);
}
window.innerWidth=390;window.innerHeight=844;state.invalidate();H.sync(scene);
assert(state.root.hidden);assert(visibility);
window.innerWidth=844;window.innerHeight=390;state.invalidate();H.sync(scene);
assert(!state.root.hidden);
eventHandlers.get('shutdown')();
assert.equal(scene.hullReadout,null);
assert(state.root.removed);
assert(visibility);assert.equal(eventHandlers.size,0);
assert.equal(listeners.size,0);assert.equal(docListeners.size,0);
assert.equal(writes.length,oldWrites,'No save or preference writes while sailing');
console.log('PASS hull HUD: exact health, geometry, preference, modal visibility, lifecycle and no save writes.');
