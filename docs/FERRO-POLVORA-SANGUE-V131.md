# Ferro, Pólvora e Sangue — v131 / ciclo 06-A

Estado: **proposta + protótipo isolado**, não integrado. Base v129 `d366de5dcec365d0bba2bbca48f5d3ae08184ff4`; v130 Mar de Provas continua independente (PR #108). Não há mudança de atributo, preço, prêmio, save, cache PWA, catálogo, CT-001/CT-002 ou runtime.

## Diagnóstico do código

- `Game.js` / `updateShots`: colisão segmentada contra círculos, subtrai casco, chama SEA_BOARDING e contrabateria, depois afundamento. Não há identificação geométrica de componentes ainda.
- `damageShip`: proteção por armadura/rocha/abalroamento e janela de impacto de 330 ms; manter estes contratos na integração inicial.
- `updateCannonCharge` / `fire`: cada bordo carrega independente, uma salva por pressão, recuo e penalidade de brace. Não substituir esses mecanismos.
- `SeaGunnery.js`: contrabateria após 60% da preparação, imunidade 5 s, exclusão de monstros, chefes e aríetes.
- `SeaBoarding.js`: somente capturable; casco <=24% aciona incapacitação legada, aproximação gap -20..138, velocidade própria <=67, relativa <=74. Captura não afunda nem paga loot. Não alterar essa regra no CT-001.
- `SeaHullHUD.js`: casco separado do HUD; sobreposição HTML transparente ao toque. Avarias devem ter indicadores próprios compactos, sem roubar controles.

## Objetivo

Diversificar decisões: afundar, imobilizar, desarmar, abordar ou fugir. Casco permanece condição de sobrevivência; componentes têm estados independentes e efeitos graduais. Sem simular cada canhão ou marinheiro. Usar os sprites atuais primeiro; novas artes serão solicitadas após validar leitura e diversão.

## Protótipo (não são valores canônicos)

Velas, leme, bombordo e estibordo começam em 100. Bala: 18 casco + 8 componente. Corrente: 6 casco + 32 velas/leme. Dispersão: 5 casco + 26 em uma bateria. Alvos são escolhidos por botão no protótipo, não representam hitboxes reais. Nenhuma munição especial substitui a bala contra todos os alvos. Inventário, seleção, cooldown e consumo reais ficam para 06-C. Sem aleatoriedade nesta etapa.

Velas: multiplicador de velocidade/tração de 0,4 a 1. Leme: multiplicador de giro de 0,4 a 1. Bateria: recarga 1 a 2,5 vezes, desabilitada em zero; outro bordo intacto. Casco zero termina o ensaio. Reparo: +25 em um componente, máximo 100, duas cargas por ensaio, não restaura casco; não gasta em componente saudável. A interface simula reparo imediato para avaliar limites; no jogo será canalizado, interrompível e com custo de oportunidade.

Captura experimental: somente alvo explicitamente elegível, vivo, velas e ambas as baterias <=25; mesmos limites geométricos do embarque existente. Captura é terminal e idempotente, não gera dinheiro. O leme não é requisito para preservar escolhas. CT-001 segue exclusivamente com a regra legada. Não incluir chefes, criaturas ou aríetes na primeira integração.

## Sequência de entregas

| Marco | Conteúdo | Aceite |
|---|---|---|
| 06-A / v131 | Modelo isolado, laboratório estático e testes | limites, independência, reversibilidade, terminais, documentação |
| 06-B | Avarias em navios comuns opt-in em expedição RAM; hitboxes orientadas ao casco e feedback | casco/armadura/contrabateria preservados fora do modo; testes de proa/costado/popa, ambos os bordos, controles e FPS |
| 06-C | Seleção de munição, estoques temporários e telemetria separada | evitar troca durante carga, garantir bala padrão, manter uma salva por acionamento, medir escolhas e consumo |
| 06-D | Reparos emergenciais canalizados | interrupção por dano, pausa não avança relógio, limitação e sinalização; não substituir regeneração canônica |
| 06-E | Captura alternativa e decisão política | elegibilidade explícita, captura/destruição mutuamente exclusivas, sem duplicação de recompensas, sem alteração do CT-001 |

## Próxima integração: riscos e testes

- Compor multiplicadores com brace e impulso, sem alterar atributos persistentes; não multiplicar velocidade duas vezes inadvertidamente. Redução de capacidade da bateria jamais deve rearmar disparo sem soltura.
- Definir hitbox local a partir da rotação física (não compensação visual dos sprites), usar ponto real de interseção do segmento. Impactos em rocha e abalroamento ficam como antes até projeto específico. Nenhum dano adicional em modo padrão.
- Impedir espiral de derrota: pisos de mobilidade, reparo limitado, mensagens claras e possibilidade de retirada. Validar níveis iniciais e altos, carga simultânea, rajadas de múltiplos projéteis, escudos e chefes.
- Munição e reparo devem ser acessíveis por teclado, toque e Xbox; não criar novos comandos finais até testar conflitos. Feedback textual além de cor.
- Teste humano: comparar tempo de confronto, tiros por munição, tempo com avarias, capturas/afundamentos/retiradas, reparos usados, percepção de controle. Sem aprovação por simulação. Não usar essas sessões como amostras CT-001.

## Como testar

Abrir `prototypes/ferro-polvora-sangue/index.html` em navegador após baixar a pasta; nenhum servidor ou biblioteca externa. Executar `node prototypes/ferro-polvora-sangue/model.test.cjs`. 49 verificações do modelo executadas no ambiente JS desta intervenção. CI integrado e teste de navegador real ainda pendentes. A pasta não é referenciada por index.html, Game.js ou service worker do jogo.
