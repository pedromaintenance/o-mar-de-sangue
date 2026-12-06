# v134 — Controle de Avarias (06-D)

Candidata experimental, PR #109. Requer laboratório de arsenal e avarias com perfil RAM. URL: `index.html?economyLab=current&economyVisual=legacy&economyStage=2&damageLab=1&arsenalLab=1&repairLab=1`. No Porto: TESTAR REPAROS · V134. Sem repairLab=1 a v133 permanece inalterada. Não modifica campanha, contratos, preços, recompensas, atributos persistentes ou save canônico.

## Regras

- 2 kits por expedição, 3 segundos de tempo ativo por reparo, +25 pontos de integridade em um componente (máximo 100). Casco não é reparado por kits; regeneração existente não é alterada.
- Escolher velas, leme, bombordo ou estibordo. Componentes íntegros não iniciam reparo. Componentes em zero podem ser recuperados. Alvo travado durante trabalho.
- Reparar cancela carga das duas baterias, bloqueia disparos e arrancada até fim/cancelamento; não bloqueia navegação normal. Não inicia durante arrancada. Exige soltar e reacionar os canhões depois.
- Dano aceito por damageShip (canhão, colisão, monstro etc.) interrompe imediatamente. Impacto rejeitado por invulnerabilidade não interrompe. Cancelamento manual ou dano não gasta kit nem dá recuperação parcial. Kit consumido somente na conclusão. Encerramento da viagem cancela trabalho pendente. Pausa, carta e atracação suspendem o relógio; sem avanço em menus. Perdas diretas de casco em escolhas de ilha não passam por damageShip e não são tratadas como impacto de combate.
- Tempo por quadro limitado a 0,05 s, igual à simulação. O reparo avança no final do update, após colisões e projéteis. Nada altera o combate padrão fora do modo opt-in. Inimigos não reparam componentes nesta etapa.

## Controles

G / direcional esquerdo do Xbox / painel ALVO: alternar componente. H / direcional direito / painel AÇÃO: iniciar ou cancelar. Mesma função para teclado, controle e roteador de toque. Painéis acima do leme virtual, com integridade, quantidade de kits e progresso. Direcional dos menus mantém prioridade. Sem novos assets.

## Relatórios e QA

Formato exclusivo mar-de-sangue-repair-lab, prefixo reparos-lab-, com estoque, componente escolhido, tentativas, conclusões, interrupções por dano, cancelamentos, encerramentos, segundos trabalhados e integridade recuperada por componente. Inclui arsenal e avarias, crédito real zero. 45 verificações puras executadas no ambiente JS. Teste Node exercita métodos reais em VM; fixture Chromium verifica teclado, roteador de toque, direcional sintético, dano, pausa, conclusão pelo update real e exportação; execução ainda pendente. CI, legibilidade e controles físicos pendentes. Coeficientes provisórios, sem playtest humano. Próximo: 06-E Direito de Presa.
