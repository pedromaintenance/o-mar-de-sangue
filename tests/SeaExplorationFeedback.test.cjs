'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs');
const A=new Function(fs.readFileSync('SeaAtlas.js','utf8')+'\nreturn SEA_ATLAS;')();
const I=new Function(fs.readFileSync('SeaIslands.js','utf8')+'\nreturn SEA_ISLANDS;')();
let n=0;const eq=(a,b)=>{assert.deepEqual(a,b);n++;};
const s={player:{x:0,y:0},playerVelocity:{x:0,y:0},hullRadius:50,islands:[
 {id:1,kind:'reef',x:200,y:0,radius:60,politicalEventId:'convoy'},
 {id:2,kind:'demeter',x:0,y:-200,radius:60},
 {id:3,kind:'ruin',x:800,y:0,radius:60}],
 chartDiscovered:new Set([1,2]),islandVisits:new Set([2]),chartWaypointId:2,enemies:[]};
eq(A.landmarkInfo(s,1),{id:1,name:'RECIFES TABAXI',distance:200,cardinal:'L',visited:false,marked:false});
eq(A.landmarkInfo(s,2),{id:2,name:'SANTUÁRIO DE DEMÉTER',distance:200,cardinal:'N',visited:true,marked:true});
eq(A.landmarkInfo(s,3),null);eq(A.landmarkInfo(s,999),null);
s.islands[0].politicalEcho={resolved:false};eq(A.landmarkInfo(s,1).name,'ECO POLÍTICO');
s.islands[0].politicalEcho.resolved=true;eq(A.landmarkInfo(s,1).name,'RECIFES TABAXI');
eq(s.chartWaypointId,2);eq(s.islandVisits.size,1);
eq(I.nearest(s).island.id,1);eq(I.nearest(s).allowed,true);
for(const flag of ['neutral','boardingDisabled','captured','dead']){s.enemies=[{x:10,y:10,[flag]:true}];eq(I.nearest(s).allowed,true);}
s.enemies=[{x:10,y:10,type:'olho_dagon',eyeHidden:true}];eq(I.nearest(s).allowed,true);
s.enemies=[{x:10,y:10}];eq(I.nearest(s).allowed,false);eq(I.nearest(s).threatened,true);
s.enemies=[];s.playerVelocity.x=68;eq(I.nearest(s).allowed,false);
s.playerVelocity.x=0;s.atlasOpen=true;s.atlasPoints=[{id:1,x:10,y:10},{id:2,x:16,y:16}];
const marked=[];A.mark=(s,id)=>marked.push(id);A.pointer(s,15,15);eq(marked,[2]);A.pointer(s,10,10);eq(marked,[2,1]);
console.log(n+' exploration checks passed');
