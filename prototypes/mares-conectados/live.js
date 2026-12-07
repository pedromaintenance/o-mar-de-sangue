/* v151 — territorial encounter handoff; RAM only. */
const SEA_LIVE_WORLD=(function encounterBridge(b,p){
 // Preserve the root captured by the shared hull accessor in deck.create().
 function create(){const s=b.create();s.live={pending:null,history:[],lost:0};return s;}
 function quote(s,id){return s.live.pending?{ok:false,reason:"Encontro pendente"}:s.crew.hull<=0||s.crew.phase==="sea"?{ok:false,reason:"Embarcação indisponível"}:b.world.actionQuote(s.world,id,"capture");}
 function issue(s,id,token){const q=quote(s,id),t={token,convoyId:id,amount:q.amount};if(!q.ok||!p.valid(t)||s.live.history.some(x=>x.token===token))return null;s.live.pending={...t};return {...t};}
 function political(s,kind,...args){if(s.live.pending||kind==="intervene"&&args[1]==="capture")return false;return b.political(s,kind,...args);}
 function apply(s,r){const t=s.live.pending;if(!t||!r||r.campaignCredit!==0||r.mode!=="sandbox"||r.contractId!==null||r.liveConvoyBuild!=="v151")return null;const x=r.liveConvoy;if(!p.valid(x)||x.token!==t.token||x.convoyId!==t.convoyId||x.amount!==t.amount||!["captured","sunk","withdrawn","unavailable"].includes(x.outcome))return null;
 const w=s.world,q=b.world.actionQuote(w,t.convoyId,"capture");if(!q.ok||q.amount!==t.amount||s.crew.hull<=0)return null;const c=w.convoys.find(c=>c.convoyId===t.convoyId);
 if(x.outcome==="captured"){if(!b.political(s,"intervene",t.convoyId,"capture"))return null;}
 else {const manifest=x.outcome==="sunk"?w.manifest?.find(r=>r.id===c.id):null;if(x.outcome==="sunk"&&(!manifest||manifest.amount!==t.amount))return null;w.captain.acted=true;w.captain.locked=true;if(manifest){s.live.lost+=t.amount;c.amount=0;manifest.amount=0;}}
 const row={...t,outcome:x.outcome,round:w.round+1,lost:x.outcome==="sunk"?t.amount:0};s.live.history.push(row);s.live.pending=null;return {...row};}
 function cancelEncounter(s){const t=s.live.pending;if(!t)return null;return apply(s,{campaignCredit:0,mode:"sandbox",contractId:null,liveConvoyBuild:"v151",liveConvoy:{...t,outcome:"withdrawn"}});}
 function ledger(s){const l=b.ledger(s),w=s.world,transit=w.convoys.reduce((a,c)=>a+c.amount,0);return {...l,lost:s.live.lost,suppliesBalanced:w.totals.initial+w.totals.produced===Object.values(w.nodes).reduce((a,c)=>a+c.stock,0)+transit+w.totals.spent+w.totals.consumed+s.live.lost,cargoBalanced:w.convoyStats.loaded===w.convoyStats.delivered+w.convoyStats.returned+transit+s.live.lost};}
 return Object.freeze({...b,create,quote,issue,political,apply,cancelEncounter,ledger,url:p.url});
})(typeof module!=='undefined'?require('./deck.js'):SEA_SINGLE_DECK,typeof module!=='undefined'?require('../../SeaLiveConvoy.js'):SEA_LIVE_CONVOY);
if(typeof module!=='undefined')module.exports=SEA_LIVE_WORLD;
