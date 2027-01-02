# Segunda revisão de engenharia — aberta

Baseline executável e8e0f2154b7d4c0aa9f36fcf93a4243c43866405; primeira revisão df9321245ca35de53bb013c6ac09057da9d5ecfc. A primeira revisão é material de referência, não homologação. Somente aprovação explícita de Pedro encerra esta revisão. Continuar não equivale a aprovar.

| Ciclo | Entrega verificável | Estado |
|---|---|---|
| D09 | Revisão transversal dos documentos, links, estados, contradições | Aguardando aprovação |
| D10 | Registro granular de requisitos, fonte e testes | Em desenvolvimento |
| D11 | Estados, sequências, contratos entre módulos | Pendente |
| D12 | GDD e manual, separar intenção proposta de regra vigente | Pendente |
| D13 | Auditoria de testes e segurança, evidências CI | Pendente |
| D14 | Simulações verificadas contra código, economia e builds | Pendente |
| D15 | Bíblia narrativa, distinguir cânone de proposta | Pendente |
| D16 | Screenshots, estilos computados, controles e playtest | Pendente |
| D17 | Portal pesquisável, sem duplicar fonte de verdade | Pendente |
| D18 | Automação, verificação cruzada e pacote de aceite | Pendente |

## Critérios
Cada requisito tem ID, fonte versionada, estado de implementação, teste ou lacuna, evidência e limitação. Inventários gerados devem ser reproduzíveis. Não confundir teste histórico com nova execução. Não alterar gameplay incidentalmente. Política pré-alfa permanece vigente. Portal e automação devem justificar manutenção. Bloqueios explícitos não são aprovação.

## Registro D09
Primeira intervenção: corrigir estados obsoletos no GDD e DEPENDENCIES; vincular governança e índice. Restante da revisão transversal ainda pendente. Nenhum aceite registrado.

## D09 — varredura incremental
Arquitetura: 8/8; Game Design: 7/7; Mundo: 7/7. Triagem de estados obsoletos e leitura dirigida, não auditoria integral de regras. NC003–006: GAME_LOOP, INVENTORY, MODULES, OVERVIEW reconciliados. NC007: MISSIONS remete à IA já documentada. NC008: FACTIONS inclui efeitos políticos conferidos em SeaFactionPolitics.js. NC009: PROGRESSION remove fechamento de bloco alheio ao catálogo. Fórmulas de preço, comissão, liquidação e atributos conferidas em Game.js baseline; testes dinâmicos não executados. Próximo: interface, dados, assets, engenharia, histórico e links. Nenhum aceite registrado.

## D09-C — interface e dados
Triagem de 7 documentos de interface e 6 de dados (35/48 temáticos acumulados). NC010: precedência do save persistido antigo sobre RAM após falha; NC011: fallback estrutural v4/v3 esclarecido; NC012: detecção touch estática e SEA_DESKTOP constante; NC013: limites e recuperação de backup esclarecidos. Documentação corrigida; riscos de implementação permanecem abertos. INT-01–03 registrados, não executados. Sem alterações executáveis ou homologação. Próximo: assets, engenharia, histórico e verificação de links.

## D09-D — assets, engenharia e histórico
Triagem dos 13 documentos restantes: 48/48 temáticos acumulados. NC014: licença/procedência sem evidência, lacuna explicitada; NC015: três testes existentes classificados por escopo e lacunas; NC016: dívida TD01/02 vinculada a INT-01/02; NC017: matriz macro e aprovação explícita distinguidas. Não são correções executáveis. Próximo: verificação sistemática de links e governança, registro consolidado de não conformidades. Nenhum aceite registrado.

## D09-E — entrega para avaliação
[Registro consolidado](08-history/NONCONFORMITIES.md): 17 itens tratados documentalmente, 55 documentos e 181 links relativos inline verificados no snapshot a5a2c307; zero destinos ausentes. Baseline preservada. Âncoras, links externos, testes e validação integral de regras não verificados. D09 aguarda aprovação; D10 aberto sem presumir aceite. Revisão global permanece aberta.

## D10-A — registro inicial
[Registry](registry/README.md): 3 funcionalidades, 14 mecânicas, 14 requisitos, 5 testes; 36 IDs únicos, referências e caminhos conferidos sem erros. Cobertura candidata, nenhuma execução nova. D10 em desenvolvimento; D09 continua aguardando aprovação.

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
