/* v142 territorial network, standalone; no campaign I/O. */
const SEA_TERRITORY=(function territoryModule(){
 const factions=Object.freeze(["sobreviventes","corte","culto"]),names=Object.freeze({sobreviventes:"Sobreviventes",corte:"Corte Feérica",culto:"Culto de Dagon"});
 const nodes=Object.freeze([
 ["porto","Portomonte",70,220,8,6,12,[65,30,10]],["demeter","Santuário de Deméter",260,85,5,7,8,[72,20,8]],["ruin","Ruínas da Costa Sul",260,355,3,6,6,[35,57,20]],["reef","Recifes Tabaxi",460,100,6,5,8,[35,33,22]],["altar","Altar de Dagon",465,330,2,6,7,[10,25,75]]
 ].map(([id,name,x,y,production,demand,stock,power])=>Object.freeze({id,name,x,y,production,demand,stock,power:Object.freeze(power)})));
 const routes=Object.freeze([["pd","porto","demeter",4],["pr","porto","ruin",4],["rd","reef","demeter",3],["rr","reef","ruin",3],["ra","ruin","altar",4],["ea","reef","altar",2]].map(([id,from,to,capacity])=>Object.freeze({id,from,to,capacity})));
 const maxRounds=4,clamp=v=>Math.max(0,Math.min(100,v)),safe=n=>Number.isSafeInteger(n)&&n>=0;
 function create(){return {round:0,action:null,ended:false,nodes:Object.fromEntries(nodes.map(n=>[n.id,{stock:n.stock,power:Object.fromEntries(factions.map((f,i)=>[f,n.power[i]])),shortage:0}])),history:[],totals:{initial:nodes.reduce((a,n)=>a+n.stock,0),produced:0,spent:0,consumed:0,unmet:0,moved:0}};}
 function control(n){if(!n||!factions.every(f=>safe(n.power?.[f])&&n.power[f]<=100))return null;const order=factions.slice().sort((a,b)=>n.power[b]-n.power[a]);return n.power[order[0]]>=55&&n.power[order[0]]-n.power[order[1]]>=15?order[0]:null;}
 function routeStatus(s,id){const r=routes.find(x=>x.id===id);if(!r)return null;const a=control(s.nodes[r.from]),b=control(s.nodes[r.to]),opposed=!!a&&!!b&&a!==b,blocked=opposed&&s.nodes[r.from].power[a]>=60&&s.nodes[r.to].power[b]>=60,state=blocked?"blocked":opposed?"disputed":a&&a===b?"secured":"open",base=blocked?0:opposed?Math.floor(r.capacity/2):r.capacity,escorted=s.action?.kind==="escort"&&s.action.route===id;return {id,from:r.from,to:r.to,fromControl:a,toControl:b,state,capacity:escorted?Math.min(r.capacity,base+2):base,escorted};}
 function canAct(s){return !s.ended&&!s.action&&s.round<maxRounds;}
 function support(s,node,faction){if(!canAct(s)||!nodes.some(n=>n.id===node)||!factions.includes(faction))return false;const n=s.nodes[node];if(n.stock<4||n.power[faction]>=100)return false;const old=n.power[faction];n.stock-=4;n.power[faction]=clamp(old+12);s.totals.spent+=4;s.action={kind:"support",node,faction,spent:4,gain:n.power[faction]-old};return true;}
 function escort(s,id){if(!canAct(s))return false;const r=routes.find(x=>x.id===id);if(!r)return false;const q=routeStatus(s,id);if(q.capacity>=r.capacity||s.nodes[r.from].stock<3)return false;s.nodes[r.from].stock-=3;s.totals.spent+=3;s.action={kind:"escort",route:id,spent:3};return true;}
 function advance(s){
 if(s.ended||s.round>=maxRounds)return null;const entry={round:s.round+1,action:s.action?{...s.action}:null,shipments:[],regions:[]};
 for(const n of nodes){s.nodes[n.id].stock+=n.production;s.totals.produced+=n.production;}
 const available=Object.fromEntries(nodes.map(n=>[n.id,Math.max(0,s.nodes[n.id].stock-n.demand)])),incoming=Object.fromEntries(nodes.map(n=>[n.id,0]));
 for(const r of routes){const q=routeStatus(s,r.id),dest=nodes.find(n=>n.id===r.to),need=Math.max(0,dest.demand-s.nodes[r.to].stock-incoming[r.to]),amount=Math.min(available[r.from],q.capacity,need);available[r.from]-=amount;s.nodes[r.from].stock-=amount;incoming[r.to]+=amount;s.totals.moved+=amount;entry.shipments.push({...q,amount});}
 for(const n of nodes)s.nodes[n.id].stock+=incoming[n.id];
 for(const n of nodes){const v=s.nodes[n.id],before=control(v),consumed=Math.min(v.stock,n.demand),shortage=n.demand-consumed;v.stock-=consumed;v.shortage=shortage;s.totals.consumed+=consumed;s.totals.unmet+=shortage;if(shortage&&before)v.power[before]=clamp(v.power[before]-5);entry.regions.push({id:n.id,consumed,shortage,stock:v.stock,before,after:control(v),power:{...v.power}});}
 s.round++;s.action=null;s.ended=s.round>=maxRounds;s.history.push(entry);return JSON.parse(JSON.stringify(entry));}
 function report(s){return JSON.parse(JSON.stringify(s));}
 return Object.freeze({factions,names,nodes,routes,maxRounds,create,control,routeStatus,canAct,support,escort,advance,report});
})();
if(typeof module!=='undefined')module.exports=SEA_TERRITORY;
