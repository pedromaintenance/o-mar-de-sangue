/* v139 — material interests prototype, composed with v138; no game runtime. */
const SEA_CREW_INTERESTS=(function interestsModule(m){
 const choices=Object.freeze({salvage:Object.freeze({name:"Recuperar toda a carga",gold:100,fatigue:20,safety:-10,solidarity:0}),rescue:Object.freeze({name:"Priorizar o resgate",gold:40,fatigue:15,safety:-5,solidarity:12}),withdraw:Object.freeze({name:"Abandonar o destroço",gold:0,fatigue:0,safety:8,solidarity:-5})});
 const shares=Object.freeze([30,50]), clamp=(n)=>Math.max(0,Math.min(100,n));
 function create(){return Object.assign(m.create(),{crew:{fatigue:0,confidence:65,safety:65,solidarity:50,rests:2,share:30,gross:0,encounter:false,settlement:null,watch:0,history:[],stats:{rested:0,refused:0}}});}
 function record(s,event,detail){s.crew.history.push({event,...detail});}
 function work(s,amount){s.crew.fatigue=clamp(s.crew.fatigue+amount);}
 function charter(s,share){if(s.phase!=="port"||!shares.includes(share))return false;s.crew.share=share;return true;}
 function reason(s){if(s.crew.fatigue>=80)return "Tripulação exausta";if(s.crew.confidence<=25)return "Confiança insuficiente";return "";}
 function ready(s,id){return m.ready(s,id)&&!reason(s);}
 function authorize(s,id){if(!m.ready(s,id))return false;const why=reason(s);if(!why)return true;s.crew.stats.refused++;s.last=why+" · ordem extraordinária indisponível.";record(s,"refusal",{officer:id,reason:why});return false;}
 function helm(s,dir){if(![-1,1].includes(dir)||s.components.rudder<=0||!authorize(s,"helm"))return false;const ok=m.helm(s,dir);if(ok)work(s,12);return ok;}
 function arm(s){if(s.battery<=1||!authorize(s,"gunner"))return false;return m.arm(s);}
 function shoot(s,ammo,side){const r=m.shoot(s,ammo,side);if(r)work(s,r.selective?10:8);return r;}
 function repair(s,part,assisted=false){if(assisted&&(!m.parts.includes(part)||s.components[part]>=100||s.kits<=0||!authorize(s,"carpenter")))return false;return m.repair(s,part,assisted);}
 function tick(s,dt){const a=s.active;const ok=m.tick(s,dt);if(ok&&a?.kind==="repair"&&!s.active)work(s,a.assisted?18:12);return ok;}
 function recon(s){if(!authorize(s,"navigator"))return false;const ok=m.recon(s);if(ok)work(s,6);return ok;}
 function impact(s,amount){const ok=m.impact(s,amount);if(ok){work(s,10);s.crew.safety=clamp(s.crew.safety-5);if(s.active?.kind==="selective"&&reason(s)){m.cancel(s);record(s,"cancel",{task:"selective",reason:reason(s)});}if(s.hull===0)settle(s,"full");}return ok;}
 function rest(s){const c=s.crew;if(s.phase!=="sea"||s.active||c.rests<=0||c.fatigue<20)return false;c.rests--;c.watch++;c.stats.rested++;c.fatigue=clamp(c.fatigue-30);c.confidence=clamp(c.confidence+5);c.safety=clamp(c.safety+3);record(s,"rest",{watch:c.watch});s.last="Uma janela segura consumida. A tripulação descansou.";return true;}
 function encounter(s,id){const c=s.crew;if(s.phase!=="sea"||s.active||c.encounter||!Object.hasOwn(choices,id))return false;const e=choices[id];c.encounter=true;c.gross+=e.gold;work(s,e.fatigue);c.safety=clamp(c.safety+e.safety);c.solidarity=clamp(c.solidarity+e.solidarity);record(s,"encounter",{choice:id,gold:e.gold,fatigue:e.fatigue,safety:e.safety,solidarity:e.solidarity});s.last=e.name+" · decisão registrada.";return true;}
 function preview(s,mode){if(!["full","half","none"].includes(mode))return null;const c=s.crew,recovered=s.hull>0?c.gross:0,owed=Math.floor(recovered*c.share/100),paid=mode==="full"?owed:mode==="half"?Math.floor(owed/2):0;return {mode,gross:c.gross,lost:c.gross-recovered,recovered,share:c.share,owed,paid,arrears:owed-paid,captain:recovered-paid,confidenceDelta:owed===0?0:paid===owed?10:paid>0?-15:-30};}
 function settle(s,mode){const c=s.crew;if(s.phase!=="ended"||c.settlement)return null;const row=preview(s,mode);if(!row)return null;const before=c.confidence;c.confidence=clamp(c.confidence+row.confidenceDelta);row.appliedConfidence=c.confidence-before;c.settlement=row;record(s,"settlement",{...row});s.last=row.lost?"O naufrágio consumiu a carga; não houve saque recuperado.":row.arrears?"Partilha descumprida: dívida com a tripulação registrada.":"Partilha encerrada.";return {...row};}
 function finish(s){return m.finish(s);}
 return Object.freeze({...m,choices,shares,create,charter,reason,ready,helm,arm,shoot,repair,tick,recon,impact,rest,encounter,preview,settle,finish});
})(typeof module!=='undefined'?require('./model.js'):SEA_CREW);
if(typeof module!=='undefined')module.exports=SEA_CREW_INTERESTS;
