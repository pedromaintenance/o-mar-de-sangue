# Roadmap — O Mar de Sangue

**Identidade:** horror naval, horror cósmico e conflito político no universo da **Carcaça**.  
**Plataforma atual:** jogo web estático (GitHub Pages), PWA offline, Phaser + porto HTML/CSS.  
**Atualização:** 30 de dezembro de 2026.  
**Fase do produto:** **PRÉ-ALFA**. GitHub Pages é ambiente público de testes, **não lançamento comercial**.  

## Segunda revisão documental D09–D18

Acompanhar [REVIEW.md](docs/REVIEW.md). Ciclos D são revisão de engenharia; ciclos R abaixo são propostas de implementação. A revisão só encerra com aprovação explícita do proprietário; avançar não equivale a aprovar.

## Plano pós-auditoria D08 — proposta de execução (02/01/2027)

Baseline v194.3: 34/34 runs históricos aprovados; validação manual pendente. Este plano organiza a estabilização antes de v195/v196, sem revogar a política pré-alfa abaixo. Identificadores R01–R06 são ciclos de trabalho, não versões publicadas.

| Ciclo | Entrega | Gate |
|---|---|---|
| R01 | Reproduzir baseline, proteger save contra perda acidental, validar atualização PWA | quota/corrupção/rollback e versão servida verificados |
| R02 | Capturar interface nos sete viewports, validar gamepad/touch e resultado | screenshots e playtest; sem ações involuntárias |
| R03 | Consolidar CSS e componentes do porto, incrementalmente | regressão visual e funcional; leitura ampliada preservada |
| R04 | Modularizar Game.js e fronteiras globais | comportamento e regressões preservados |
| R05 | Medir desempenho, corrigir gargalos comprovados, revisar assets | relatórios comparáveis e procedência registrada |
| R06 | Retomar v195 Memórias da Maré e v196 Ecos das escolhas | critérios narrativos e regressões aprovados |

Resets experimentais deliberados continuam permitidos quando comunicados; proteção contra perda acidental não implica obrigação de compatibilidade v3/v4. Prioridades propostas em [dívida técnica](docs/07-engineering/TECHNICAL_DEBT.md). Histórico anterior preservado abaixo.

## Política de desenvolvimento — pré-alfa (decisão de produto de 26/10/2026)

- **Prioridade absoluta:** qualidade final do jogo, diversão, coesão narrativa, regressão funcional e arquitetura sustentável.
- **Saves de teste são descartáveis:** não exigir retrocompatibilidade v3/v4 ou migração automática como condição para aprovar uma mecânica nova. Se o modelo de dados mudar, é permitido zerar o progresso experimental, desde que isso seja comunicado na entrega e o salvamento da versão atual funcione.
- **Estabilidade NÃO significa imutabilidade:** preservar funcionalidades aprovadas, controles, PWA offline, testes e capacidade de rollback via Git, mas permitir refatorar esquemas, combate, progressão e regras para melhorar a experiência.
- **Limite da regra:** ao entrar em beta com testadores externos, reavaliar política de resets; no lançamento efetivo, formalizar compatibilidade e migração de saves.
- **Definição de pronto:** uma entrega precisa ser jogável, passar regressões e ter riscos conhecidos declarados. Checklists históricos que exigem preservação do save v4 descrevem decisões das versões antigas, e **não têm precedência** sobre esta política.

## Roadmap vigente — v194 e próximos ciclos

**Versão entregue para testes: v194.3 — Convés mobile (hotfix da v194).** Este quadro substitui a ordem vigente da auditoria v121, preservada abaixo como histórico. Publicação direta na main para teste pré-alfa; aceite de qualidade continua condicionado ao CI completo e playtest.

| Versão | Entrega | Estado |
|---|---|---|
| v173–v176 | Ouro em dobro, objetivos, cartografia, feitos navais | Integrados |
| v177–v182 | Especializações, doutrinas, avarias, rendição e moral | Integrados |
| v183–v187 | Oficiais, XP, histórias, lealdade, missões e relíquias | Integrados |
| v188–v189 | Galeria, diário persistente e socorro em alto-mar | Integrados; QA completo pendente |
| v190 | A Nau sem Bandeira e O Coro dos Afogados; alvos reais, pulso de maldição, radar, relatório e recompensa | Implementado; CI e playtest pendentes |
| v191 | Base Sólida: operações emergentes e interface | CI concluído: 28/33 workflows aprovados; browser de eventos aprovado |
| v192 | Base Sólida II: interface e regressões dos sete atalhos | CI concluído: 33/33 workflows verdes |
| v193 | Dilemas da Maré: decisões após salvamentos | CI concluído: 33/33 workflows verdes |
| v194 | **Horrores Viscerais: sinais visuais e sonoros de eventos** | Implementado; CI/playtest pendentes |
| v194.1 | Controles táteis apenas no mobile; Gamepad na pausa e configurações | CI com falhas: nomenclatura decimal de cache e expectativas antigas de controles; corrigidas na v194.2 |
| v194.2 | Três ações no resultado; relatório colapsado; densidade e geometria mobile; correção de cache v194.1 | Implementado; CI e playtest pendentes |
| v194.3 | Convés mobile: retrato/paisagem, navegação fixa, toque, estaleiro em linhas e resultado com ações prioritárias | CI histórico 34/34 aprovado; playtest pendente |
| v195 | Memórias da Maré: registro persistente de decisões políticas | Próximo ciclo, condicionado a P0 verde |
| v196 | Ecos das escolhas: consequências narrativas de decisões passadas | Planejado |

### v190 — escopo e critérios de aceite

- Dois encontros no Mar Sem Fim, primeiro a partir de 100s, segundo no mínimo 90s após o primeiro; 55s para derrotar cada alvo. Sem início durante chefe ou socorro ativo. Reutiliza sprites e IA atuais, sem novos assets nem bibliotecas.
- Pulso único por encontro: aviso de 2s, raio de 230u, +10 maldição se não evadido (sujeito à facção). Vitória direta por canhão ou abalroamento concede 160/220 ouro bruto no retorno, separado do saque normal; expiração não dá abate ou prêmio.
- Radar violeta, HUD, relatório e telemetria; sem mudança de save, contratos ou campanha. Testar spawn seguro, pausa, exclusão mútua, expirados, morte ambiental, limite de prêmios e liquidação.
- Ferramentas: manter Phaser e Playwright existentes (catálogo `additional-dev-resources.md`); não adicionar dependências nem assets externos nesta entrega.

### v191 — execução e pendências
- Auditoria v190: 33 workflows, 1 aprovado, 1 falha confirmada (Compact Mobile Porto; locator ambíguo na Galeria), 31 ainda em fila no momento da revisão. Não confundir fila com aprovação.
- Corrigido seletor do diário com região acessível única; teste de navegação efetiva porto → tripulação → galeria → porto; teste de foco inclui o sétimo atalho. Descrições longas de oficiais preservadas no mobile.
- Corrigido prêmio de horror no instante limite e registro de operações não concluídas ao encerrar a viagem. Nenhuma alteração de preços, save ou atributos.
- Adicionado teste Chromium integrado de eventos com tempo acelerado por chamadas controladas ao runtime existente (sem simular renderizador), verificação de HUD, pausa, pulso, exclusão mútua, liquidação e capturas. A execução browser e medição de FPS continuam pendentes; o CI não foi declarado verde.
- Mantidos Phaser/Playwright e arquitetura existentes. Nenhum asset ou biblioteca adicional.

### v192 — execução P0
- Auditoria do commit v191: 28/33 workflows verdes, 5 falhas, nenhuma pendência. Base Sólida: lógica 102/103, browser 26/28. O teste Chromium de salvamentos e horrores passou nos dois viewports; port-visual também passou.
- Causas reproduzidas nos logs: inventário V112 exigia seis atalhos em vez de sete; teste mobile selecionava dois retornos simultaneamente; harness do HUD incluía indevidamente métodos de socorro/eco dentro da extração de updateBatteryReadouts. Corrigidas as três causas mantendo as verificações de geometria, foco, navegação e apresentação.
- Tripulação ocupa a linha completa no porto, com descrição legível. HUD de eventos evita escritas repetidas de visibilidade. Testes ampliados para recrutamento, galeria, capturas de tela, HUD de socorro/pulso, expiração e retorno com operação pendente.
- Sem alterações no save ou economia. O CI da v192 e o novo percurso browser precisam concluir antes de declarar P0 verde. Não antecipar conteúdo narrativo enquanto o gate estiver vermelho.

### v193 — Dilemas da Maré: execução
- Gate v192 confirmado: 33/33 workflows concluídos com sucesso, zero falhas e zero pendências.
- Após salvamento no Mar Sem Fim, modal reutiliza toque, teclado e controle das ilhas e pausa a simulação. Acolher: +5 reputação Sobreviventes e +5 moral. Entregar à Corte: +8 Corte e -5 moral. Escoltar: +12 Sobreviventes e +3 moral apenas ao chegar ao templo/mosteiro seguro mais próximo, com prazo de 60s e permanência de 3s em baixa velocidade sem hostis. Sem abrigo, opção indisponível.
- Reações dos oficiais seguem limites existentes; nenhum novo ouro, prova de facção automática ou alteração de save. Reputação segue liquidação existente. Cancelar/abandonar não paga benefício político adicional; escolta bloqueia novos SOS/ecos, não combate nem navegação.
- Relatório inclui destino dos resgatados. Testes de lógica e ampliação do cenário Chromium existente; CI/browser da v193 pendentes. Playtest e medição de FPS ainda necessários.

### v194 — Horrores Viscerais: execução
- Gate da v193: 33/33 workflows aprovados, nenhuma falha ou pendência.
- SOS com lanterna pulsante e raio real de 125u; escolta com losango dourado no radar, leitura ROTA e círculo do abrigo; eco com aura violeta e anel de 230u durante o aviso real de maldição.
- Um Graphics reutilizável por operação ativa, geometria atualizada no máximo a cada 50ms de tempo de viagem, posição acompanhando o alvo a cada tick. Sem emissores, tweens ou novos assets; limpeza no fim do evento, abate, retorno e shutdown.
- Cinco sinais de áudio sintetizados pelo SEA_AUDIO, disparados somente em transições; respeitam mute, volume e cooldown. Sem alteração de regras, economia ou save.
- Testes direcionados de geometria, limite de objetos e limpeza; cenário Chromium ampliado com captura e amostra de frames com evento visível e simulação pausada. Medição real do novo código, teste em hardware móvel e playtest ainda pendentes.

