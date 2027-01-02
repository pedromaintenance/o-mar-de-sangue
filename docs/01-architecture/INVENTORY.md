# D01 — Inventário técnico da v194.3

Baseline imutável: [e8e0f2154b7d4c0aa9f36fcf93a4243c43866405](https://github.com/pedromaintenance/o-mar-de-sangue/commit/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405), main, 2026-12-31 02:46 UTC. Árvore 00202dee8569eeecc6dc899dfc955fb3b17bd8a2. Inventário por Git tree recursiva, sem truncamento. Não inclui arquivos não versionados nem histórico de blobs.

## Métricas

- 547 arquivos versionados; 88382387 bytes (88.38 MB decimais).
- 135 arquivos de teste *.test.cjs; quantidade de casos e resultados ainda não verificados.
- 38 workflows YAML no repositório; não implica 38 pipelines ativos.
- 93 Markdown existentes: consolidar antes de duplicar documentação.

| Extensão | Arquivos | Bytes |
|---|---:|---:|
| md | 93 | 441615 |
| yml | 38 | 58571 |
| js | 38 | 1972369 |
| txt | 2 | 1266 |
| css | 10 | 104147 |
| html | 6 | 173572 |
| png | 195 | 65153784 |
| flac | 2 | 15261873 |
| json | 10 | 95784 |
| webp | 9 | 4283956 |
| jpg | 1 | 211482 |
| webmanifest | 1 | 702 |
| cjs | 139 | 612995 |
| py | 3 | 10271 |

## Entrada e dependências confirmadas

index.html carrega scripts clássicos em ordem explícita, Phaser local primeiro, Game.js perto do final, PwaStatus.js por último. Não há package.json na raiz. A identidade padrão é Maré Negra; ?theme=classic seleciona apresentação legada. Manifesto e sw.js existem; comportamento offline descrito em [PWA_CACHE](../05-data/PWA_CACHE.md).

### Ordem de scripts
1. [phaser.min.js](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/phaser.min.js)
2. [SeaEffects.js](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/SeaEffects.js)
3. [SeaWeather.js](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/SeaWeather.js)
4. [SeaMenus.js](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/SeaMenus.js)
5. [SeaPoliticalEvents.js](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/SeaPoliticalEvents.js)
6. [SeaFactions.js](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/SeaFactions.js)
7. [SeaFactionPolitics.js](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/SeaFactionPolitics.js)
8. [SeaIslandRules.js](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/SeaIslandRules.js)
9. [SeaIslands.js](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/SeaIslands.js)
10. [SeaAtlas.js](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/SeaAtlas.js)
11. [SeaGunnery.js](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/SeaGunnery.js)
12. [SeaImpulse.js](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/SeaImpulse.js)
13. [SeaCannonChargeFx.js](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/SeaCannonChargeFx.js)
14. [SeaBoarding.js](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/SeaBoarding.js)
15. [SeaContractState.js](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/SeaContractState.js)
16. [SeaContractEffects.js](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/SeaContractEffects.js)
17. [SeaConvoyNavigation.js](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/SeaConvoyNavigation.js)
18. [SeaContractLab.js](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/SeaContractLab.js)
19. [SeaContractCT001.js](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/SeaContractCT001.js)
20. [SeaContracts.js](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/SeaContracts.js)
21. [SeaOceanV3.js](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/SeaOceanV3.js)
22. [SeaPixelPolish.js](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/SeaPixelPolish.js)
23. [SeaSaveTransfer.js](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/SeaSaveTransfer.js)
24. [SeaPerformance.js](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/SeaPerformance.js)
25. [SeaPerformanceCompare.js](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/SeaPerformanceCompare.js)
26. [SeaHullHUD.js](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/SeaHullHUD.js)
27. [SeaEconomyTelemetry.js](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/SeaEconomyTelemetry.js)
28. [SeaEconomyLab.js](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/SeaEconomyLab.js)
29. [SeaContractFlow.js](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/SeaContractFlow.js)
30. [PortUI.js](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/PortUI.js)
31. [Game.js](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/Game.js)
32. [PwaStatus.js](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/PwaStatus.js)

### Ordem CSS
1. style.css
2. PortUI.css
3. PortThemeAbyss.css
4. PortMobileCompact.css
5. PortViewportFit.css
6. PortSettings.css
7. PortContractsV115.css
8. PortMobileReadability.css
9. SeaHullHUD.css
10. PortFinalLayout.css

## Testes e CI

Workflow base-solida.yml usa Node 22; lógica: node tests/base-solida-runner.cjs logic; navegador: instala playwright-core@1.56.1, serve com python3 -m http.server 8765 --bind 127.0.0.1 e executa node tests/base-solida-runner.cjs browser. Capturas são artefatos do workflow. Na coleta D01, CI e playtest estavam pendentes de verificação. D07 registrou 34 execuções históricas bem-sucedidas; ver [DEPLOYMENT](../07-engineering/DEPLOYMENT.md). Não houve nova execução nem playtest nesta revisão. Alterações exclusivamente Markdown não correspondem aos filtros de push desse workflow.

## Hipóteses para investigar (não são defeitos comprovados)

- Game.js (191262 bytes) e PortUI.js (97530 bytes): investigar concentração de responsabilidades.
- Dez folhas CSS carregadas: mapear cascata e conflitos de responsividade.
- Scripts não listados na entrada principal podem ser ferramentas, dependências indiretas ou legado; não remover sem rastrear referências.
- Documentos históricos e roadmap extenso devem ser preservados; distinguir descrição atual de histórico.

## Roadmap documental

D01 inventário concluído (estático); D02 arquitetura e fluxo de execução; D03 mecânicas; D04 mundo/assets; D05 interface; D06 persistência; D07 qualidade; D08 consolidação. Sem alterações de gameplay, saves ou cache nesta fase. Registro histórico do plano original; ver [segunda revisão](../REVIEW.md) para estado atual.

## Inventário integral

Cada caminho corresponde à baseline acima. Tamanho em bytes, sem compressão.

| Caminho | Bytes |
|---|---:|
| `.agents/skills/github-binary-assets/SKILL.md` | 8927 |
| `.github/workflows/asset-audit.yml` | 1431 |
| `.github/workflows/asset-vfx-polish.yml` | 1060 |
| `.github/workflows/base-solida.yml` | 1740 |
| `.github/workflows/contract-tests.yml` | 1735 |
| `.github/workflows/contratos-costa-sul-v115.yml` | 2026 |
| `.github/workflows/coral-four-frame.yml` | 841 |
| `.github/workflows/corte-feerica-assets.yml` | 721 |
| `.github/workflows/counterbattery-v102.yml` | 1186 |
| `.github/workflows/court-final-v111.yml` | 2208 |
| `.github/workflows/crab-turtle-animation.yml` | 1186 |
| `.github/workflows/culto-dagon-assets.yml` | 706 |
| `.github/workflows/dagon-cult-final-v110.yml` | 2053 |
| `.github/workflows/dagon-four-frame.yml` | 1176 |
| `.github/workflows/dagon-ships.yml` | 1019 |
| `.github/workflows/drowned-four-frame.yml` | 905 |
| `.github/workflows/economia-v107.yml` | 927 |
| `.github/workflows/eel-art.yml` | 1740 |
| `.github/workflows/faction-council-v100.yml` | 1389 |
| `.github/workflows/faction-council-visual.yml` | 1294 |
| `.github/workflows/faction-politics-v101.yml` | 2286 |
| `.github/workflows/floating-chest.yml` | 871 |
| `.github/workflows/island-destruction-smoke.yml` | 1196 |
| `.github/workflows/island-gameplay-v99.yml` | 1625 |
| `.github/workflows/kraken-four-frame.yml` | 944 |
| `.github/workflows/laboratorio-ilhas-pages.yml` | 646 |
| `.github/workflows/mobile-compact-menus.yml` | 1495 |
| `.github/workflows/player-ship-stages.yml` | 1197 |
| `.github/workflows/port-settings-v114.yml` | 1724 |
| `.github/workflows/port-ui.yml` | 9481 |
| `.github/workflows/port-viewport-fit-v112.yml` | 1647 |
| `.github/workflows/reef-devourer.yml` | 985 |
| `.github/workflows/sea-ocean-v3.yml` | 1730 |
| `.github/workflows/sobreviventes-assets.yml` | 713 |
| `.github/workflows/sobreviventes-final-level20.yml` | 1548 |
| `.github/workflows/spinning-coin.yml` | 976 |
| `.github/workflows/sprint01-politics.yml` | 1281 |
| `.github/workflows/tentacle-kraken-events.yml` | 1157 |
| `.github/workflows/world-scale-v109.yml` | 1726 |
| `ATRACACAO_E_ILHAS.md` | 2482 |
| `Game.js` | 191262 |
| `LEIA-ME.txt` | 730 |
| `PortContractsV115.css` | 5210 |
| `PortFinalLayout.css` | 17688 |
| `PortMobileCompact.css` | 12815 |
| `PortMobileReadability.css` | 6529 |
| `PortSettings.css` | 4530 |
| `PortThemeAbyss.css` | 13654 |
| `PortUI.css` | 28691 |
| `PortUI.js` | 97530 |
| `PortViewportFit.css` | 10538 |
| `PwaStatus.js` | 4539 |
| `README.md` | 3219 |
| `README.txt` | 536 |
| `ROADMAP.md` | 77187 |
| `SeaAtlas.js` | 27728 |
| `SeaBoarding.js` | 3553 |
| `SeaCannonChargeFx.js` | 2306 |
| `SeaContractAnalytics.js` | 7383 |
| `SeaContractCT001.js` | 21919 |
| `SeaContractEffects.js` | 3351 |
| `SeaContractFlow.js` | 1377 |
| `SeaContractLab.js` | 2298 |
| `SeaContractState.js` | 8734 |
| `SeaContracts.js` | 17931 |
| `SeaConvoyNavigation.js` | 5900 |
| `SeaEconomyLab.js` | 3592 |
| `SeaEconomyTelemetry.js` | 4632 |
| `SeaEffects.js` | 16851 |
| `SeaFactionPolitics.js` | 4523 |
| `SeaFactions.js` | 7287 |
| `SeaGothic.js` | 10746 |
| `SeaGunnery.js` | 26931 |
| `SeaHullHUD.css` | 1349 |
| `SeaHullHUD.js` | 5410 |
| `SeaImpulse.js` | 802 |
| `SeaIslandRules.js` | 7790 |
| `SeaIslands.js` | 33471 |
| `SeaMenus.js` | 6970 |
| `SeaOceanV3.js` | 3828 |
| `SeaPerformance.js` | 6898 |
| `SeaPerformanceCompare.js` | 8220 |
| `SeaPixelPolish.js` | 5730 |
| `SeaPoliticalEvents.js` | 18900 |
| `SeaRasterAssets.js` | 3101 |
| `SeaRasterDataA.js` | 5154 |
| `SeaRasterDataB.js` | 5427 |
| `SeaSaveTransfer.js` | 10116 |
| `SeaWeather.js` | 22013 |
| `TRILHA_SONORA.md` | 2292 |
| `additional-dev-resources.md` | 9866 |
| `asset-audit.html` | 37182 |
| `assets/abyss/coral_horror.png` | 2041813 |
| `assets/abyss/cult_barge.png` | 1786682 |
| `assets/abyss/dagon.png` | 2608339 |
| `assets/abyss/dagon_eye.png` | 1004460 |
| `assets/abyss/dreadnought.png` | 63244 |
| `assets/abyss/drowned_choir.png` | 37496 |
| `assets/abyss/kraken.png` | 151220 |
| `assets/abyss/kraken_tentacle.png` | 7014 |
| `assets/abyss/shell_guardian.png` | 2115778 |
| `assets/abyss/temple_turtle.png` | 2422697 |
| `assets/audio/Beneath The Black Tide.flac` | 5292389 |
| `assets/audio/Beneath The Crimson Tide.flac` | 9969484 |
| `assets/audio/README.md` | 1302 |
| `assets/fx/blast_0.png` | 309 |
| `assets/fx/blast_1.png` | 432 |
| `assets/fx/blast_2.png` | 457 |
| `assets/fx/blast_3.png` | 484 |
| `assets/fx/cannon_charge_sparks.png` | 2187 |
| `assets/fx/foam_0.png` | 282 |
| `assets/fx/foam_1.png` | 273 |
| `assets/fx/foam_2.png` | 264 |
| `assets/fx/foam_3.png` | 270 |
| `assets/fx/gold_0.png` | 206 |
| `assets/fx/gold_1.png` | 252 |
| `assets/fx/gold_2.png` | 288 |
| `assets/fx/gold_3.png` | 235 |
| `assets/fx/muzzle_0.png` | 149 |
| `assets/fx/muzzle_1.png` | 195 |
| `assets/fx/muzzle_2.png` | 282 |
| `assets/fx/muzzle_3.png` | 306 |
| `assets/fx/muzzle_4f.png` | 538 |
| `assets/fx/shrine_glow.png` | 532 |
| `assets/fx/smoke_0.png` | 306 |
| `assets/fx/smoke_1.png` | 311 |
| `assets/fx/smoke_2.png` | 326 |
| `assets/fx/smoke_3.png` | 291 |
| `assets/fx/splash_0.png` | 146 |
| `assets/fx/splash_1.png` | 218 |
| `assets/fx/splash_2.png` | 284 |
| `assets/fx/splash_3.png` | 281 |
| `assets/fx/splash_4f.png` | 562 |
| `assets/fx/splinters_0.png` | 169 |
| `assets/fx/splinters_1.png` | 196 |
| `assets/fx/splinters_2.png` | 193 |
| `assets/fx/splinters_3.png` | 191 |
| `assets/fx/splinters_4f.png` | 429 |
| `assets/fx/violet_0.png` | 299 |
| `assets/fx/violet_1.png` | 296 |
| `assets/fx/violet_2.png` | 271 |
| `assets/fx/violet_3.png` | 279 |
| `assets/islands/island_daegon.png` | 76838 |
| `assets/islands/island_demeter.png` | 115681 |
| `assets/islands/island_destruction_smoke.manifest.json` | 1262 |
| `assets/islands/island_destruction_smoke.png` | 1665939 |
| `assets/islands/island_monastery.png` | 107245 |
| `assets/islands/island_reef.png` | 66080 |
| `assets/islands/island_ruin.png` | 86963 |
| `assets/islands/island_wreck.png` | 118731 |
| `assets/items/treasure_chest.png` | 884528 |
| `assets/items/treasure_coin.png` | 533457 |
| `assets/items/treasure_crate.png` | 356 |
| `assets/menu_bg.png` | 8639 |
| `assets/pixel/README.md` | 2555 |
| `assets/pixel/islands/island_daegon.png` | 76860 |
| `assets/pixel/islands/island_reef.png` | 66181 |
| `assets/pixel/islands/island_ruin.png` | 87120 |
| `assets/pixel/manifest.json` | 876 |
| `assets/pixel/sprites/chest.png` | 6621 |
| `assets/pixel/sprites/coin.png` | 4987 |
| `assets/pixel/sprites/court_galleon.png` | 19123 |
| `assets/pixel/sprites/court_sloop.png` | 12904 |
| `assets/pixel/sprites/player.png` | 14454 |
| `assets/pixel/sprites/ram.png` | 21033 |
| `assets/pixel/tiles/sea_base.png` | 88558 |
| `assets/pixel/tiles/sea_foam.png` | 25638 |
| `assets/pixel/tiles/sea_mist.png` | 24712 |
| `assets/player/corte_feerica/README.md` | 2212 |
| `assets/player/corte_feerica/evolucoes/navio_corte_feerica_nivel_01.png` | 68136 |
| `assets/player/corte_feerica/evolucoes/navio_corte_feerica_nivel_02.png` | 71938 |
| `assets/player/corte_feerica/evolucoes/navio_corte_feerica_nivel_03.png` | 78257 |
| `assets/player/corte_feerica/evolucoes/navio_corte_feerica_nivel_04.png` | 91714 |
| `assets/player/corte_feerica/evolucoes/navio_corte_feerica_nivel_05.png` | 93515 |
| `assets/player/corte_feerica/evolucoes/navio_corte_feerica_nivel_06.png` | 91646 |
| `assets/player/corte_feerica/evolucoes/navio_corte_feerica_nivel_07.png` | 96270 |
| `assets/player/corte_feerica/evolucoes/navio_corte_feerica_nivel_08.png` | 103820 |
| `assets/player/corte_feerica/evolucoes/navio_corte_feerica_nivel_09.png` | 109269 |
| `assets/player/corte_feerica/evolucoes/navio_corte_feerica_nivel_10.png` | 114644 |
| `assets/player/corte_feerica/evolucoes/navio_corte_feerica_nivel_11.png` | 112143 |
| `assets/player/corte_feerica/evolucoes/navio_corte_feerica_nivel_12.png` | 115354 |
| `assets/player/corte_feerica/evolucoes/navio_corte_feerica_nivel_13.png` | 118064 |
| `assets/player/corte_feerica/evolucoes/navio_corte_feerica_nivel_14.png` | 123164 |
| `assets/player/corte_feerica/evolucoes/navio_corte_feerica_nivel_15.png` | 128898 |
| `assets/player/corte_feerica/evolucoes/navio_corte_feerica_nivel_16.png` | 128233 |
| `assets/player/corte_feerica/evolucoes/navio_corte_feerica_nivel_17.png` | 133175 |
| `assets/player/corte_feerica/evolucoes/navio_corte_feerica_nivel_18.png` | 138883 |
| `assets/player/corte_feerica/evolucoes/navio_corte_feerica_nivel_19.png` | 140302 |
| `assets/player/corte_feerica/evolucoes/navio_corte_feerica_nivel_20.png` | 113847 |
| `assets/player/corte_feerica/mar_de_sangue_navio_corte_feerica_20_evolucoes.png` | 2392636 |
| `assets/player/corte_feerica/mar_de_sangue_navio_corte_feerica_manifest.json` | 9514 |
| `assets/player/corte_feerica/navio_corte_feerica_nivel_20_animado.png` | 2088122 |
| `assets/player/corte_feerica/navio_corte_feerica_nivel_20_original.png` | 2505454 |
| `assets/player/corte_feerica/navio_corte_feerica_nivel_20_preview.png` | 509487 |
| `assets/player/corte_feerica/referencia_final/Navio_Feerico_Sombrio_da_Colheita_final_original.png` | 1488464 |
| `assets/player/culto_dagon/Evolucao_de_Navios_Eldritch_Culto_de_Dagon_original.png` | 2003564 |
| `assets/player/culto_dagon/README.md` | 1981 |
| `assets/player/culto_dagon/evolucoes/navio_culto_dagon_nivel_01.png` | 59653 |
| `assets/player/culto_dagon/evolucoes/navio_culto_dagon_nivel_02.png` | 62928 |
| `assets/player/culto_dagon/evolucoes/navio_culto_dagon_nivel_03.png` | 64456 |
| `assets/player/culto_dagon/evolucoes/navio_culto_dagon_nivel_04.png` | 69515 |
| `assets/player/culto_dagon/evolucoes/navio_culto_dagon_nivel_05.png` | 76345 |
| `assets/player/culto_dagon/evolucoes/navio_culto_dagon_nivel_06.png` | 73675 |
| `assets/player/culto_dagon/evolucoes/navio_culto_dagon_nivel_07.png` | 77768 |
| `assets/player/culto_dagon/evolucoes/navio_culto_dagon_nivel_08.png` | 83375 |
| `assets/player/culto_dagon/evolucoes/navio_culto_dagon_nivel_09.png` | 87927 |
| `assets/player/culto_dagon/evolucoes/navio_culto_dagon_nivel_10.png` | 91957 |
| `assets/player/culto_dagon/evolucoes/navio_culto_dagon_nivel_11.png` | 82722 |
| `assets/player/culto_dagon/evolucoes/navio_culto_dagon_nivel_12.png` | 88600 |
| `assets/player/culto_dagon/evolucoes/navio_culto_dagon_nivel_13.png` | 89061 |
| `assets/player/culto_dagon/evolucoes/navio_culto_dagon_nivel_14.png` | 93622 |
| `assets/player/culto_dagon/evolucoes/navio_culto_dagon_nivel_15.png` | 106309 |
| `assets/player/culto_dagon/evolucoes/navio_culto_dagon_nivel_16.png` | 106087 |
| `assets/player/culto_dagon/evolucoes/navio_culto_dagon_nivel_17.png` | 107433 |
| `assets/player/culto_dagon/evolucoes/navio_culto_dagon_nivel_18.png` | 117510 |
| `assets/player/culto_dagon/evolucoes/navio_culto_dagon_nivel_19.png` | 122645 |
| `assets/player/culto_dagon/evolucoes/navio_culto_dagon_nivel_20.png` | 141974 |
| `assets/player/culto_dagon/mar_de_sangue_navio_culto_dagon_20_evolucoes.png` | 1799272 |
| `assets/player/culto_dagon/mar_de_sangue_navio_culto_dagon_manifest.json` | 12949 |
| `assets/player/culto_dagon/navio_culto_dagon_nivel_20_animado.png` | 1232135 |
| `assets/player/culto_dagon/navio_culto_dagon_nivel_20_original.png` | 1481206 |
| `assets/player/culto_dagon/navio_culto_dagon_nivel_20_preview.png` | 304273 |
| `assets/player/mar_de_sangue_navio_proa_baixo_20_evolucoes.png` | 2036370 |
| `assets/player/mar_de_sangue_navio_proa_baixo_manifest.json` | 8188 |
| `assets/player/sobreviventes/README.md` | 736 |
| `assets/player/sobreviventes/evolucoes/navio_sobreviventes_nivel_01.png` | 51296 |
| `assets/player/sobreviventes/evolucoes/navio_sobreviventes_nivel_02.png` | 55070 |
| `assets/player/sobreviventes/evolucoes/navio_sobreviventes_nivel_03.png` | 59957 |
| `assets/player/sobreviventes/evolucoes/navio_sobreviventes_nivel_04.png` | 63634 |
| `assets/player/sobreviventes/evolucoes/navio_sobreviventes_nivel_05.png` | 66179 |
| `assets/player/sobreviventes/evolucoes/navio_sobreviventes_nivel_06.png` | 69864 |
| `assets/player/sobreviventes/evolucoes/navio_sobreviventes_nivel_07.png` | 71329 |
| `assets/player/sobreviventes/evolucoes/navio_sobreviventes_nivel_08.png` | 75636 |
| `assets/player/sobreviventes/evolucoes/navio_sobreviventes_nivel_09.png` | 77160 |
| `assets/player/sobreviventes/evolucoes/navio_sobreviventes_nivel_10.png` | 85599 |
| `assets/player/sobreviventes/evolucoes/navio_sobreviventes_nivel_11.png` | 89270 |
| `assets/player/sobreviventes/evolucoes/navio_sobreviventes_nivel_12.png` | 90583 |
| `assets/player/sobreviventes/evolucoes/navio_sobreviventes_nivel_13.png` | 98079 |
| `assets/player/sobreviventes/evolucoes/navio_sobreviventes_nivel_14.png` | 100960 |
| `assets/player/sobreviventes/evolucoes/navio_sobreviventes_nivel_15.png` | 105998 |
| `assets/player/sobreviventes/evolucoes/navio_sobreviventes_nivel_16.png` | 104159 |
| `assets/player/sobreviventes/evolucoes/navio_sobreviventes_nivel_17.png` | 105689 |
| `assets/player/sobreviventes/evolucoes/navio_sobreviventes_nivel_18.png` | 114004 |
| `assets/player/sobreviventes/evolucoes/navio_sobreviventes_nivel_19.png` | 117769 |
| `assets/player/sobreviventes/evolucoes/navio_sobreviventes_nivel_20.png` | 154603 |
| `assets/player/sobreviventes/mar_de_sangue_navio_sobreviventes_20_evolucoes.png` | 1943281 |
| `assets/player/sobreviventes/mar_de_sangue_navio_sobreviventes_manifest.json` | 9268 |
| `assets/player/sobreviventes/navio_sobreviventes_nivel_20_animado.png` | 2612299 |
| `assets/player/sobreviventes/navio_sobreviventes_nivel_20_preview.png` | 542976 |
| `assets/sprites/enemy_admiral.png` | 6734 |
| `assets/sprites/enemy_bombard.png` | 5388 |
| `assets/sprites/enemy_corsair.png` | 5517 |
| `assets/sprites/enemy_court_ship.png` | 12978 |
| `assets/sprites/enemy_galleon.png` | 18829 |
| `assets/sprites/enemy_ram.png` | 20190 |
| `assets/sprites/enemy_spectral.png` | 5750 |
| `assets/tiles/sea-v3/sea_chunk_01_atlas.webp` | 872178 |
| `assets/tiles/sea-v3/sea_chunk_01_base.webp` | 118560 |
| `assets/tiles/sea-v3/sea_chunk_02_atlas.webp` | 887470 |
| `assets/tiles/sea-v3/sea_chunk_02_base.webp` | 122536 |
| `assets/tiles/sea-v3/sea_chunk_03_atlas.webp` | 865920 |
| `assets/tiles/sea-v3/sea_chunk_03_base.webp` | 120512 |
| `assets/tiles/sea-v3/sea_chunk_04_atlas.webp` | 888494 |
| `assets/tiles/sea-v3/sea_chunk_04_base.webp` | 123400 |
| `assets/tiles/sea_base.png` | 90052 |
| `assets/tiles/sea_blood.png` | 1699 |
| `assets/tiles/sea_foam.png` | 26875 |
| `assets/tiles/sea_mist.png` | 28018 |
| `assets/ui/command_console.png` | 539503 |
| `assets/ui/command_console_analog.png` | 173878 |
| `assets/ui/hud-combat-landscape.png` | 2461843 |
| `assets/ui/hud-helm-landscape.png` | 2254828 |
| `assets/v15/beast_coral.png` | 1762233 |
| `assets/v15/beast_drowned.png` | 1956057 |
| `assets/v15/beast_eel_swim.webp` | 284886 |
| `assets/v15/beast_kraken.png` | 2738950 |
| `assets/v15/beast_tentacle.png` | 2156796 |
| `assets/v15/dagon_emerging.png` | 2615813 |
| `assets/v15/fx_frame_00.png` | 37751 |
| `assets/v15/fx_frame_01.png` | 56264 |
| `assets/v15/fx_frame_02.png` | 88769 |
| `assets/v15/fx_frame_03.png` | 65837 |
| `assets/v15/fx_frame_04.png` | 92103 |
| `assets/v15/fx_frame_05.png` | 72924 |
| `assets/v15/fx_frame_06.png` | 51844 |
| `assets/v15/fx_frame_07.png` | 27528 |
| `assets/v15/fx_frame_08.png` | 70101 |
| `assets/v15/fx_frame_09.png` | 104154 |
| `assets/v15/fx_frame_10.png` | 94890 |
| `assets/v15/fx_frame_11.png` | 66358 |
| `assets/v15/fx_frame_12.png` | 106165 |
| `assets/v15/fx_frame_13.png` | 91486 |
| `assets/v15/fx_frame_14.png` | 40739 |
| `assets/v15/fx_frame_15.png` | 60717 |
| `assets/v15/ship_admiral.png` | 128562 |
| `assets/v15/ship_blood.png` | 89422 |
| `assets/v15/ship_chapel.png` | 62748 |
| `assets/v15/ship_flagship.png` | 99476 |
| `assets/v15/ship_merchant.png` | 83303 |
| `assets/v15/ship_ram.png` | 94999 |
| `assets/v15/ship_royal.png` | 89187 |
| `assets/v15/ship_sloop.png` | 64862 |
| `assets/v15/ship_spectral.png` | 108897 |
| `assets/v15/ship_wrecked.png` | 94042 |
| `ct001-playtests.html` | 10243 |
| `docs/ASSET-REVIEW.md` | 715 |
| `docs/CONTROLE-XBOX-V12.md` | 2796 |
| `docs/CONTROLES-MOBILE-V11.md` | 2774 |
| `docs/ECONOMIA-DA-MARE-ALTERNATIVAS.md` | 5167 |
| `docs/ECONOMIA-DA-MARE-LAB-V125.md` | 5053 |
| `docs/ECONOMIA-DA-MARE-V124.md` | 5217 |
| `docs/PLANO-ASSETS.md` | 3406 |
| `docs/POLIMENTO-V13.md` | 2593 |
| `docs/RELEASE-QA.md` | 2082 |
| `docs/RELEASE-V151.md` | 1920 |
| `docs/asset-vfx-polish.md` | 2728 |
| `docs/atlas-3-4.md` | 5488 |
| `docs/audio-mixer-3-5b.md` | 4224 |
| `docs/braced-gunnery-recoil-3-8a2.md` | 5568 |
| `docs/bright-cannon-sparks-3-8a5.md` | 4523 |
| `docs/cannon-fuse-sparks-3-8a3.md` | 4553 |
| `docs/captain-backup-3-6b.md` | 3397 |
| `docs/captain-restore-3-6c.md` | 4217 |
| `docs/contracts-hunt-3-7a3.md` | 5253 |
| `docs/contracts-rescue-3-7a.md` | 5941 |
| `docs/contracts-smuggling-3-7a2.md` | 5827 |
| `docs/contracts-south-coast-v115.md` | 3191 |
| `docs/contratos/CAPTURA_NAVIOS_v0.1.md` | 5813 |
| `docs/contratos/CONSTITUICAO.md` | 19807 |
| `docs/contratos/CT-001-CICLO-10.md` | 5182 |
| `docs/contratos/CT-001-CICLO-3.md` | 6574 |
| `docs/contratos/CT-001-CICLO-4.md` | 7117 |
| `docs/contratos/CT-001-CICLO-5.md` | 6944 |
| `docs/contratos/CT-001-CICLO-6.md` | 6320 |
| `docs/contratos/CT-001-CICLO-7.md` | 4048 |
| `docs/contratos/CT-001-CICLO-8.md` | 4820 |
| `docs/contratos/CT-001-CICLO-9.md` | 3327 |
| `docs/contratos/CT-001-DIZIMO-DOS-AFOGADOS.md` | 17009 |
| `docs/contratos/CT-001.json` | 12853 |
| `docs/contratos/README.md` | 6869 |
| `docs/contratos/TEMPLATE_CONTRATO.json` | 2699 |
| `docs/contratos/TEMPLATE_CONTRATO.md` | 8192 |
| `docs/contratos/catalogo.json` | 1251 |
| `docs/coral-horror-asset-fix-3-8a4.md` | 4438 |
| `docs/counterbattery-v102.md` | 1821 |
| `docs/crab-turtle-animations.md` | 1734 |
| `docs/critical-dialog-accessibility-3-6d.md` | 2676 |
| `docs/dagon-eye-encounters.md` | 1770 |
| `docs/dagon-lord-encounter.md` | 2573 |
| `docs/economia-v107.md` | 1653 |
| `docs/eel-swim-ram-bow.md` | 2385 |
| `docs/effect-budget-3-6l.md` | 4530 |
| `docs/faction-council-v100.md` | 3189 |
| `docs/faction-politics-v101.md` | 3688 |
| `docs/faction-ship-art-status.md` | 1610 |
| `docs/fps-comparison-3-6i.md` | 3952 |
| `docs/fps-export-report-3-6h.md` | 4086 |
| `docs/fps-normalization-3-6l1.md` | 3844 |
| `docs/gothic-ui-showroom.md` | 2556 |
| `docs/gunnery-charge-recoil-3-8a.md` | 5530 |
| `docs/gunnery-single-shot-3-8a1.md` | 3744 |
| `docs/island-destruction-smoke.md` | 2426 |
| `docs/island-gameplay-v99.md` | 2979 |
| `docs/kraken-tentacle-encounters.md` | 2329 |
| `docs/mobile-compact-menus.md` | 1474 |
| `docs/naval-impulse-3-8b.md` | 5179 |
| `docs/performance-diagnostics-3-6g.md` | 3581 |
| `docs/player-ship-20-stages.md` | 1394 |
| `docs/political-events-3-3.md` | 4191 |
| `docs/political-ledger-3-3b0.md` | 3855 |
| `docs/port-readability-3-6e.md` | 2711 |
| `docs/port-rebuild-v21.md` | 2612 |
| `docs/port-settings-v114.md` | 1324 |
| `docs/port-viewport-fit-v112.md` | 1454 |
| `docs/porto-3-mare-negra.md` | 2328 |
| `docs/procedural-sea-cache-3-6k.md` | 4113 |
| `docs/pwa-3-6a.md` | 4696 |
| `docs/reef-devourer.md` | 1657 |
| `docs/reputation-3-3b-design.md` | 3717 |
| `docs/sea-ocean-v3.md` | 2082 |
| `docs/sobreviventes-navio-final-v108.md` | 1557 |
| `docs/soundscape-3-5.md` | 3503 |
| `docs/spinning-coin-eight-frame.md` | 1438 |
| `docs/sprint01-ecos-da-mare.md` | 3909 |
| `docs/sprint01b-ressaca-das-escolhas.md` | 4766 |
| `docs/sprite-review.png` | 74562 |
| `docs/spritesheet-abyss-review.jpg` | 211482 |
| `docs/test_dual_touch.png` | 240735 |
| `docs/v13-mission.png` | 334573 |
| `docs/voyage-control-guides-3-6f.md` | 2860 |
| `docs/weather-render-cache-3-6j.md` | 3495 |
| `docs/world-scale-v109.md` | 864 |
| `economy-lab.html` | 4009 |
| `free-asset-gallery.md` | 6066 |
| `icons/icon-192.png` | 75555 |
| `icons/icon-512.png` | 467709 |
| `index.html` | 3573 |
| `laboratorio-ilhas/README.md` | 1862 |
| `laboratorio-ilhas/catalog.json` | 36924 |
| `laboratorio-ilhas/index.html` | 37721 |
| `manifest.webmanifest` | 702 |
| `phaser.min.js` | 1351849 |
| `playtests/c164/index.html` | 80844 |
| `style.css` | 3143 |
| `sw.js` | 6317 |
| `tests/SeaBatteryStatus.test.cjs` | 2811 |
| `tests/SeaBoarding.test.cjs` | 2862 |
| `tests/SeaCT001Benchmark.integration.test.cjs` | 2652 |
| `tests/SeaCT001Homologation.test.cjs` | 4493 |
| `tests/SeaCT001Tactics-visual.test.cjs` | 2747 |
| `tests/SeaCT001Tactics.test.cjs` | 4356 |
| `tests/SeaCaptainGallery.test.cjs` | 3985 |
| `tests/SeaCombatFeats.test.cjs` | 2679 |
| `tests/SeaContractAnalytics.test.cjs` | 4327 |
| `tests/SeaContractCT001.integration.test.cjs` | 3458 |
| `tests/SeaContractCT001.interface.test.cjs` | 2694 |
| `tests/SeaContractCT001.test.cjs` | 4769 |
| `tests/SeaContractFlow-visual.test.cjs` | 4905 |
| `tests/SeaContractFlow.test.cjs` | 4772 |
| `tests/SeaContractLab.test.cjs` | 2380 |
| `tests/SeaContractPersistence.test.cjs` | 7821 |
| `tests/SeaContractResolution.test.cjs` | 3972 |
| `tests/SeaConvoyChase.test.cjs` | 4038 |
| `tests/SeaConvoyNavigation.test.cjs` | 3101 |
| `tests/SeaCrewMorale.test.cjs` | 3114 |
| `tests/SeaEconomyAlternatives.test.cjs` | 2044 |
| `tests/SeaEconomyExport-visual.test.cjs` | 2571 |
| `tests/SeaEconomyLab-visual.test.cjs` | 3533 |
| `tests/SeaEconomyLab.test.cjs` | 3348 |
| `tests/SeaEconomyModel.test.cjs` | 2359 |
| `tests/SeaEmergentFX.test.cjs` | 3391 |
| `tests/SeaEnemyDoctrines.test.cjs` | 3703 |
| `tests/SeaExplorationFeedback.test.cjs` | 1828 |
| `tests/SeaHorrorEvents.test.cjs` | 3790 |
| `tests/SeaHullHUD-visual.test.cjs` | 4812 |
| `tests/SeaHullHUD.test.cjs` | 3690 |
| `tests/SeaLocalizedDamage.test.cjs` | 4728 |
| `tests/SeaMissionPlanning.test.cjs` | 1942 |
| `tests/SeaOfficerLoyalty.test.cjs` | 3193 |
| `tests/SeaOfficerNarrative.test.cjs` | 2592 |
| `tests/SeaOfficerProgression.test.cjs` | 3431 |
| `tests/SeaOfficerQuests.test.cjs` | 3507 |
| `tests/SeaOfficers.test.cjs` | 2710 |
| `tests/SeaPlayerMorale.test.cjs` | 3764 |
| `tests/SeaRescueDilemmas.test.cjs` | 3194 |
| `tests/SeaRescueEvents.test.cjs` | 2889 |
| `tests/SeaSalvageFeedback.test.cjs` | 2526 |
| `tests/SeaShipSpecializations.test.cjs` | 2470 |
| `tests/SeaSurveyRewards.test.cjs` | 2006 |
| `tests/SeaTacticalSpecializations.test.cjs` | 4934 |
| `tests/SeaThreatFeedback.test.cjs` | 2880 |
| `tests/SeaUpgradePreview.test.cjs` | 1870 |
| `tests/asset-audit-visual.test.cjs` | 1573 |
| `tests/asset-audit.test.cjs` | 2799 |
| `tests/asset-vfx-polish.test.cjs` | 3315 |
| `tests/atlas-chart-visual.test.cjs` | 8404 |
| `tests/atlas-chart.test.cjs` | 6433 |
| `tests/audio-mixer-3-5b.test.cjs` | 3246 |
| `tests/base-solida-runner.cjs` | 1669 |
| `tests/braced-gunnery-3-8a2.test.cjs` | 5916 |
| `tests/cannon-charge-sparks-3-8a3.test.cjs` | 4437 |
| `tests/cannon-sparks-luminous-3-8a5.test.cjs` | 3576 |
| `tests/contratos-costa-sul-v115-visual.test.cjs` | 3370 |
| `tests/contratos-costa-sul-v115.test.cjs` | 6677 |
| `tests/coral-asset-3-8a4.test.cjs` | 4236 |
| `tests/corte-feerica-assets.test.cjs` | 5607 |
| `tests/counterbattery-v102.test.cjs` | 5135 |
| `tests/court-final-v111-visual.test.cjs` | 3780 |
| `tests/court-final-v111.test.cjs` | 3714 |
| `tests/crab-turtle-animation.test.cjs` | 3596 |
| `tests/culto-dagon-assets.test.cjs` | 2926 |
| `tests/dagon-cult-final-v110-visual.test.cjs` | 4016 |
| `tests/dagon-cult-final-v110.test.cjs` | 3995 |
| `tests/dagon-eyes.test.cjs` | 1906 |
| `tests/dagon-four-frame.test.cjs` | 2446 |
| `tests/dagon-lord-encounter.test.cjs` | 3948 |
| `tests/drowned-four-frame.test.cjs` | 2589 |
| `tests/economia-v107.test.cjs` | 3741 |
| `tests/eel-sprite-orientation.test.cjs` | 2304 |
| `tests/eel-sprite-visual.test.cjs` | 4728 |
| `tests/effect-budget-3-6l.test.cjs` | 4807 |
| `tests/faction-council-v100.test.cjs` | 4298 |
| `tests/faction-council-visual.test.cjs` | 3341 |
| `tests/faction-politics-v101.test.cjs` | 6392 |
| `tests/faction-politics-visual.test.cjs` | 2974 |
| `tests/floating-chest-four-frame.test.cjs` | 3001 |
| `tests/fps-normalization-3-6l1.test.cjs` | 3034 |
| `tests/gothic-showcase.test.cjs` | 1994 |
| `tests/gunnery-single-shot-3-8a1.test.cjs` | 4552 |
| `tests/gunnery-windup-3-8a.test.cjs` | 5770 |
| `tests/hunt-contract-3-7a3.test.cjs` | 7327 |
| `tests/hunt-contract-visual-3-7a3.test.cjs` | 5912 |
| `tests/island-destruction-smoke.test.cjs` | 3160 |
| `tests/island-gameplay-v99.test.cjs` | 5405 |
| `tests/kraken-four-frame.test.cjs` | 2775 |
| `tests/kraken-rebirth-cycle.test.cjs` | 5669 |
| `tests/laboratorio-ilhas-pages.test.cjs` | 1467 |
| `tests/mare-negra-hud-visual.test.cjs` | 21031 |
| `tests/mare-negra-hud.test.cjs` | 7481 |
| `tests/mare-negra-overlays-visual.test.cjs` | 4863 |
| `tests/mare-negra-overlays.test.cjs` | 7645 |
| `tests/mobile-compact-menus.test.cjs` | 7776 |
| `tests/monster-orientation.test.cjs` | 2620 |
| `tests/naval-impulse-3-8b.test.cjs` | 4733 |
| `tests/performance-3-6g.test.cjs` | 3726 |
| `tests/performance-compare-3-6i.test.cjs` | 3499 |
| `tests/performance-report-3-6h.test.cjs` | 3708 |
| `tests/player-ship-20-stages.test.cjs` | 3025 |
| `tests/political-echoes-sprint01b.test.cjs` | 8200 |
| `tests/political-echoes-visual-sprint01b.test.cjs` | 5865 |
| `tests/political-events-sprint01.test.cjs` | 6214 |
| `tests/political-events-visual-sprint01.test.cjs` | 4585 |
| `tests/political-parley-visual.test.cjs` | 6697 |
| `tests/political-parley.test.cjs` | 5185 |
| `tests/port-controller-navigation.test.cjs` | 6225 |
| `tests/port-result-v1942.test.cjs` | 2665 |
| `tests/port-result-visual-v1942.test.cjs` | 4096 |
| `tests/port-settings-v114.test.cjs` | 6428 |
| `tests/port-theme-abyss.test.cjs` | 5529 |
| `tests/port-ui-rebuild.test.cjs` | 11387 |
| `tests/port-viewport-fit-v112.test.cjs` | 5473 |
| `tests/port-visual.test.cjs` | 31867 |
| `tests/procedural-sea-cache-3-6k.test.cjs` | 3832 |
| `tests/pwa-cache-contract.test.cjs` | 1278 |
| `tests/pwa-offline-visual.test.cjs` | 5150 |
| `tests/pwa-status-3-6.test.cjs` | 3350 |
| `tests/reef-devourer-four-frame.test.cjs` | 4264 |
| `tests/rescue-contract-3-7a.test.cjs` | 5164 |
| `tests/save-restore-3-6c.test.cjs` | 6077 |
| `tests/sea-emergent-browser-v191.test.cjs` | 6982 |
| `tests/sea-ocean-v3-visual.test.cjs` | 3477 |
| `tests/sea-ocean-v3.test.cjs` | 2946 |
| `tests/smuggling-contract-3-7a2.test.cjs` | 6694 |
| `tests/sobreviventes-assets.test.cjs` | 4061 |
| `tests/sobreviventes-final-level20.test.cjs` | 3965 |
| `tests/soundscape-3-5.test.cjs` | 4828 |
| `tests/spinning-coin-eight-frame.test.cjs` | 2991 |
| `tests/tentacle-kraken-events.test.cjs` | 5628 |
| `tests/weather-redraw-cache-3-6j.test.cjs` | 4153 |
| `tests/world-scale-v109-visual.test.cjs` | 2424 |
| `tests/world-scale-v109.test.cjs` | 3223 |
| `tools/ct001-calibration.cjs` | 3752 |
| `tools/economy-alternatives.cjs` | 3190 |
| `tools/economy-model.cjs` | 3442 |
| `tools/preparar_evolucao_culto_dagon.py` | 3367 |
| `tools/rebuild_cannon_sparks.py` | 2412 |
| `tools/repair_coral_png.py` | 4492 |
