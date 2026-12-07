# Os Homens do Convés — 07-A / v138 (proposta isolada)

Base congelada v137 `92a9b7a89cbf3093e313bbb33ff774ce5e2beea9`, CI 119/119, 35 workflows aprovados. Roadmap 3.9a prevê timoneiro, artilheiro, carpinteiro e navegador com dois ou três slots; 3.9b interesses materiais e 3.9c especialização. Este ciclo é estudo conceitual autorizado em frente separada, não integração de runtime antes da homologação naval/CT-001.

## Hipótese de design
Dois oficiais escolhidos no porto, três ordens compartilhadas por expedição, nenhuma contratação paga ou bônus permanente. A tripulação ordinária é abstraída: não confundir dois postos de oficiais com apenas dois marinheiros. O capitão continua operando o navio normalmente. Não modelar fome, salários, mortes, disciplina ou moral neste primeiro ciclo. Nenhuma atribuição de personalidade ou lealdade obrigatória por facção.

| Oficial | Ordem ativa | Custo/limite |
|---|---|---|
| Timoneiro | Guinada de ±45° | 1 ordem, perde 20% da velocidade, leme funcional; sem invulnerabilidade |
| Artilheiro | Preparar fogo seletivo, próximo disparo com 1 projétil | 1 ordem ao disparar, munição normal por salva; cancelar antes não gasta; bateria deve ter mais de um projétil |
| Carpinteiro | Mutirão de reparo de 1,5 s em vez de 3 s | 1 ordem e 1 kit ao concluir, +25 pontos; bloqueia disparos, dano interrompe sem gastar |
| Navegador | Revelar contatos com rumo e distância | 1 ordem; contatos fixos no fixture, não leitura real do mapa |

Uma operação ativa por vez; guinada e reconhecimento instantâneos; sem recarga de ordens. Preparação seletiva e mutirão mutuamente exclusivos. Fogo normal e reparo normal continuam disponíveis sem oficiais, desde que haja recursos. Sem alterar valores de casco, armas, recompensas ou kits da v137. Todos os números de oficiais são hipóteses. Fogo seletivo responde à auditoria de excesso de dano, mas não corrige o runtime nesta versão. Navegador não deve substituir radar/carta em etapa futura; testar revelação limitada de rotas e contatos além do campo disponível.

## Protótipo
`prototypes/homens-do-conves/index.html` é laboratório HTML local, sem Phaser, sem assets adicionais, sem storage, sem rede. Simula estado de uma embarcação com quatro projéteis por salva, componentes pré-avariados, dois kits e seis salvas especiais de cada tipo. Contatos e impactos são fixtures. Não simula física, trajetória, carga/recuo reais, interação política ou IA. Botões avançam tempo discreto. Teclado via foco nativo e toque; Xbox e legibilidade física não homologados. Não há arquivos alterados no jogo, cache ou save. Catálogo adicional-dev-resources consultado: HTML/JS nativo basta, não adotar dependência.

75 verificações executadas no modelo JS, teste reproduzível com node prototypes/homens-do-conves/model.test.cjs. Não confundir com CI Node/Chromium ou playtest humano. Próximo passo 07-B: interesses materiais e moral como escolhas narrativas e escassez de trabalho, em protótipo isolado; antes de runtime, homologar v137 e aprovar design de oficiais, comparar as seis duplas e os custos com evidência de jogo. 07-C especialização de navio somente após regras de oficiais estáveis. Não habilitar CT-002.
