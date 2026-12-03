# A Economia da Maré — ciclo 03 / candidato v124

## Estado e escopo

A v123 foi integrada pelo PR #100 após 97/97 regressões (74 Node, 23 Chromium) e 33 workflows aprovados. QA físico Android/Xbox ainda pendente. Este ciclo mede a economia, sem mudar custos, ganhos, saves, combate ou aprovação dos contratos.

## 1. Diagnóstico determinístico

O simulador [tools/economy-model.cjs](../tools/economy-model.cjs) usa os blocos reais de Game.js, SeaGunnery e SeaImpulse. Preços respeitam o arredondamento de cada compra. Execute na raiz do repositório:

```sh
node tools/economy-model.cjs 1000
node tools/economy-model.cjs 1000 viagem1.json viagem2.json
```

1000 é uma hipótese de ouro líquido por minuto, não uma medição.

| Nível uniforme | Compras | Investimento total | Horas a 1000 ouro/min | Casco máximo | Dano por bordo (todos os projéteis acertam) |
|---:|---:|---:|---:|---:|---:|
| 1 | 15 | 2.727 | 0,05 | 135 | 30 |
| 2 | 30 | 6.918 | 0,12 | 170 | 37 |
| 5 | 75 | 38.103 | 0,64 | 275 | 116 |
| 10 | 150 | 361.572 | 6,03 | 450 | 372 |
| 15 | 225 | 3.162.519 | 52,71 | 625 | 768 |
| 20 | 300 | 27.833.670 | 463,89 | 800 | 1.141 |

Investimento bruto desde nível zero, não desconta 55 de ouro inicial. Níveis 0/1 usam o mesmo estágio visual. A simulação não presume vitória ou que renda/minuto seja constante na realidade. Ao longo da progressão o cofre aumenta o rendimento, as ondas ficam mais difíceis e loot varia.

O estágio visual 20 exige todas as quinze melhorias no nível 20; custos aumentam exponencialmente, atributos têm curvas distintas. No nível 18 a bateria alcança seu teto de 7 projéteis por bordo; no nível 19 o radar atinge seu teto. Compras posteriores desses atributos podem ser necessárias para a aparência mesmo sem ganho funcional nesses parâmetros.

## 2. Cofre e custo de oportunidade

Cada nível acrescenta 15 pontos percentuais ao multiplicador de ouro. O retorno marginal bruto, sem arredondamentos, requer preço / 0,15 de ouro elegível após retenção e multiplicador do modo, antes do bônus do cofre.

- 0 → 1: custa 195; precisa de 1.300 ouro elegível para recuperar o investimento.
- 5 → 6: custa 1.983; precisa de 13.220.
- 10 → 11: custa 20.139; precisa de 134.260.
- 19 → 20: custa 1.307.919; precisa de 8.719.460.

Isso não inclui o ganho alternativo que investir em armas ou mobilidade poderia proporcionar. Não é recomendação automática de compra.

## 3. Registro econômico observado

No relatório pós-viagem, **EXPORTAR ECONOMIA (JSON)** grava um arquivo local por ação voluntária. A [telemetria](../SeaEconomyTelemetry.js) registra modo, etapa, objetivo, onda, resultado, tempo ativo de simulação, nível visual, cofre, casco, saque, comissão, prêmio, retenção, custo da campanha e ouro creditado. O tempo ativo exclui pausas e pode divergir do tempo de relógio em FPS baixo.

O CT-001 permanece experimental: ouro creditado zero, previsão separada. O agregador agrupa por modo, missão ativa, contrato, cofre, estágio visual e uso de preset. Calcula soma de créditos / soma de minutos (inclui retiradas e derrotas), não média ingênua das taxas por partida. Viagens com duração zero são excluídas somente dos indicadores por tempo; importações duplicadas são ignoradas.

Nenhum arquivo é enviado a servidor. Não são exportados o saldo total, o save completo ou identificadores pessoais. O registro não muda as regras de liquidação.

## 4. Protocolo de medição e decisão

1. Registrar missões reais, Mar Sem Fim e contratos legados, nas faixas disponíveis do progresso real. Repetir também o CT-001 como laboratório, separado dos créditos reais.
2. Manter grupos comparáveis por cofre, estágio visual e missão; coletar pelo menos 5 viagens por grupo como exploração inicial, incluindo fracassos. Maior amostra antes de alterar a economia.
3. Medir duração ativa, taxa de sucesso, ouro creditado/minuto e ouro por expedição. Se necessário, medir tempo de relógio à parte.
4. Confrontar custo acumulado e renda observada; identificar compras sem benefício marginal e rotas economicamente dominantes.
5. Propor curvas alternativas e evolução visual que aceite especialização, antes de aplicar qualquer alteração.

Hipótese de design a testar: reduzir o crescimento dos preços e dissociar evolução visual de compras sem efeito marginal; não remover a função econômica do Mar Sem Fim nem tornar a campanha a única fonte eficiente. Contratos devem compensar risco e duração adicionais, não simplesmente tornar todo o resto obsoleto.

## 5. Critério de aceite

- [x] Modelo matemático com fórmulas reais, custos e atributos, e análise marginal do cofre.
- [x] Exportação manual e agregação de telemetria em código candidato.
- [x] 24 verificações de lógica do modelo e da telemetria executadas em ambiente JS com módulos Node simulados.
- [ ] CI integrado v124 e validação do botão no navegador.
- [ ] Amostras de viagens reais importadas; nenhum dado empírico recebido neste ciclo.
- [ ] Aprovação das curvas alternativas e regras de evolução visual.

Não habilitar CT-001 nem alterar preços durante a instrumentação.
