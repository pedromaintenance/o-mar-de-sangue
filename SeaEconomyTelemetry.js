/* V124 — economic measurement. No persistence, networking or balance changes.
 * An exported sample records settlement values, not a copy of the save.
 * Elapsed seconds = active simulation time (excludes pauses, may be slower
 * than wall time on low FPS). Keep laboratory rewards separate.
 */
const SEA_ECONOMY_TELEMETRY=Object.freeze({
  format:'mar-de-sangue-economy-playtest',
  schema:1,
  number(x){return typeof x==='number'&&Number.isFinite(x)&&x>=0?x:null;},
  capture(s,r,commission,contractBounty){
    const n=x=>this.number(x);
    const laboratory=!!r.laboratory;
    const mode=laboratory?'laboratory':s.contract?'contract':s.mode==='mission'?'mission':'sandbox';
    return {
      format:this.format,schema:this.schema,generatedAt:new Date().toISOString(),
      release:'v190',mode,objective:String(s.objective||'unknown'),
      stage:n(s.stage),activeMission:n(s.profile?.mission),
      wave:n(s.wave),contractId:s.contract?.id||null,
      contractRoute:s.contract?.id==='ct001'?s.contract.route||null:null,
      outcome:r.won?'won':r.withdrawn?'withdrawn':'lost',
      laboratory,benchmark:!!s.ct001LabConfig?.benchmark,
      activeSeconds:n(s.elapsed),
      ship:{visualStage:SEA_PLAYER_SHIP.stage(s.profile?.levels),
        cofre:n(s.profile?.levels?.cofre),maxHP:n(s.maxShipHP),
        remainingHP:n(Math.max(0,s.shipHP))},
      economy:{loot:n(s.gold),surveyGold:n(r.surveyGold||0),featGold:n(r.featGold||0),rescueGold:n(r.rescueGold||0),horrorGold:n(r.horrorGold||0),missionCommission:n(commission),
        contractBounty:n(contractBounty),collected:n(r.collected),
        retention:n(r.retention),gross:n(r.grossReward),
        campaignCost:n(r.campaignCost),credited:n(r.reward),
        simulated:laboratory?n(r.previewReward):null}
    };
  },
  validate(o){
    if(!o||o.format!==this.format||o.schema!==this.schema||
       !['mission','sandbox','contract','laboratory'].includes(o.mode)||
       !['won','withdrawn','lost'].includes(o.outcome)||
       typeof o.laboratory!=='boolean'||o.laboratory!==(o.mode==='laboratory')||
       typeof o.generatedAt!=='string'||!Number.isFinite(Date.parse(o.generatedAt))||
       !o.economy||!o.ship)throw Error('Invalid economic playtest');
    const n=x=>this.number(x);
    for(const x of [o.stage,o.activeMission,o.activeSeconds,o.ship.cofre,o.ship.visualStage,
        ...['loot','missionCommission','contractBounty','collected','retention','gross','campaignCost','credited'].map(k=>o.economy[k])]){
      if(n(x)===null)throw Error('Invalid numeric metric');
    }
    if(o.economy.surveyGold!==undefined&&n(o.economy.surveyGold)===null)throw Error('Invalid survey reward');
    if(o.economy.featGold!==undefined&&n(o.economy.featGold)===null)throw Error('Invalid combat feat reward');
    if(o.economy.rescueGold!==undefined&&n(o.economy.rescueGold)===null)throw Error('Invalid rescue reward');
    if(o.economy.horrorGold!==undefined&&n(o.economy.horrorGold)===null)throw Error('Invalid horror reward');
    if(o.stage<1||o.activeMission<1||o.economy.retention>1||
        o.economy.credited>o.economy.gross||
        (o.laboratory?(o.economy.credited!==0||n(o.economy.simulated)===null):o.economy.simulated!==null)||
        (!o.laboratory&&o.economy.gross-o.economy.credited!==o.economy.campaignCost))
      throw Error('Inconsistent settlement');
    return o;
  },
  summarize(samples){
    const groups=new Map(),seen=new Set();
    for(const raw of samples){
      const o=this.validate(raw);
      const identity=JSON.stringify([o.generatedAt,o.mode,o.stage,o.contractId,o.outcome,o.activeSeconds,o.economy]);
      if(seen.has(identity))continue;seen.add(identity);
      const key=JSON.stringify([o.mode,o.activeMission,o.contractId,o.ship.cofre,o.ship.visualStage,!!o.benchmark]);
      if(!groups.has(key))groups.set(key,{mode:o.mode,activeMission:o.activeMission,contractId:o.contractId,
        cofre:o.ship.cofre,visualStage:o.ship.visualStage,benchmark:!!o.benchmark,n:0,wins:0,
        credited:0,simulated:0,seconds:0,untimed:0,timedCredited:0,timedSimulated:0});
      const g=groups.get(key);g.n++;g.wins+=Number(o.outcome==='won');
      g.credited+=o.economy.credited;g.simulated+=o.economy.simulated||0;
      if(o.activeSeconds>0){g.seconds+=o.activeSeconds;g.timedCredited+=o.economy.credited;g.timedSimulated+=o.economy.simulated||0;}
      else g.untimed++;
    }
    return [...groups.values()].map(g=>({...g,successRate:g.wins/g.n,
      creditedPerMinute:g.seconds?60*g.timedCredited/g.seconds:null,
      simulatedPerMinute:g.mode==='laboratory'&&g.seconds?60*g.timedSimulated/g.seconds:null}));
  }
});
