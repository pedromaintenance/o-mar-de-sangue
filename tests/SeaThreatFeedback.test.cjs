'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const source=name=>fs.readFileSync(path.join(__dirname,'..',name),'utf8');
const G=new Function(source('SeaGunnery.js')+'\nreturn SEA_GUNNERY;')();
const base={hp:100,chargeMs:0,threatCharging:false,pattern:'broadside',lastCounterbatteryAt:-Infinity};
let n=0;const equal=(a,b)=>{assert.deepEqual(a,b);n++;};
for(const [over,state,progress] of [
 [{},'hostile',0],[{dead:true},null,0],[{captured:true},null,0],
 [{type:'olho_dagon',eyeHidden:true},null,0],[{neutral:true,chargeMs:1800,threatCharging:true},'ally',0],
 [{boardingDisabled:true,chargeMs:1800,threatCharging:true},'disabled',0],
 [{chargeMs:1800},'hostile',0],[{chargeMs:1000,threatCharging:true},'charging',.5],
 [{chargeMs:1200,threatCharging:true},'counterbattery',.6],
 [{chargeMs:2000,threatCharging:true,lastCounterbatteryAt:9000},'charging',1],
 [{chargeMs:1500,threatCharging:true,boss:true},'charging',.75],
 [{chargeMs:1500,threatCharging:true,isMonster:true,boss:true},'boss',0],
 [{chargeMs:1500,threatCharging:true,pattern:'ram'},'hostile',0],
 [{counterbatteryNoticeUntil:10001,chargeMs:1000,threatCharging:true},'interrupted',0],
 [{counterbatteryNoticeUntil:10000},'hostile',0],
 [{chargeMs:3000,threatCharging:true},'counterbattery',1]
]){
 const e={...base,...over},before=JSON.stringify(e);equal(G.threatStatus(e,10000,2000),state?{state,progress}:null);equal(JSON.stringify(e),before);
}
equal(G.threatStatus({...base,chargeMs:1000,threatCharging:true},10000,0),{state:'hostile',progress:0});
const game=source('Game.js'),method=game.slice(game.indexOf('    drawRadar() {'),game.indexOf('    announce(msg) {'));
const draw=new Function('SEA_GUNNERY','SEA_ATLAS','SEA_VIEW','SEA_DESKTOP','return ({'+method+'}).drawRadar;')(G,{navigation:()=>null},{width:1280},true);
const calls=[],graphics=new Proxy({}, {get:(_,k)=>(...args)=>{calls.push([k,...args]);return graphics;}});
const scene={radar:graphics,player:{x:0,y:0,rotation:0},shipStats:{radar:460},islands:[],treasures:[],time:{now:10000},currentDifficulty:1,enemies:[]};
const run=e=>{calls.length=0;scene.enemies=[{...base,x:100,y:100,...e}];draw.call(scene);return calls.slice();};
const has=(rows,k,c)=>rows.some(row=>row[0]===k&&row[2]===c);
equal(has(run({neutral:true}),'lineStyle',0xb7e3bf),true);
equal(has(run({boardingDisabled:true}),'lineStyle',0xd8ebc0),true);
equal(has(run({chargeMs:1000,threatCharging:true}),'lineStyle',0xe68c67),true);
equal(has(run({chargeMs:1500,threatCharging:true}),'lineStyle',0xffdc86),true);
equal(has(run({counterbatteryNoticeUntil:10001}),'lineStyle',0xb7e3bf),true);
equal(has(run({x:5000,chargeMs:1500,threatCharging:true}),'lineStyle',0xffdc86),false);
equal(run({type:'olho_dagon',eyeHidden:true}).filter(x=>x[0]==='fillCircle').length,1);
console.log(n+' threat feedback checks passed');
