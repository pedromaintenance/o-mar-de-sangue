/* v152 — settlement bridge, RAM only. */
const SEA_GRAND_EXPEDITION=(function expeditionBridge(b,p){
 const C=b.crew;
 // Do not spread this state: captain.hull closes over the original root.
 function create(){const s=b.create();s.expedition={pending:null,history:[]};return s;}
 function quote(s,id){if(s.crew.phase!=="port"||s.crew.society.closed)return {ok:false,reason:"Prepare uma nova viagem no porto"};return b.quote(s,id);}
 function issue(s,id,token,share,officers){if(!quote(s,id).ok)return null;const t={token,voyage:s.crew.society.voyage,hull:s.crew.hull,components:{...s.crew.components},share,officers};if(!p.valid(t)||!b.issue(s,id,token))return null;s.expedition.pending=p.snapshot(t);return p.snapshot(t);}
 function url(s){return s.expedition.pending?p.url(b.url(s.live.pending),s.expedition.pending):null;}
 function apply(s,r,mode){const t=s.expedition.pending;if(!t||!["full","half","none"].includes(mode)||!p.check(t,r)||s.crew.phase!=="port"||s.crew.society.closed||s.crew.society.voyage!==t.voyage)return null;
 const row=b.apply(s,r);if(!row)return null;
 const c=s.crew,z=r.expedition;C.choosePlan(c,"balanced");C.charter(c,t.share);for(const id of [...c.officers])C.select(c,id);for(const id of t.officers)C.select(c,id);C.launch(c);
 c.hull=z.hull;c.components=Object.fromEntries(p.parts.map(k=>[k,z.components[k]]));c.kits=z.kits;c.ammo={chain:z.ammo.chain,scatter:z.ammo.scatter};c.orders=z.orders;c.crew.gross=z.recovered;c.crew.encounter=true;C.finish(c);const settled=C.settle(c,mode);
 const e={...row,voyage:t.voyage,hull:c.hull,rawLoot:z.loot,recovered:settled.recovered,paid:settled.paid,arrears:settled.arrears,orders:c.orders};s.expedition.history.push(e);s.expedition.pending=null;return {...e};}
 function cancel(s){const row=b.cancelEncounter(s);if(row)s.expedition.pending=null;return row;}
 // Exclude abstract voyage mutations while a physical ticket is pending.
 const guard=key=>(s,...args)=>s.expedition.pending?false:b[key](s,...args);
 return Object.freeze({...b,create,quote,issue,url,apply,cancelEncounter:cancel,prepare:guard("prepare"),launch:guard("launch"),next:guard("next"),transfer:guard("transfer"),repay:guard("repay")});
})(typeof module!=='undefined'?require('./live.js'):SEA_LIVE_WORLD,typeof module!=='undefined'?require('../../SeaExpedition.js'):SEA_EXPEDITION);
if(typeof module!=='undefined')module.exports=SEA_GRAND_EXPEDITION;
