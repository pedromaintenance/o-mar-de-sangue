/* CT-001 lifecycle laboratory. A single real template in a RAM-only profile.
 * Production catalog and backup validation keep their original 3–6 requirement.
 */
const SEA_CONTRACT_FLOW=(()=>{
  const active=typeof SEA_ECONOMY_LAB!=='undefined'&&SEA_ECONOMY_LAB.active&&
    SEA_ECONOMY_LAB.config.stage>=2&&typeof location!=='undefined'&&
    new URLSearchParams(location.search).get('contractFlow')==='ct001';
  const model=active?Object.create(SEA_CONTRACT_STATE,{
    minOffers:{value:1},maxOffers:{value:1},
    approvedTemplates:{value:Object.freeze(['CT-001'])}
  }):SEA_CONTRACT_STATE;
  function prepare(p){
    if(!active)return p;
    p.bestMission=p.mission-1;
    p.contractProgress.board=model.generate(p.mission,model.approvedTemplates,20261203);
    return p;
  }
  function offer(p){
    if(!active)return null;
    const board=model.normalize(p.contractProgress).board;
    return board?.activeMission===p.mission?board.offers.find(x=>x.templateId==='CT-001')||null:null;
  }
  function accepted(p,id){
    const o=offer(p);
    return o?.status==='accepted'&&(!id||o.id===id)?o:null;
  }
  function accept(p){
    const o=offer(p);
    return !!o&&model.accept(p,o.id);
  }
  function abandon(p,id){
    const o=accepted(p,id);
    return !!o&&model.abandon(p,o.id);
  }
  return Object.freeze({active,model,prepare,offer,accepted,accept,abandon});
})();
