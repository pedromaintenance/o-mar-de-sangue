/* Cycle 164 — integrated narrative session; independent model clocks. */
const SEA_REMEMBER=(function remember(W,E,V,N,M,T){
 const copy=x=>JSON.parse(JSON.stringify(x));
 const names=Object.freeze({territory:"Crônica territorial",dialogue:"Vozes do Cais",nightmare:"Pesadelos da Maré",crew:"Memórias de Sangue"});
 const crewActions=Object.freeze(["select","charter","choosePlan","launch","helm","arm","shoot","repair","tick","cancel","impact","recon","rest","encounter","finish","settle","repay","next"]);
 function create(){return {world:W.create(),dialogue:V.create(),nightmares:N.create(),crew:M.create(),node:"porto",timeline:[],nextSeq:1};}
 function add(s,source,kind,detail,link=null){const row={seq:s.nextSeq++,source,kind,observedRound:s.world.round,voyage:s.crew.ship.society.voyage,detail:copy(detail),territoryEventId:link};s.timeline.push(row);}
 function captureTerritory(s,old){for(const raw of s.world.chronicle.events.slice(old)){const fact=E.narrate(raw);if(fact)add(s,"territory",fact.kind,fact,fact.id);}}
 function territory(s,action,...args){
  if(N.current(s.nightmares)||!["advance","support","escort","respond","travel","chooseProfile","refuge"].includes(action))return null;
  const old=s.world.chronicle.events.length,r=W[action](s.world,...args);captureTerritory(s,old);return r;
 }
 function selectNode(s,id){if(N.current(s.nightmares)||!W.nodes.some(n=>n.id===id))return false;s.node=id;return true;}
 function talk(s,id,topic,approach,eventId=null){if(N.current(s.nightmares))return null;const row=V.talk(s.dialogue,s.world,s.node,id,topic,approach,eventId);if(row)add(s,"dialogue",row.kind,row,row.evidence?.id??null);return row;}
 function enter(s,id){return N.enter(s.nightmares,s.world,s.node,id);}
 function investigate(s,kind){return N.investigate(s.nightmares,kind);}
 function leave(s){const row=N.leave(s.nightmares);if(row)add(s,"nightmare","withdrawn",row,row.evidence?.id??null);return row;}
 function crew(s,action,...args){
  if(N.current(s.nightmares)||!crewActions.includes(action))return null;
  const old=s.crew.journal.length,result=M.act(s.crew,action,...args);
  // Refused orders can legitimately produce a journal entry; read the journal, not truthiness.
  for(const row of M.journal(s.crew).slice(old))add(s,"crew",row.kind,row);
  if(action==="next"&&result)add(s,"crew","new-voyage",{voyage:s.crew.ship.society.voyage,debt:s.crew.ship.society.debt});
  return result;
 }
 function archive(s,source="all"){if(source!=="all"&&!Object.hasOwn(names,source))return null;return copy(s.timeline.filter(row=>source==="all"||row.source===source));}
 function trace(s,eventId){const event=s.world.chronicle.events.find(x=>x.id===eventId),bundle=event?T.issue(event):null;if(!bundle)return null;
  return {fact:bundle.fact,publications:bundle.publications,related:archive(s).filter(x=>x.territoryEventId===eventId&&x.source!=="territory")};
 }
 function view(s){return {region:E.read(s.world,s.node),npcs:V.list(s.node).map(n=>V.view(s.dialogue,n.id)),occurrences:N.list(s.nightmares,s.world,s.node),active:N.current(s.nightmares),publications:T.read(s.world,s.node),crewJournal:M.journal(s.crew),timeline:archive(s)};}
 return Object.freeze({create,selectNode,territory,talk,enter,investigate,leave,crew,archive,trace,view,names});
})(typeof module!=="undefined"?require("../guerra-tres-bandeiras/history.js"):SEA_HISTORY,typeof module!=="undefined"?require("./echoes.js"):SEA_ECHOES,typeof module!=="undefined"?require("./voices.js"):SEA_VOICES,typeof module!=="undefined"?require("./nightmares.js"):SEA_NIGHTMARES,typeof module!=="undefined"?require("./memories.js"):SEA_MEMORIES,typeof module!=="undefined"?require("./truths.js"):SEA_TRUTHS);
if(typeof module!=="undefined")module.exports=SEA_REMEMBER;
