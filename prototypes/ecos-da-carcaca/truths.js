/* Cycle 163 — faction publications, read-only projection of v145 material history. */
const SEA_TRUTHS=(function truths(W,E){
 const factions=Object.freeze([
  Object.freeze({id:"sobreviventes",name:E.voices.sobreviventes,genre:"Manifesto popular",publisher:"Folha dos Cais",interest:"Abastecimento, autonomia local e trabalho coletivo."}),
  Object.freeze({id:"corte",name:E.voices.corte,genre:"Boletim comercial / proclamação",publisher:"Chancelaria das Rotas",interest:"Licenças, previsibilidade tributária e autoridade sobre as rotas."}),
  Object.freeze({id:"culto",name:E.voices.culto,genre:"Sermão / folha devocional",publisher:"Vigília da Maré",interest:"Conversão religiosa e interpretação ritual das adversidades."})
 ]);
 // Each row is a proposed fictional argument, not a report or a new historical fact.
 const texts={
 shortage:[
 ["O pão não é privilégio","Se falta suprimento, que se abram as contas e se discutam as reservas. Quem trabalha no cais deve ter voz na distribuição."],
 ["Pela regularidade do abastecimento","A falta registrada exige compromissos de entrega verificáveis. Recomendamos contratos de passagem e inspeção sob uma autoridade reconhecida."],
 ["A primeira advertência","Irmãos, lede a falta como chamado à vigília. Não confundais um armazém abastecido com a salvação da alma."]],
 crisis:[
 ["Duas marés de falta","Uma falta que se repete não pode ser tratada como mero azar. Reivindicamos contagem pública de reservas e distribuição segundo as necessidades."],
 ["Medidas extraordinárias de circulação","A persistência da escassez recomenda supervisão temporária dos despachos. Nenhuma concessão deve escapar à disciplina dos contratos."],
 ["Quando a segunda onda chega","Duas voltas da falta: para nós, um sinal que pede exame da fé. Que a comunidade se reúna e escute os sacerdotes da maré."]],
 recovery:[
 ["O direito de respirar","O abastecimento voltou a atender a demanda registrada. Defendamos o acesso conquistado e não entreguemos a distribuição a novos senhores."],
 ["Restabelecida a regularidade","A normalização é ocasião para renovar garantias comerciais. Propomos que a circulação regular se torne obrigação contratual."],
 ["A calmaria também prova","A cessação da falta não dispensa a vigília. Agradeçamos a maré sem presumir que entendemos seus desígnios."]],
 authority:[
 ["Bandeiras não alimentam","Mudou a autoridade registrada. Perguntemos a quem cabe decidir sobre o trabalho, a circulação e o pão, seja qual for o estandarte."],
 ["Comunicado de jurisdição","A mudança de autoridade requer que sejam esclarecidos os direitos de passagem e os deveres de cada contratante. A continuidade dos negócios é prioridade."],
 ["O trono e a corrente","As autoridades mudam; nossa fé afirma que nenhuma bandeira possui o fundo do mar. Julguemos a nova situação à luz dos ritos."]],
 blockade:[
 ["O cais não pode viver fechado","A passagem está bloqueada no despacho. Reivindicamos sua reabertura por meios que protejam marinheiros e abasteçam as comunidades."],
 ["Aviso de interdição","Enquanto perdurar o bloqueio registrado, recomendamos suspender compromissos de entrega nessa rota e negociar condições formais de passagem."],
 ["A porta fechada","Uma rota fechada lembra aos fiéis os limites do domínio mortal. Que ninguém confunda o mapa com a vontade das profundezas."]],
 reopened:[
 ["Que a passagem sirva a todos","O despacho já não registra bloqueio. Exigimos que a circulação reaberta não seja convertida em privilégio dos que podem pagar."],
 ["Retomada das operações","A rota deixou de constar como bloqueada. Sugerimos revisar contratos e condições de acesso antes de restabelecer os despachos."],
 ["O caminho concedido","A abertura da passagem é ocasião para oração, não certificado de proteção divina. Nossa vigília prossegue."]],
 capture:[
 ["O porão não é de quem manda","O registro aponta carga retornada à origem por captura. Defendemos a publicidade das contas e a voz dos trabalhadores nas decisões sobre a carga."],
 ["Nota sobre confisco","A captura registrada exige conferência documental e avaliação dos compromissos de entrega. Reivindicamos instâncias reconhecidas de arbitragem."],
 ["O que retorna","Uma carga que retorna por captura pode ser lida como advertência contra a soberba. Essa é nossa leitura, não prova de intervenção da maré."]],
 detention:[
 ["Quem paga pela espera?","A carga retida retornou à origem no registro. Reivindicamos que as perdas e os riscos da espera não sejam transferidos a quem trabalha."],
 ["Circular sobre retenções","A retenção registrada requer revisão das condições de passagem. Solicitamos esclarecimento formal antes de assumir novas obrigações."],
 ["O tempo não pertence aos mercadores","A retenção nos convida a pensar na paciência e na dependência dos mortais. Que os fiéis não tomem o atraso por revelação comprovada."]],
 relief:[
 ["O trabalho sustenta o cais","Há financiamento registrado para produção adicional no próximo despacho. Defendemos que quem realiza o mutirão decida como repartir seus frutos."],
 ["Registro de aporte produtivo","O aporte registrado deve ser acompanhado da produção prevista e de sua prestação de contas. Defendemos compromissos claros para proteger o investimento."],
 ["Mãos e promessa","A contribuição ao mutirão pode ser recebida como gesto de devoção. Que o fruto ainda esperado não seja anunciado como milagre já consumado."]],
 negotiation:[
 ["Quem tem acesso à audiência?","O pagamento e a melhora de relação estão registrados. Queremos que a possibilidade de negociar não seja reservada a quem dispõe de ouro."],
 ["Boletim de entendimento","A negociação registrada melhorou uma relação com a autoridade. Consideramos o diálogo formal útil, sem confundi-lo com juramento ou garantia de acesso."],
 ["O preço da palavra","A audiência negociada lembra a fragilidade dos acordos terrenos. Para nossa vigília, a fidelidade espiritual não se compra com ouro."]]
 };
 function issue(event){
  const fact=E.narrate(event);
  if(!fact||!Object.hasOwn(texts,fact.kind)||fact.id!==fact.round+":"+fact.kind+":"+fact.subject)return null;
  return {fact:{...fact},publications:factions.map((f,i)=>({id:fact.id+":"+f.id,eventId:fact.id,round:fact.round,subject:fact.subject,kind:fact.kind,faction:f.id,publisher:f.publisher,genre:f.genre,title:texts[fact.kind][i][0],body:texts[fact.kind][i][1],classification:"interpretacao-faccional",canonical:false}))};
 }
 function read(state,node="all",faction="all",kind="all"){
  if(node!=="all"&&!W.nodes.some(n=>n.id===node))return null;
  if(faction!=="all"&&!factions.some(f=>f.id===faction))return null;
  if(kind!=="all"&&!Object.hasOwn(texts,kind))return null;
  if(!Array.isArray(state?.chronicle?.events))return null;
  const seen=new Set(),items=[];
  for(const event of state.chronicle.events){
   const bundle=issue(event);if(!bundle||seen.has(bundle.fact.id))continue;
   const f=bundle.fact,route=W.routes.find(r=>r.id===f.subject);
   if(node!=="all"&&f.subject!==node&&route?.from!==node&&route?.to!==node)continue;
   if(kind!=="all"&&f.kind!==kind)continue;
   seen.add(f.id);
   items.push({fact:f,publications:bundle.publications.filter(p=>faction==="all"||p.faction===faction)});
  }
  return items;
 }
 return Object.freeze({factions,kinds:Object.freeze(Object.keys(texts)),issue,read});
})(typeof module!=="undefined"?require("../guerra-tres-bandeiras/history.js"):SEA_HISTORY,typeof module!=="undefined"?require("./echoes.js"):SEA_ECHOES);
if(typeof module!=="undefined")module.exports=SEA_TRUTHS;
