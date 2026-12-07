/* v138 isolated officers prototype; no runtime, storage or network access. */
const SEA_CREW=(function crewModule(){
 const officers=Object.freeze({helm:{name:"Timoneiro",action:"Guinada de emergência"},gunner:{name:"Artilheiro",action:"Fogo seletivo"},carpenter:{name:"Carpinteiro",action:"Mutirão de reparo"},navigator:{name:"Navegador",action:"Reconhecimento"}});
 const ids=Object.freeze(Object.keys(officers)),parts=Object.freeze(["sails","rudder","port","starboard"]);
 const finite=(v)=>Number.isFinite(v),clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
 function create(){return {phase:"port",officers:[],orders:3,active:null,heading:0,speed:80,hull:100,components:{sails:55,rudder:70,port:20,starboard:100},kits:2,ammo:{chain:6,scatter:6},battery:4,contacts:[{id:"a",type:"corsario",bearing:38,distance:410},{id:"b",type:"fragata",bearing:214,distance:630}],intel:null,stats:{orders:0,turns:0,selectiveSalvos:0,projectiles:0,repairs:0,interrupted:0,recon:0},last:"Escolha dois oficiais."};}
 function select(s,id){if(s.phase!=="port"||!ids.includes(id))return false;if(s.officers.includes(id)){s.officers=s.officers.filter(x=>x!==id);return true;}if(s.officers.length>=2)return false;s.officers.push(id);return true;}
 function launch(s){if(s.phase!=="port"||s.officers.length!==2)return false;s.phase="sea";s.last="Expedição iniciada.";return true;}
 function ready(s,id){return s.phase==="sea"&&s.officers.includes(id)&&s.orders>0&&!s.active;}
 function spend(s){s.orders--;s.stats.orders++;}
 function helm(s,dir){if(!ready(s,"helm")||![-1,1].includes(dir)||s.components.rudder<=0)return false;spend(s);s.heading=(s.heading+dir*45+360)%360;s.speed*=.8;s.stats.turns++;s.last="Guinada executada; velocidade reduzida.";return true;}
 function arm(s){if(!ready(s,"gunner")||s.battery<=1)return false;s.active={kind:"selective"};s.last="Fogo seletivo preparado. Ordem será gasta ao disparar.";return true;}
 function shoot(s,ammo,side){
  if(s.phase!=="sea"||!["ball","chain","scatter"].includes(ammo)||!["port","starboard"].includes(side)||s.components[side]<=0||s.active?.kind==="repair"||(ammo!=="ball"&&s.ammo[ammo]<=0))return null;
  const selective=s.active?.kind==="selective";
  if(selective&&s.orders<=0)return null;
  const projectiles=selective?1:s.battery;
  if(ammo!=="ball")s.ammo[ammo]--;
  if(selective){spend(s);s.stats.selectiveSalvos++;s.active=null;}
  s.stats.projectiles+=projectiles;s.last=`Salva ${selective?"seletiva":"normal"}: ${projectiles} projétil(is).`;
  return {ammo,side,projectiles,selective};
 }
 function repair(s,part,assisted=false){
  if(s.phase!=="sea"||s.active||!parts.includes(part)||!finite(s.components[part])||s.components[part]>=100||s.kits<=0)return false;
  if(assisted&&!ready(s,"carpenter"))return false;
  s.active={kind:"repair",part,elapsed:0,duration:assisted?1.5:3,assisted};
  s.last=assisted?"Mutirão iniciado; ordem e kit serão gastos na conclusão.":"Reparo normal iniciado.";return true;
 }
 function tick(s,dt){
  if(s.phase!=="sea"||s.active?.kind!=="repair"||!finite(dt)||dt<=0)return false;
  const a=s.active;a.elapsed=Math.min(a.duration,a.elapsed+Math.min(dt,.25));
  if(a.elapsed<a.duration)return false;
  if(a.assisted){if(s.orders<=0)return cancel(s);spend(s);}
  s.kits--;s.components[a.part]=clamp(s.components[a.part]+25,0,100);s.active=null;s.stats.repairs++;s.last="Reparo concluído.";return true;
 }
 function cancel(s){if(s.phase!=="sea"||!s.active)return false;s.active=null;s.last="Ordem cancelada; recursos preservados.";return true;}
 function impact(s,amount){if(s.phase!=="sea"||!finite(amount)||amount<=0)return false;s.hull=clamp(s.hull-amount,0,100);if(s.active?.kind==="repair"){s.active=null;s.stats.interrupted++;}if(s.hull===0){s.phase="ended";s.active=null;}s.last="Impacto recebido.";return true;}
 function recon(s){if(!ready(s,"navigator"))return false;spend(s);s.intel=s.contacts.map(x=>({...x})).sort((a,b)=>a.distance-b.distance);s.stats.recon++;s.last="Contatos revelados no diário.";return true;}
 function finish(s){if(s.phase!=="sea")return false;s.phase="ended";s.active=null;s.last="Expedição encerrada.";return true;}
 return Object.freeze({officers,ids,parts,create,select,launch,ready,helm,arm,shoot,repair,tick,cancel,impact,recon,finish});
})();
if(typeof module!=='undefined')module.exports=SEA_CREW;
