/* v149 — one canonical ship, experimental RAM only. */
const SEA_SINGLE_DECK=(function deckModule(b){
 const c=b.crew,w=b.world,alive=s=>s.crew.hull>0,planning=s=>s.world.phase==="planning"&&!s.world.ended;
 function create(){const s=b.create();s.crew.hull=s.world.captain.hull;Object.defineProperty(s.world.captain,"hull",{enumerable:true,configurable:false,get(){return s.crew.hull;},set(value){if(!Number.isFinite(value)||value<0||value>100||(!alive(s)&&value>0))throw Error("Casco inválido");s.crew.hull=value;}});return s;}
 function ship(s){return {hull:s.crew.hull,components:{...s.crew.components},lost:!alive(s),kits:s.crew.kits,active:s.crew.active?{...s.crew.active}:null};}
 function prepare(s,...args){return alive(s)&&b.prepare(s,...args);}
 function launch(s){if(!alive(s)||!b.launch(s))return false;s.world.captain.locked=true;return true;}
 function next(s){if(!alive(s))return false;const old=ship(s);if(!b.next(s))return false;s.crew.hull=old.hull;s.crew.components={...old.components};return true;}
 function refugeQuote(s){const q=w.refugeQuote(s.world);return !alive(s)?{...q,ok:false,heal:0,reason:"Embarcação perdida"}:s.crew.phase==="sea"?{...q,ok:false,reason:"Expedição em andamento"}:q;}
 function political(s,kind,...args){if(!alive(s)&&kind!=="advance")return false;if(kind==="refuge"&&!refugeQuote(s).ok)return false;return b.political(s,kind,...args);}
 function repair(s,part,assisted=false){return alive(s)&&planning(s)&&c.repair(s.crew,part,assisted);}
 function tick(s,dt){return alive(s)&&planning(s)&&c.tick(s.crew,dt);}
 function cancel(s){return alive(s)&&planning(s)&&c.cancel(s.crew);}
 function ledger(s){return {...b.ledger(s),hullShared:s.crew.hull===s.world.captain.hull,shipLost:!alive(s)};}
 return Object.freeze({...b,create,ship,prepare,launch,next,refugeQuote,political,repair,tick,cancel,ledger});
})(typeof module!=='undefined'?require('./bridge.js'):SEA_CONNECTED);
if(typeof module!=='undefined')module.exports=SEA_SINGLE_DECK;
