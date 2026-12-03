# CT-001 — Ciclo 11: Operação Mar de Provas
**Data:** 03/12/2026 · PWA candidato v130 · gameplay 0.8.

## Base
v129 integrada pelo [PR #107](https://github.com/pedromaintenance/o-mar-de-sangue/pull/107), commit d366de5d. [CI integrado](https://github.com/pedromaintenance/o-mar-de-sangue/actions/runs/47218787058): 81/81 lógica e 27/27 Chromium, 33 workflows verdes.

## Matriz de homologação
O Observatório `ct001-playtests.html` agora apresenta 27 células: M2/M10/M25 × sementes 20261110/1234/9876 × rotas free/loot/sell. Cada célula abre o laboratório dedicado em outra aba com parâmetros validados, por exemplo:
`?contractLab=ct001&ct001Stage=2&ct001Seed=20261110&ct001Trial=M2-S20261110-free`

A rota pretendida aparece no porto e no relatório, mas não obriga a escolha. Uma tentativa pode falhar antes da decisão; esse fracasso conta para cobertura. Uma escolha distinta da planejada é um desvio, que continua no histórico geral, porém não completa a célula. Repetições reais são amostras adicionais; exportações repetidas da mesma expedição não são.

## Identidade e integridade
O resultado recebe uma identidade gerada uma única vez no encerramento da viagem (UUID quando disponível, identificador aleatório com timestamp como fallback). Exportações repetidas conservam runId e generatedAt. O schema 2 recebe campos opcionais release, trialId e intendedRoute; o observatório continua aceitando schemas 1/2 anteriores. Validações rejeitam identificadores malformados e incompatibilidades entre cenário, semente, preset e rota planejada. O modo dedicado não grava a preferência sandbox ao iniciar o teste. Em cenários planejados, partidas de campanha e outros contratos são bloqueados pelo comando de partida do porto. As demais ações de gestão do porto continuam disponíveis e não constituem um sandbox integral de save; para isolamento total da gestão, utilizar o laboratório RAM.

A cobertura só considera v130, identificadores válidos e relatórios de benchmark com célula correspondente. IDs deduplicam uma viagem. Relatórios legados ainda usam chave de metadados, que não garante deduplicação de reexportações antigas. O protocolo não autentica autoria, não comprova origem humana e não controla o mapa integralmente. Nenhuma aprovação automática, mesmo com 27/27 células cobertas.

## Procedimento
1. Abrir Observatório na versão v130 e escolher uma célula pendente.
2. No porto, selecionar TESTAR CT-001 e jogar naturalmente, seguindo a rota pretendida quando possível.
3. Exportar TESTE CT-001 (JSON) e ECONOMIA (JSON) quando disponível, inclusive em derrotas/retiradas.
4. Importar os JSONs CT-001 no Observatório. O painel calcula cobertura, tentativas válidas, vitórias e desvios; a síntese inclui a matriz.
5. Guardar todos os arquivos originais: o painel é volátil e recarregar descarta os dados importados. Reimportar restaura a análise. Nada é enviado a servidor.
6. Para comparação econômica, coletar também relatórios reais de missões e executar o comparador v126. Para consequências em viagem seguinte, usar o fluxo RAM v127.
7. Registrar dispositivo e impressões de combate separadamente; a matriz não mede FPS físico nem diversão.

## Validação
318 asserções direcionadas aprovadas em ambiente JS com módulos Node simulados: protocolo 107, laboratório 63, analytics 43, benchmark 105. Acrescentada suíte Chromium de link, retirada controlada, exportação repetida, importação, cobertura e verificação de bytes do save. Execução remota ainda não confirmada. Inventário esperado 82 lógica + 28 Chromium = 110.

## Limite e decisão
Não houve playtest humano recebido. Sem alteração de gameplay, preços, recompensas, schema de save ou aprovação do catálogo. O CT-001 permanece enabled:false; CT-002 aguarda aprovação editorial e econômica. A próxima etapa do contrato requer evidência empírica; não repetir ciclos de instrumentação sem uma necessidade concreta. Outras frentes independentes do roadmap podem ser estudadas sem ativar contratos.
