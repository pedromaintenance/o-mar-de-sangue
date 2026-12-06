/* v141 — three voyages in RAM; no runtime or persistent storage. */
const SEA_CREW_SOCIETY=(function societyModule(m){
 const maxVoyages=3;
 function create(){return {...m.create(),society:{voyage:1,treasury:0,debt:0,paidDebt:0,totalRecovered:0,totalSharePaid:0,history:[],repayments:[],closed:false,advanced:false}};}
 function close(s){
  const c=s.society,z=s.crew.settlement;
  if(c.closed||!z)return false;
  c.treasury+=z.captain;c.debt+=z.arrears;c.totalRecovered+=z.recovered;c.totalSharePaid+=z.paid;
  c.history.push({voyage:c.voyage,plan:s.plan,officers:[...s.officers],...z,confidence:s.crew.confidence,safety:s.crew.safety,solidarity:s.crew.solidarity});
  c.closed=true;return true;
 }
 function settle(s,mode){const r=m.settle(s,mode);if(r)close(s);return r;}
 function impact(s,amount){const ok=m.impact(s,amount);if(ok&&s.crew.settlement)close(s);return ok;}
 function canPay(s){return s.phase==="port"&&s.society.debt>0&&s.society.treasury>0;}
 function repay(s,mode){
  if(!canPay(s)||!["all","half"].includes(mode))return null;
  const c=s.society,amount=Math.min(c.treasury,mode==="all"?c.debt:Math.ceil(c.debt/2));
  c.treasury-=amount;c.debt-=amount;c.paidDebt+=amount;
  const before=s.crew.confidence;
  if(c.debt===0)s.crew.confidence=Math.min(100,before+10);
  const row={voyage:c.voyage,amount,debt:c.debt,confidence:s.crew.confidence-before};
  c.repayments.push({...row});s.last="Dívida anterior amortizada: "+amount+" ouro.";return row;
 }
 function next(s){
  const c=s.society;
  if(s.phase!=="ended"||!c.closed||c.advanced||!s.crew.settlement||c.voyage>=maxVoyages||s.hull<=0)return null;
  const fresh=create();
  fresh.society={...JSON.parse(JSON.stringify(c)),voyage:c.voyage+1,closed:false,advanced:false};
  fresh.crew.confidence=s.crew.confidence;fresh.crew.solidarity=s.crew.solidarity;fresh.crew.safety=s.crew.safety;
  fresh.crew.share=s.crew.share;fresh.plan=s.plan;c.advanced=true;
  fresh.last="Nova viagem: compromissos anteriores preservados; fadiga recuperada no porto.";
  return fresh;
 }
 function report(s){return {...m.report(s),society:JSON.parse(JSON.stringify(s.society)),crew:{confidence:s.crew.confidence,safety:s.crew.safety,solidarity:s.crew.solidarity}};}
 return Object.freeze({...m,maxVoyages,create,settle,impact,canPay,repay,next,report});
})(typeof module!=='undefined'?require('./specialization.js'):SEA_CREW_SPECIALIZATION);
if(typeof module!=='undefined')module.exports=SEA_CREW_SOCIETY;
