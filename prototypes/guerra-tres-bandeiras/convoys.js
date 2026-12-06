/* v144 — staged convoy logistics, isolated prototype. */
const SEA_CONVOYS=(function convoyModule(m){
 const clamp=v=>Math.max(0,Math.min(100,v));
 function create(){return {...m.create(),phase:"planning",convoys:[],manifest:null,convoyStats:{loaded:0,delivered:0,returned:0,captured:0,protected:0,detained:0}};}
 const planning=s=>s.phase==="planning"&&!s.ended;
 const canAct=s=>planning(s)&&m.canAct(s),canCaptain=s=>planning(s)&&m.canCaptain(s);
 function chooseProfile(s,id){return planning(s)&&m.chooseProfile(s,id);}
 function support(s,id,f){return canAct(s)&&m.support(s,id,f);}
 function escort(s,id){return canAct(s)&&m.escort(s,id);}
 function travelQuote(s,id){const q=m.travelQuote(s,id);return q&&!planning(s)?{...q,ok:false,reason:"Aguarde a resolução dos comboios"}:q;}
 function travel(s,id){return canCaptain(s)?m.travel(s,id):null;}
 function refugeQuote(s){const q=m.refugeQuote(s);return !planning(s)?{...q,ok:false,reason:"Aguarde a resolução dos comboios"}:q;}
 function refuge(s){return canCaptain(s)?m.refuge(s):null;}
 function dispatch(s){
  if(!planning(s)||s.round>=m.maxRounds)return null;
  s.phase="transit";s.captain.locked=true;
  for(const n of m.nodes){s.nodes[n.id].stock+=n.production;s.totals.produced+=n.production;}
  const surplus=Object.fromEntries(m.nodes.map(n=>[n.id,Math.max(0,s.nodes[n.id].stock-n.demand)])),needs=Object.fromEntries(m.nodes.map(n=>[n.id,Math.max(0,n.demand-s.nodes[n.id].stock)]));
  const routes=m.routes.map(r=>({...m.routeStatus(s,r.id),amount:0}));
  const order=routes.slice(s.round%routes.length).concat(routes.slice(0,s.round%routes.length));
  let progress=true;
  while(progress){progress=false;for(const r of order){if(r.amount>=r.capacity||surplus[r.from]<=0||needs[r.to]<=0)continue;r.amount++;surplus[r.from]--;needs[r.to]--;progress=true;}}
  s.manifest=routes;
  s.convoys=routes.filter(r=>r.amount>0).map(r=>{s.nodes[r.from].stock-=r.amount;s.convoyStats.loaded+=r.amount;return {...r,convoyId:"C"+(s.round+1)+"-"+r.id,protected:r.escorted===true,decision:null};});
  return m.report(s.convoys);
 }
 function actionQuote(s,id,kind){
  const c=s.convoys.find(x=>x.convoyId===id);
  if(!c||!["protect","capture"].includes(kind))return {ok:false,reason:"Comboio ou ação inválida"};
  const captain=s.captain,local=captain.location===c.from;
  const reason=s.phase!=="transit"||s.ended?"Não está em trânsito":captain.acted?"Ação pessoal já utilizada":!local?"Capitão deve estar na origem":c.decision||c.protected?"Comboio já protegido ou decidido":c.state!=="disputed"?"Comboio não exposto":kind==="protect"&&s.nodes[c.from].stock<2?"Suprimentos insuficientes":"";
  return {ok:!reason,reason,cost:kind==="protect"?2:0,amount:c.amount};
 }
 function intervene(s,id,kind){
  const q=actionQuote(s,id,kind);if(!q.ok)return null;
  const c=s.convoys.find(x=>x.convoyId===id),captain=s.captain;captain.acted=true;c.decision=kind;
  if(kind==="protect"){s.nodes[c.from].stock-=2;s.totals.spent+=2;c.protected=true;s.convoyStats.protected++;}
  else if(c.toControl)captain.alignment[c.toControl]=clamp(captain.alignment[c.toControl]-10);
  const row={round:s.round+1,kind:"convoy-"+kind,convoyId:id,from:c.from,to:c.to,amount:c.amount,cost:q.cost};captain.history.push({...row});return row;
 }
 function resolve(s){
  if(s.phase!=="transit"||s.ended||!s.manifest)return null;
  const entry={round:s.round+1,action:s.action?{...s.action}:null,shipments:[],regions:[]};
  for(const r of s.manifest){
   const c=s.convoys.find(x=>x.id===r.id),captured=c?.decision==="capture"?r.amount:0,detained=!captured&&c?.state==="disputed"&&!c.protected?Math.min(1,r.amount):0,returned=captured+detained,delivered=r.amount-returned;
   s.nodes[r.from].stock+=returned;s.nodes[r.to].stock+=delivered;s.totals.moved+=delivered;s.convoyStats.delivered+=delivered;s.convoyStats.returned+=returned;s.convoyStats.captured+=captured;s.convoyStats.detained+=detained;
   entry.shipments.push({...r,loaded:r.amount,amount:delivered,returned,captured,detained,protected:!!c?.protected,convoyId:c?.convoyId||null});
  }
  for(const n of m.nodes){const v=s.nodes[n.id],before=m.control(v),consumed=Math.min(v.stock,n.demand),shortage=n.demand-consumed;v.stock-=consumed;v.shortage=shortage;s.totals.consumed+=consumed;s.totals.unmet+=shortage;if(shortage&&before)v.power[before]=clamp(v.power[before]-5);entry.regions.push({id:n.id,consumed,shortage,stock:v.stock,before,after:m.control(v),power:{...v.power}});}
  s.round++;s.action=null;s.captain.acted=false;s.ended=s.round>=m.maxRounds;s.phase=s.ended?"ended":"planning";s.convoys=[];s.manifest=null;s.history.push(entry);return m.report(entry);
 }
 function advance(s){return s.phase==="planning"?dispatch(s):resolve(s);}
 return Object.freeze({...m,create,canAct,canCaptain,chooseProfile,support,escort,travelQuote,travel,refugeQuote,refuge,dispatch,actionQuote,intervene,resolve,advance});
})(typeof module!=='undefined'?require('./borders.js'):SEA_BORDERS);
if(typeof module!=='undefined')module.exports=SEA_CONVOYS;
