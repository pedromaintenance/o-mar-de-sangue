/* v143 — isolated captain access, no campaign I/O. */
const SEA_BORDERS=(function bordersModule(m){
 const profileIds=Object.freeze(["independent","trusted",...m.factions]);
 const profiles=Object.freeze(Object.fromEntries(profileIds.map(id=>[id,Object.freeze({name:id==="independent"?"Sem bandeira":id==="trusted"?"Independente reconhecido":"Juramentado · "+m.names[id],allegiance:m.factions.includes(id)?id:null,alignment:Object.freeze(Object.fromEntries(m.factions.map(f=>[f,id==="independent"?30:id==="trusted"?50:id===f?65:10])))})])));
 function create(){return {...m.create(),captain:{profile:"independent",allegiance:null,alignment:{...profiles.independent.alignment},location:"porto",gold:24,hull:60,acted:false,locked:false,history:[],tolls:Object.fromEntries(m.factions.map(f=>[f,0]))}};}
 function chooseProfile(s,id){if(!profileIds.includes(id)||s.captain.locked||s.ended||s.round!==0||s.action)return false;const p=profiles[id];Object.assign(s.captain,{profile:id,allegiance:p.allegiance,alignment:{...p.alignment}});return true;}
 function canCaptain(s){return !s.ended&&s.round<m.maxRounds&&!s.captain.acted;}
 function portQuote(s,id){
  if(!m.nodes.some(n=>n.id===id))return null;
  const f=m.control(s.nodes[id]),c=s.captain,score=f?c.alignment[f]:null;
  const sworn=!!f&&c.allegiance===f,allowed=!f||sworn||score>=20;
  const toll=!allowed||!f||sworn?0:score>=40?2:6;
  const refuge=allowed&&(!f||sworn||score>=40);
  return {id,authority:f,score,sworn,allowed,toll,refuge,status:!allowed?"denied":sworn?"sworn":!f?"open":score>=40?"trusted":"taxed"};
 }
 function travelQuote(s,id){
  const r=m.routes.find(r=>r.id===id);if(!r)return null;
  const from=s.captain.location,to=r.from===from?r.to:r.to===from?r.from:null;
  if(!to)return {id,from,to:null,ok:false,reason:"Rota não incidente",toll:0};
  const route=m.routeStatus(s,id),port=portQuote(s,to);
  const reason=!canCaptain(s)?"Ação do capitão indisponível":route.capacity===0?"Bloqueio marítimo":!port.allowed?"Entrada recusada":s.captain.gold<port.toll?"Ouro insuficiente":"";
  return {id,from,to,ok:!reason,reason,route:route.state,capacity:route.capacity,toll:port.toll,authority:port.authority,portStatus:port.status};
 }
 function travel(s,id){
  const q=travelQuote(s,id);if(!q?.ok)return null;
  const c=s.captain;c.gold-=q.toll;if(q.authority)c.tolls[q.authority]+=q.toll;c.location=q.to;c.acted=true;c.locked=true;
  const row={round:s.round+1,kind:"travel",...q};c.history.push({...row});return row;
 }
 function refugeQuote(s){
  const id=s.captain.location,p=portQuote(s,id),v=s.nodes[id];
  const reason=!canCaptain(s)?"Ação do capitão indisponível":!p?.refuge?"Sem direito de refúgio":s.captain.hull>=100?"Casco íntegro":v.stock<2?"Suprimentos insuficientes":"";
  return {id,ok:!reason,reason,cost:2,heal:Math.min(20,100-s.captain.hull)};
 }
 function refuge(s){const q=refugeQuote(s);if(!q.ok)return null;const c=s.captain;s.nodes[q.id].stock-=q.cost;s.totals.spent+=q.cost;c.hull+=q.heal;c.acted=true;c.locked=true;const row={round:s.round+1,kind:"refuge",...q};c.history.push({...row});return row;}
 function advance(s){const r=m.advance(s);if(r){s.captain.acted=false;s.captain.locked=true;}return r;}
 return Object.freeze({...m,profileIds,profiles,create,chooseProfile,canCaptain,portQuote,travelQuote,travel,refugeQuote,refuge,advance});
})(typeof module!=='undefined'?require('./model.js'):SEA_TERRITORY);
if(typeof module!=='undefined')module.exports=SEA_BORDERS;
