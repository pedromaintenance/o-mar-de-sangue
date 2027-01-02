# Matriz de regressão
Baseline e8e0f2154b7d4c0aa9f36fcf93a4243c43866405. Todos os cenários pendentes de execução nesta revisão.

| Área | Cenário | Aceitação |
|---|---|---|
|Save|v3/v4, quota, JSON inválido, rollback|não perder progresso; aviso de falha|
|PWA|online/offline, atualização, recurso ausente|versão correta e save intacto|
|UI|7 viewports de MOBILE.md|sem overflow, ações acessíveis|
|Input|desktop, touch, gamepad, pausa|sem HUD indevido ou toque atravessando modal|
|Resultado|vitória/derrota/retirada|três ações principais, recompensa única|
|Combate|canhões, impulso, colisão, chefes|regras preservadas|
|Economia|compra, cofre, liquidação|saldo e progressão consistentes|
|Política|juramento, renúncia, ecos|guardas e efeitos preservados|
|Contratos|resgate, caça, contrabando, CT001|autorização e liquidação corretas|
|Performance|cenários fixos com FX e inimigos|comparar baseline, sem regressão medida|

Executar runner completo e registrar SHA, logs, screenshots, falhas e exceções.
## Rastreabilidade inicial D09
| ID | Teste existente | Lacuna |
|---|---|---|
| INT-01/02 | [save-restore-3-6c](../../tests/save-restore-3-6c.test.cjs) | SeaProfile real substituído por stub; testar load/store reais |
| INT-03 | mesmo arquivo | revisar cobertura de falha dupla em D13 |
| PWA-01 | [pwa-cache-contract](../../tests/pwa-cache-contract.test.cjs) | manifesto local não prova instalação/atualização real |
| UI-01 | [mobile-compact-menus](../../tests/mobile-compact-menus.test.cjs) | três viewports automatizados; matriz ampliada e julgamento visual pendentes |
