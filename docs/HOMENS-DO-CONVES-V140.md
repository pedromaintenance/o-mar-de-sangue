# Especialização Naval — 07-C / v140

v139 aprovada: 88/88 lógica e 32/32 Chromium, 4 execuções verdes, [Base Sólida](https://github.com/pedromaintenance/o-mar-de-sangue/actions/runs/47688376388). 75+164 verificações da tripulação confirmadas nos logs.

## Preparação exclusiva
Sete espaços abstratos de preparação, não toneladas, dinheiro ou upgrades. Kit ocupa 1; um espaço de munição comporta 2 salvas de corrente e 2 de dispersão; janela de descanso ocupa 1; aparelho de manobra ocupa 2; reforço ocupa 1. Seleção antes de partir, provisão única após lançamento válido. Todas as configurações custam 7, dois oficiais e três ordens preservados. Nenhum empilhamento, troca em viagem ou reabastecimento por seleção. Bala sólida ilimitada permanece.

| Configuração | Kits | Corrente / dispersão | Descansos | Velocidade abstrata | Dano de impacto |
|---|---:|---:|---:|---:|---:|
| Convés equilibrado | 2 | 6/6 | 2 | 80 | 100% |
| Nau de manobra | 1 | 4/4 | 2 | 96 | 100% |
| Fortaleza naval | 3 | 4/4 | 1 | 64 | 80% |
| Caçadora de presas | 1 | 10/10 | 1 | 80 | 100% |
| Nau expedicionária | 2 | 4/4 | 3 | 80 | 100% |

A fortaleza reduz dano recebido em 20%, sem reduzir fadiga de impacto ou risco percebido; registra impacto bruto e absorção teórica, não dano efetivo limitado pelo casco. A guinada compõe multiplicativamente com velocidade inicial. Não há física nesta demonstração: maior velocidade não prova evasão, nem proteção prova sobrevivência em combate real. Não introduzir sobrenatural até aprovar custos e lore. Não mudar estaleiro, facções ou economia da campanha.

## Comparação determinística
5 preparações × 6 duplas de oficiais × 3 roteiros = 90 casos. Bateria: 8 tentativas de corrente, artilheiro tenta selecionar primeiros três disparos. Avarias: 3 impactos de 20 e reparo de bombordo, com mutirão se permitido. Vigílias: 3 blocos de 4 salvas comuns e tentativa de descanso, reconhecimento ao fim se navegador. Todos fixtures; não pontuar diversão ou eficiência real. Métrica = operações bem-sucedidas por roteiro, média das seis duplas.
| Preparação | Salvas / 8 | Reparos / 3 | Descansos / 3 |
|---|---:|---:|---:|
| Convés equilibrado | 6.0 | 2.0 | 2.0 |
| Nau de manobra | 4.0 | 1.0 | 2.0 |
| Fortaleza naval | 4.0 | 3.0 | 1.0 |
| Caçadora de presas | 8.0 | 1.0 | 1.0 |
| Nau expedicionária | 4.0 | 2.0 | 3.0 |
O roteiro de bateria mede estoque, não acertos; o de avarias favorece capacidade de kits, e o de vigílias mede descanso disponível. Não comparar como ranking único. Nave de manobra precisa de física para medir benefício. Dados em docs/homens-do-conves-v140-matrix.json, reproduzidos pelo teste Node.

## Verificação e limites
195 verificações diretas de modelo; teste Node reproduz 90 linhas, além dos testes anteriores. Fixture Chromium acrescentado para duas resoluções com fluxo real do HTML, configuração bloqueada, impacto, reparo, partilha, reset, overflow e ausência de localStorage; CI ainda não confirmado. Nenhuma integração ao Phaser, alteração de save/cache/campanha ou playtest humano. Próximo 07-D: estabilizar o protótipo, revisar UX e avaliar escolhas dominantes. Integração jogável permanece bloqueada pela homologação v137 e aprovação explícita.
