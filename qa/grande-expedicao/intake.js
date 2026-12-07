/* Cycle 158 — offline QA, not part of game runtime. */
const SEA_GE_INTAKE=(function intake(E,L){
 const slots=Object.freeze([
 {id:"GE-01",pair:["helm","gunner"],share:30,payment:"full",intent:"Captura"},
 {id:"GE-02",pair:["carpenter","navigator"],share:30,payment:"full",intent:"Reparo, radar e retirada"},
 {id:"GE-03",pair:["helm","gunner"],share:50,payment:"half",intent:"Afundamento e dívida"},
 {id:"GE-04",pair:["carpenter","navigator"],share:50,payment:"none",intent:"Decisão livre"}
 ].map(x=>Object.freeze({...x,pair:Object.freeze(x.pair)})));
 const samePair=(a,b)=>Array.isArray(a)&&Array.isArray(b)&&a.length===2&&b.length===2&&a.slice().sort().join(",")===b.slice().sort().join(",");
 const integer=(x,max)=>Number.isSafeInteger(x)&&x>=0&&x<=max;
 function inspect(r,id){
  const slot=slots.find(x=>x.id===id),errors=[],deviations=[],warnings=[];
  const z=r?.expedition,t=z?.ticket,c=r?.liveConvoy,o=r?.officers;
  if(!slot)errors.push("Sessão desconhecida");
  if(r?.format!=="mar-de-sangue-prize-lab"||r?.schema!==1||r?.build!=="v152"||r?.expeditionBuild!=="v152"||r?.liveConvoyBuild!=="v151"||r?.officerBuild!=="v150")errors.push("Formato ou marcadores de versão incompatíveis");
  if(r?.campaignCredit!==0||r?.mode!=="sandbox"||r?.contractId!==null)errors.push("Relatório fora do sandbox isolado");
  if(!E.valid(t)||!E.check(t,r))errors.push("Estado físico ou retenção incompatível");
  if(!L.valid(c)||c?.token!==t?.token||!["captured","sunk","withdrawn","unavailable"].includes(c?.outcome))errors.push("Ticket do comboio incompatível");
  if(!samePair(o?.officers,t?.officers)||o?.orders!==z?.orders||!integer(o?.orders,3)||!E.ids.every(k=>integer(o?.stats?.[k],3))||E.ids.reduce((n,k)=>n+(o?.stats?.[k]||0),0)!==3-o?.orders||E.ids.some(k=>!t?.officers?.includes(k)&&o?.stats?.[k]>0))errors.push("Ordens ou oficiais inconsistentes");
  if(!Number.isFinite(r?.activeSeconds)||r.activeSeconds<0)errors.push("Duração inválida");
  if(r?.config?.curve!=="current"||r?.config?.visual!=="legacy"||r?.config?.stage!==10)deviations.push("Preset diferente de M10/current/legacy");
  if(t?.voyage!==1||t?.hull!==60||t?.components?.sails!==55||t?.components?.rudder!==70||t?.components?.port!==20||t?.components?.starboard!==100||c?.convoyId!=="C3-pr"||c?.amount!==1)deviations.push("Condições iniciais diferentes do piloto padrão");
  if(slot&&(!samePair(t?.officers,slot.pair)||t?.share!==slot.share))deviations.push("Oficiais ou carta de partilha diferentes da matriz");
  if(r?.sampleKind!=="unclassified")warnings.push("Classificação de amostra diferente da exportação padrão");
  if(c?.outcome==="unavailable")warnings.push("Alvo indisponível: registrar como achado, não descartar");
  let summary=null;if(!errors.length&&slot){const due=Math.floor(z.recovered*slot.share/100),paid=slot.payment==="full"?due:slot.payment==="half"?Math.floor(due/2):0;summary={token:t.token,convoy:c.convoyId,convoyOutcome:c.outcome,seaOutcome:r.outcome,seconds:r.activeSeconds,hull:z.hull,components:{...z.components},kits:z.kits,ammo:{...z.ammo},orders:z.orders,loot:z.loot,recovered:z.recovered,expected:deviations.length?null:{due,paid,arrears:due-paid,treasury:z.recovered-paid}};}
  return {errors,deviations,warnings,summary};
 }
 function batch(entries){const counts=new Map();for(const e of entries){const token=e.inspection?.summary?.token;if(token)counts.set(token,(counts.get(token)||0)+1);}
  return entries.map(e=>{const i=e.inspection,duplicate=!!i?.summary&&counts.get(i.summary.token)>1;const status=!i?"empty":i.errors.length?"invalid":duplicate?"duplicate":i.deviations.length?"deviation":"consistent";return {...e,duplicate,status};});
 }
 return Object.freeze({slots,inspect,batch});
})(typeof module!=='undefined'?require('../../SeaExpedition.js'):SEA_EXPEDITION,typeof module!=='undefined'?require('../../SeaLiveConvoy.js'):SEA_LIVE_CONVOY);
if(typeof module!=='undefined')module.exports=SEA_GE_INTAKE;
