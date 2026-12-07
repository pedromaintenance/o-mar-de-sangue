/* v152 — experimental expedition ticket and physical report. */
const SEA_EXPEDITION=(function expeditionProtocol(){
 const parts=["sails","rudder","port","starboard"],ids=["helm","gunner","carpenter","navigator"],pct=n=>Number.isFinite(n)&&n>=0&&n<=100,integer=(n,max)=>Number.isSafeInteger(n)&&n>=0&&n<=max;
 const pair=a=>Array.isArray(a)&&a.length===2&&new Set(a).size===2&&a.every(x=>ids.includes(x));
 const valid=t=>!!t&&typeof t.token==="string"&&/^[a-f0-9]{32}$/.test(t.token)&&Number.isSafeInteger(t.voyage)&&t.voyage>=1&&t.voyage<=3&&pct(t.hull)&&t.hull>0&&parts.every(k=>pct(t.components?.[k]))&&[30,50].includes(t.share)&&pair(t.officers);
 const snapshot=t=>({token:t.token,voyage:t.voyage,hull:t.hull,components:Object.fromEntries(parts.map(k=>[k,t.components[k]])),share:t.share,officers:[...t.officers]});
 function parse(params,live,scene){if(!live||!scene.officerLab||params.get("expeditionLab")!=="1")return null;try{const t=JSON.parse(params.get("expedition"));return valid(t)&&t.token===live.token&&t.officers.join(",")===scene.officerLab.officers.join(",")?snapshot(t):null;}catch(_){return null;}}
 function initialize(s,t){if(!valid(t)||!Number.isFinite(s.maxShipHP)||s.maxShipHP<=0)return false;s.shipHP=Math.max(1,Math.floor(s.maxShipHP*t.hull/100));for(const k of parts)s.navalDamage[k]=t.components[k];s.expeditionLab=snapshot(t);return true;}
 function recovered(loot,outcome,hull){return hull<=0?0:Math.floor(loot*(outcome==="won"?1:outcome==="withdrawn"?.75:0));}
 function report(s,outcome){if(!s.expeditionLab)return null;const hull=Math.max(0,Math.min(100,s.shipHP/s.maxShipHP*100));return {ticket:snapshot(s.expeditionLab),hull,components:Object.fromEntries(parts.map(k=>[k,s.navalDamage[k]])),kits:s.repairLab.kits,ammo:{...s.arsenal.stock},orders:s.officerLab.orders,loot:s.gold,recovered:recovered(s.gold,outcome,hull)};}
 function check(t,r){const z=r?.expedition;if(!valid(t)||r?.expeditionBuild!=="v152"||!z||!valid(z.ticket)||JSON.stringify(snapshot(t))!==JSON.stringify(snapshot(z.ticket))||!["won","withdrawn","lost"].includes(r.outcome)||!pct(z.hull)||!parts.every(k=>pct(z.components?.[k]))||!integer(z.kits,2)||!integer(z.ammo?.chain,6)||!integer(z.ammo?.scatter,6)||!integer(z.orders,3)||!integer(z.loot,Number.MAX_SAFE_INTEGER)||r.loot!==z.loot||z.recovered!==recovered(z.loot,r.outcome,z.hull))return false;return true;}
 function url(base,t){if(!base||!valid(t))return null;return base.replace("officers=helm,gunner","officers="+t.officers.join(","))+"&expeditionLab=1&expedition="+encodeURIComponent(JSON.stringify(snapshot(t)));}
 return Object.freeze({parts,ids,valid,snapshot,parse,initialize,recovered,report,check,url});
})();
if(typeof module!=='undefined')module.exports=SEA_EXPEDITION;
