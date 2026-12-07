/* Cycle 159 — narrative read-only prototype. */
const SEA_ECHOES=(function echoes(W){
 const voices=Object.freeze({sobreviventes:"Sobreviventes",corte:"Corte Feérica",culto:"Culto de Dagon"});
 const table=[
 ["porto","sobreviventes","Feirante humana","A bênção não carrega sacos. Se a próxima barca não chegar, vamos repartir o que sobrou antes de vender."],
 ["porto","corte","Escrivão itinerante","As colheitas de Portomonte prosperam. Seria sensato reconhecer em contrato quem pode garantir sua circulação."],
 ["porto","culto","Marinheiro de passagem","Chamam de milagre a água limpa junto ao templo. Pergunto-me o que o mar recebe em troca."],
 ["demeter","sobreviventes","Jardineira do santuário","A pedra dá alimento, mas precisa de mãos. Há mais gente pedindo abrigo do que gente para cuidar dos canteiros."],
 ["demeter","corte","Mercador licenciado","A devoção tem seu lugar. As despesas de transportar grão precisam de garantias menos misteriosas."],
 ["demeter","culto","Peregrino anônimo","Há quem diga que a maré não esquece a água que lhe tiram. Eu não ficaria sozinho na praia."],
 ["ruin","sobreviventes","Carregador orc","Os homens da Caatinga e os da costa já lutaram juntos. Hoje discutem até quem tem direito ao último barril."],
 ["ruin","corte","Agente de cobrança","Uma estrada sem dono é uma estrada que qualquer saqueador pode fechar. Oferecemos ordem, mediante condições."],
 ["ruin","culto","Catador de destroços","Encontrei uma corda sem nó, mas presa por dentro da pedra. Joguei de volta. Não quero saber quem puxava."],
 ["reef","sobreviventes","Marinheira tabaxi","Meus parentes voltam das viagens com histórias. Desta vez trouxeram uma lista de barcos que não regressaram."],
 ["reef","corte","Intermediário estrangeiro","As ilhas guardam suas próprias tradições. Um tratado de passagem nos serviria melhor que uma bandeira fincada à força."],
 ["reef","culto","Passageiro encapuzado","Os monges contam as horas pelo silêncio. Ouvi um sino debaixo d'água entre duas dessas horas."],
 ["altar","sobreviventes","Sobrevivente de um ataque","Não procurem apenas ouro nos barcos perdidos. Quem nos levou queria gente viva."],
 ["altar","corte","Informante costeiro","Os ataques não seguem a contabilidade de um pirata. Quem compra passagem não compra necessariamente segurança."],
 ["altar","culto","Devoto do deus-peixe","O que chamam de perda pode ser oferenda. O que chamam de salvação pode ser apenas adiamento."]
 ];
 const rumors=Object.freeze(table.map(([node,faction,speaker,text],i)=>Object.freeze({id:"EC-"+String(i+1).padStart(2,"0"),node,faction,speaker,text,classification:"rumor-ficcional"})));
 const nodes=Object.fromEntries(W.nodes.map(n=>[n.id,n.name])),routes=Object.fromEntries(W.routes.map(r=>[r.id,r]));
 const label=id=>voices[id]||"sem autoridade definida";
 function narrate(e){if(!e||!Number.isSafeInteger(e.round)||e.round<1||e.round>W.maxRounds||typeof e.id!=="string")return null;const n=nodes[e.subject],r=routes[e.subject],route=r?nodes[r.from]+" → "+nodes[r.to]:null;let title,body;
 switch(e.kind){
 case "shortage":case "crisis":if(!n||!Number.isSafeInteger(e.amount)||e.amount<=0)return null;title=e.kind==="crisis"?"O segundo ciclo de escassez":"Falta no cais";body=n+": faltaram "+e.amount+" unidades de suprimentos"+(e.kind==="crisis"?" após dois ciclos consecutivos de escassez.":".")+" A crônica não identifica quem passou fome.";break;
 case "recovery":if(!n||!Number.isSafeInteger(e.previousStreak)||e.previousStreak<1)return null;title="Os armazéns respiram";body=n+": o abastecimento voltou a atender a demanda registrada após "+e.previousStreak+" ciclo(s) de escassez.";break;
 case "authority":if(!n||![null,...W.factions].includes(e.from)||![null,...W.factions].includes(e.to)||e.from===e.to)return null;title="A bandeira muda";body=n+": "+label(e.from)+" → "+label(e.to)+". A autoridade do modelo mudou; isso não prova conquista militar.";break;
 case "blockade":case "reopened":if(!route)return null;title=e.kind==="blockade"?"Passagem interditada":"Passagem reaberta";body=route+": "+(e.kind==="blockade"?"o despacho registrou bloqueio.":"o despacho já não registra bloqueio.")+" A crônica não descreve uma batalha.";break;
 case "capture":case "detention":if(!route||!Number.isSafeInteger(e.amount)||e.amount<=0)return null;title=e.kind==="capture"?"Carga confiscada":"Carga retida";body=route+": "+e.amount+" unidade(s) retornaram à origem por "+(e.kind==="capture"?"captura":"retenção")+". Nenhuma morte é inferida.";break;
 case "relief":if(!n||e.cost!==4||e.production!==2)return null;title="Mãos nos armazéns";body=n+": foram pagos 4 de ouro para financiar produção adicional de 2 suprimentos no próximo despacho.";break;
 case "negotiation":if(!n||e.cost!==2||!W.factions.includes(e.authority)||!Number.isSafeInteger(e.gain)||e.gain<1||e.gain>5)return null;title="Uma audiência comprada";body=n+": negociação com "+label(e.authority)+", custo 2 de ouro, relação +"+e.gain+". Não equivale a juramento.";break;
 default:return null;
 }return {id:e.id,round:e.round,kind:e.kind,subject:e.subject,title,body,classification:"registro-do-modelo"};}
 function read(s,node){if(!nodes[node])return null;const region=s?.nodes?.[node];if(!region||!Array.isArray(s.chronicle?.events))return null;const rows=s.chronicle.events.map(narrate).filter(Boolean).filter(e=>e.subject===node||routes[e.subject]?.from===node||routes[e.subject]?.to===node);return {node,name:nodes[node],round:s.round,authority:W.control(region),stock:region.stock,shortage:region.shortage,rumors:rumors.filter(r=>r.node===node).map(r=>({...r})),chronicle:rows};}
 return Object.freeze({rumors,narrate,read,voices});
})(typeof module!=='undefined'?require('../guerra-tres-bandeiras/history.js'):SEA_HISTORY);
if(typeof module!=='undefined')module.exports=SEA_ECHOES;
