# D02 — Dependências e fechamento do inventário arquitetural

Baseline e8e0f2154b7d4c0aa9f36fcf93a4243c43866405. Índice dos 31 scripts próprios carregados por index.html, mais Phaser externo ao código próprio. O índice é estático, não um grafo de chamadas executado.

- [Núcleo: 8 módulos](MODULES.md)
- [Mundo: 8 módulos](MODULES_WORLD.md)
- [Contratos e renderização: 8 módulos](MODULES_CONTRACTS.md)
- [Infraestrutura: 7 módulos](MODULES_INFRA.md)
- [Arquitetura](OVERVIEW.md)
- [Loop e estados](GAME_LOOP.md)

## Relações relevantes

```mermaid
flowchart TD
 Game --> Gunnery[SEA_GUNNERY]
 Game --> Weather[SEA_WEATHER]
 Game --> Islands[SEA_ISLANDS]
 Game --> Contracts[SEA_CONTRACTS]
 Game --> Politics[SEA_FACTION_POLITICS]
 Game --> Profile[SeaProfile]
 PortUI --> Profile
 PortUI --> Game
 Contracts -. revisar despacho .-> CT001[SEA_CT001]
 CT001 --> Convoy[SEA_CONVOY_NAV]
 Islands -. regras .-> Rules[SEA_ISLAND_RULES]
 Flow[SEA_CONTRACT_FLOW] --> Lab[SEA_ECONOMY_LAB]
 Flow --> State[SEA_CONTRACT_STATE]
 Effects[SEA_CONTRACT_EFFECTS] --> State
 Effects --> Flow
```

Setas do núcleo confirmadas por leitura do loop e encerramento; demais relações representam referências lexicais ou responsabilidades, não prova de execução em todos os modos.

## Fronteiras arquiteturais

- SeaImpulse: fórmulas determinísticas; duração 0,7 s; cooldown 2+8 exp(-0,13 n). Não concede invulnerabilidade.
- SeaConvoyNavigation: planejamento A* em grade, independente de Phaser; comentário declara execução no lançamento, não por frame.
- SeaContractState: modelo de dados sem DOM/Phaser; catálogo normal exige 3–6 ofertas. SeaContractFlow é ativado somente com laboratório econômico ativo, estágio >=2 e query contractFlow=ct001; modelo experimental permite uma oferta. Não confundir com campanha normal.
- SeaEconomyLab: perfil em RAM, descartado ao recarregar, curvas experimentais. Telemetria econômica registra amostras de liquidação; não é cópia do save.
- SeaHullHUD: camada DOM independente da escala FIT, com fallback canvas. SeaPerformance: indicadores aproximados de delta Phaser, não benchmark de hardware. SeaPerformanceCompare: comparação local de relatórios.
- PwaStatus: interface de offline/atualização; service worker será auditado em D06.
- SeaOceanV3 e SeaPixelPolish: apresentação; separar de física e regras.
- Cabeçalhos históricos podem divergir de implementações posteriores (especialmente CT-001); prevalece o código e testes, não o comentário.

## Próximos passos

D02 encerra o inventário lexical dos scripts da entrada principal, não uma análise AST integral. IA inimiga reside no núcleo (Game.updateEnemies, L2132 em diante) e será detalhada no D03. Scripts não carregados diretamente, dependências dinâmicas, testes de execução e grafo exaustivo permanecem pendentes para D07. D03 deve extrair regras efetivas, fórmulas e disponibilidade normal versus experimental. Nenhuma mudança de gameplay ou save.

## Roadmap documental

D01 concluído; D02 inventário arquitetural estático concluído no escopo acima; D03 próximo; D04–D08 pendentes.
