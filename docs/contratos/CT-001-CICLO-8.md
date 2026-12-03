# CT-001 — Ciclo 8: contratação de ponta a ponta

**Data:** 03/12/2026. **PWA candidato:** v127. CT-001 permanece não aprovado para a campanha.

## Base validada

A v126 passou em 78/78 testes de lógica, 25/25 testes de navegador e 33 workflows associados ao PR #104. Foi integrada à main em 0980eeae. [Regressão oficial](https://github.com/pedromaintenance/o-mar-de-sangue/actions/runs/47188074474).

## Como jogar

No candidato v127, abra o seletor `economy-lab.html` e a seção **Contratação de ponta a ponta · CT-001**. Também são possíveis os parâmetros `economyLab=current&economyStage=2&contractFlow=ct001` (ou missão 10/25).

1. Entrar em Contratos da Costa Sul e aceitar a única oferta experimental.
2. Preparar a embarcação no estaleiro, se desejado. Aceitar não inicia a expedição.
3. Voltar ao quadro e partir. Uma viagem comum está bloqueada enquanto houver uma oferta aceita; para liberar o porto, partir ou abandonar.
4. Investigar o naufrágio, interceptar o transporte, abordar e escolher entre as três rotas existentes.
5. A conclusão válida liquida saque e prêmio no cofre temporário e encerra a instância; retirada/derrota encerra como fracassada, sem prêmio contratual. O abandono no porto não cria uma expedição nem concede saque.
6. O relatório mostra a consequência prevista para a próxima expedição e permite exportar JSON experimental, incluindo ID da instância, rota, prêmio, efeitos e crédito real zero.
7. Partir em viagem normal no laboratório para experimentar o efeito. Ao encerrar essa viagem, o efeito expira, usado ou não.

Cada cenário parte dos equipamentos uniformes e do orçamento experimental do laboratório econômico v125. Não são os presets especializados do laboratório isolado CT-001 nem dados observados de progressão real. As curvas da campanha não mudam.

## Arquitetura e isolamento

SeaContractFlow ativa-se somente com opt-in explícito, laboratório econômico válido e cenário inicial ≥ M2. Usa uma especialização do mesmo motor de estado, com um único template e uma oferta; a configuração de produção continua exigindo 3–6 ofertas e o catálogo autorizado permanece vazio. Não há ofertas fictícias para preencher o quadro. O perfil RAM recebe a primeira oferta com seed fixa e os contratos subsequentes são gerados ao avançar a missão principal experimental.

SeaProfile.settle seleciona o motor experimental apenas nessa sessão. O CT-001 aceita uma instância que corresponde à missão ativa e à oferta aceita; o prêmio e a reputação são liquidados pelas regras existentes no perfil temporário. O laboratório antigo continua com simulação isolada e sem liquidação de perfil. Fechar a página, recarregar ou sair descarta toda a sessão. Shutdown de uma cena contratual não liquidada registra abandono no perfil temporário; uma falha de inicialização volta ao quadro antes de registrar a partida. Backups/restaurações/reset de campanha mantêm as guardas do laboratório econômico. Não há uma política persistente de recuperação de expedição interrompida na campanha.

## Recuperação do convés

Fechar a janela de decisão após a captura antes deixava o alvo virtual inacessível. Agora, enquanto a fase choose estiver ativa, o navio já capturado acompanha a posição do jogador para fins de interação. Desacelerar e usar F/A/toque permite retomar a decisão; não reaparece o navio inimigo nem se duplica a captura. Esta correção também beneficia o laboratório isolado.

## Validação

- 125 asserções novas: aceite, instância, três rotas, liquidação única, efeito na próxima viagem, expiração, fracasso, abandono, geração da próxima oferta e ausência de leitura/gravação das chaves reais pelo perfil.
- 879 asserções de regressão anterior: persistência (687), estados CT-001 (64), captura integrada (22), perseguição (106).
- Total: 1.004 asserções aprovadas em ambiente JS com módulos Node simulados.
- Nova suíte Chromium: navegação de porto, aceite, compra, partida, conclusão por fixture controlada, liquidação, próxima expedição, expiração, reload e abandono. A fixture de conclusão não é um playtest de combate.
- Regressão integrada v127 e QA físico pendentes.

## Próximo portão

Validar o candidato e testar as três rotas jogando de fato, incluindo derrota, retirada e efeitos. A telemetria deste fluxo possui formato de laboratório econômico, não substitui os relatórios da campanha real e do laboratório isolado usados no comparador de calibração v126. A economia e o prêmio do CT-001 continuam provisórios. A campanha permanece sem quadro autoral nem CT-001 autorizado até aprovação editorial/técnica e catálogo mínimo. Nenhuma mudança permanente de preços, recompensas ou save.
