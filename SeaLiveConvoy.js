/* v151 — tagged convoy encounter protocol; no save or network. */
const SEA_LIVE_CONVOY=(function protocol(){
 const valid=t=>!!t&&typeof t.token==="string"&&/^[a-f0-9]{32}$/.test(t.token)&&typeof t.convoyId==="string"&&/^C[1-4]-(pd|pr|rd|rr|ra|ea)$/.test(t.convoyId)&&Number.isSafeInteger(t.amount)&&t.amount>=1&&t.amount<=4;
 function parse(p,s){if(!p||p.get("liveConvoy")!=="1"||s?.mode!=="sandbox"||s.contractId||!s.prizeLab||!s.repairLab||!s.arsenal||!s.navalDamage)return null;const t={token:p.get("convoyToken"),convoyId:p.get("convoyId"),amount:Number(p.get("convoyAmount"))};return valid(t)?t:null;}
 function start(s,t){if(!valid(t)||s.liveConvoy)return null;const x={...t,targetId:null,outcome:"unavailable"};s.liveConvoy=x;const e=s.spawnEnemy("corsario",520,{strictSpawn:true});if(!e?.navalDamage)return x;e.liveConvoyToken=t.token;e.reward=0;e.neutral=false;e.forcedHostile=true;e.label?.setText("COMBOIO "+t.convoyId+" · "+t.amount+" SUPRIMENTOS");x.targetId=e.id;x.outcome="pending";return x;}
 function matches(s,e){return !!s.liveConvoy&&s.liveConvoy.targetId===e?.id&&e.liveConvoyToken===s.liveConvoy.token;}
 function record(s,e,outcome){if(!matches(s,e)||s.liveConvoy.outcome!=="pending"||!["captured","sunk"].includes(outcome))return false;s.liveConvoy.outcome=outcome;return true;}
 function report(s){const t=s.liveConvoy;if(!t)return null;return {token:t.token,convoyId:t.convoyId,amount:t.amount,outcome:t.outcome==="pending"?"withdrawn":t.outcome};}
 function url(t){if(!valid(t))return null;return "../../index.html?economyLab=current&economyVisual=legacy&economyStage=10&damageLab=1&arsenalLab=1&repairLab=1&prizeLab=1&officerLab=1&officers=helm,gunner&liveConvoy=1&convoyToken="+t.token+"&convoyId="+t.convoyId+"&convoyAmount="+t.amount;}
 return Object.freeze({valid,parse,start,matches,record,report,url});
})();
if(typeof module!=='undefined')module.exports=SEA_LIVE_CONVOY;
