'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const source=name=>fs.readFileSync(path.join(__dirname,'..',name),'utf8');
const G=new Function(source('SeaGunnery.js')+'\nreturn SEA_GUNNERY;')();
const base={heldMs:0,requiredMs:2000,now:10000,lastShot:0,reload:360};
const cases=[
 [{},'idle','SEGURE 2.0s'],
 [{heldMs:1},'arming','ARMA 2.0s'],
 [{heldMs:1000},'arming','ARMA 1.0s'],
 [{heldMs:1999},'arming','ARMA 0.1s'],
 [{heldMs:2000},'arming','ARMANDO'],
 [{lastShot:9900},'reload','REC. 0.3s'],
 [{heldMs:1900,lastShot:9900},'arming','ARMA 0.3s'],
 [{heldMs:2000,lastShot:9900},'reload','REC. 0.3s'],
 [{lastShot:9640},'idle','SEGURE 2.0s'],
 [{needsRelease:true},'release','SOLTE BOTÃO'],
 [{needsRelease:true,lastShot:10000},'release','SOLTE BOTÃO'],
 [{needsRelease:true,impulse:true},'blocked','ARRANCADA'],
 [{impulse:true},'blocked','ARRANCADA'],
 [{requiredMs:0},'idle','SEGURE 0.0s'],
 [{requiredMs:100,heldMs:100,lastShot:9900},'reload','REC. 0.3s']
];
let n=0;
for(const [over,state,text] of cases){
 const input={...base,...over},before=JSON.stringify(input);
 assert.deepEqual(G.batteryStatus(input),{state,text});n++;
 assert.equal(JSON.stringify(input),before);n++;
}
// Actual runtime method; independent sides, no mutating charge or cooldown.
const game=source('Game.js');
const method=game.slice(game.indexOf('    updateBatteryReadouts() {'),game.indexOf('\n    }',game.indexOf('    updateBatteryReadouts() {'))+6);
const hud=new Function('SEA_GUNNERY','return ({'+method+'}).updateBatteryReadouts;')(G);
const label=()=>({text:'',style:{color:''},setText(t){this.text=t;},setColor(c){this.style.color=c;}});
const s={batteryReadouts:{port:label(),starboard:label()},profile:{levels:{cadencia:0}},
 cannonCharge:{port:1000,starboard:0},cannonNeedsRelease:{port:false,starboard:true},
 time:{now:10000},lastPortShot:0,lastStarboardShot:10000,shipStats:{reload:360},impulseRemaining:0};
const before=JSON.stringify([s.cannonCharge,s.cannonNeedsRelease,s.lastPortShot,s.lastStarboardShot]);
hud.call(s);assert.equal(s.batteryReadouts.port.text,'BOMBORDO\nARMA 1.0s');n++;
assert.equal(s.batteryReadouts.starboard.text,'ESTIBORDO\nSOLTE BOTÃO');n++;
s.impulseRemaining=1;hud.call(s);assert.match(s.batteryReadouts.port.text,/ARRANCADA/);n++;
assert.match(s.batteryReadouts.starboard.text,/ARRANCADA/);n++;
s.impulseRemaining=0;hud.call(s);
assert.equal(JSON.stringify([s.cannonCharge,s.cannonNeedsRelease,s.lastPortShot,s.lastStarboardShot]),before);n++;
assert.doesNotThrow(()=>hud.call({}));n++;
assert.equal(G.ready(2000,2000,10000,9640,360),true);n++;
assert.equal(G.ready(1999,2000,10000,9640,360),false);n++;
assert.equal(G.ready(2000,2000,10000,9641,360),false);n++;
console.log(n+' battery feedback checks passed');
