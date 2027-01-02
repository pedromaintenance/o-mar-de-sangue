# Arquitetura central — D02

Baseline e8e0f2154b7d4c0aa9f36fcf93a4243c43866405. [Inventário](INVENTORY.md) · [Módulos](MODULES.md) · [Loop](GAME_LOOP.md).

Aplicação estática PWA, scripts clássicos, Phaser local. index.html define ordem de carregamento. Game.js declara SeaProfile, SeaBoot, SeaPort, Game e instancia Phaser.Game (L3088–3106). SeaPort monta SEA_PORT_UI em HTML independente do canvas (L566–605); fallback Phaser oferece missão e sandbox. PortUI.render (L1375) seleciona página e reconstrói DOM, preservando scroll e foco quando possível. SeaMenus.pause cria modal no canvas durante combate.

```mermaid
flowchart TD
 A[index.html] --> B[SeaBoot]
 B --> C[SeaPort]
 C --> D[PortUI HTML]
 D --> E[Game]
 E --> F[Game.finish]
 F --> G[SeaProfile.settle]
 F --> H[SeaPort result]
 H --> D
```

Dependências globais compartilhadas: SeaProfile, SEA_GAMEPAD, SEA_CONTROL_MODE, SEA_GUNNERY e outros objetos SEA_*. A interface chama diretamente funções do domínio. Não há evidência de barramento central de eventos na leitura central. A ordem de scripts é contrato de integração; referências a símbolos definidos depois podem funcionar quando avaliadas somente após bootstrap.

Riscos a verificar: concentração de responsabilidades em Game.js, acoplamento DOM/cena/perfil, cascata CSS e estado de entrada compartilhado. Não refatorar antes de mapear testes e persistência.

Fontes: [Game.js](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/Game.js), [PortUI.js](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/PortUI.js), [SeaMenus.js](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/SeaMenus.js), [index.html](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/index.html).

Inventário estático dos 31 scripts próprios da entrada principal consolidado em [DEPENDENCIES](DEPENDENCIES.md). Grafo completo de chamadas e validação dinâmica permanecem pendentes.