# Ciclo de execução — D02

Baseline e8e0f2154b7d4c0aa9f36fcf93a4243c43866405. Fonte [Game.update L1996–2131](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/Game.js#L1996-L2131).

1. Amostra desempenho, lê gamepad e atualiza música.
2. Retorna se ended/sinking; reseta carga dos canhões em atlas, ilha ou pausa.
3. Trata atlas, atracação e pausa com retornos antecipados; física não avança nesses ramos. Candidato de atracação é verificado antes do ramo de pausa: investigar precedência em testes.
4. dt = min(delta/1000, 0.05); incrementa relógios; descoberta do atlas em intervalos de 0.5 s; mar redesenhado quando waveElapsed > 0.065.
5. Atualiza impulso, combina teclado/joystick/gamepad com clamp [-1,1], rotação, carga, aceleração, atrito exponencial, limite de velocidade e posição.
6. Limites, colisão com ilhas, IA inimiga, clima, moral, ilhas, colisões entre navios. Laço de pares inimigos tem custo quadrático no pior caso.
7. Renderização dos inimigos, animações, projéteis, contratos, efeitos de contrato, eventos políticos, deserção.
8. Tesouros, resgate, horror, progresso de batalha, reparo após 5300 ms sem dano, HUD. Guardas de encerramento interrompem várias etapas.

## Estados e transições

SeaBoot.preload/create -> SeaPort.init/create -> Game.init/create -> Game.update -> Game.finish -> SeaPort(page=result). Atlas, ilha e pausa são flags da cena, não cenas independentes. toggleCaptainMenu (L2967) bloqueia abertura quando ended/sinking/islandDocked/atlasOpen e reseta toque na abertura e fechamento. PortUI.render (L1375) seleciona menu, yard, help, settings, reset, restore, fps-compare, contracts, council, crew, gallery ou result.

## Encerramento

[Game.finish L2985–3085](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/Game.js#L2985-L3085) protege contra dupla contabilização por ended/resultsBanked; encerra efeitos, calcula comissão e bônus, constrói settlement, chama SeaProfile.settle salvo laboratório CT-001 explícito, que gera preview sem gravar campanha. Relatório recebe crônicas e diagnósticos e é passado em memória para SeaPort result. Telemetria econômica tem try/catch para não impedir retorno ao Porto. Retenção do preview: vitória 100%, retirada 75%, derrota 40%; fórmula normal descrita estaticamente em [Economia](../02-game-design/ECONOMY.md); validação dinâmica pendente.

Sem execução dinâmica nesta etapa. O diagrama de estados é descritivo, não uma FSM formal.