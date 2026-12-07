/* v148 — explicit funding bridge, no campaign I/O. */
const SEA_CONNECTED=(function bridge(C,W){
 function create(){return {crew:C.create(),world:W.create(),funding:{total:0,entries:[]}};}
 const port=s=>s.world.phase==="planning"&&!s.world.ended;
 function prepare(s,plan,share,officers){if(!port(s)||s.crew.phase!=="port"||!C.planIds.includes(plan)||!C.shares.includes(share)||!Array.isArray(officers)||officers.length!==2||new Set(officers).size!==2||!officers.every(x=>C.ids.includes(x)))return false;C.choosePlan(s.crew,plan);C.charter(s.crew,share);for(const id of [...s.crew.officers])C.select(s.crew,id);for(const id of officers)C.select(s.crew,id);return true;}
 function launch(s){return port(s)&&C.launch(s.crew);}
 function encounter(s,id){return port(s)&&C.encounter(s.crew,id);}
 function impact(s,amount){return port(s)&&C.impact(s.crew,amount);}
 function settle(s,mode){if(!port(s)||!["full","half","none"].includes(mode)||s.crew.phase!=="sea"||s.crew.active)return null;C.finish(s.crew);return C.settle(s.crew,mode);}
 function transferQuote(s,amount){const c=s.crew,reason=!port(s)?"Planejamento territorial indisponível":c.phase!=="ended"||!c.society.closed?"Liquidação ainda não encerrada":c.hull<=0?"Embarcação perdida":s.funding.entries.some(e=>e.voyage===c.society.voyage)?"Transferência desta viagem já efetuada":!Number.isSafeInteger(amount)||amount<=0?"Valor inválido":amount>c.society.treasury?"Tesouro insuficiente":"";return {ok:!reason,reason,amount,available:c.society.treasury};}
 function transfer(s,amount){const q=transferQuote(s,amount);if(!q.ok)return null;s.crew.society.treasury-=amount;s.world.captain.gold+=amount;s.funding.total+=amount;const e={voyage:s.crew.society.voyage,round:s.world.round+1,amount};s.funding.entries.push({...e});return e;}
 function next(s){if(!port(s))return false;const c=C.next(s.crew);if(!c)return false;s.crew=c;return true;}
 function repay(s,mode){return port(s)?C.repay(s.crew,mode):null;}
 function political(s,kind,...args){if(s.crew.phase==="sea"||s.world.ended||!["chooseProfile","travel","refuge","support","escort","respond","intervene","advance"].includes(kind))return false;return W[kind](s.world,...args);}
 function ledger(s){const c=s.crew.society,w=s.world,h=w.chronicle,f=s.funding;const tolls=Object.values(w.captain.tolls).reduce((a,b)=>a+b,0);return {crewRecovered:c.totalRecovered,crewTreasury:c.treasury,crewShares:c.totalSharePaid,crewRepaid:c.paidDebt,crewDebt:c.debt,transferred:f.total,politicalGold:w.captain.gold,tolls,aid:h.aidPaid,diplomacy:h.diplomacyPaid,crewBalanced:c.totalRecovered===c.treasury+c.totalSharePaid+c.paidDebt+f.total,politicalBalanced:24+f.total===w.captain.gold+tolls+h.aidPaid+h.diplomacyPaid,globalBalanced:24+c.totalRecovered===c.treasury+c.totalSharePaid+c.paidDebt+w.captain.gold+tolls+h.aidPaid+h.diplomacyPaid,debtBalanced:c.history.reduce((a,b)=>a+b.arrears,0)===c.debt+c.paidDebt,suppliesBalanced:w.totals.initial+w.totals.produced===Object.values(w.nodes).reduce((a,b)=>a+b.stock,0)+w.convoys.reduce((a,b)=>a+b.amount,0)+w.totals.spent+w.totals.consumed};}
 return Object.freeze({create,prepare,launch,encounter,impact,settle,transferQuote,transfer,next,repay,political,ledger,crew:C,world:W});
})(typeof module!=='undefined'?require('../homens-do-conves/society.js'):SEA_CREW_SOCIETY,typeof module!=='undefined'?require('../guerra-tres-bandeiras/history.js'):SEA_HISTORY);
if(typeof module!=='undefined')module.exports=SEA_CONNECTED;
