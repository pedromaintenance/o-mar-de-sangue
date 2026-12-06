/* v131 experimental: regras puras, sem acesso a jogo, rede ou armazenamento. */
const SEA_DAMAGE_PROTOTYPE = (function makeModel(){
 const parts=Object.freeze(["sails","rudder","port","starboard"]);
 const ammo=Object.freeze({
   ball:Object.freeze({hull:18,part:8}),
   chain:Object.freeze({hull:6,part:32}),
   scatter:Object.freeze({hull:5,part:26})
 });
 const clamp=(n)=>Math.max(0,Math.min(100,n));
 const finite=(n)=>typeof n==="number"&&Number.isFinite(n);
 function create(){return {hull:100,sails:100,rudder:100,port:100,starboard:100,repairs:2,captured:false};}
 function impact(s,type,part){
   if(s.captured||s.hull<=0||!Object.hasOwn(ammo,type)||!parts.includes(part))return s;
   const a=ammo[type];
   // Deliberately abstract target selection; actual collision geometry TBD.
   const effective=type==="ball"||(type==="chain"&&["sails","rudder"].includes(part))||(type==="scatter"&&["port","starboard"].includes(part));
   if(!effective)return s;
   return {...s,hull:clamp(s.hull-a.hull),[part]:clamp(s[part]-a.part)};
 }
 function effects(s){
   const factor=(n)=>0.4+0.6*clamp(n)/100;
   return {speed:factor(s.sails),thrust:factor(s.sails),turn:factor(s.rudder),
     portReload:1/factor(s.port),starboardReload:1/factor(s.starboard),
     portAvailable:s.port>0,starboardAvailable:s.starboard>0};
 }
 function repair(s,part){
   if(s.captured||s.hull<=0||s.repairs<=0||!parts.includes(part)||s[part]>=100)return s;
   return {...s,[part]:clamp(s[part]+25),repairs:s.repairs-1};
 }
 function boarding(s,{gap=Infinity,speed=Infinity,relativeSpeed=Infinity,eligible=false}={}){
   if(!eligible||s.captured||s.hull<=0)return false;
   // Canonical CT-001 thresholds are not changed. This is a different experiment.
   if(![gap,speed,relativeSpeed].every(finite)||gap< -20||gap>138||speed<0||speed>67||relativeSpeed<0||relativeSpeed>74)return false;
   return s.sails<=25&&s.port<=25&&s.starboard<=25;
 }
 function capture(s,approach){return boarding(s,approach)?{...s,captured:true}:s;}
 return Object.freeze({parts,ammo,create,impact,effects,repair,boarding,capture});
})();
if(typeof module!=="undefined")module.exports=SEA_DAMAGE_PROTOTYPE;
