# Recursos adicionais de desenvolvimento — catálogo transversal
> Revisão 2026-12-03 · **Backlog de avaliação, não lista de dependências instaladas.** Consultar este catálogo ao planejar cada ciclo de desenvolvimento. Selecionar apenas recursos que resolvam uma necessidade demonstrável; a adoção depende da arquitetura e dos critérios de aceite do projeto.

## 1. Bibliotecas e recursos de runtime

| Recurso | Aplicação | Condição de adoção |
|---|---|---|
| [Phaser](https://phaser.io/) — Tweens, Particles, Camera, iluminação, filtros, Sound | Animações, VFX, HUD, áudio e feedback | Preferir APIs nativas da versão em uso; validar WebGL/Canvas e fallback |
| [RexUI / Rex Plugins](https://rexrainbow.github.io/phaser3-rex-notes/docs/site/ui-overview/) | Menus in-game, diálogos, listas, barras, grades, painéis e scroll | Prototipar com a versão exata do Phaser; documentação atual inclui phaser4-rex-plugins; não instalar plugins Phaser 3 numa build 4 sem validação |
| [GSAP](https://gsap.com/) | Transições, timelines, animações HTML/CSS e menus | Usar sobretudo no DOM, sem duplicar tweens da engine; verificar licença |
| [Rive](https://rive.app/) | Interfaces, ícones e personagens vetoriais interativos | Opcional; testar custo de runtime/WASM e empacotamento offline |
| [Game-icons.net](https://game-icons.net/) | Ícones SVG de habilidades, itens e condições | Registrar autor, licença por ícone e atribuições; não confundir com biblioteca JS |
| [Howler.js](https://howlerjs.com/) | Áudio, grupos, efeitos e espacialização | Alternativa ao áudio da engine quando a necessidade justificar |
| [Tone.js](https://tonejs.github.io/) | Síntese sonora e música procedural | Opcional, validar desempenho e desbloqueio de áudio por gesto |
| [Web Audio API](https://developer.mozilla.org/en-US/docs/Web/API/Web_Audio_API) | Filtros, reverberação, mixagem e áudio adaptativo | API nativa; preservar volumes separados e opção de silenciar |
| [ROT.js](https://ondras.github.io/rot.js/hp/) | Campo de visão, pathfinding e geração de mapas roguelike | Avaliar algoritmos isolados; preservar RNG, seeds e núcleo existente |
| [XState](https://stately.ai/docs) | Máquinas de estado, IA, fluxos de interface e missões | Só quando estados/transições ficarem difíceis de manter |
| [seedrandom](https://github.com/davidbau/seedrandom) | RNG determinístico | Não substituir gerador existente sem estratégia de compatibilidade/replay |
| [Ink / inkjs](https://github.com/y-lohse/inkjs) | Eventos, diálogos, decisões ramificadas | Separar estado narrativo de regras e salvar versão dos dados |
| [Yuka](https://mugen87.github.io/yuka/) | IA, steering e comportamento de entidades | Opcional; medir vantagem sobre a IA existente |
| [Zod](https://zod.dev/) | Schemas e validação de saves, dados e conteúdo | Validar em importação/build; prever migração de versões |
| [Dexie.js](https://dexie.org/) | Persistência IndexedDB | Só se volume/consultas excederem a solução atual; migração e backup obrigatórios |
| [i18next](https://www.i18next.com/) | Traduções e pluralização | Preparar textos e manter PT-BR como idioma de referência |
| [Shadertoy](https://www.shadertoy.com/) | Referências de shaders GLSL (água, névoa, fogo, magia) | Referência, não dependência; verificar licença de cada shader e adaptar à engine |
| [Effekseer](https://effekseer.github.io/en/) | Efeitos de partículas; integração runtime opcional | Avaliar exportação, formato e compatibilidade antes de adotar |
| [PixiJS](https://pixijs.com/) / [Three.js](https://threejs.org/) | Renderizadores 2D/3D alternativos | Apenas para projetos que realmente precisem; não somar outra engine ao Phaser por padrão |

## 2. Ferramentas de produção (não precisam integrar o runtime)

| Recurso | Uso |
|---|---|
| [Aseprite](https://www.aseprite.org/) / [LibreSprite](https://libresprite.github.io/) | Pixel art, spritesheets, animações e paletas |
| [Tiled](https://www.mapeditor.org/) | Tilemaps, salas autorais, terrenos, colisões e objetos |
| [LDtk](https://ldtk.io/) | Alternativa para edição de níveis e entidades; escolher um formato principal |
| [TexturePacker](https://www.codeandweb.com/texturepacker) | Atlas de sprites, organização e empacotamento |
| [Material Maker](https://www.materialmaker.org/) | Texturas e materiais procedurais |
| [Effekseer](https://effekseer.github.io/en/) | Oficina visual de VFX |
| [ChipTone](https://sfbgames.itch.io/chiptone) | Efeitos sonoros sintetizados |
| [Audacity](https://www.audacityteam.org/) | Edição, normalização e exportação de áudio |
| [Rive Editor](https://rive.app/) | Produzir animações interativas |
| [Google Fonts](https://fonts.google.com/) | Fontes locais (Cinzel Decorative, Alegreya, Pixelify Sans, Noto Serif JP como referências; escolher conforme legibilidade e identidade do jogo) |

## 3. Acervos de assets e referências

| Fonte | Uso e cuidados |
|---|---|
| [Kenney](https://kenney.nl/assets) | Assets do catálogo oficial CC0; conferir arquivo de licença |
| [itch.io Game Assets](https://itch.io/game-assets) | Pacotes de UI, sprites, tiles, música e VFX; licenças individuais |
| [OpenGameArt](https://opengameart.org/) | Gráficos e sons; licenças variáveis |
| [CraftPix](https://craftpix.net/) | GUI, personagens e cenários; conferir termos do pacote |
| [Open Pixel Project](https://openpixelproject.itch.io/opp2017) | Pixel art; conferir licença e origem |
| [Freesound](https://freesound.org/) | Sons; licenças por gravação |
| [Sonniss Game Audio](https://sonniss.com/gameaudiogdc) | Bibliotecas sonoras; conferir EULA do pacote |
| [Pixabay Sound Effects](https://pixabay.com/sound-effects/) | Sonoplastia; conferir termos, atribuição e redistribuição |
| [Game-icons.net](https://game-icons.net/) | Iconografia; registrar atribuições exigidas |

Complementa, sem substituir, a galeria `free-asset-gallery.md` quando existente. Arte original e identidade aprovada têm precedência sobre assets genéricos. Guardar procedência, autoria, licença, versão, créditos e alterações de cada recurso incorporado.

## 4. Engenharia de qualidade e infraestrutura

| Recurso | Uso |
|---|---|
| [Playwright](https://playwright.dev/) | Testes E2E, screenshots, viewport mobile, offline e regressão visual |
| [Storybook](https://storybook.js.org/) | Catálogo de componentes DOM e estados de menus, quando a escala justificar |
| [Sharp](https://sharp.pixelplumbing.com/) | Otimização/validação de imagens e atlas no build |
| [Vite](https://vite.dev/) | Build modular, assets locais e dependências versionadas, se necessário |
| [Vite PWA](https://vite-pwa-org.netlify.app/) | Alternativa ao service worker manual; não trocar sem testes de cache/migração |
| [TypeScript](https://www.typescriptlang.org/) | Tipagem gradual, especialmente contratos entre módulos; JSDoc como alternativa leve |
| [fast-check](https://fast-check.dev/) | Testes de propriedades, seeds, invariantes e casos aleatórios |
| [Prettier](https://prettier.io/) | Formatação consistente, evitando diffs globais junto de mudanças funcionais |
| [Lighthouse](https://developer.chrome.com/docs/lighthouse/) | Auditorias de desempenho e acessibilidade web; não substitui homologação PWA |
| [GitHub Actions](https://docs.github.com/actions) | Build, testes, auditoria de assets e publicação verificável |
| [axe-core](https://github.com/dequelabs/axe-core) | Acessibilidade da interface HTML; complementar com testes manuais |
| [Chart.js](https://www.chartjs.org/) | Indicadores, tendências e históricos em jogos de gestão/educacionais, quando necessário |

## 5. Checklist de decisão em cada roadmap

- [ ] Identificar problema concreto e resultado esperado; comparar solução nativa com biblioteca.
- [ ] Conferir versão da engine, manutenção, licença, dependências, tamanho de bundle, suporte mobile e custo de integração; fixar versão aprovada e registrar no lockfile quando aplicável.
- [ ] Prototipar isoladamente, sem sobrescrever runtime estável, saves ou identidade visual.
- [ ] Medir antes/depois: tempo de carregamento, FPS/frame time quando aplicável, memória, tamanho de cache e legibilidade; escolher dispositivos-alvo e limites conforme o projeto.
- [ ] Empacotar fontes, JS, WASM, áudio, atlas e outros recursos localmente; nada de CDN/API obrigatória durante jogo offline. Testar abertura e retomada sem rede após instalação.
- [ ] Preservar saves, migrações, determinismo, regras, controles existentes e acessibilidade (foco, contraste, movimento reduzido e alternativa textual quando cabível).
- [ ] Executar regressões, build, QA em navegador e dispositivos físicos; diferenciar integrado, testado, publicado e homologado.
- [ ] Registrar decisão (adotar/adiar/rejeitar), justificativa, versão, licença, arquivos afetados e rollback. Não marcar como implementado apenas por constar neste catálogo.

## 6. Princípio de reuso

Considerar módulos compartilháveis (UI/design tokens, áudio, input, save/PWA, VFX, narrativa e pipeline de assets) como direção futura, não obrigação de criar uma nova engine ou migrar todos os projetos. Manter regras e dados específicos de cada jogo isolados. Não introduzir tema visual de um jogo em outro por padrão.


## 7. Aplicação prioritária neste projeto

Priorizar shaders/filtros Phaser para água e névoa, partículas/impactos de canhões, atlas e áudio adaptativo naval, GSAP para porto HTML, RexUI apenas se necessário e compatível, Playwright e medição de performance. Preservar Porto 3.0, política de facções, controles, save e PWA; usar galeria e auditoria existentes.

**Status:** candidatos à avaliação; nenhuma biblioteca foi instalada por este documento.
