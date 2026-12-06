/* v135 — experimental prize law, distinct from CT-001. */
const SEA_PRIZE=(function prizeModule(){
 const routes=Object.freeze(["loot","free","manifest"]);
 const names=Object.freeze({loot:"SAQUEAR CARGA",free:"LIBERTAR CATIVOS",manifest:"ENTREGAR MANIFESTO"});
 const enabled=(params,repair)=>!!repair&&params?.get("prizeLab")==="1";
 const create=()=>({pending:null,selected:"loot",stats:{surrendered:0,captured:0,sunkAfterSurrender:0,unresolved:0,lootGold:0,freed:0,routes:{loot:0,free:0,manifest:0}},history:[]});
 const eligible=e=>!!e?.navalDamage&&!e.dead&&!e.captured&&!e.capturable&&!e.boss&&!e.elite&&!e.isMonster&&!e.neutral&&e.pattern!=="ram"&&["patrulha","corsario","fragata","galeao","bombardeiro","espectral"].includes(e.type);
 function surrender(s,e){
  if(!s||!eligible(e)||e.prizeSurrendered||!Number.isFinite(e.hp)||!Number.isFinite(e.maxhp)||e.hp<=0||e.maxhp<=0)return false;
  const d=e.navalDamage;
  if(!["sails","port","starboard"].every(k=>Number.isFinite(d[k])&&d[k]>=0&&d[k]<=25))return false;
  e.prizeSurrendered=true;e.boardingDisabled=true;e.cooldown=Infinity;e.chargeMs=0;e.chargeStage=0;e.counterbatteryNoticeUntil=0;
  e.vx=(e.vx||0)*.25;e.vy=(e.vy||0)*.25;s.stats.surrendered++;
  return true;
 }
 function nearest(s,world){
  if(!s||s.pending||!world?.player||world.ended||world.sinking||world.islandDocked||world.pausedByCaptain||world.atlasOpen||world.repairLab?.active)return null;
  const p=world.player,v=world.playerVelocity||{},speed=Math.hypot(v.x||0,v.y||0);let best=null;
  for(const e of world.enemies||[]){
   if(!eligible(e)||!e.prizeSurrendered||e.hp<=0)continue;
   const gap=Math.hypot(p.x-e.x,p.y-e.y)-(world.hullRadius||0)-e.radius;
   if(!Number.isFinite(gap)||gap< -20||gap>138)continue;
   const relativeSpeed=Math.hypot((v.x||0)-(e.vx||0),(v.y||0)-(e.vy||0));
   const candidate={boarding:true,prize:true,enemy:e,gap,speed,relativeSpeed,allowed:speed<=67&&relativeSpeed<=74};
   if(!best||gap<best.gap)best=candidate;
  }
  return best;
 }
 function board(s,world,e){
  const near=nearest(s,world);if(!near?.allowed||near.enemy!==e)return false;
  const captives=["corsario","galeao"].includes(e.type);
  s.pending={id:e.id,type:e.type,hull:Math.max(0,Math.min(100,e.hp/e.maxhp*100)),reward:Math.max(0,Math.floor(Number(e.reward)||0)),captives};
  s.selected="loot";e.captured=true;e.dead=true;s.stats.captured++;return true;
 }
 function options(s){return s?.pending?routes.filter(k=>k!=="free"||s.pending.captives):[];}
 function cycle(s){const a=options(s);if(!a.length)return false;s.selected=a[(a.indexOf(s.selected)+1)%a.length];return true;}
 function preview(s,route){
  if(!options(s).includes(route))return null;
  const p=s.pending;
  const gold=route==="loot"?Math.floor(p.reward*.5):0;
  const delta=route==="free"?{sobreviventes:6,culto:-3}:route==="manifest"?{corte:4,culto:-2}:{sobreviventes:-2};
  return {...p,route,gold,delta:{...delta},freed:route==="free"};
 }
 function decide(s,route){
  const row=preview(s,route);if(!row)return null;
  const gold=row.gold;
  s.pending=null;s.stats.routes[route]++;s.stats.lootGold+=gold;if(row.freed)s.stats.freed++;
  s.history.push(row);return row;
 }
 function sink(s,e){if(!s||!e?.prizeSurrendered||e.captured||e.prizeSinkRecorded)return false;e.prizeSinkRecorded=true;s.stats.sunkAfterSurrender++;return true;}
 function finish(s){if(!s?.pending)return false;s.history.push({...s.pending,route:"unresolved",gold:0,delta:{},freed:false});s.pending=null;s.stats.unresolved++;return true;}
 function report(s){return JSON.parse(JSON.stringify(s));}
 return Object.freeze({routes,names,enabled,create,eligible,surrender,nearest,board,options,cycle,preview,decide,sink,finish,report});
})();
if(typeof module!=='undefined')module.exports=SEA_PRIZE;
