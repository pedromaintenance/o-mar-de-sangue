# Economia da Maré — ciclo 03-B: alternativas de progressão

**Estado:** proposta experimental, não integrada ao runtime. A branch deriva do candidato v124 (PR #101). O nome v125 identifica a experiência de design, não uma versão publicada do PWA. Nenhuma partida real foi fornecida.

## 1. Curvas de preços

Para uma melhoria de base B, fator original f e nível atual n (0–19), cada compra mantém o multiplicador 3 e arredondamento de produção:
- Atual: preço canônico de SeaProfile.price.
- Moderada: 3 × ceil(B × f^n) para n ≤ 4; 3 × ceil(B × f^4 × 1,22^(n-4)) depois.
- Comprimida: 3 × ceil(B × f^(0,55n)).

A moderada preserva exatamente as primeiras cinco compras de cada melhoria. A comprimida altera a experiência já na segunda compra. A comparação não altera recompensas, atributos, cofre, dificuldade inimiga ou níveis máximos. Compras acima do nível 20 ficam fora do modelo.

| Nível uniforme | Atual | Moderada | Comprimida |
|---:|---:|---:|---:|
| 2 | 6.918 | 6.918 | 6.189 |
| 5 | 38.103 | 38.103 | 23.061 |
| 10 | 361.572 | 179.568 | 97.320 |
| 15 | 3.162.519 | 561.678 | 338.238 |
| 20 | 27.833.670 | 1.594.227 | 1.124.667 |

**Recomendação provisória:** ensaiar a curva moderada primeiro. Redução de 94,27% no custo uniforme até 20; a 1.000 ouro líquido/minuto hipotéticos, 26,57h contra 463,89h. A taxa não foi medida. Não aplicar preços novos aos saves neste momento.

## 2. Evolução visual por disciplinas

A regra atual depende do mínimo entre 15 melhorias. A alternativa usa as quatro categorias já existentes: casco, motor, armas e apoio. Para cada melhoria, calcular crédito = min(nível, limite)/limite. Limite de referência 20, exceto bateria (18, teto de sete projéteis) e cartas (19, teto de radar). Isso é apenas um teto de crédito visual, não um limite de compra ou de atributos.

Cada categoria vale a média de seus créditos, evitando que grupos com mais melhorias dominem o cálculo. Seja A a média das quatro categorias e S a segunda maior categoria.

`estágio = clamp(floor(20 × min(1, A/0,75, S/0,80)), 1, 20)`

Para estágio 20, exigir média global ≥75% e duas disciplinas ≥80%. Especialização é possível, abandono total de todas as outras disciplinas não. Uma melhoria isolada não evolui a aparência. O estágio jamais diminui ao comprar uma melhoria.

| Build (casco / motor / armas / apoio) | Compras* | Estágio atual | Estágio proposto | Custo moderado |
|---|---:|---:|---:|---:|
| Equilibrado 16/16/16/16 | 240 | 16 | 20 | 695.094 |
| Artilharia 20/10/20/10 | 228 | 10 | 20 | 887.550 |
| Corsário 10/20/20/10 | 218 | 10 | 20 | 733.155 |
| Explorador 10/20/10/20 | 219 | 10 | 20 | 791.631 |
| Duas disciplinas 20/0/20/0 | 158 | 1 | 13 | 808.146 |
| Somente canhões 20 | 20 | 1 | 1 | 63.060 |

* Os exemplos limitam bateria a 18 e cartas a 19; todos os demais níveis são os indicados. São builds ilustrativas, não soluções de menor custo global. O equilibrado é mais barato que as três especializações acima: a vantagem de especializar deve vir da gameplay, não de um desconto garantido. A regra permite antecipar os estágios visuais (uniforme 10 → 12); estágio 20 não representa mais o máximo de todos os atributos. É necessário conferir o feedback do estaleiro, a escolha de sprites e a animação de facção antes de eventual adoção.

## 3. Implementação isolada e testes

```sh
node tools/economy-alternatives.cjs 1000
node tests/SeaEconomyAlternatives.test.cjs
```

O código carrega preços e atributos reais pelo simulador da v124, sem DOM ou save. A comparação exporta custos, estágios, número de compras, casco, armadura, velocidade, dano por bordo (todos os projéteis acertando), cadência e multiplicador do cofre.

A nova suíte executou 6.065 asserções em ambiente JS com módulos Node simulados: preços monotônicos, identidade com produção no modelo atual, preservação das compras iniciais na moderada, limites, especializações e 300 builds pseudoaleatórias (cada melhoria é incrementada individualmente para verificar monotonicidade do estágio). A suíte econômica anterior executou outras 24 asserções. Isso não substitui CI real nem playtest.

## 4. Próxima decisão de produto

1. Liberar a instrumentação v124 somente após a regressão integrada.
2. Coletar amostras de missão, mar aberto e contratos, incluindo retiradas e derrotas. Manter comparáveis cofre, equipamentos e estágio de campanha.
3. Confrontar custos das duas curvas com renda observada. Comparar tempo de progressão, dano, sobrevivência e velocidade — não somente preço.
4. Testar a moderada em ambiente experimental, sem mudar a campanha, e decidir se a evolução visual deve adotar os limiares 75/80 ou outros.
5. Aprovar explicitamente tratamento dos saves (recalcular estágio derivado, manter níveis comprados, decidir se haverá compensação por compras antigas). Não ativar CT-001 antes de validar risco e recompensa.

Sem telemetria empírica, os parâmetros acima permanecem hipóteses. Nenhuma mudança de preço, estágio, recompensa, save, HUD ou cache foi introduzida por esta proposta.
