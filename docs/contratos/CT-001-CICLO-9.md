# CT-001 — Ciclo 9: A Batalha pelo Dízimo

**Data:** 03/12/2026 · revisão 0.8 · PWA candidato v128. CT-001 continua experimental.

## Base
A v127 passou em 79/79 testes lógicos, 26/26 Chromium e 33 workflows associados. [PR #105 integrado](https://github.com/pedromaintenance/o-mar-de-sangue/pull/105), commit 351fff1d. [CI](https://github.com/pedromaintenance/o-mar-de-sangue/actions/runs/47208968001).

## Tática
- Transporte e escolta usam spawn estrito: sem fallback distante no centro do mundo. Escoltas nascem a aproximadamente 215–475 unidades do transporte, não do jogador; verificações de distância do jogador, casco, ilhas e outros navios.
- Composição original preservada: 2 escoltas nas missões 2–10, 3 em 11–15, 4 a partir de 16. Se algum spawn falhar, todo o grupo recém-criado é descartado sem loot, e o manifesto pode ser tentado novamente. O mesmo vale para os dois cobradores da contraemboscada.
- A escolta tenta retomar posições relativas ao transporte, exceto quando engaja um inimigo próximo. Afastamento excessivo provoca retorno à formação; após captura, escoltas e perseguidores continuam buscando o jogador além do alcance normal da IA. O steering usa desvio local de ilhas e física existente; não é uma formação rígida, não promete alcançar todos os pontos nem faz A* por quadro. Combate próximo volta à IA original.
- O prazo de interceptação exibido passa a governar a fuga. Antes, cruzar a região de saída podia falhar a missão prematuramente. O transporte modera a velocidade conforme distância restante e tempo disponível. A janela é um prazo operacional, não uma previsão exata de chegada. Mesmo se a rota estiver atrasada, a operação fracassa ao término. O navio pode desacelerar consideravelmente perto da saída; avaliar a naturalidade no playtest.
- O prazo separado de abordagem permanece. A mensagem de fracasso não afirma que uma escolta inexistente resgatou o transporte.
- Dano de rocha passa pela regra de avaria de navios capturáveis; inimigos comuns preservam as regras anteriores.

## Validação
Cinco suítes anteriores (estados 64, integração 22, perseguição 106, benchmark 105, navegação 155): 452 asserções. Nova suíte SeaCT001Tactics: 343 asserções, total 795 em ambiente JS com módulos Node simulados. O teste de perseguição anterior conserva a simulação sem cronômetro ativo; o novo teste verifica o limitador de velocidade e o prazo com relógio explícito. Não são partidas empíricas.

Nova suíte Chromium verifica o spawn de produção M2/M25, distâncias e ausência de sobreposição inicial, hostilidade e ausência de falha antes do prazo. Foi adicionada, mas ainda não houve confirmação de execução. Inventário integrado esperado: 80 lógicos + 27 Chromium = 107 arquivos.

## Portão
Prêmios, reputação, efeitos, preços, dificuldade base e regras de campanha preservados. O catálogo segue enabled:false. A revisão 0.8 precisa de CI completo e partidas físicas nas três rotas (M2/10/25), observando perseguição, obstáculos, FPS, prazo, dificuldade e retorno. O steering local pode falhar em canais estreitos; o modelo de prazo e a formação são hipóteses de design que precisam de playtest. CT-002 não deve começar antes de aprovação editorial/técnica do CT-001.
