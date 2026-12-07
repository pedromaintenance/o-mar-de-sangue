/* Cycle 160 — local dialogue memory, read-only territorial access. */
const SEA_VOICES=(function voices(E,W){
 const profiles=[
 ["Mara das Cestas","Humana da Costa Sul","Rebelde silenciosa","Vender o excedente sem deixar as famílias sem alimento","Que a dívida a obrigue a vender sua última semente","Tenho duas medidas escondidas para o dia em que o celeiro público não abrir. Não diga de quem são."],
 ["Iriel Voss","Elfo itinerante","Colaborador oportunista","Receber comissão por contratos de passagem","Perder o patrono e ficar sujeito aos próprios credores","As cláusulas que ofereço aos capitães não são as mesmas que assinei com meu senhor."],
 ["Nuno Sal","Humano da Costa Sul","Pactuado com o mar","Comprar uma passagem para fora da costa","Ouvir novamente a voz que atribui às águas","Uma vez prometi devolver ao mar tudo que ele me desse. Hoje não consigo contar o que ainda lhe devo."],
 ["Lídia Raiz","Humana da Costa Sul","Devota de Deméter","Manter sementes, irrigação e abrigo funcionando","Que a escassez transforme hóspedes em mão de obra cativa","Anoto em separado as famílias que não conseguem pagar. É a minha maneira de não deixar que desapareçam da conta."],
 ["Serel Âmbar","Meio-elfo","Mercador licenciado","Recuperar o investimento nas cargas","Que uma rota fechada leve consigo seu crédito","O preço que cobro inclui uma dívida antiga. Nem toda a margem vai para mim."],
 ["O Peregrino de Linho","Humano","Devoto de uma ordem não identificada","Conseguir alimento e pouso sem apresentar documentos","Ser reconhecido pelo nome que abandonou","Não sei se sonhei com o sino ou se o ouvi. Prefiro não chamar isso de revelação."],
 ["Brag d'Areia","Orc da Caatinga","Trabalhador autônomo","Receber por descarregar barris sem ser roubado","Que a hostilidade entre costa e sertão lhe tire o trabalho","Meu irmão está do outro lado da costa. Não quero escolher uma bandeira para poder procurá-lo."],
 ["Vesra Tinta","Humana","Informante da Corte","Manter o posto de cobrança e pagar seus subordinados","Ser responsabilizada pela perda de autoridade","Meu superior quer nomes, não explicações. Alguns nomes nos relatórios são inventados por mim."],
 ["Téo da Rede","Humano da Costa Sul","Contrabandista neutro","Vender metal e madeira recuperados","Que os destroços o levem aonde não quer ir","Aquela corda? Guardei um pedaço. É uma péssima ideia, eu sei."],
 ["Nima Sete-Ventos","Tabaxi das ilhas","Rebelde silenciosa","Sustentar sua tripulação e levar notícias às ilhas","Voltar para casa sem seus companheiros","Tenho vergonha de admitir que já deixei um barco para trás para salvar o meu."],
 ["Talun das Contas","Tortle das ilhas monásticas","Intermediário pragmático","Manter as travessias abertas sem entregar a autonomia das ilhas","Que um tratado vire obrigação perpétua","Faço negócios com a Corte, mas guardo uma cópia das contas longe dela."],
 ["Sibil","Viajante de origem não declarada","Devoto de uma ordem antiga","Obter passagem sem revelar a própria rota","Que suas experiências sejam tomadas por confissão de culto","Se alguém perguntar pelo sino, não diga que fui eu quem ouviu. Nem sei se o som veio do mar."],
 ["Ema do Casco Partido","Humana da Costa Sul","Refugiada traumatizada","Encontrar desaparecidos e sair das águas perigosas","Ser capturada novamente","O nome que dei ao barqueiro não é o meu. Preciso que continue assim."],
 ["Rovan Cinza","Meio-orc","Informante remunerado","Ser pago por notícias verificáveis de rotas","Vender uma informação falsa e perder a proteção","Meu contratante não quer saber se os desaparecidos voltam. Só quer saber quanto custa perder um navio."],
 ["O Vigia das Marés","Kuo-Toa","Devoto de Daegon","Sustentar sua comunidade e cumprir seus ritos","Que sua própria fé seja julgada insuficiente","Não confunda meu medo de falhar com uma prova de que o deus me respondeu."]
 ];
 const npcs=Object.freeze(E.rumors.map((r,i)=>{const [name,people,position,interest,fear,secret]=profiles[i];return Object.freeze({id:"VC-"+String(i+1).padStart(2,"0"),rumorId:r.id,node:r.node,voice:r.faction,occupation:r.speaker,name,people,position,interest,fear,secret,rumor:r.text});}));
 const byId=Object.fromEntries(npcs.map(x=>[x.id,x]));
 const topics=Object.freeze(["work","fear","news","secret"]),approaches=Object.freeze(["listen","press"]);
 const viewpoints=Object.freeze({
 shortage:["Quem depende desse carregamento vai sentir a falta. Não sabemos quem ficou sem comer.","Sem regularidade não há contrato que sobreviva. Quero garantias, não promessas.","Os armazéns vazios fazem alguns escutar o mar. Isso não demonstra a vontade de um deus."],
 crisis:["Duas rodadas de falta não se resolvem com discursos. Precisamos de gente e mantimentos.","O risco de continuar fornecendo subiu. Quem vai assumir a próxima perda?","Há quem procure um sentido ritual para a falta. Eu não posso demonstrá-lo."],
 recovery:["Que o abastecimento continue, antes de celebrar.","A rota voltou a ter valor. Resta saber por quanto tempo.","O retorno da carga não me diz o que as águas desejam."],
 authority:["Mudar a bandeira não garante que a vida melhore.","Quem assina os próximos documentos? É a pergunta que importa para meu ofício.","A autoridade dos homens não encerra a questão do sagrado."],
 blockade:["Se a passagem fecha, a gente precisa encontrar outro caminho para abastecer a costa.","Uma rota interditada muda o risco de cada contrato.","Uma passagem fechada alimenta presságios; não prova sua causa."],
 reopened:["Tomara que agora os carregamentos cheguem.","Podemos voltar a discutir o preço da travessia.","Passagem aberta não significa mar seguro."],
 capture:["A carga voltou à origem. O destino ainda precisa de mantimentos.","Confisco é risco comercial, mesmo sem perda da carga.","Uma carga devolvida não é, por si só, um sinal dos deuses."],
 detention:["A carga não chegou a quem a esperava. Precisamos saber o que acontece a seguir.","Retenção e entrega não são a mesma coisa nos livros.","Um atraso nas águas não me autoriza a anunciar um milagre."],
 relief:["O dinheiro foi comprometido; veremos a produção no próximo despacho.","Quero conferir a produção adicional, não só o pagamento.","Quem oferece recursos pode ter muitas razões; não conheço a vontade divina."],
 negotiation:["A relação melhorou, mas os compromissos de cada lado ainda importam.","Uma audiência tem preço. Uma aliança é outra questão.","Uma negociação entre autoridades não constitui um pacto com o mar."]
 });
 const publicNPC=n=>({id:n.id,node:n.node,voice:n.voice,occupation:n.occupation,name:n.name,people:n.people,position:n.position});
 function create(){return {relations:Object.fromEntries(npcs.map(n=>[n.id,{trust:0,credited:[],pressured:false,revealed:false}])),log:[]};}
 function list(node){return npcs.filter(n=>n.node===node).map(publicNPC);}
 function view(d,id){const n=Object.hasOwn(byId,id)?byId[id]:null,r=d?.relations?.[id];return n&&r?{...publicNPC(n),trust:r.trust,revealed:r.revealed}:null;}
 function talk(d,s,node,id,topic,approach,eventId=null){
  const n=Object.hasOwn(byId,id)?byId[id]:null,r=d?.relations?.[id];if(!n||n.node!==node||!r||!topics.includes(topic)||!approaches.includes(approach)||!E.read(s,node))return null;
  const local=E.read(s,node),event=eventId===null?local.chronicle.at(-1):local.chronicle.find(e=>e.id===eventId);if(topic==="news"&&eventId!==null&&!event)return null;if(topic!=="news"&&eventId!==null)return null;
  let text,kind="testemunho-ficcional",evidence=null;const before=r.trust;
  if(topic==="secret"){if(r.trust<2||approach==="press"){text="Não vou falar disso com você.";kind="recusa";}else{text=n.secret;kind="confidencia-ficcional";r.revealed=true;}}
  else if(topic==="work")text="O que eu preciso? "+n.interest+".";
  else if(topic==="fear")text="O que eu temo? "+n.fear+".";
  else if(!event){text=n.rumor;kind="rumor-ficcional";}
  else{const i=W.factions.indexOf(n.voice);text=viewpoints[event.kind][i];kind="interpretacao-ficcional";evidence={...event};}
  if(approach==="press"&&!r.pressured){r.trust=Math.max(-1,r.trust-1);r.pressured=true;}
  if(approach==="listen"&&topic!=="secret"&&!r.credited.includes(topic)){r.trust=Math.min(3,r.trust+1);r.credited.push(topic);}
  const row={npc:id,node,round:s.round,topic,approach,kind,text,evidence,trustBefore:before,trustAfter:r.trust};d.log.push(row);return {...row,evidence:evidence?{...evidence}:null};
 }
 return Object.freeze({create,list,view,talk,topics,approaches});
})(typeof module!=='undefined'?require('./echoes.js'):SEA_ECHOES,typeof module!=='undefined'?require('../guerra-tres-bandeiras/history.js'):SEA_HISTORY);
if(typeof module!=='undefined')module.exports=SEA_VOICES;
