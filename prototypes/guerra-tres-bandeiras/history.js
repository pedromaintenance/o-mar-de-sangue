/* v145 — material history and local responses, isolated RAM prototype. */
const SEA_HISTORY=(function historyModule(m){
 const titles=Object.freeze({shortage:"Primeiros sinais de escassez",crisis:"Crise de abastecimento",recovery:"Abastecimento restabelecido",authority:"Mudança de autoridade",blockade:"Rota bloqueada",reopened:"Fim do bloqueio",capture:"Carga confiscada",detention:"Carga retida",relief:"Mutirão comunitário",negotiation:"Negociação com a autoridade"});
 const names=Object.freeze({relief:"Financiar mutirão",negotiation:"Negociar acesso"});
 const clamp=v=>Math.max(0,Math.min(100,v));
 function create(){const s=m.create();return {...s,chronicle:{events:[],regions:Object.fromEntries(m.nodes.map(n=>[n.id,{authority:m.control(s.nodes[n.id]),streak:0,shortage:0,unmet:0}])),routes:Object.fromEntries(m.routes.map(r=>[r.id,m.routeStatus(s,r.id).state])),aidPaid:0,diplomacyPaid:0,aidByNode:Object.fromEntries(m.nodes.map(n=>[n.id,0])),extraProduction:0,pending:null,responses:[]}};}
 function event(s,kind,subject,detail,round=s.round){const e={id:round+":"+kind+":"+subject,round,kind,subject,...detail};if(s.chronicle.events.some(x=>x.id===e.id))return false;s.chronicle.events.push(e);return true;}
 function responseQuote(s,kind){
  const c=s.captain,h=s.chronicle,id=c.location,node=h.regions[id],authority=m.control(s.nodes[id]);
  if(!Object.hasOwn(names,kind))return {ok:false,reason:"Resposta desconhecida"};
  const cost=kind==="relief"?4:2;
  const reason=!m.canCaptain(s)?"Ação pessoal indisponível":!node.shortage?"Não há escassez registrada aqui":kind==="negotiation"&&!authority?"Não há autoridade definida":kind==="negotiation"&&c.alignment[authority]>=100?"Relação já no limite":c.gold<cost?"Ouro insuficiente":"";
  return {kind,id,authority,cost,production:kind==="relief"?2:0,gain:kind==="negotiation"&&authority?Math.min(5,100-c.alignment[authority]):0,ok:!reason,reason};
 }
 function respond(s,kind){
  const q=responseQuote(s,kind);if(!q.ok)return null;
  const c=s.captain,h=s.chronicle;c.gold-=q.cost;c.acted=true;c.locked=true;
  if(kind==="relief"){h.aidPaid+=q.cost;h.aidByNode[q.id]+=q.cost;h.pending={node:q.id,amount:q.production};}
  else{h.diplomacyPaid+=q.cost;c.alignment[q.authority]=clamp(c.alignment[q.authority]+q.gain);}
  const r={round:s.round+1,kind,node:q.id,authority:q.authority,cost:q.cost,production:q.production,gain:q.gain};h.responses.push({...r});event(s,kind,q.id,{...r},s.round+1);return r;
 }
 function dispatch(s){
  if(s.phase!=="planning"||s.ended||s.round>=m.maxRounds)return null;
  const h=s.chronicle;
  if(h.pending){const p=h.pending;s.nodes[p.node].stock+=p.amount;s.totals.produced+=p.amount;h.extraProduction+=p.amount;h.pending=null;}
  return m.dispatch(s);
 }
 function resolve(s){
  const e=m.resolve(s);if(!e)return null;
  const h=s.chronicle;
  for(const r of e.regions){
   const old=h.regions[r.id],prev=old.authority,streak=r.shortage?old.streak+1:0;
   if(r.shortage&&streak===1)event(s,"shortage",r.id,{amount:r.shortage});
   if(streak===2)event(s,"crisis",r.id,{amount:r.shortage,streak});
   if(!r.shortage&&old.streak>0)event(s,"recovery",r.id,{previousStreak:old.streak});
   if(prev!==r.after)event(s,"authority",r.id,{from:prev,to:r.after});
   h.regions[r.id]={authority:r.after,streak,shortage:r.shortage,unmet:old.unmet+r.shortage};
  }
  for(const r of e.shipments){
   if(r.state==="blocked"&&h.routes[r.id]!=="blocked")event(s,"blockade",r.id,{from:r.from,to:r.to});
   if(r.state!=="blocked"&&h.routes[r.id]==="blocked")event(s,"reopened",r.id,{from:r.from,to:r.to});
   h.routes[r.id]=r.state;
   if(r.captured)event(s,"capture",r.id,{amount:r.captured,from:r.from,to:r.to,convoyId:r.convoyId});
   if(r.detained)event(s,"detention",r.id,{amount:r.detained,from:r.from,to:r.to,convoyId:r.convoyId});
  }
  return e;
 }
 function advance(s){return s.phase==="planning"?dispatch(s):resolve(s);}
 function summary(s){const h=s.chronicle;return {round:s.round,ended:s.ended,regions:Object.fromEntries(Object.entries(h.regions).map(([k,v])=>[k,{...v}])),events:h.events.map(e=>({...e})),responses:h.responses.map(r=>({...r})),unmet:s.totals.unmet,aidPaid:h.aidPaid,diplomacyPaid:h.diplomacyPaid,extraProduction:h.extraProduction};}
 return Object.freeze({...m,titles,responseNames:names,create,responseQuote,respond,dispatch,resolve,advance,summary});
})(typeof module!=='undefined'?require('./convoys.js'):SEA_CONVOYS);
if(typeof module!=='undefined')module.exports=SEA_HISTORY;
