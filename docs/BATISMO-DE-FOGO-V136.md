# Batismo de Fogo — v136 (estabilização 06-F)

## Estado verificado
v135, commit `0dddac109f4d1341672f98ccc068784fdca4ea2e`: 85/85 arquivos lógicos aprovados no Base Sólida, job 146176002370, [execução](https://github.com/pedromaintenance/o-mar-de-sangue/actions/runs/47679166126). Corrigida regressão textual de impulso da v134. Na auditoria inicial, 32 workflows concluídos com sucesso; browser/Port UI ainda em execução. Isso NÃO comprova gameplay humano. v129 permanece main, PR #108 independente, CT-002 bloqueado. Não misturar amostras.

## Auditoria analítica de balanceamento
72 combinações: 4 presets de equipamento × ondas 1/5/10 × 6 tipos elegíveis. Dados do código: dano 23+7×canhões, projéteis por bordo min(7,1+floor(bateria/3)), HP inimigo arredondado com escala de onda 0,24. O limite ideal usa o mínimo inteiro de projéteis por setor, todos acertam; o cenário de salvas completas faz todos os projéteis de cada salva acertarem o setor escolhido. Ambos exigem casco positivo e estoques suficientes (6/6 salvas; ideal admite dividir acertos de uma salva entre setores). Sem facção, regen, colisões, dispersão real, dano de terceiros, tempo ou IA. Não são probabilidades nem resultados de partidas. A regra de rendição permanece inalterada.

| Preset | Dano-base | Projéteis/salva | Ideal possível | Salvas completas possíveis |
|---|---:|---:|---:|---:|
| M1 | 23 | 1 | 5/18 | 5/18 |
| M2 | 30 | 1 | 7/18 | 7/18 |
| M10 | 58 | 2 | 18/18 | 15/18 |
| M25 | 93 | 4 | 16/18 | 4/18 |

Total: 46/72 ideal; 31/72 salvas completas. Alvos frágeis podem afundar com upgrades altos; alvos resistentes podem exigir mais munição que a disponível. Não alterar valores antes de playtest. Opções a avaliar: limitar dano de casco da munição especializada, reduzir potência por comando ou aumentar estoque seletivamente. Evitar tornar a captura trivial.

Reproduzir: `node tools/prize-balance-v136.cjs`. A análise lê definições reais de Game.js e SeaArsenal.js; o conjunto de referência está em `docs/batismo-de-fogo-v136-balance.json`.

## Correções e interface
- Reinicializar contador de capturas por expedição.
- Exibir ouro e deltas políticos nominais antes de confirmar destino; registrar também delta realmente aplicado após limite 0..100.
- Links de início rápido M1/M2/M10/M25 em economy-lab.html. Cada preset inicia na onda 1.
- JSON inclui build v136, onda final e sampleKind=unclassified (não inferir que é humano). Nenhuma amostra humana criada.
- Cache candidato atualizado. Nenhuma alteração dos coeficientes ou regras canônicas.

## Plano de homologação humana (proposto)
18 viagens no mínimo: 3 equipamentos (M2/M10/M25) × 3 interfaces (PC teclado/mouse, telefone touch, Xbox físico) × 2 viagens (controle bala sólida e arsenal completo). M1 opcional para início. Abrir cada viagem por link novo; nenhuma compra, facção ou mudança de equipamento; registrar hardware, viewport, controles, versão/commit, dificuldade por onda e duração real. Tentar capturar pelo menos um navio comum no ensaio de arsenal, reparar se houver avaria, testar retirada. Ensaio controle não usa munições especiais, mas mantém mesma expansão habilitada. Registrar falhas e desistências; não substituir relatórios desfavoráveis. Alvos/ondas variam: sem semente integral, comparar descritivamente, não inferir causalidade forte. Exportar JSON e preencher ficha CSV separada; sampleKind unclassified não significa humano. Não usar fixtures CI como partidas.

Critérios bloqueantes: crash, corrupção de save, ações fora do modo, dupla recompensa, controles não responsivos, conflito com pausa, captura de excluído, estoque negativo, dano incorreto, HUD ilegível em dispositivo. Zero tolerância para esses erros. Métricas exploratórias: duração ativa, acertos por munição, avarias, kits, rendimento, rendições/capturas, desistências, clareza (1–5). Comparar por preset/interface. Critério de balanceamento provisório: observar ao menos uma captura natural em cada preset de arsenal ou documentar bloqueio e ajustar em novo candidato; não exigir vitória do jogador. Revisão de UX em ambos viewports e hardware físico obrigatória. Repetir regressão completa no commit final e executar análise de diferenças com PR #108 antes de merge. Não iniciar Os Homens do Convés sem decisão de homologação explícita.

## Entrega
Protocolo e auditoria, não release. Nenhuma alteração na campanha, no CT-001 ou no save persistente. CI da v136 e execução física ainda pendentes.
