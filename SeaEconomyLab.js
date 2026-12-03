/* Economy sandbox: opt-in URL, RAM-only profile, no campaign save access.
 * Pure price and visual rules shared with the CLI model. No global changes
 * outside the explicit lab. Reloading discards the experimental profile.
 */
const SEA_ECONOMY_LAB=(()=>{
 const curves=Object.freeze(['current','moderate','compressed']);
 const visuals=Object.freeze(['legacy','disciplines']);
 const groups=Object.freeze(['casco','motor','armas','apoio']);
 const caps=Object.freeze({bateria:18,cartas:19});
 const presets=Object.freeze({
   1:Object.freeze({level:0,gold:55}),
   2:Object.freeze({level:1,gold:3000}),
   10:Object.freeze({level:5,gold:25000}),
   25:Object.freeze({level:10,gold:150000})
 });
 function parse(params){
   const curve=params?.get?.('economyLab');
   if(!curves.includes(curve))return null;
   const v=params.get('economyVisual'),rank=params.get('economyStage');
   const stage=Object.keys(presets).includes(rank)?Number(rank):1;
   return Object.freeze({curve,visual:visuals.includes(v)?v:'legacy',stage,...presets[stage]});
 }
 const config=typeof location!=='undefined'&&typeof URLSearchParams!=='undefined'?
   parse(new URLSearchParams(location.search)):null;
 let profile=null;
 const clone=x=>JSON.parse(JSON.stringify(x));
 function price(u,n,curve,canonical,multiplier,safe){
   if(!Number.isSafeInteger(n)||n<0||!curves.includes(curve))throw Error('Invalid experimental price');
   if(curve==='current'||curve==='moderate'&&n<=4||n>=20)return canonical(u,n);
   const factor=curve==='moderate'?u.factor**4*1.22**(n-4):u.factor**(n*.55);
   return safe(Math.ceil(u.base*factor)*multiplier);
 }
 function visual(levels,upgrades){
   const progress=groups.map(group=>{
     const members=upgrades.filter(u=>u.group===group);
     const mean=members.reduce((sum,u)=>{
       const n=levels[u.id]??0,cap=caps[u.id]??20;
       if(!Number.isSafeInteger(n)||n<0)throw Error('Invalid visual level');
       return sum+Math.min(n,cap)/cap;
     },0)/members.length;
     return {group,progress:mean};
   });
   const average=progress.reduce((sum,g)=>sum+g.progress,0)/groups.length;
   const second=[...progress].sort((a,b)=>b.progress-a.progress)[1].progress;
   const stage=Math.max(1,Math.min(20,Math.floor(20*Math.min(1,average/.75,second/.8)+1e-9)));
   return {stage,average,second,progress};
 }
 function load(defaults,upgrades){
   if(!config)throw Error('Economy lab not active');
   if(!profile){
     profile=defaults();
     profile.mission=config.stage;profile.gold=config.gold;
     for(const u of upgrades)profile.levels[u.id]=config.level;
     if(typeof SEA_CONTRACT_FLOW!=='undefined'&&SEA_CONTRACT_FLOW.active)SEA_CONTRACT_FLOW.prepare(profile);
   }
   return clone(profile);
 }
 function store(p){
   if(!config)throw Error('Economy lab not active');
   profile=clone(p);
 }
 function capture(s,r,visualStage){
   if(!config)throw Error('Economy lab not active');
   return {format:'mar-de-sangue-economy-lab',schema:1,
     generatedAt:new Date().toISOString(),config:{...config},
     stage:s.stage,mode:s.mode,contractId:s.contract?.id||null,
     activeSeconds:Math.max(0,s.elapsed||0),
     outcome:r.won?'won':r.withdrawn?'withdrawn':'lost',
     levels:{...s.profile.levels},loot:s.gold,
     experimentalCredit:r.reward,experimentalBank:r.bank,
     campaignCredit:0,gross:r.grossReward,retention:r.retention,
     visualStage};
 }
 return Object.freeze({curves,visuals,groups,caps,presets,parse,config,active:!!config,
   price,visual,load,store,capture});
})();
if(typeof module!=='undefined'&&module.exports)module.exports=SEA_ECONOMY_LAB;
