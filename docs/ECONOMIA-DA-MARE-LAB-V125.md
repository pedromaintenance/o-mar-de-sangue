# Economia da Maré — ciclo 03-C / laboratório jogável v125

**Estado:** candidato, não integrado. A v124 foi aprovada no CI integrado e nos 33 workflows associados, e integrada à main no PR #101 (fe352d40). A v125 contém a proposta matemática do PR #102 e a implementação experimental deste ciclo.

## Experiência

Abrir `economy-lab.html` na versão candidata. O caminho previsto após integração e publicação é https://pedromaintenance.github.io/o-mar-de-sangue/economy-lab.html.

A entrada seleciona três curvas (atual, moderada e comprimida), duas regras de evolução visual (menor melhoria e disciplinas) e quatro cenários iniciais, totalizando 24 combinações. O mesmo estaleiro, missões, Mar Sem Fim, facções e contratos legados operam no perfil temporário.

| Missão | Nível inicial uniforme | Ouro inicial experimental |
|---:|---:|---:|
| 1 | 0 | 55 |
| 2 | 1 | 3.000 |
| 10 | 5 | 25.000 |
| 25 | 10 | 150.000 |

Os orçamentos dos três cenários avançados são escolhas de benchmark, não dinheiro acumulado observado. Não há geração determinística integral de combate. As compras de laboratório são limitadas a 20 níveis por melhoria para manter os ensaios no domínio modelado. A regra visual por disciplinas usa créditos saturados de bateria/cartas; não modifica atributos.

## Segurança e escopo

- Ativação explícita por parâmetro `economyLab=current|moderate|compressed`, validado no carregamento. `economyVisual=legacy|disciplines` e `economyStage=1|2|10|25`. Valores inválidos de curva não ativam o laboratório; outros valores inválidos usam os defaults documentados.
- `SeaProfile.load/store` direcionam exclusivamente ao perfil RAM quando ativo. A cópia defensiva evita mutações sem store. Compras, reputação, progresso e liquidações persistem entre cenas somente dentro da sessão.
- Recarregar, sair ou trocar parâmetros descarta a sessão. O cabeçalho do porto e a linha de objetivo no mar identificam o laboratório.
- Backup, importação, rollback e reset do progresso real são bloqueados no modo experimental, inclusive nas rotinas de escrita de SeaSaveTransfer. Configurações gerais de interface/áudio continuam podendo usar suas próprias preferências locais; não são parte do progresso do capitão.
- CT-001 não é habilitado pelo laboratório econômico; o parâmetro de laboratório CT-001 é ignorado quando o laboratório econômico está ativo.
- Sem parâmetro de ativação, preços, estágio, liquidação, backup e perfil conservam as regras de produção.
- O relatório experimental exporta `format: mar-de-sangue-economy-lab`, schema 1, configuração, níveis, estágio visual efetivo, duração, saque, crédito e banco temporários, com `campaignCredit: 0`. Não é uma amostra de renda real da v124. O exportador regular não é criado nessa sessão.
- Cache candidato v125 inclui o seletor e as regras experimentais; publicação real ainda não confirmada.

## Implementação

`SeaEconomyLab.js` concentra as regras puras e o armazenamento em memória. O CLI `tools/economy-alternatives.cjs` passa a usar a mesma implementação, evitando discrepância entre modelo e jogo. A evolução visual é calculada pelo próprio SEA_PLAYER_SHIP na sessão experimental, inclusive sprites e feedback do estaleiro.

## Validação

- [x] 76 asserções novas: três curvas, compra e liquidação reais do código, perfil temporário, teto, separação de telemetria, guardas de backup e caminho normal.
- [x] 6.065 asserções das alternativas e 24 da economia anterior repetidas sem falhas. Total de 6.165 verificações em execução JS com módulos Node simulados.
- [x] Sintaxe JS, ordem de scripts e inclusão no cache.
- [ ] CI integrado do candidato (102 arquivos esperados: 77 lógicos e 25 de navegador).
- [ ] Teste Chromium novo: seletor → estaleiro → compra → viagem → retirada → download → reload → saída, com comparação das chaves de save/rollback.
- [ ] QA físico e dados de partidas reais. Nenhuma medição empírica recebida neste ciclo.

## Protocolo mínimo de playtest

1. Comparar M10 com curva atual e moderada, visual legado, mesmo equipamento/orçamento inicial; jogar missões e/ou Mar Sem Fim.
2. Repetir M25, incluindo derrotas/retiradas; exportar cada teste e anotar tempo de compra e sensação de progresso.
3. Comparar evolução legado vs disciplinas mantendo a curva fixa. Testar builds com especializações distintas e verificar leitura dos sprites.
4. Usar os relatórios econômicos v124 da campanha real como referência independente. Não confundir orçamento concedido ou crédito de teste com ouro real.
5. Revisar parâmetros de crescimento, critérios de aparência, risco de grind e possíveis compensações para saves existentes; decidir separadamente a ativação definitiva.
6. Somente após essa decisão retomar calibração do CT-001.

Não altera preços ou progressão da campanha. O laboratório é um meio de experimentar a hipótese, não uma aprovação de balanceamento.
