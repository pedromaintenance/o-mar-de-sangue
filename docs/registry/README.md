# Registro estruturado — D10

Baseline e8e0f2154b7d4c0aa9f36fcf93a4243c43866405. Incremental, não exaustivo. IDs permanentes; não reutilizar IDs removidos. Cada arquivo contém schemaVersion, baseline e items. Fonte: caminho relativo à raiz, símbolo e linhas na baseline. implementation indica estado estático; evidence indica tipo de evidência; approval é independente. testIds são candidatos de cobertura, não certificação integral. verification/not_run refere-se à segunda revisão, não ao histórico CI.

- [Funcionalidades](features.json)
- [Mecânicas](mechanics.json)
- [Requisitos](requirements.json)
- [Testes](tests.json)

D10-A: 3 funcionalidades, 14 mecânicas, 14 requisitos e 5 testes. 36 IDs únicos; referências de IDs, caminhos e reciprocidade feature/test conferidas após leitura dos JSON publicados, zero erros. Não houve execução de testes nem validação por JSON Schema. PRO-002 sem teste associado nesta triagem, não afirma ausência na suíte inteira. Próximo: combate, tripulação, política, contratos, interface e persistência; esquemas formais e validação automatizada. Nenhuma aprovação presumida.

## D10-B — combate naval
16 mecânicas e requisitos adicionais, 8 testes inspecionados e registrados. Acumulado: 4 funcionalidades, 30 mecânicas, 30 requisitos, 13 testes, 77 IDs únicos; referências, caminhos e reciprocidade conferidos, zero erros. COM-006/014/015 e PRO-002 ainda sem associação nesta triagem; não significa ausência na suíte. Nenhuma execução nova, nenhuma alteração de gameplay. Próximo: tripulação e política. D09 aguarda aprovação; D10 em desenvolvimento.

## D10-C — tripulação e política
19 mecânicas e requisitos adicionais, 10 testes inspecionados parcialmente e registrados como candidatos. Acumulado: 6 funcionalidades, 49 mecânicas, 49 requisitos, 23 testes, 127 IDs únicos; referências, caminhos, reciprocidade e correspondência requisito/teste conferidos, zero erros. 45/49 mecânicas com associação candidata. Nenhuma execução nova ou alteração de gameplay. Próximo: contratos, exploração e eventos. D09 aguarda aprovação; D10 em desenvolvimento.

## D10-D — contratos, exploração e eventos
18 mecânicas e requisitos adicionais, 12 testes parcialmente inspecionados. Acumulado: 9 funcionalidades, 67 mecânicas, 67 requisitos, 35 testes, 178 IDs únicos. Referências, caminhos, reciprocidade e correspondência requisito/teste conferidos, zero erros. 63/67 com associação candidata. CTR-006 a CTR-008 experimentais; FEAT-CTR mixed. TST-035 catalogado sem associação até análise específica CT001. Nenhuma execução nova ou alteração de gameplay. Próximo: CT001 detalhado, clima, criaturas e regras de ilhas; depois interface e persistência. D09 aguarda aprovação; D10 em desenvolvimento.

## D10-E — clima, ilhas e criaturas
12 mecânicas e requisitos adicionais, 4 testes catalogados e inspecionados parcialmente. Acumulado: 12 funcionalidades, 79 mecânicas, 79 requisitos, 39 testes, 209 IDs únicos. Referências, caminhos, reciprocidade e correspondência requisito/teste conferidos, zero erros. 74/79 com associação candidata; cinco lacunas de associação identificadas. Nenhuma execução nova ou alteração de gameplay. Próximo: fechar lacunas, CT-001, arquitetura de persistência e UI. D09 aguarda aprovação; D10 em desenvolvimento.