### v194.2 — Porto compacto
- Resultado: Melhorar Navio, Jogar de Novo e Menu Principal acima de qualquer métrica; resumo e relatório expansível no rodapé. Ferramentas de exportação técnicas somente nos laboratórios explícitos ou `?debug=1`.
- Menu principal em duas colunas no retrato, três na paisagem de celular, com Tripulação em linha inteira; alvos de toque de pelo menos 44 px e opção de leitura ampliada preservada. Corrigidos os limites de cabeçalho, abas do estaleiro, cartões e retorno de rolagem entre páginas.
- PWA: nome inteiro v194-hotfix2, compatível com as verificações históricas; adicionada folha final ao precache. Testes de lógica locais aprovados: resultado, Porto, HUD, overlays. Testes Chromium de regressão adicionados/atualizados, execução em CI e aparelho físico pendentes.

### v195 — Memórias da Maré (próximo ciclo)
1. Conferir CI da v194 e resultados das amostras Chromium; corrigir P0 antes de avançar. Verificar visibilidade dos sinais e áudio em jogo real, inclusive escolta e saída da área do pulso.
2. Com gate verde, registrar até 24 decisões políticas recentes (ilhas e dilemas de resgate), vinculadas ao número da expedição, facção beneficiada, tipo de decisão, resultado e efeito efetivamente aplicado. Não inventar registros de versões anteriores.
3. Exibir histórico na Galeria do Capitão com filtros por facção e origem; manter tamanho limitado, validar importação/exportação/rollback e exclusão de labs.
4. Testar deduplicação, cancelamentos, escoltas fracassadas, integridade do save e navegação em três viewports. Publicar e atualizar roadmap; v196 avaliará consequências narrativas das escolhas registradas, sem punir retroativamente o jogador.
 
## Histórico — Operação Base Sólida (v121)

Esta seção registra a ordem de execução definida na auditoria de 03/12/2026 (histórico; consulte o quadro vigente acima). As seções históricas abaixo registram entregas e propostas anteriores; não substituem os critérios atuais. O jogo permanece pré-alfa.

### Diagnóstico verificado

