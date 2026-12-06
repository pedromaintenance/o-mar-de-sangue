/* v133: experimental ammunition, isolated expedition state. */
const SEA_ARSENAL=(function arsenalModule(){
 const order=Object.freeze(["ball","chain","scatter"]);
 const types=Object.freeze({
  ball:Object.freeze({name:"BALA SÓLIDA",hull:1,part:8/18,stock:null,color:0xffd6a1,radius:10}),
  chain:Object.freeze({name:"CORRENTE",hull:6/18,part:32/18,stock:6,color:0x83d5e7,radius:12}),
  scatter:Object.freeze({name:"DISPERSÃO",hull:5/18,part:26/18,stock:6,color:0xe7b36d,radius:7})
 });
 const valid=id=>order.includes(id);
 const create=()=>({selected:"ball",stock:{chain:6,scatter:6},stats:Object.fromEntries(order.map(k=>[k,{salvos:0,projectiles:0,enemyHits:0,hullDamage:0,componentDamage:0}]))});
 const enabled=(params,damage)=>!!damage&&params?.get("arsenalLab")==="1";
 const available=(s,id=s?.selected)=>!!s&&valid(id)&&(id==="ball"||s.stock[id]>0);
 function cycle(s,charges){
   if(!s||Object.values(charges||{}).some(n=>n>0))return false;
   const start=order.indexOf(s.selected);
   for(let i=1;i<=order.length;i++){
    const id=order[(start+i+order.length)%order.length];
    if(available(s,id)&&id!==s.selected){s.selected=id;return true;}
   }
   return false;
 }
 function consume(s,count){
   const id=s?.selected;
   if(!available(s,id)||!Number.isSafeInteger(count)||count<1)return null;
   if(id!=="ball")s.stock[id]--;
   s.stats[id].salvos++;s.stats[id].projectiles+=count;
   return id;
 }
 function hull(id,base){
   if(!valid(id)||!Number.isFinite(base)||base<0)return 0;
   return base*types[id].hull;
 }
 function factor(id,part){
   if(!valid(id))return 0;
   if(id==="chain"&&!["sails","rudder"].includes(part))return 0;
   if(id==="scatter"&&!["port","starboard"].includes(part))return 0;
   return types[id].part;
 }
 function hit(s,id,hullDamage,componentDamage){
   if(!s||!valid(id))return;
   const row=s.stats[id];row.enemyHits++;
   row.hullDamage+=Math.max(0,Number.isFinite(hullDamage)?hullDamage:0);
   row.componentDamage+=Math.max(0,Number.isFinite(componentDamage)?componentDamage:0);
 }
 function summary(s){return types[s.selected].name+" "+(s.selected==="ball"?"∞":s.stock[s.selected])+" | C:"+s.stock.chain+" D:"+s.stock.scatter;}
 function report(s){return {selected:s.selected,stock:{...s.stock},stats:Object.fromEntries(order.map(k=>[k,{...s.stats[k]}]))};}
 return Object.freeze({types,order,create,enabled,available,cycle,consume,hull,factor,hit,summary,report});
})();
if(typeof module!=='undefined')module.exports=SEA_ARSENAL;
