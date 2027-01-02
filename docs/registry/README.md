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
12 mecânicas e requisitos adicionais, 4 testes catalogados e inspecionados parcialmente. Acumulado: 12 funcionalidades, 79 mecânicas, 79 requisitos, 39 testes, 209 IDs únicos. Referências, caminhos, reciprocidade e correspondência requisito/teste conferidos, zero erros. 73/79 com associação candidata; seis lacunas de associação identificadas. Nenhuma execução nova ou alteração de gameplay. Próximo: fechar lacunas, CT-001, arquitetura de persistência e UI. D09 aguarda aprovação; D10 em desenvolvimento.

## D10-F — CT-001 e persistência
11 mecânicas e requisitos adicionais, 3 testes catalogados. TST-035 associado após leitura integral; TST-040/041 conforme auditoria D09; TST-042 candidato por nome, leitura pendente. TST-036 restringido a ENV-007: teste visual não comprova física. Corrigida precedência de monstro em ENV-003. Acumulado: 15 funcionalidades, 90 mecânicas, 90 requisitos, 42 testes, 237 IDs únicos; 79/90 com associação candidata; lacunas: PRO-002, COM-006, COM-014, COM-015, ENV-001, ENV-002, ENV-003, ENV-004, ENV-005, ENV-006, DAT-001. Integridade referencial: 0 erros. Nenhuma execução nova. D09 aguarda aprovação; D10 em desenvolvimento. Próximo: interface, esquemas e auditoria de cobertura.

## D10-G — interface e interação
11 mecânicas e requisitos adicionais, 6 testes catalogados após inspeção parcial de asserções. Acumulado: 16 funcionalidades, 101 mecânicas, 101 requisitos, 48 testes, 266 IDs únicos. 87/101 com associação candidata; lacunas: PRO-002, COM-006, COM-014, COM-015, ENV-001, ENV-002, ENV-003, ENV-004, ENV-005, ENV-006, DAT-001, UI-002, UI-004, UI-008. TST-047 ainda sem associação específica. Integridade referencial: 0 erros. UI-001 associação parcial (HUD inicial, não persistência). Nenhuma execução nova ou mudança de gameplay. D09 aguarda aprovação; D10 em desenvolvimento. Próximo D10-H: schemas, consolidação e validação formal.
