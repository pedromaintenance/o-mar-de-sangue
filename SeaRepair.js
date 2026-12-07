/* v134 — emergency damage control; temporary expedition state. */
const SEA_REPAIR=(function repairModule(){
 const parts=Object.freeze(["sails","rudder","port","starboard"]);
 const duration=3,amount=25,capacity=2;
 const enabled=(params,arsenal)=>!!arsenal&&params?.get("repairLab")==="1";
 const create=()=>({selected:"sails",kits:capacity,active:null,stats:{started:0,completed:0,interrupted:0,manual:0,ended:0,workSeconds:0,restored:0,byPart:Object.fromEntries(parts.map(k=>[k,0]))}});
 function cycle(s){if(!s||s.active)return false;s.selected=parts[(parts.indexOf(s.selected)+1)%parts.length];return true;}
 function start(s,components,blocked=false){
  if(!s||blocked||s.active||s.kits<=0||!parts.includes(s.selected)||!Number.isFinite(components?.[s.selected])||components[s.selected]>=100||components[s.selected]<0)return false;
  s.active={part:s.selected,elapsed:0};s.stats.started++;return true;
 }
 function cancel(s,reason="manual"){
  if(!s?.active)return false;
  s.active=null;
  if(reason==="damage")s.stats.interrupted++;else if(reason==="end")s.stats.ended++;else s.stats.manual++;
  return true;
 }
 function tick(s,components,dt,blocked=false){
  if(!s?.active||blocked||!Number.isFinite(dt)||dt<=0)return null;
  const a=s.active;
  const target=a.assisted===true?duration/2:duration;
  const step=Math.min(dt,.05,Math.max(0,target-a.elapsed));a.elapsed+=step;s.stats.workSeconds+=step;
  if(a.elapsed<target-1e-9)return null;
  const before=components?.[a.part];
  if(!Number.isFinite(before)||before<0||before>=100||s.kits<=0){cancel(s,"end");return null;}
  const restored=Math.min(amount,100-before);
  components[a.part]=before+restored;s.kits--;s.stats.completed++;s.stats.restored+=restored;s.stats.byPart[a.part]+=restored;
  s.active=null;return {part:a.part,restored,remaining:s.kits};
 }
 function report(s){return {selected:s.selected,kits:s.kits,active:s.active?{...s.active}:null,stats:{...s.stats,byPart:{...s.stats.byPart}}};}
 return Object.freeze({parts,duration,amount,capacity,enabled,create,cycle,start,cancel,tick,report});
})();
if(typeof module!=='undefined')module.exports=SEA_REPAIR;