- HEAD auditado em `main`: [3d04bd22](https://github.com/pedromaintenance/o-mar-de-sangue/commit/3d04bd22a8983b6b8ad5c502a45b002a2691cab3), cache PWA v121.
- 30 workflows associados ao commit: **17 aprovados, 13 reprovados**. Diversas falhas são compartilhadas; não equivalem a 13 funcionalidades comprovadamente quebradas.
- Causas registradas nos logs: harnesses antigos sem `SEA_CONTRACT_STATE` e `SEA_BOARDING`, asserção de cache fixada em v115, navegação/colunas mobile e testes do HUD anteriores à separação do casco e recursos.
- O CT-001 v0.6 é experimental, o catálogo continua desabilitado e o quadro dinâmico ainda não está conectado ao porto.
- O save v4 e a economia atual são preservados durante esta intervenção. A política pré-alfa continua permitindo refatoração ou reset comunicado quando justificado, não como solução para testes quebrados.

### Sequência de execução e critérios de aceite

| Ordem | Entrega | Prioridade | Critério de conclusão |
|---|---|---|---|
| 01 | Operação Base Sólida | P0 | Inventariar todas as regressões; restaurar dependências reais, contratos de versão e CI; nenhuma falha de regressão escondida por interrupção antecipada. |
| 02 | Operação Convés Legível | P0 | Validar menu, estaleiro, casco atual/máximo, foco direcional, toque, ausência de overflow e PWA no Android/Xbox; separar escala do HUD da escala do mundo se necessário. |
| 03 | A Economia da Maré | P1 | Medir renda líquida/minuto e tempo até melhorias; modelar custos e especialização; mudanças somente com evidências de gameplay. |
| 04 | O Dízimo dos Afogados | P1 | Playtests M2/10/25, três decisões, derrotas/retiradas, prêmio e efeito calibrados; ciclo de instância e liquidação validados. |
| 05 | As Licitações da Costa Sul | P1 | CT-002 e CT-003 aprovados um por vez, quadro persistente de 3–6 ofertas integrado ao porto; impedir duplicação e definir falha/abandono. |
| 06 | Ferro, Pólvora e Sangue | P2 | Avarias, munições e captura adicionadas por etapas com escolhas táticas reais. |
| 07 | Os Homens do Convés | P2 | Tripulação/especialistas com efeitos relevantes, não apenas bônus passivos. |
| 08 | A Guerra das Três Bandeiras | P2 | Estados regionais, rotas, portos e ameaças que respondem a decisões políticas. |

### Ciclo 02 — Operação Convés Legível (v123 integrada)

- [x] HUD de casco móvel independente da escala Phaser FIT: `SeaHullHUD.js` e `SeaHullHUD.css`.
- [x] Valor atual/máximo completo, sem abreviação, fonte de 20 px CSS por padrão e 24 px no modo ampliado, barra e cores de risco.
- [x] Preferência de tamanho em Configurações; chave local exclusiva, sem alterações no save v4. A preferência de leitura do Porto continua independente.
- [x] Canvas anterior preservado como fallback. Painel HTML não intercepta toque, fica oculto durante pausa, Carta, atracação, encerramento e em retrato, e é removido na troca de cena.
- [x] Testes de lógica e Chromium acrescentados ao inventário automático (97 arquivos esperados).
- [x] [97/97 regressões integradas](https://github.com/pedromaintenance/o-mar-de-sangue/actions/runs/47180649769) e 33 workflows aprovados; [PR #100 integrado](https://github.com/pedromaintenance/o-mar-de-sangue/pull/100), commit `4d70717a`.
- [ ] QA Android físico em paisagem, leitura do casco, toque simultâneo e rotação.
- [ ] Escala dos controles e outros textos do HUD: medir primeiro o uso no aparelho; não redimensionar hitboxes sem evidência.

A correção não muda dano, colisão, economia, campanha, saves, contratos ou controles. O novo painel ocupa uma pequena região abaixo da faixa superior original; a posição e a fonte devem ser confirmadas em aparelho real. Integração v123 condicionada à revisão dos resultados.

### Ciclo 03 — A Economia da Maré (v124 integrada)

[Relatório econômico e protocolo de medição](docs/ECONOMIA-DA-MARE-V124.md). Custo uniforme acumulado no nível 10: 361.572; nível 20: 27.833.670. A nova exportação voluntária de economia registra créditos reais e simulações separadamente. O modelo CLI usa as fórmulas do runtime, e não acessa saves.

- [x] Modelo de custos e atributos, análise de retorno marginal do cofre.
- [x] Telemetria manual no resultado da viagem e agregação de JSONs.
- [x] Testes de lógica do modelo em execução simulada.
- [x] Regressão integrada v124 e 33 workflows associados aprovados; [PR #101 integrado](https://github.com/pedromaintenance/o-mar-de-sangue/pull/101), commit `fe352d40`.
- [ ] Coleta de partidas observadas, decisão de curvas alternativas e balanceamento.

Não modificar a economia ou habilitar CT-001 sem evidência de gameplay.

### Ciclo 03-B — Curvas alternativas (experiência isolada)

[Comparação e critérios de decisão](docs/ECONOMIA-DA-MARE-ALTERNATIVAS.md). A curva moderada preserva as primeiras cinco compras e limita o crescimento posterior a 22% por nível. Custo uniforme até 20: 1.594.227 contra 27.833.670 atual. Proposta de estágio visual por quatro disciplinas: 75% de média global e duas disciplinas a 80% para estágio 20, com créditos limitados nos atributos já saturados.

- [x] Comparar três curvas com fórmulas reais, 5 marcos e 7 builds ilustrativas.
- [x] Implementar simulador isolado e testes (6.065 asserções de lógica em ambiente simulado).
- [ ] Confirmar CI da proposta e integrar a instrumentação v124.
- [ ] Medir renda real e avaliar curva moderada em playtest; revisar evolução visual e compatibilidade de saves.

A proposta não altera o runtime. Estágio visual 20 poderá significar especialização, não atributos máximos. Nenhum preço, recompensa, save ou cache foi modificado neste subciclo.

### Ciclo 03-C — Laboratório jogável (candidato v125)

[Protocolo e arquitetura](docs/ECONOMIA-DA-MARE-LAB-V125.md). Seletor em `economy-lab.html`, 3 curvas × 2 regras visuais × 4 cenários iniciais. Usa estaleiro, combate, campanha e contratos legados reais com perfil exclusivamente RAM. Recarregar descarta a sessão. Nenhum crédito experimental entra na campanha. Backup/restauração/reset real bloqueados; CT-001 segue inativo.

- [x] Reutilizar as regras puras do modelo no runtime experimental.
- [x] Isolar perfil, preços, evolução visual e liquidação por opt-in validado.
- [x] Exportação de relatórios com formato distinto e crédito real zero.
- [x] 6.165 verificações de lógica simulada (76 novas, 6.065 das alternativas, 24 da telemetria).
- [x] [102/102 regressões e 33 workflows aprovados](https://github.com/pedromaintenance/o-mar-de-sangue/actions/runs/47185765434); [PR #103 integrado](https://github.com/pedromaintenance/o-mar-de-sangue/pull/103), commit `79b53b54`.
- [ ] Playtests comparativos e decisão de balanceamento com evidências.

### Ciclo 04 — CT-001 v0.7 (v126 integrada)

[Relatório do ciclo 7](docs/contratos/CT-001-CICLO-7.md). Encerramento terminal das instâncias aceitas, validação da missão/modo/rota e comparador de telemetria v124+ para créditos reais versus simulação CT-001. Nenhum pagamento ou quadro autorizado. Dados empíricos e regressão completa pendentes.

### Ciclo 04-B — Contratação de ponta a ponta (v127 integrada)

[103/103 testes e 33 workflows aprovados na v126](https://github.com/pedromaintenance/o-mar-de-sangue/actions/runs/47188074474), integrada pelo [PR #104](https://github.com/pedromaintenance/o-mar-de-sangue/pull/104).

[Relatório do ciclo 8](docs/contratos/CT-001-CICLO-8.md). Uma única oferta em perfil RAM, aceite, preparo, partida, liquidação, abandono, consequência e expiração. Entrada via seletor econômico, com cenários M2/M10/M25. Recuperação da decisão após fechar o modal de captura.

- [x] Implementação experimental e 1.004 asserções direcionadas de lógica simulada.
- [x] [105/105 regressões e 33 workflows aprovados](https://github.com/pedromaintenance/o-mar-de-sangue/actions/runs/47208968001); [PR #105 integrado](https://github.com/pedromaintenance/o-mar-de-sangue/pull/105), commit `351fff1d`.
- [ ] Playtests de combate e validação dos três desfechos e efeitos em aparelho físico.
- [ ] Calibração com amostras reais e aprovação editorial/técnica; quadro e pagamento de campanha permanecem bloqueados.

### Ciclo 04-C — A Batalha pelo Dízimo (v128 integrada)

[Relatório tático](docs/contratos/CT-001-CICLO-9.md). Escoltas geradas ao redor do transporte; retomada de formação e perseguição a longa distância; grupos completos ou tentativa revertida; prazo exibido governa a interceptação e rochedos podem avariar o casco capturável.

- [x] 795 verificações direcionadas em execução JS simulada (343 novas).
- [x] [107/107 regressões e 33 workflows aprovados](https://github.com/pedromaintenance/o-mar-de-sangue/actions/runs/47213091625); [PR #106 integrado](https://github.com/pedromaintenance/o-mar-de-sangue/pull/106), commit `ada7fe90`.
- [ ] Playtests físicos M2/M10/M25 das três rotas; avaliar manobras, desempenho, cronômetro e retorno econômico.
- [ ] Aprovação editorial/técnica do CT-001 antes de começar CT-002.

### Ciclo 04-D — Homologação dirigida (candidato v129)

[Relatório do ciclo 10](docs/contratos/CT-001-CICLO-10.md). Cronômetro ativo em 25 simulações de percurso; nove combinações de missão/rota e seis fracassos controlados. Observatório com funil de lançamento, avaria, captura e conclusão, separado por versão e perfil observável.

- [x] 805 asserções direcionadas aprovadas em execução JS simulada.
- [ ] CI integrado v129 (108 arquivos previstos: 81 lógicos e 27 Chromium).
- [ ] Protocolo de 27 tentativas humanas M2/M10/M25 e três sementes, incluindo fracassos.
- [ ] Calibração com JSONs reais e aprovação editorial/técnica. Não iniciar CT-002 antes desse portão.

Nenhum atributo, preço, prêmio ou save alterado. A resistência relativa do transporte na M25 é hipótese de balanceamento, não defeito confirmado.

### Portão de integração

O [inventário de regressões](tests/base-solida-runner.cjs) executa cada arquivo de teste em processo próprio, sem parar na primeira falha, separando Node de Chromium. O [workflow integrado](.github/workflows/base-solida.yml) mantém ambos os resultados visíveis. Não remover testes para obter uma aprovação artificial; atualizar asserções obsoletas somente quando a mudança de regra ou layout estiver documentada e sua substituição verificar o novo comportamento.

- [x] Diagnóstico dos workflows v121 e causas comuns.
- [x] Correções de harnesses de economia, porto e combate, e asserção de cache compatível com versões posteriores.
- [x] Atualização de testes de layout mobile e do HUD para a regra v121 (retrato estreito em uma coluna, paisagem em duas, casco numérico em destaque).
- [x] Inventário integrado de testes Node e Chromium.
- [x] Resultado integrado v122: [73/73 testes Node e 22/22 Chromium](https://github.com/pedromaintenance/o-mar-de-sangue/actions/runs/47153854645). O workflow adicional World Scale passou na segunda tentativa após timeout do NPM.
- [ ] QA físico Android/Xbox, incluindo v121, legibilidade real, atualização e offline.
- [x] Integração à main após aprovação automatizada ([PR #99](https://github.com/pedromaintenance/o-mar-de-sangue/pull/99), commit `3c258f2d`). QA físico continua pendente.

**Limite desta entrega:** testes em Chromium não comprovam legibilidade física do aparelho. Não habilitar contratos novos ou recalibrar economia no sprint 01. Prioridades 03–08 permanecem propostas, não funcionalidades já aprovadas.

## Sprint 01 — Ecos da Maré Sangrenta (integrado à main; validação física pendente)

**Objetivo:** colocar narrativa e consequências políticas no núcleo da navegação. Incremento pequeno: três encontros políticos em ilhas já existentes, três decisões cada, recursos/ameaças perceptíveis e crônica da expedição no Diário do Capitão. Sem pontuação permanente de reputação neste sprint.

- [x] Encontro de refugiados perseguidos pela Corte, com proteção, delação ou informação de navegação.
- [x] Comboio de contrabando, com colaboração, denúncia ou recuperação de mapas.
- [x] Ritual kuo-toa, com resgate de prisioneiros, roubo de pólvora ou pacto sobrenatural.
- [x] Limite de frequência: no máximo uma ocorrência de cada encontro por expedição, sem repetição de prêmios nem interrupção constante da navegação.
- [x] Consequências imediatas explícitas e, quando indicado, perseguição hostil retardada após sair da ilha; crônica consultável na pausa.
- [x] Preservar contratos anteriores, combate, controles, offline, atlas e save funcional; compatibilidade histórica de saves não é requisito.
- [x] Testes de lógica/anti-replay e CI Node para os três eventos; [especificação técnica](docs/sprint01-ecos-da-mare.md).
- [x] Testes visuais/Chromium de regressão, incluindo os três encontros em três viewports, aprovados no PR #60 (CI `port-smoke`, `port-visual`, `Sprint 01 — Political Encounters` verdes). Integração à `main` via squash merge `e0ccdd6` em 26/10/2026.
- [ ] Verificar publicação efetiva no GitHub Pages e testar gameplay em dispositivos Android/Xbox físicos. Não declarar QA físico aprovado sem execução real.


## Sprint 01b — A Ressaca das Escolhas (integrado à main; playtest físico pendente)

**Objetivo:** fazer com que escolhas políticas deixem consequências narrativas reconhecíveis em outros lugares do arquipélago, ainda na mesma viagem. [Especificação e roteiro](docs/sprint01b-ressaca-das-escolhas.md).

- [x] Nove continuações condicionais: três histórias de origem × três decisões anteriores; cada continuação oferece duas respostas novas.
- [x] Pistas reveladas na Carta dos Náufragos, sem spoilers de ilhas alheias nem alteração de waypoint de contrato/jogador.
- [x] Utilizar ilhas preexistentes ainda não visitadas, nunca objetivos de contratos, outros eventos políticos ou lugares já atribuídos.
- [x] Narrativa e consequências na Crônica Política do Diário **e na tela de resultados do Porto**, sem reputação persistente e sem obrigação de compatibilidade com saves de teste.
- [x] Limitar a uma continuação por decisão original; impedir replay, perseguições duplicadas e narrativas recursivas.
- [x] Incluir teste Node de nove ramificações e teste visual das três linhas narrativas em desktop/mobile paisagem.
- [x] `port-smoke`, `port-visual` e suíte de eventos políticos aprovados no [PR #61](https://github.com/pedromaintenance/o-mar-de-sangue/pull/61), merge por squash `1014976` em 26/10/2026.
- [ ] Conferir publicação da nova versão no GitHub Pages, realizar playtest de balanceamento e testar hardware Android/Xbox. Não declarar hardware validado apenas por Chromium emulado.


**Responsabilidade:** itens marcados como planejados são propostas; ainda não foram implementados ou aprovados como recursos.

> **Princípio de desenvolvimento:** avançar em blocos jogáveis sem quebrar subsistemas já aprovados. Separar apresentação de regras; preservar acessibilidade básica, funcionamento offline, mouse/toque, teclado e controle Xbox. **Em pré-alfa, os saves de teste podem ser reiniciados e os esquemas de dados redesenhados.** Toda interface nova deve passar por testes de regressão antes do merge.

## Onde estamos

| Marco | Situação | Entrega e evidência |
| --- | --- | --- |
| **2.1 — Porto responsivo** | ✅ Concluído | Reestruturação dos menus do porto em HTML/CSS; [PR #21](https://github.com/pedromaintenance/o-mar-de-sangue/pull/21) |
| **2.2 — Bestiário / Dagon** | ✅ Concluído | Sprite completo emergindo do Mar de Sangue; [PR #22](https://github.com/pedromaintenance/o-mar-de-sangue/pull/22) |
| **2.3–2.5 — Navegação Xbox** | ✅ Concluído | Direcional espacial, foco em compras e troca de abas com LB/RB e Q/E; [PRs #23–#26](https://github.com/pedromaintenance/o-mar-de-sangue/pull/26) |
| **3.0 — A Maré Negra** | ✅ Concluído | Identidade sombria dos menus; [PR #27](https://github.com/pedromaintenance/o-mar-de-sangue/pull/27), oficialização [PR #28](https://github.com/pedromaintenance/o-mar-de-sangue/pull/28) |
| **3.1 — Interfaces durante a viagem** | ✅ Concluído | Diário do Capitão e atracação com paleta Maré Negra, sem alterar regras; [PR #29](https://github.com/pedromaintenance/o-mar-de-sangue/pull/29) |
| **3.2 — HUD de combate** | ✅ Implementado; CI aprovado | Casco e recarga legíveis, maldição crítica e estado do mar; [PR #30](https://github.com/pedromaintenance/o-mar-de-sangue/pull/30) |
| **3.3a — Três Bandeiras na Maré** | ✅ Concluído | Primeira negociação política entre sobreviventes, Corte e culto de Daegon; efeitos temporários; [PR #31](https://github.com/pedromaintenance/o-mar-de-sangue/pull/31) |
| **3.3b.0 — Registro Político** | ✅ Integrado; CI verde | Diário mostra os acordos políticos da expedição, facções identificadas antes da escolha e save v4 preservado; [PR #35](https://github.com/pedromaintenance/o-mar-de-sangue/pull/35) e [documentação](docs/political-ledger-3-3b0.md). Teste manual no Pages pendente |
| **3.4a — Carta dos Náufragos** | ✅ Integrado; teste físico pendente | Atlas M/View/toque e descoberta progressiva sem alterar saves; [PR #32](https://github.com/pedromaintenance/o-mar-de-sangue/pull/32) |
| **3.4b — Rumos da Carta** | ✅ Integrado; CI verde | Waypoints manuais para marcos descobertos, rumo, distância e radar; [PR #33](https://github.com/pedromaintenance/o-mar-de-sangue/pull/33); verificação física/Pages pendente |
| **3.5a — Paisagem Sonora Reativa** | ✅ Integrada; CI verde | 6 contextos de trilha e teclas M (Atlas) / N (som); [PR #34](https://github.com/pedromaintenance/o-mar-de-sangue/pull/34) e [documentação](docs/soundscape-3-5.md). Validação auditiva no Pages pendente |
| **3.5b — Mixagem Separada** | ✅ Integrada; CI verde | Música/efeitos independentes, mute mestre, persistência isolada e PWA v39; [PR #36](https://github.com/pedromaintenance/o-mar-de-sangue/pull/36) e [documentação](docs/audio-mixer-3-5b.md). QA auditivo físico pendente |
| **3.6a — PWA Resiliente** | ✅ Integrada; CI verde | Modo offline, atualização voluntária e precache v42 reparado; [PR #37](https://github.com/pedromaintenance/o-mar-de-sangue/pull/37) e [documentação](docs/pwa-3-6a.md). Testes físicos no Pages/PWA pendentes |
| **3.6b — Backup do Capitão** | ✅ Integrada; CI verde | Download JSON v4 sem modificação e proteção antes do reset; [PR #38](https://github.com/pedromaintenance/o-mar-de-sangue/pull/38) e [documentação](docs/captain-backup-3-6b.md). Conferência física no Pages pendente |
| **3.6c — Restauração Segura** | ✅ Integrada; CI verde | Importação JSON v4, prévia, dupla confirmação, backup automático e desfazer; [PR #39](https://github.com/pedromaintenance/o-mar-de-sangue/pull/39) e [documentação](docs/captain-restore-3-6c.md). Teste físico no Pages pendente |
| **3.6d — Diálogos Acessíveis** | ✅ Integrada; CI verde | Tabela de saves com semântica acessível, confirmação anunciada e cancelamento seguro por ESC/B; [PR #40](https://github.com/pedromaintenance/o-mar-de-sangue/pull/40) e [documentação](docs/critical-dialog-accessibility-3-6d.md). QA físico pendente |
| **3.6e — Leitura Ampliada** | ✅ Integrada; CI verde | Texto ampliado no Porto, preferência isolada, QA Node/Chromium desktop e Android; [PR #41](https://github.com/pedromaintenance/o-mar-de-sangue/pull/41) e [documentação](docs/port-readability-3-6e.md). Teste físico pendente |
| **3.6f — Guias Contextuais da Viagem** | ✅ Integrada; CI verde | Instruções na pausa, Carta e ilhas; Node/Chromium aprovados e hitboxes preservadas; [PR #42](https://github.com/pedromaintenance/o-mar-de-sangue/pull/42) e [documentação](docs/voyage-control-guides-3-6f.md). QA físico pendente |
| **3.6g — Diagnóstico de Desempenho** | ✅ Integrado; CI verde | FPS aproximado, tempo médio/pico, quadros lentos, botão no Porto e F3; [PR #43](https://github.com/pedromaintenance/o-mar-de-sangue/pull/43) e [documentação](docs/performance-diagnostics-3-6g.md). QA físico pendente |
| **3.6h — Relatório FPS Exportável** | ✅ Integrada; CI verde | Até 180 amostras temporárias e download JSON com resumo; [PR #44](https://github.com/pedromaintenance/o-mar-de-sangue/pull/44) e [especificação](docs/fps-export-report-3-6h.md). Testes físicos pendentes |
| **3.6i — Comparação FPS Local** | ✅ Integrada; CI verde | Comparação local de dois JSON, seis métricas e avisos de comparabilidade; [PR #45](https://github.com/pedromaintenance/o-mar-de-sangue/pull/45) e [documentação](docs/fps-comparison-3-6i.md). QA físico pendente |
| **3.6j — Redesenho Eficiente do Clima** | ✅ Integrada; CI verde | Elimina redesenhos redundantes do clima sem reduzir efeitos nem alterar o save; [PR #46](https://github.com/pedromaintenance/o-mar-de-sangue/pull/46) e [documentação](docs/weather-render-cache-3-6j.md). QA físico pendente |
| **3.6k — Cache do Mar Procedural** | ✅ Integrada; CI verde | Reutilização de cálculos fixos e cintilação com comandos gráficos idênticos à 3.6j; [PR #47](https://github.com/pedromaintenance/o-mar-de-sangue/pull/47) e [documentação](docs/procedural-sea-cache-3-6k.md). QA físico pendente |

A página padrão usa **A Maré Negra**. Para comparação, a aparência antiga ainda está disponível em `?theme=classic`.

## Prioridades seguintes

### P0 — 3.1: Diário do Capitão e arquipélago

**Objetivo:** eliminar o contraste visual entre o porto e os modais usados durante a navegação.

**Escopo desta entrega:**
- [x] Aplicar a mesma paleta de ferro escuro, vermelho seco, bronze antigo e marfim ao **Diário do Capitão** (pausa).
- [x] Uniformizar as janelas de encontro nas **ilhas**, incluindo botões selecionados, aviso de recursos insuficientes, confirmação de escolhas e botão de atracação.
- [x] Obter e revisar as capturas automáticas dos dois modais em desktop e layout compacto.
- [x] Verificar contratos funcionais e capturas no GitHub Actions (desktop e mobile).
- [ ] Confirmar merge e funcionamento na versão publicada (revisão posterior à publicação).

**Não alterar:** valores de danos, eventos das ilhas, efeitos das escolhas, restituição do ouro, atributos, progressão, zona de toque, sequência de opções, modo offline ou funcionamento da pausa.

**Critério de conclusão:** continuar/áudio/retornar funcionando com mouse, teclado e gamepad; três escolhas + retorno nas ilhas, incluindo após o resultado; sem erro de JavaScript e sem elementos importantes cortados na tela.

### P1 — 3.2: Legibilidade e identidade do HUD

**Objetivo:** tornar as informações do combate visualmente consistentes sem esconder os elementos críticos.

- [x] Aplicar a paleta Maré Negra ao HUD (casco, ouro, objetivos, velocidade, maldição, condições do mar e alertas).
- [x] Separar indicadores críticos (casco abaixo de 28% e maldição acima de 65%) de informações secundárias, preservando as três barras de recarga/casco.
- [x] Validar capturas e contraste em 1600×900, 1280×720 e 390×844 no Chromium (incluindo emulação Android e estados críticos).
- [x] Preservar geometria de hitboxes, posição da carta, joystick, canhões, pausa e valores de jogo; adicionar testes de contrato.

**QA automatizada concluída:** estados normal/crítico do HUD em 1600×900, 1280×720 e emulação Android 390×844, com screenshots; contrato das hitboxes de pausa, joystick e canhões validado. **Teste manual em controle/dispositivo físico ainda recomendado.**

### P1 — 3.3: Eventos narrativos e política do Mar de Sangue

**Objetivo:** fazer a viagem expressar conflitos entre **cultistas, feéricos e sobreviventes**, não apenas combate.

- [x] Definir uma cena com **apresentação, três decisões e consequências**, baseada na Costa Sul, Portomonte, Corte Feérica Sombria e devotos de Daegon.
- [x] Documentar facções e custos/recompensas em [docs/political-events-3-3.md](docs/political-events-3-3.md).
- [x] Implementar protótipo vertical de uma negociação em uma ilha de naufrágio determinística, com efeitos na viagem.
- [x] Preservar o save v4 sem campos novos; especificar previamente a **migração necessária** para reputações persistentes (3.3b).
- [x] Aprovar testes Node e Chromium: escolhas, consequências, retorno por B, layout Android/desktop e ausência de alteração do save.
- [ ] Confirmar merge e disponibilização no GitHub Pages (verificação após integração).

**3.3a é deliberadamente um protótipo jogável**, não um sistema completo de reputação. `politicalLedger` e `politicalChoice` vivem apenas na cena. `SeaProfile` e seus saves não mudam.

**3.3b.0 — Registro das Três Bandeiras (integrado à `main`, CI aprovado em 16/10/2026):**

- [x] Exibir no Diário do Capitão o acordo político da viagem, inclusive ausência de acordo, sem revelar encontro oculto antes da decisão.
- [x] Identificar o interlocutor de cada escolha (sobreviventes, Corte Feérica, culto de Daegon) antes de confirmar.
- [x] Exibir os termos materiais do pacto separadamente de reputação, sem criar pontos, bônus ou penalidades políticos ocultos.
- [x] Manter os três botões da pausa, todas as áreas de toque, navegação do controle e retirada com 75% do ouro.
- [x] Ampliar testes Node/Chromium e capturas do registro, com verificação de save v4.
- [x] Smoke/Chromium aprovados; PR #35 integrado via squash merge (`c21d318`). [Documentação e escopo](docs/political-ledger-3-3b0.md).
- [ ] Conferir visualmente no Pages e testar no dispositivo físico e PWA instalada.

**3.3b persistente — Especificação preparada:** [docs/reputation-3-3b-design.md](docs/reputation-3-3b-design.md) descreve proposta de reputação e migração v4→v5. **Ainda não implementada nem aprovada.**

**Pronto para 3.3a quando:** evento testável com escolhas significativas e efeitos na viagem, **sem persistência nova**, retorno seguro à navegação e testes de regressão aprovados. A persistência e reputação fazem parte da 3.3b, após definição do esquema de migração.

### P1 — 3.4: Atlas e orientação

**3.4a — Carta dos Náufragos (protótipo implementado, em validação)**

- [x] Criar Atlas modal com posição real, rumo do navio e coordenadas das ilhas, sem viagem rápida.
- [x] Descobrir apenas ilhas ao alcance do radar existente; ilhas ocultas não aparecem.
- [x] Diferenciar ilhas visitadas, santuários, altares e a negociação política descoberta.
- [x] Abrir/fechar com M/ESC no teclado, View/B no Xbox ou toque no radar; congelar controles de navegação e canhões sob a carta.
- [x] Manter `SeaProfile` v4 e saves existentes intactos; observações são somente por expedição.
- [ ] Testar no Chromium 1600×900, 1280×720 e Android 390×844 com capturas de mapa e navegação.
- [ ] Integrar e conferir manualmente no Pages em dispositivo real.

**3.4b — Rumos da Carta (integrado à `main` em 16/10/2026, CI aprovado)**

- [x] Marcar e desmarcar um único destino já descoberto por toque/clique no marcador, setas + Enter ou direcional Xbox + A.
- [x] Exibir rumo absoluto (norte 0°), distância em unidades de mundo e correção relativa à proa.
- [x] Mostrar waypoint no radar/HUD durante a navegação, inclusive além do raio do radar (marcado na borda).
- [x] Conservar o waypoint apenas durante a expedição; negar seleção de ilhas ocultas; não alterar SeaProfile v4.
- [x] Ampliar QA Node e Chromium para seleção, rumo, HUD e integridade do save.
- [x] Testes automatizados Node e Chromium concluídos com sucesso; PR #33 integrado via squash merge (`d3cbc2d`).
- [ ] Conferir visualmente o Pages publicado e a atualização da PWA instalada; capturas de CI disponíveis para revisão.
- [ ] Testes manuais em Xbox real e PWA instalada.

**Posteriormente:** arte e símbolos autorais, escala mais detalhada e eventual persistência de descoberta apenas após migração planejada. [Especificação do Atlas](docs/atlas-3-4.md).

### P2 — 3.5: Áudio, efeitos e atmosfera

**3.5a — Paisagem Sonora Reativa (integrada à `main`; CI aprovado em 16/10/2026)**

- [x] Corrigir conflito entre `M` (Carta dos Náufragos) e áudio: `N` passa a silenciar/restaurar; botões do porto e Diário preservados.
- [x] Reutilizar as duas faixas existentes em seis contextos: porto, mar, ilha, negociação política, perigo e chefe.
- [x] Reaproveitar crossfade e preferências anteriores de volume; não introduzir áudio de terceiros nem alterar importação manual FLAC/MP3.
- [x] Adicionar testes de contexto, fades e atalhos, além de browser test M/N e CI.
- [x] Smoke, testes Node de áudio e testes Chromium de teclado/Atlas concluídos; [PR #34](https://github.com/pedromaintenance/o-mar-de-sangue/pull/34) integrado à `main` (`20e85a0`).
- [ ] Confirmar publicação e testar as transições **ouvindo** no GitHub Pages.
- [ ] Testar PWA offline e som com Xbox/Android físicos.

**3.5b — Mixagem Separada (integrada à `main`, CI aprovado em 16/10/2026)**

- [x] Volume da **música** separado do volume de **efeitos sonoros**, ambos com botões de incremento/decremento no rodapé do porto.
- [x] Manter botão de silenciar todos os sons; silenciar não apaga preferências individuais.
- [x] Manter chave de volume musical preexistente e criar apenas uma chave isolada de preferências de efeitos no navegador, sem migrar o `SeaProfile` v4.
- [x] Preservar o volume padrão de efeitos de jogadores antigos (100% do ganho já usado pelo motor); zerar efeitos evita sintetizar sons.
- [x] Cobrir persistência/recarregamento, mute mestre, clamping de volumes e acesso por mouse/toque/teclado no CI Node/Chromium.
- [x] Smoke, testes Node e Chromium aprovados; [PR #36](https://github.com/pedromaintenance/o-mar-de-sangue/pull/36) integrado via squash merge (`326225a`).
- [ ] Conferir a atualização no GitHub Pages, o áudio real e a PWA instalada/controle físico.

**3.5c — Planejado:** ampliar trilhas por contexto após seleção de arquivos; otimizar efeitos e FPS. [3.5a — Atmosfera](docs/soundscape-3-5.md) · [3.5b — Mixagem](docs/audio-mixer-3-5b.md).

### P2 — 3.6: Acessibilidade e robustez

**3.6a — PWA Resiliente (integrada à `main`; CI aprovado em 16/10/2026):**
- [x] Aviso de conexão offline e atualização do service worker com recarga somente por ação do jogador.
- [x] Identificar e eliminar duas referências inexistentes que impediam o `cache.addAll()`: `assets/abyss/manifest.json` e `assets/asset_pack_manifest.json`.
- [x] Acrescentar contrato do precache: todos os caminhos precached devem existir no repositório.
- [x] Testar instalação do service worker, recarga offline e expedição com save v4 intacto em Chrome desktop e Android emulado.
- [x] Smoke/Chromium verdes, incluindo viagem offline e verificação de 124 entradas válidas no precache; [PR #37](https://github.com/pedromaintenance/o-mar-de-sangue/pull/37) integrada (`b4f5956`). [Especificação](docs/pwa-3-6a.md).
- [ ] Conferir instalação real, troca offline/online e botão de atualização no Pages e em dispositivo físico.

**3.6b — Backup do Capitão (integrada à `main`; CI aprovado em 16/10/2026):**

- [x] Baixar uma cópia JSON v4 do perfil consolidado diretamente do Porto.
- [x] Oferecer backup antes da confirmação de apagar todo o progresso, sem alterar as opções originais.
- [x] Usar apenas leitura de `SeaProfile.load()`, sem sobrescrever saves, economia ou campanha.
- [x] Testar arquivo real no Chromium em desktop e Android emulado, preservando `localStorage`.
- [x] CI Node e Chromium aprovados; [PR #38](https://github.com/pedromaintenance/o-mar-de-sangue/pull/38) integrado (`f1f4e60`). [Design e QA](docs/captain-backup-3-6b.md).
- [ ] Conferir o download JSON na versão publicada do Pages e na PWA instalada.

**3.6c — Restauração Segura (integrada à `main`; CI aprovado em 16/10/2026):**

- [x] Importar backups JSON v4 exportados pelo Capitão, limitados a 256 KB e esquema estrito, sem código arbitrário.
- [x] Mostrar diferenças do progresso atual e do importado antes de qualquer gravação.
- [x] Exigir dois cliques/ações independentes de confirmação; cancelar não modifica o save.
- [x] Guardar snapshot local do save atual **antes** da escrita e permitir desfazer a última restauração.
- [x] Recusar dados v3/v5, campos inesperados e níveis inválidos; não alterar música, física, combate ou save v4.
- [x] Adicionar testes Node e Chromium de restauração, undo, falhas de armazenamento e Android emulado.
- [x] CI smoke/Chromium verdes; [PR #39](https://github.com/pedromaintenance/o-mar-de-sangue/pull/39) integrado via squash (`d26718c`). [Especificação e QA](docs/captain-restore-3-6c.md).
- [ ] Conferir no Pages e PWA instalada importação, cancelamento e desfazer.

**3.6d — Diálogos Acessíveis (integrada à `main`; CI aprovado em 16/10/2026):**

- [x] Identificar semanticamente a comparação dos saves v4 para leitores de tela, com cabeçalhos e células nomeados.
- [x] Anunciar a confirmação destrutiva e manter o foco inicial em **CANCELAR**.
- [x] Explicar no Diário de Bordo os controles de backup e restauração com teclado/controle.
- [x] Testar ESC e B do Xbox cancelando a restauração sem qualquer gravação; validar layout desktop/Android em Chromium.
- [x] Smoke e Chromium aprovados (desktop e Android emulado); [PR #40](https://github.com/pedromaintenance/o-mar-de-sangue/pull/40) integrado (`3a8e3a7`). [Design e testes](docs/critical-dialog-accessibility-3-6d.md).
- [ ] Conferir leitor de tela, teclado e Xbox físicos e a atualização do Pages/PWA.

**3.6e — Leitura Ampliada (integrada à `main`; CI aprovado em 16/10/2026):**

- [x] Incluir botão reversível **AMPLIAR TEXTO / TEXTO PADRÃO** no rodapé do Porto.
- [x] Ampliar textos de menu, Diário, estaleiro e comparação de saves preservando responsividade (Android em duas colunas na barra de status).
- [x] Salvar a preferência em chave isolada de `localStorage`, sem mudar `SeaProfile` v4, áudio ou PWA.
- [x] Cobrir alternância por botão, `aria-pressed`, tamanho computado e ausência de overflow no Chromium em 1600×900, 1280×720 e Android 390×844.
- [x] CI smoke e Chromium (1600×900, 1280×720, Android 390×844) aprovados; [PR #41](https://github.com/pedromaintenance/o-mar-de-sangue/pull/41) integrado (`11f8ceb`). [Escopo e QA](docs/port-readability-3-6e.md).
- [ ] Conferir no Pages/PWA, leitor de tela e Xbox físico.

**3.6f — Guias Contextuais da Viagem (integrada à `main`; CI aprovado em 17/10/2026):**

- [x] Padronizar os comandos exibidos em pausa, Carta e encontros (↑↓/direcional, Enter/A, ESC/B, toque).
- [x] Adicionar instrução de sobreposições ao Diário de Bordo, preservando teclado/gamepad/hitboxes existentes.
- [x] Testar contrato de opções e hitboxes por Node, e geometria das legendas diante dos botões de retorno no Chromium desktop/Android emulado.
- [x] CI smoke e Chromium verdes, inclusive geometria das legendas; [PR #42](https://github.com/pedromaintenance/o-mar-de-sangue/pull/42) integrado via squash (`e143a4e`). [Design e QA](docs/voyage-control-guides-3-6f.md).
- [ ] Conferir no Pages/PWA e em controle Xbox/Android físicos.

**3.6g — Diagnóstico Optativo de Desempenho (integrado à `main`; CI aprovado em 17/10/2026):**

- [x] Medir FPS aproximado, média/pico de duração de quadro e contagem de quadros >33 ms com amostragem limitada a uma atualização de texto por segundo.
- [x] Alternar no rodapé do Porto e com F3 em viagem, persistindo apenas preferência isolada em `localStorage`.
- [x] Não criar objetos gráficos nem amostrar métricas quando desligado; destruir sobreposição na saída da expedição.
- [x] Testar Node, Chrome e Android emulado para leitura de números, posicionamento, persistência e save v4 intacto.
- [x] Smoke/Chromium verdes; [PR #43](https://github.com/pedromaintenance/o-mar-de-sangue/pull/43) integrado por squash (`ee2396e`). [Especificação](docs/performance-diagnostics-3-6g.md).
- [ ] Conferir o indicador no Pages/PWA em celulares modestos e com controle físico.

**3.6h — Relatório FPS Exportável (integrada à `main`; CI aprovado em 17/10/2026):**

- [x] Reter até 180 janelas de aproximadamente 1 segundo, exclusivamente na memória, descartando as mais antigas com indicador `truncated`.
- [x] Calcular FPS mínimo, mediano e médio, pico de quadro e contagem de quadros lentos entre as amostras retidas.
- [x] Disponibilizar **BAIXAR RELATÓRIO FPS** no Porto somente quando houver medição real; gerar JSON sem dados do save.
- [x] Cobrir isolamento de dados, vida útil da sessão, download e visual desktop/Android por testes Node e Chromium.
- [x] CI `port-smoke` e `port-visual` verdes; [PR #44](https://github.com/pedromaintenance/o-mar-de-sangue/pull/44) integrado por squash (`fa2ccf6`). [Escopo e QA](docs/fps-export-report-3-6h.md).
- [ ] Conferir download e captura no Pages/PWA em aparelhos reais.

**3.6i — Comparador Local de FPS (integrado à `main`; CI aprovado em 17/10/2026):**

- [x] Validar exatamente dois relatórios FPS v1 locais por formato, tamanho, limites numéricos e ordem temporal, sem importar textos não confiáveis à interface.
- [x] Comparar FPS médio, mediano e mínimo, pior tempo de quadro e contagens, com diferença B − A em tabela responsiva.
- [x] Destacar limitações de capturas curtas, durações diferentes, modos de visualização distintos, perda de amostras e sessões incompletas.
- [x] Garantir operação offline, isolamento do save v4 e descarte do comparativo ao voltar ao Porto.
- [x] Adicionar testes Node e Chromium desktop/Android para arquivos válidos, inválidos, cancelamento e layout.
- [x] CI `port-smoke` e `port-visual` verdes; [PR #45](https://github.com/pedromaintenance/o-mar-de-sangue/pull/45) integrado por squash (`76e33ab`). [Design e QA](docs/fps-comparison-3-6i.md).
- [ ] Verificar comparações no Pages, Android físico e PWA instalada.

**3.6j — Cache de Redesenho do Clima (integrado à `main`; CI aprovado em 17/10/2026):**

- [x] Evitar repetição de `setAlpha`/`setFillStyle` em clima inalterado, preservando os valores originais.
- [x] Eliminar limpezas redundantes do céu e remoinho quando inativos, sem alterar a animação em tempestade, neblina ou remoinho.
- [x] Redesenhar o rótulo/barra da maldição somente quando o texto, cor ou largura visível em pixels muda.
- [x] Adicionar regressões Node e Chromium desktop/Android para chamadas gráficas e transições, sem alterar física, IA ou save.
- [x] CI `port-smoke` e `port-visual` aprovados; [PR #46](https://github.com/pedromaintenance/o-mar-de-sangue/pull/46) integrado via squash (`7b4e8d2`). [Documentação técnica](docs/weather-render-cache-3-6j.md).
- [ ] Testar no Pages/PWA com dispositivos físicos, medir FPS sem atribuir ganho sem benchmark.

**3.6k — Cache Determinístico do Mar Procedural (integrado à `main`; CI aprovado em 17/10/2026):**

- [x] Reutilizar posições fixas dos 190/110 vestígios e 11 faixas decorativas, com cache local à cena e reinicialização em cada viagem.
- [x] Reutilizar hashes da cintilação até a janela `Math.floor(t*1.5)` mudar, sem alterar ritmo ou geometria.
- [x] Comparar todas as operações de desenho com uma referência da 3.6j em vários climas, graus de maldição, câmeras e instantes no Node.
- [x] Verificar no Chromium o cache ativo durante uma viagem real e a ausência de gravações de save.
- [x] CI `port-smoke` e `port-visual` aprovados; [PR #47](https://github.com/pedromaintenance/o-mar-de-sangue/pull/47) integrado via squash (`c2634cc`). [Documentação e QA](docs/procedural-sea-cache-3-6k.md).
- [ ] Verificar a água no Pages, Android/PWA e colher relatórios FPS em aparelhos reais.

**3.6l — Telemetria de Orçamento dos Efeitos (integrada à `main` em 17/10/2026; PR #48, CI do PR verde):**

- [x] Instrumentar passivamente o orçamento **já existente** (48 efeitos `burst` / `v15Burst`) quando o diagnóstico FPS estiver ligado, sem criar ou eliminar partículas.
- [x] Acrescentar à janela de FPS e ao JSON v1 campos opcionais de média, pico e quadros no limite; preservar compatibilidade com relatórios antigos.
- [x] Adicionar comparação opcional de carga FX entre dois relatórios e alertas de incerteza; validar valores importados.
- [x] Incluir testes Node, verificações em Chromium e cache PWA v52 sem mudar `Game.js`, save, controles, física, IA ou o orçamento visual.
- [x] CI `port-smoke` e `port-visual` aprovados no PR; squash merge [#48](https://github.com/pedromaintenance/o-mar-de-sangue/pull/48) (`d7b554c`).
- [x] Deploy GitHub Pages confirmado em 17/10/2026 após o merge (run [39037006934](https://github.com/pedromaintenance/o-mar-de-sangue/actions/runs/39037006934)); CI na `main` também aprovado.
- [ ] Verificar FPS/PWA em aparelho físico e colher relatórios reais.
- [ ] Coletar relatórios comparáveis de mar calmo vs. eventos/combate. **Ainda não há benchmark real justificando redução de partículas.**
- [Especificação, limitações e roteiro de QA](docs/effect-budget-3-6l.md).

**3.6l.1 — Comparação Normalizada de FPS (integrada à `main` em 17/10/2026):**

- [x] Adicionar **LENTOS / 1.000** atualizações retidas, mantendo os seis indicadores absolutos e a diferença B − A.
- [x] Adicionar **FX NO LIMITE / 1.000** somente quando os dois arquivos JSON incluem a telemetria 3.6l.
- [x] Conferir que totais de quadros e quadros lentos importados correspondem às amostras; manter compatibilidade com FPS v1 anteriores.
- [x] Atualizar Diário de Bordo, testes Node/Chromium, workflow CI e cache offline PWA v53.
- [x] `port-smoke` e `port-visual` verdes no PR; [PR #49](https://github.com/pedromaintenance/o-mar-de-sangue/pull/49) integrado via squash (`4b5ca20`).
- [x] CI pós-merge na `main` aprovado ([run 39039034306](https://github.com/pedromaintenance/o-mar-de-sangue/actions/runs/39039034306)); [GitHub Pages](https://pedromaintenance.github.io/o-mar-de-sangue/) publicado em 17/10/2026 ([run 39039056469](https://github.com/pedromaintenance/o-mar-de-sangue/actions/runs/39039056469)).
- [ ] Testar comparações com medições reais no mesmo dispositivo; **ainda não há dados justificando redução de partículas**.
- [Especificação e roteiro de QA](docs/fps-normalization-3-6l1.md).

## Novo ciclo de gameplay — 3.7 a 4.0 (proposta de 17/10/2026)

**Princípio:** a evolução seguinte deve ampliar **o que o jogador pode escolher e como pode vencer**, não apenas aumentar dano, vida e número de inimigos. Nenhum item abaixo marcado como planejado é uma funcionalidade publicada.

### 3.7 — A Costa dos Condenados: contratos, eventos e rotas

**3.7a.1 — Resgate dos Afogados (publicada em 17/10/2026):**
- [x] Adicionar ao Porto um quadro acessível de **CONTRATOS DA COSTA SUL**, com um contrato real e retorno seguro.
- [x] Nova expedição **Resgate dos Afogados** em modo sandbox já existente: recolher sobreviventes em um naufrágio e entregá-los a Deméter; sem nova modalidade no save.
- [x] Marcar somente o destino atual no Atlas: o ponto de entrega é revelado apenas após o resgate. Permitir entrega mesmo em santuário já visitado.
- [x] Manter atracação lenta/sem inimigos próximos, combates e controles existentes; suspender ondas de 52 s apenas durante a expedição de contrato.
- [x] Premiar com 125 ouro exclusivamente ao concluir a entrega; retirada ou derrota sem bônus. Não avançar missão nem alterar reputação/save v4.
- [x] Incluir documentação, teste Node e percurso funcional automatizado em Chromium desktop/Android; PWA offline v54.
- [x] PR [#50](https://github.com/pedromaintenance/o-mar-de-sangue/pull/50) aprovado (Node e Chromium desktop/Android), squash merge `412856c`.
- [x] Publicação concluída no [GitHub Pages](https://pedromaintenance.github.io/o-mar-de-sangue/) ([run 39067335133](https://github.com/pedromaintenance/o-mar-de-sangue/actions/runs/39067335133)).
- [x] CI pós-merge `port-smoke` / `port-visual` aprovado na `main` ([run 39067335575](https://github.com/pedromaintenance/o-mar-de-sangue/actions/runs/39067335575)).
- [ ] Validar no controle Xbox e Android físicos, PWA offline e sessões longas.
- [Especificação, anti-replay e roteiro de QA](docs/contracts-rescue-3-7a.md).

**3.7a.2 — Pólvora sem Bandeira: Contrabando (publicado em 17/10/2026):**
- [x] Expandir o quadro **CONTRATOS DA COSTA SUL** para dois contratos independentes, sem alterar a campanha ou o save v4.
- [x] Carga clandestina embarcada desde o início; ruína real de destino marcada na Carta, sem revelar outras ilhas.
- [x] Introduzir **patrulha fiscal da Corte** após seis segundos, com suspeita de 0–100% que sobe por proximidade e cai ao fugir/afundar o fiscal; telemetria no objetivo.
- [x] Confisco aos 100%: retorno ao Porto por apreensão, bônus zero e resultado específico, sem fingir naufrágio.
- [x] Duas decisões de entrega: clandestina com suspeita <60% (190 ouro, +12 maldição) ou suborno à Corte (115 ouro, sem maldição adicional); validação e proteção contra pagamentos duplicados.
- [x] Integrar atracação existente, inclusive ruína já visitada, feedback de suspeita, recompensa no settlement normal e PWA offline v55.
- [x] Adicionar testes Node e Chromium em três viewports ao workflow; preservar o teste de resgate 3.7a.1.
- [x] PR [#51](https://github.com/pedromaintenance/o-mar-de-sangue/pull/51) aprovado (Node e Chromium nas três resoluções), integrado por squash (`baf76d7`).
- [x] CI pós-merge na `main` aprovado ([run 39072990117](https://github.com/pedromaintenance/o-mar-de-sangue/actions/runs/39072990117)); [GitHub Pages publicado](https://pedromaintenance.github.io/o-mar-de-sangue/) ([run 39072989625](https://github.com/pedromaintenance/o-mar-de-sangue/actions/runs/39072989625)).
- [ ] Teste físico Android/Xbox/PWA e balanceamento após relatos de jogabilidade.
- [Documentação de regras, riscos, QA e limites](docs/contracts-smuggling-3-7a2.md).

**3.7a.3 — A Caçada dos Condenados (publicada em 18/10/2026):**

- [x] Adicionar terceiro contrato da Costa Sul: **investigar um naufrágio → descobrir a fragata fugitiva → interceptá-la e afundá-la antes de escapar**.
- [x] Alvo único com +25% casco, nome próprio, IA de fuga rumo à borda oposta e aceleração ao ser perseguido; **105 segundos** após ler a pista para capturá-lo.
- [x] Indicar na Carta a posição real do navio marcado, sem revelar outras ilhas nem criar autopiloto.
- [x] Concluir com **240 ouro somente após destruir o alvo exato**; fuga ou prazo esgotado encerram o contrato sem comissão. Não há sistema de captura/rendição nesta etapa — fica reservado à Abordagem Naval 3.8c.
- [x] Preservar sandbox, missões anteriores, resgate, contrabando, save v4, controladores e PWA offline v63.
- [x] Testes de regras e anti-replay para pista, fuga, alvo errado, prazo e ausência de escrita no save.
- [x] [PR #59](https://github.com/pedromaintenance/o-mar-de-sangue/pull/59) integrado por squash (`e3bfd44`); `port-smoke` e `port-visual` verdes no PR e pós-merge da `main` ([run 39190646695](https://github.com/pedromaintenance/o-mar-de-sangue/actions/runs/39190646695)).
- [x] [GitHub Pages publicado](https://pedromaintenance.github.io/o-mar-de-sangue/) ([run 39190647027](https://github.com/pedromaintenance/o-mar-de-sangue/actions/runs/39190647027)) com PWA offline v63.
- [ ] Testar dificuldade e legibilidade em desktop, Android e controle físico.
- [Especificação e roteiro de QA](docs/contracts-hunt-3-7a3.md).

**3.7b — Eventos dinâmicos (planejado):** navios pedindo socorro, perseguições, encontros com sobreviventes/cultistas/Corte e decisões com impacto em rota, risco e recursos. Criar limites de frequência para preservar combate e exploração.

**3.7c — Rotas perigosas (planejado):** três perfis de rota para contratos (curta/patrulhada, longa/perigosa, sobrenatural/maldição). Reaproveitar Atlas e condições climáticas existentes, sem introduzir autopiloto ou spoiler de locais desconhecidos.

**Critérios da fase:** pelo menos três objetivos jogáveis distintos, mapa útil à decisão, falha/retirada bem definidas, nenhum bloqueio de missão e controles/CI protegidos.

### 3.8 — Ferro, Pólvora e Sangue (primeiro marco em validação)

**3.8a.0 — Salva Preparada, Recuo e Predadores do Mar (publicado em 17/10/2026):**

- [x] Trocar disparo imediato por **segurar o comando** em teclado, Xbox e toque, com carga independente por bordo e cancelamento ao soltar.
- [x] Iniciar em **2000 ms** e reduzir o tempo por `2000 × exp(-0,105 × nível de Serventes Treinados)`, preservando recarga/limites preexistentes.
- [x] Barras do HUD exibem carga de bombordo/estibordo sem mudar suas posições ou áreas de toque.
- [x] Recuo de cada salva proporcional ao poder de fogo e número de projéteis; **Escoras do Abismo** amortecem exponencialmente; navios inimigos sofrem recuo proporcional à massa.
- [x] Navios inimigos carregam salvas com tempo inicial de 2 s na dificuldade 1 e progressão exponencial na dificuldade.
- [x] Criaturas marinhas deixam de lançar projéteis: enguias, afogados, coral, caranguejo, tartaruga e Dagon investem fisicamente; Kraken mantém tentáculo próximo; fases de invocação de Dagon preservadas.
- [x] Testes Node, HUD Chromium em três viewports, documentação e cache PWA v56; mantém save v4 e níveis de estaleiro.
- [x] PR [#52](https://github.com/pedromaintenance/o-mar-de-sangue/pull/52) aprovado (Node e Chromium nas três resoluções), integrado por squash (`74c28be`).
- [x] CI pós-merge na `main` aprovado ([run 39076723611](https://github.com/pedromaintenance/o-mar-de-sangue/actions/runs/39076723611)); [Pages publicado](https://pedromaintenance.github.io/o-mar-de-sangue/) ([run 39076723306](https://github.com/pedromaintenance/o-mar-de-sangue/actions/runs/39076723306)).
- [ ] Validar controle Xbox e Android físicos, PWA offline instalado e balanceamento dos níveis de carga/recuo.
- [Especificação, cálculos e roteiro de QA](docs/gunnery-charge-recoil-3-8a.md).

**3.8a.1 — Uma Salva por Acionamento (correção publicada em 17/10/2026):**

- [x] Corrigir o disparo automático indesejado da 3.8a.0: **um único tiro por pressão e carga**, obrigatoriamente **soltar para rearmar**. Segurar indefinidamente não repete o tiro.
- [x] Rearme independente por bordo para Q/E/ESPAÇO, gatilhos Xbox, botões de toque, fontes de input simultâneas e dois dedos no mesmo botão; sem perder a preparação exponencial de 2 segundos.
- [x] Interromper cargas em pausa/Atlas/doca/blur sem conceder salvas gratuitas ou reiniciar carga na mesma pressão.
- [x] Atualizar instruções de jogo/Diário, cache PWA v57, teste de regressão com 15 s pressionados, níveis altíssimos e validação Chromium.
- [x] PR [#53](https://github.com/pedromaintenance/o-mar-de-sangue/pull/53) integrado por squash (`62a2532`); `port-smoke` e `port-visual` verdes no PR e pós-merge na `main` ([run 39086251515](https://github.com/pedromaintenance/o-mar-de-sangue/actions/runs/39086251515)).
- [x] Correção publicada no [GitHub Pages](https://pedromaintenance.github.io/o-mar-de-sangue/) ([run 39086251234](https://github.com/pedromaintenance/o-mar-de-sangue/actions/runs/39086251234)); PWA cache v57 validado em Chromium.
- [ ] Confirmar controles físicos e balanceamento com jogadores.
- [Diagnóstico, protocolo de testes e nova regra](docs/gunnery-single-shot-3-8a1.md).

**3.8a.2 — Preparação com Custo de Velocidade e Recuo Perceptível (publicada em 17/10/2026):**

- [x] **Manter o comando segurar**: só dispara após completar a carga (2 s inicialmente); soltar antes cancela, manter após a salva não gera outro tiro. Rearmar exige soltura e nova pressão, individualmente em cada bordo.
- [x] **Custo tático real de preparar canhões**: com um bordo, velocidade máxima 60% e aceleração 55%; com dois bordos, 45% e 38%; arrasto extra apenas durante a preparação, sem alterar as condições de movimento fora dela.
- [x] **Recuo físico perceptível**: aumentar de ~11 para ~65 unidades de impulso lateral no navio inicial; reduzir arrasto lateral por 0,5 s após a salva e adicionar breve inclinação do casco e tremor discreto de câmera.
- [x] Manter recuo escalonado com dano/projéteis e mitigado por Escoras do Abismo; manter sprite/hitbox, progressão de estaleiro, save v4 e os monstros marinhos sem tiros.
- [x] Atualizar orientações de tela e Diário, PWA offline v58, testes de física com Game.js real e QA visual nas três resoluções.
- [x] [PR #54](https://github.com/pedromaintenance/o-mar-de-sangue/pull/54) integrado por squash (`8f92a3e`), com `port-smoke` e `port-visual` aprovados no PR e pós-merge ([run 39088831585](https://github.com/pedromaintenance/o-mar-de-sangue/actions/runs/39088831585)).
- [x] [GitHub Pages publicado](https://pedromaintenance.github.io/o-mar-de-sangue/) ([run 39088831479](https://github.com/pedromaintenance/o-mar-de-sangue/actions/runs/39088831479)); cache offline v58.
- [ ] Testar a sensação de perda de velocidade e recuo em teclado/Xbox/Android físicos e ajustar valores conforme feedback.
- [Especificação e roteiro de QA](docs/braced-gunnery-recoil-3-8a2.md).

**3.8a.3 — Faísca da Mecha dos Canhões (publicada em 18/10/2026):**

- [x] Converter o atlas de faíscas aprovado em um PNG de produção **480×96**, cinco quadros transparentes de 96×96, otimizado em ~3,9 KB (`assets/fx/cannon_charge_sparks.png`).
- [x] Animar a faísca gradualmente durante a **preparação ao segurar Q/E, ESPAÇO, Xbox e toque**, com posições separadas e discretas por bordo, acompanhando o navio, sem ocultar centro ou HUD.
- [x] Apagar instantaneamente ao soltar antes do tiro, pausar, atracar ou abrir Atlas; impedir reativação enquanto o disparo único permanece travado, sem alterar o clarão de tiro existente.
- [x] Renderizar somente dois sprites reutilizados (sem criação de partículas por quadro, sem tocar em `effectsLimit=48`), mantendo save v4, física, velocidade, inimigos e contratos intactos.
- [x] Adicionar teste Node do PNG/quadros/cancelamento/orçamento, inspeção Chromium desktop/mobile, módulo JS isolado e cache offline PWA **v59**.
- [x] PR [#55](https://github.com/pedromaintenance/o-mar-de-sangue/pull/55) integrado por squash (`922e850`), com **port-smoke/port-visual aprovados no PR e pós-merge na main** ([run 39116274770](https://github.com/pedromaintenance/o-mar-de-sangue/actions/runs/39116274770)).
- [x] [GitHub Pages publicado](https://pedromaintenance.github.io/o-mar-de-sangue/) ([run 39116274514](https://github.com/pedromaintenance/o-mar-de-sangue/actions/runs/39116274514)), com asset local e cache PWA v59.
- [ ] Validar brilho e intensidade em dispositivo físico (desktop, Android, Xbox).
- [Especificação do asset, implementação e testes](docs/cannon-fuse-sparks-3-8a3.md).

**3.8a.4 — Horror de Coral: Correção do Sprite (publicada em 18/10/2026):**

- [x] Identificar a causa no **PNG ativo** `assets/v15/beast_coral.png`, que continha uma faixa superior de pixels soltos (não em `assets/abyss/coral_horror.png` nem na lógica de colisão).
- [x] **Corrigir o arquivo binário**, recortando exatamente 28 linhas contaminadas (**323×330 → 323×302**) sem mudar o corpo, os tentáculos ou o estilo do monstro. Guardar reparo reproduzível em `tools/repair_coral_png.py`.
- [x] Manter textura `v15-coral`, raio 76, escala proporcional e todas as regras de spawn, combate e movimentação; não alterar save v4.
- [x] Bump de cache offline **PWA v60**, teste Node de integridade PNG/CRC e teste visual do monstro real nas três resoluções.
- [x] PR [#56](https://github.com/pedromaintenance/o-mar-de-sangue/pull/56) integrado por squash (`686b0f7`); `port-smoke` e `port-visual` aprovados no PR e pós-merge ([run 39117992857](https://github.com/pedromaintenance/o-mar-de-sangue/actions/runs/39117992857)).
- [x] [GitHub Pages publicado](https://pedromaintenance.github.io/o-mar-de-sangue/) ([run 39117992501](https://github.com/pedromaintenance/o-mar-de-sangue/actions/runs/39117992501)), cache PWA v60.
- [ ] Confirmar em desktop/celular físico que não há fragmentos soltos durante a rotação.
- [Relatório de causa, correção e QA](docs/coral-horror-asset-fix-3-8a4.md).

**3.8a.5 — Faísca de Ignição Legível: correção do borrão escuro (publicada em 18/10/2026):**

- [x] Diagnosticar o sprite 3.8a.3: **PNG de produção com fluxo IDAT corrompido**, não detectado por verificação apenas do cabeçalho; fumaça escura e opacidade/escala reduzidas também prejudicavam o efeito.
- [x] Substituir de fato o asset por **PNG RGBA 480×96 válido**, cinco quadros com faíscas douradas progressivas e transparência ampla, sem borrões pretos. Script de geração reproduzível em `tools/rebuild_cannon_sparks.py`, sprite final ~2,2 KB.
- [x] Aplicar `Phaser.BlendModes.ADD` aos dois sprites reutilizados de bombordo/estibordo, aumentar discretamente escala/opacidade e preservar cancelamento, disparo único, controles e orçamento FX.
- [x] Incluir teste **completo de decodificação PNG** (`CRC + IDAT + filtros + pixels`) e verificações de luz/alpha por quadro para evitar nova regressão, além de QA Phaser desktop/mobile; PWA v61.
- [x] [PR #57](https://github.com/pedromaintenance/o-mar-de-sangue/pull/57) integrado por squash (`f6924ab`); `port-smoke` e `port-visual` aprovados no PR e pós-merge na `main` ([run 39176430439](https://github.com/pedromaintenance/o-mar-de-sangue/actions/runs/39176430439)).
- [x] [GitHub Pages publicado](https://pedromaintenance.github.io/o-mar-de-sangue/) ([run 39176430237](https://github.com/pedromaintenance/o-mar-de-sangue/actions/runs/39176430237)), PNG luminoso corrigido e PWA v61.
- [ ] Validar em desktop e celular físico a legibilidade contra o Mar de Sangue sem poluir o combate.
- [Relatório da falha, reparo e testes](docs/bright-cannon-sparks-3-8a5.md).

### 3.8 — Ferro, Pólvora e Sangue (próximas armas/abordagem planejadas)

- **3.8a — Equipamentos ativos:** selecionar entre arpão, morteiro, fumaça e pólvora amaldiçoada, com usos, recargas e limites explícitos, sem desbalancear os canhões normais.
- **3.8c — Abordagem naval:** opção após enfraquecer/imobilizar inimigos, com saquear, libertar cativos ou capturar, inclusive risco de perda e consequência política.
- **3.8d — Danos localizados:** velas, leme e canhões com efeitos temporários e telegráficos, evitando simulação excessivamente complexa.
- **Dependência:** testes de interface e de IA, preservação das hitboxes touch/Xbox e economia/recompensas não exploráveis.

### 3.8b — Arrancada Naval (publicada em 18/10/2026)

- [x] **Botão IMPULSO**, com `R` no teclado, `X` no controle Xbox e botão próprio no toque/mouse (desktop 613,77; celular 240,616).
- [x] Impulso de **0,7 segundo**, multiplicador máximo **1,85×** do teto normal, impulso imediato para escapar/abalroar sem invulnerabilidade; desacelera gradualmente até a velocidade normal.
- [x] **Recarga de 10 segundos** inicialmente, diminuindo com a melhoria **Mestres da Arrancada** no Estaleiro/Motor conforme `T(n)=2+8×exp(-0,13n)`, com limite assintótico de **2 segundos**.
- [x] Prevenir repetições de entrada e recargas ilegais, interromper preparação de canhões ao impulsionar, preservar risco físico e colisões preexistentes.
- [x] Preservar **save v4** e aceitar imports legados de 14 melhorias e novos de 15, sem alteração de progresso; PWA **v62**.
- [x] Testes Node para matemática/input/save e Chromium nas resoluções 1600×900, 1280×720 e 390×844, incluindo alvo tátil e cooldown.
- [x] PR [#58](https://github.com/pedromaintenance/o-mar-de-sangue/pull/58) integrado por squash (`aa59e7f`), `port-smoke` e `port-visual` verdes no PR e pós-merge da `main` ([run 39185589085](https://github.com/pedromaintenance/o-mar-de-sangue/actions/runs/39185589085)).
- [x] [GitHub Pages publicado](https://pedromaintenance.github.io/o-mar-de-sangue/) ([run 39185589073](https://github.com/pedromaintenance/o-mar-de-sangue/actions/runs/39185589073)) com cache offline v62.
- [ ] Validação física de teclado, controle Xbox, touch, abalroamentos e riscos da aceleração.
- [Especificação, fórmulas, compatibilidade e testes](docs/naval-impulse-3-8b.md).

### 3.9 — Os Homens do Convés (proposto, não implementado)

- **3.9a — Oficiais:** timoneiro, artilheiro, carpinteiro e navegador com função tática distinta. Preferir dois ou três slots com decisões relevantes a dezenas de atributos.
- **3.9b — Interesses da tripulação:** personagens reagem a escolhas e condições materiais sem moralidade simplista ou micromanagement de fome.
- **3.9c — Especialização do navio:** estilos de construção rápida, blindada, saqueadora ou sobrenatural. Definir caps/alternativas antes de adicionar upgrades permanentes.
- **Dependência:** balancear interface do estaleiro; qualquer persistência além do save v4 exige design e migração aprovados.

### 4.0 — As Três Bandeiras (proposto, não implementado)

- **4.0a — Reputação e dívidas:** relações independentes de sobreviventes, Corte Feérica e culto de Daegon; definir efeitos e limites antes de realizar migração testada `v4→v5` (ver [proposta 3.3b](docs/reputation-3-3b-design.md)).
- **4.0b — Domínio de rotas/portos:** pedágios, bloqueios, informações e refúgios vinculados a relações políticas.
- **4.0c — Campanhas divergentes:** proteger comunidades, colaborar com a Corte, buscar pactos ou recusar alinhamentos permanentes.
- **4.0d — Consequências narrativas:** encontros posteriores e respostas materiais ao histórico político do jogador, com alternativas viáveis.
- **Dependência:** salvamento/migração reversível, campanha balanceada e aprovação da lore; evitar tratar facções como alinhamentos morais fixos.

**Ordem tática de implementação:** 3.7a.1 → 3.7a.2/3.7a.3 → eventos/rotas → equipamentos ativos → abordagem → tripulação → reputação persistente → campanha ramificada.

**Regras de proteção:** publicar apenas marcos testados; distinguir proposta de entrega; preservar progresso do jogador, acessibilidade, PWA offline e funcionamento das versões anteriores. Desempenho 3.6m segue **condicionado a medições** em aparelhos reais, não bloqueia gameplay novo.

**3.6m — Condicionada a evidências:** avaliar otimizações conservadoras de efeitos apenas com medições repetidas e referência de equivalência visual.

**Outros trabalhos:** foco sem mouse, testes Xbox físico, leitor de tela e PWA instalada/reconexão reais.

## Regras técnicas que protegem as funcionalidades

1. **Menus do porto:** `PortUI.js` contém as ações e a navegação; `PortUI.css` e `PortThemeAbyss.css` ficam responsáveis pela apresentação.
2. **Combate:** `Game.js` e suas regras são fonte da verdade; `SeaMenus.js` apresenta o modal de pausa, `SeaIslands.js` apresenta os encontros costeiros.
3. **Contrato de controles:** A confirma, B retorna, LB/RB ou Q/E trocam as abas do estaleiro; as abas não entram no percurso de foco do controle.
4. **Persistência:** não mudar a estrutura de `SeaProfile` sem migração testada e plano de reversão.
5. **PWA:** mudanças visíveis exigem incremento do `CACHE_NAME` em `sw.js` e inclusão de novos recursos no precache, se aplicável.
6. **Revisão:** todo PR deve documentar escopo, riscos, arquivos modificados, casos testados e screenshots de mudanças visuais.
7. **Reversibilidade:** priorizar alterações isoladas que possam ser revertidas sem desfazer mecânicas ou dados de jogadores.

## Critérios padrão de QA / Definition of Done

- `node --check` nos arquivos JavaScript modificados.
- Testes Node de contrato do menu, botões e efeitos de escolhas.
- Testes Chromium em **1600×900, 1280×720 e 390×844**, com screenshots anexadas ao GitHub Actions.
- Controle Xbox, teclado, mouse e toque sem regressões funcionais conhecidas.
- Save e progresso anteriores preservados; PWA revalidada se houver mudança de cache.
- PR integrado à `main` **somente depois** de os testes obrigatórios estarem verdes.
- Roadmap atualizado na mesma entrega; mudanças puramente estéticas não devem alterar o balanço.

## Próxima execução sugerida

**Executar Sprint 01 — Ecos da Maré Sangrenta**, priorizando narrativa política e diversidade de encontros, sem interromper a validação do HUD paisagem de 26/10. Sprint 02 (captura e especializações temporárias) e Sprint 03 (reputação persistente e possíveis mudanças do save) dependem de avaliação separada. A migração v4→v5 não é pré-requisito em pré-alfa.

O roadmap não é uma promessa de datas; a ordem pode mudar conforme testes, bugs e feedback dos jogadores.


### Marco de combate — Dagon, Senhor das Profundezas (2026-10-28)

Implementação isolada em `Game.js`: chefe independente do Arauto, com aparição exclusiva na missão 40 (recorrência +100) e no sandbox na onda 20 (+60); fendas sinalizadas e reforços escalonados. Testes de contrato e spritesheets em `tests/dagon-lord-encounter.test.cjs` e `tests/dagon-four-frame.test.cjs`. Cache PWA v95. **Pendência de QA:** validação visual e ajuste de balanço em desktop e celular; não altera save v4 nem ciclos do Kraken/Arauto.

## Recursos adicionais de desenvolvimento — avaliação transversal (03/12/2026)

Consultar o [catálogo de bibliotecas, ferramentas e assets](additional-dev-resources.md) no planejamento de novos ciclos. Considerar as prioridades específicas deste projeto e registrar a decisão de adoção, adiamento ou rejeição com justificativa. Prototipar isoladamente, validar licença, compatibilidade, desempenho, acessibilidade, PWA offline e regressões antes de integração. Este registro não altera a ordem dos marcos vigentes, não autoriza migração de engine e não representa dependências instaladas.
