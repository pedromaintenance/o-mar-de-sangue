/* v132 — experimental localized damage, no DOM or persistence. */
const SEA_NAVAL_DAMAGE=(function navalModule(){
 const parts=Object.freeze(["sails","rudder","port","starboard"]);
 const labels=Object.freeze({sails:"VELAS",rudder:"LEME",port:"BOMBORDO",starboard:"ESTIBORDO"});
 const healthy=Object.freeze({speed:1,turn:1,portReload:1,starboardReload:1,portAvailable:true,starboardAvailable:true});
 const clamp=(n,min,max)=>Math.max(min,Math.min(max,n));
 const create=()=>({sails:100,rudder:100,port:100,starboard:100});
 function enabled(params,lab,mode,contract){
   return mode==="sandbox"&&!contract&&lab?.active===true&&lab.config?.curve==="current"&&lab.config?.visual==="legacy"&&params?.get("damageLab")==="1"&&!["contractLab","contractFlow","boardingLab"].some(k=>params.has(k));
 }
 function eligible(e){return !!e&&!e.isMonster&&!e.boss&&!e.elite&&!e.capturable&&!e.dead&&!e.captured&&e.pattern!=="ram"&&["patrulha","corsario","fragata","galeao","bombardeiro","espectral"].includes(e.type);}
 function entry(x1,y1,x2,y2,cx,cy,r){
   if(![x1,y1,x2,y2,cx,cy,r].every(Number.isFinite)||r<=0)return null;
   const sx=x1-cx,sy=y1-cy,dx=x2-x1,dy=y2-y1,a=dx*dx+dy*dy,c=sx*sx+sy*sy-r*r;
   if(c<=0)return {x:x1,y:y1};
   if(a===0)return null;
   const b=sx*dx+sy*dy,disc=b*b-a*c;
   if(disc<0)return null;
   const t=(-b-Math.sqrt(disc))/a;
   return t>=0&&t<=1?{x:x1+dx*t,y:y1+dy*t}:null;
 }
 function component(shot,cx,cy,r,heading){
   if(!Number.isFinite(heading))return null;
   const p=entry(shot.px,shot.py,shot.x,shot.y,cx,cy,r);
   if(!p)return null;
   const x=p.x-cx,y=p.y-cy;
   const forward=(x*Math.sin(heading)-y*Math.cos(heading))/r;
   const right=(x*Math.cos(heading)+y*Math.sin(heading))/r;
   if(Math.hypot(forward,right)<.15)return null;
   if(forward>=.62)return "sails";
   if(forward<=-.62)return "rudder";
   return right<0?"port":"starboard";
 }
 function apply(state,shot,cx,cy,r,heading,damage,maxHP,factor=8/18){
   if(!state||!Number.isFinite(damage)||damage<=0||!Number.isFinite(maxHP)||maxHP<=0||!Number.isFinite(factor)||factor<=0)return null;
   const part=component(shot,cx,cy,r,heading);
   if(!part)return null;
   const before=state[part],after=clamp(before-damage/maxHP*100*factor,0,100);
   if(after===before)return null;
   state[part]=after;
   return {part,before,after};
 }
 function effects(s){
   if(!s)return healthy;
   const factor=n=>.4+.6*clamp(n,0,100)/100;
   return {speed:factor(s.sails),turn:factor(s.rudder),portReload:1/factor(s.port),starboardReload:1/factor(s.starboard),portAvailable:s.port>0,starboardAvailable:s.starboard>0};
 }
 function side(heading,dx,dy){return dx*Math.cos(heading)+dy*Math.sin(heading)>0?"starboard":"port";}
 function reload(s,k){return effects(s)[k+"Reload"];}
 function available(s,k){return effects(s)[k+"Available"];}
 function summary(s){return "V "+Math.ceil(s.sails)+"% · L "+Math.ceil(s.rudder)+"% · B "+Math.ceil(s.port)+"% · E "+Math.ceil(s.starboard)+"%";}
 return Object.freeze({parts,labels,healthy,create,enabled,eligible,entry,component,apply,effects,side,reload,available,summary});
})();
if(typeof module!=='undefined')module.exports=SEA_NAVAL_DAMAGE;
