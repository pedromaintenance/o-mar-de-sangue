/* O Mar de Sangue — análise local de playtests CT-001.
 * Não faz chamadas de rede, não acessa save e não inventa resultados.
 * Aceita somente o JSON exportado pelo laboratório (schema 1 ou 2).
 */
const SEA_CT001_ANALYTICS=Object.freeze({
  routes:Object.freeze({free:'ABRIR PORÕES',loot:'TOMAR COFRE',
    sell:'VENDER MANIFESTO',unknown:'SEM DECISÃO'}),
  safeNumber(value){
    return typeof value==='number'&&Number.isFinite(value)&&value>=0?value:null;
  },
  validate(obj){
    if(!obj||typeof obj!=='object'||Array.isArray(obj)||
       obj.format!=='mar-de-sangue-ct001-playtest'||![1,2].includes(obj.schema)||
       obj.contractId!=='CT-001'||!obj.result||typeof obj.result!=='object')
      throw Error('O arquivo não é um playtest CT-001 válido.');
    const stage=this.safeNumber(obj.stage);
    if(stage===null||!Number.isSafeInteger(stage)||stage<2||stage>1000)
      throw Error('Missão do teste fora do intervalo permitido.');
    const r=obj.result,route=obj.route;
    if(route!==null&&route!==undefined&&!['free','loot','sell'].includes(route))
      throw Error('Escolha do capitão inválida.');
    for(const key of ['won','withdrawn','completed']){
      if(typeof r[key]!=='boolean')throw Error('Resultado inválido: '+key);
    }
    const numberKeys=['kills','rammings','collectedGold','contractBounty','simulatedReward'];
    for(const key of numberKeys)if(this.safeNumber(r[key])===null)
      throw Error('Métrica inválida: '+key);
    const seconds=obj.schema===2?this.safeNumber(r.elapsedSeconds):null;
    if(obj.schema===2&&(seconds===null||seconds>86400))
      throw Error('Tempo do teste v2 inválido.');
    const seed=obj.schema===2?this.safeNumber(obj.seed):null;
    if(obj.schema===2&&(seed===null||!Number.isSafeInteger(seed)||seed>4294967295))
      throw Error('Semente do teste v2 inválida.');
    const date=String(obj.generatedAt||'');
    if(date.length>40||!/^\d{4}-\d\d-\d\dT/.test(date))
      throw Error('Data do teste inválida.');
    const runId=obj.runId??null;
    if(runId!==null&&(typeof runId!=='string'||!/^[a-zA-Z0-9-]{16,100}$/.test(runId)))
      throw Error('Identificador de expedição inválido.');
    const trialId=obj.trialId??null,intendedRoute=obj.intendedRoute??null;
    if(trialId!==null||intendedRoute!==null){
      if(!runId||obj.schema!==2||obj.benchmark!==true||
         ![2,10,25].includes(stage)||![20261110,1234,9876].includes(seed)||
         !['free','loot','sell'].includes(intendedRoute)||
         trialId!==`M${stage}-S${seed}-${intendedRoute}`||
         (r.won&&r.completed&&!route))
        throw Error('Tentativa planejada não corresponde ao cenário.');
    }
    return {
      key:runId?'run:'+runId:[date,obj.schema,stage,seed??'legacy',route??'none',
        r.completed,r.simulatedReward].join(':'),
      runId,trialId,intendedRoute,release:typeof obj.release==='string'?obj.release.slice(0,24):null,
      schema:obj.schema,version:typeof obj.version==='string'?obj.version.slice(0,24):'legacy',stage,seed,benchmark:obj.schema===2?!!obj.benchmark:false,
      actualSaveMission:obj.schema===2?this.safeNumber(obj.actualSaveMission):null,
      generatedAt:date,route:route||'unknown',completed:r.completed,won:r.won,
      withdrawn:r.withdrawn,elapsedSeconds:seconds,
      captureSeconds:this.safeNumber(obj.captureSeconds),
      disableSeconds:this.safeNumber(obj.disableSeconds),boardingSeconds:this.safeNumber(obj.boardingSeconds),
      routeSeconds:this.safeNumber(obj.routeSeconds),
      phaseMetrics:Object.hasOwn(obj,'disableSeconds'),
      failurePhase:['clue','chase','board','choose','deliver','manifest','ambush','complete','failed'].includes(obj.failurePhase)?obj.failurePhase:null,
      cannonDamage:this.safeNumber(r.cannonDamage),cannonBalls:this.safeNumber(r.cannonBalls),
      routeLength:this.safeNumber(obj.routeLength),
      windowSeconds:this.safeNumber(obj.interceptionWindowSeconds),
      hullMax:this.safeNumber(r.hullMax),
      hullRemaining:this.safeNumber(r.hullRemaining),
      collectedGold:r.collectedGold,contractBounty:r.contractBounty,
      simulatedReward:r.simulatedReward,kills:r.kills,
      failureReason:typeof obj.failureReason==='string'?
        obj.failureReason.slice(0,160):null
    };
  },
  median(nums){
    if(!nums.length)return null;
    const sorted=[...nums].sort((a,b)=>a-b);
    const m=Math.floor(sorted.length/2);
    return sorted.length%2?sorted[m]:(sorted[m-1]+sorted[m])/2;
  },
  group(rows){
    const groups=new Map();
    for(const row of rows){
      const key=JSON.stringify([row.stage,row.route,row.version,row.benchmark,row.hullMax,row.cannonDamage,row.cannonBalls]);
      if(!groups.has(key))groups.set(key,[]);
      groups.get(key).push(row);
    }
    return [...groups.entries()].map(([key,items])=>{
      const [stage,route,version,benchmark,hullMax,cannonDamage,cannonBalls]=JSON.parse(key);
      const times=items.map(r=>r.elapsedSeconds).filter(n=>n!==null&&n>0);
      const rewards=items.map(r=>r.simulatedReward);
      const victories=items.filter(r=>r.completed&&r.won).length;
      const known=items.filter(r=>r.captureSeconds!==null);
      const totalTime=times.reduce((a,b)=>a+b,0);
      const timeRows=items.filter(r=>r.elapsedSeconds!==null&&r.elapsedSeconds>0);
      const money=timeRows.reduce((sum,r)=>sum+r.simulatedReward,0);
      return {stage:Number(stage),route,version,benchmark,hullMax,cannonDamage,cannonBalls,
        label:this.routes[route]||route,n:items.length,victories,
        successRate:items.length?victories/items.length:0,
        medianTime:this.median(times),
        durationSamples:times.length,
        medianCapture:this.median(known.map(r=>r.captureSeconds)),
        medianDisable:this.median(items.map(r=>r.disableSeconds).filter(n=>n!=null)),
        medianBoarding:this.median(items.map(r=>r.boardingSeconds).filter(n=>n!=null)),
        medianRoute:this.median(items.map(r=>r.routeSeconds).filter(n=>n!=null)),
        payoutMedian:this.median(rewards),
        goldPerMinute:totalTime?money/totalTime*60:null,
        hullMean:(()=>{
          const candidates=items.filter(r=>r.hullMax>0&&r.hullRemaining!==null);
          return candidates.length?candidates.reduce((acc,r)=>acc+r.hullRemaining/r.hullMax,0)/candidates.length:null;
        })()};
    }).sort((a,b)=>a.stage-b.stage||a.label.localeCompare(b.label));
  },
  modelProxy(stage){
    // Comparação hipotética, NÃO substitui ouro real observado na campanha.
    const commission=Math.round(24+4.5*stage+6*Math.sqrt(stage));
    return {commission,mainProxy:(commission+70+stage*28)*.25,
      proposedBase:Math.max(240,Math.round((commission+70+stage*28)*.25*6))};
  },
  funnel(rows){
    const groups=new Map();
    for(const r of rows){
      if(!r.phaseMetrics)continue;
      const key=JSON.stringify([r.stage,r.version,r.benchmark,r.hullMax,r.cannonDamage,r.cannonBalls]);
      if(!groups.has(key))groups.set(key,{stage:r.stage,version:r.version,benchmark:r.benchmark,hullMax:r.hullMax,cannonDamage:r.cannonDamage,cannonBalls:r.cannonBalls,n:0,launched:0,disabled:0,captured:0,won:0,failures:{}});
      const g=groups.get(key);g.n++;
      g.launched+=Number(r.windowSeconds>0);g.disabled+=Number(r.disableSeconds!==null);
      g.captured+=Number(r.captureSeconds!==null);g.won+=Number(r.won&&r.completed);
      if(!(r.won&&r.completed)){const p=r.failurePhase||'unknown';g.failures[p]=(g.failures[p]||0)+1;}
    }
    return [...groups.values()];
  },
  coverage(rows,plan,release='v130'){
    const seen=new Set(),matched=new Map();
    for(const r of rows){
      if(!r.runId||seen.has(r.runId)||r.release!==release||!r.trialId)continue;
      const slot=plan.find(p=>p.id===r.trialId&&p.stage===r.stage&&p.seed===r.seed&&p.route===r.intendedRoute);
      if(!slot||!r.benchmark)continue;
      seen.add(r.runId);
      if(!matched.has(slot.id))matched.set(slot.id,[]);
      matched.get(slot.id).push(r);
    }
    const slots=plan.map(p=>{
      const attempts=matched.get(p.id)||[];
      const deviations=attempts.filter(r=>r.route!=='unknown'&&r.route!==p.route).length;
      const valid=attempts.filter(r=>r.route==='unknown'||r.route===p.route);
      const wins=valid.filter(r=>r.won&&r.completed&&r.route===p.route).length;
      return {...p,attempts:attempts.length,valid:valid.length,wins,deviations,
        beforeChoice:valid.filter(r=>r.route==='unknown').length,
        covered:valid.length>0};
    });
    return {release,planned:slots.length,covered:slots.filter(p=>p.covered).length,
      attempts:slots.reduce((n,p)=>n+p.attempts,0),
      valid:slots.reduce((n,p)=>n+p.valid,0),deviations:slots.reduce((n,p)=>n+p.deviations,0),
      slots,approval:false};
  },
  summarize(rows){
    const groups=this.group(rows);
    const timeRows=rows.filter(r=>r.elapsedSeconds!==null&&r.elapsedSeconds>0);
    const elapsed=timeRows.reduce((sum,r)=>sum+r.elapsedSeconds,0);
    return {
      schema:1,kind:'ct001-playtest-aggregate',tests:rows.length,
      stages:[...new Set(rows.map(r=>r.stage))].sort((a,b)=>a-b),
      wins:rows.filter(r=>r.won&&r.completed).length,
      measuredDurations:timeRows.length,
      medianDuration:this.median(timeRows.map(x=>x.elapsedSeconds)),
      goldPerMinute:elapsed?
        timeRows.reduce((sum,r)=>sum+r.simulatedReward,0)/elapsed*60:null,
      groups,
      funnel:this.funnel(rows)
    };
  }
});
