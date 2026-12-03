# CT-001 — Ciclo 10: homologação dirigida
**Data:** 03/12/2026 · revisão de gameplay 0.8 · PWA candidato v129.

## Base oficial
v128 integrada pelo PR #106 (ada7fe90). [CI integrado](https://github.com/pedromaintenance/o-mar-de-sangue/actions/runs/47213091625): 80/80 lógica, 27/27 Chromium; 33 workflows aprovados. O teste de spawn real M2/M25 passou. O CT-001 continua experimental.

## Ensaio automatizado com cronômetro ativo
Atualizamos os 25 cenários de perseguição da suíte anterior para usar escapeAt e, assim, ativar o limitador de velocidade introduzido na v128. Nos mapas simulados, a região de saída foi alcançada aproximadamente 0,9–1,7 s antes do prazo anunciado; a regra de fracasso permanece vinculada ao prazo, não à chegada. O teste exige margem de no máximo 3 s. Não simula combate, clima nem o dispositivo físico.

## Matriz controlada
9 combinações (M2/M10/M25 × free/loot/sell) exercitam SeaProfile.stats, presets CT-001, SeaGunnery, lançamento, dano controlado, avaria, rejeição de abordagem em excesso de velocidade, captura, escolha e conclusão. Mais 6 casos de expiração (interceptação e abordagem em cada missão).

| Missão | PV transporte | Dano de todos os projéteis por salva | Salvas para avariar | Tempo mínimo de preparação acumulado* |
|---|---:|---:|---:|---:|
| 2 | 167 | 30 | 5 | 9,00 s |
| 10 | 648 | 102 | 5 | 6,57 s |
| 25 | 1386 | 400 | 3 | 2,10 s |

* Fixtures controladas, assumindo acerto de toda a salva, sem tempo de aproximação, voo dos projéteis, manobras, dano recebido ou ataques da escolta. Não são duração real de combate, DPS observado ou prova de que a etapa 25 é fácil. A matriz usa spawn simulado com fórmula de HP e velocidade de produção. Os 9 desfechos são validação de estados, não uma taxa de vitória humana.

Hipótese a investigar: a progressão de baterias/cadência pode reduzir a resistência relativa do transporte em builds avançadas. Não ajustar dano, HP ou prêmio sem observar a dificuldade da escolta e dos objetivos completos.

## Diagnóstico dos playtests
Relatórios schema 2 continuam aceitos. Os relatórios novos acrescentam campos opcionais de tempo até avaria, tempo de abordagem, tempo de execução após captura, fase de fracasso/retirada, número de escoltas inicial e remanescente. As métricas usam o tempo ativo de simulação; não incluem pausa ou diálogos. Na retirada antes de finalizar, a fase em andamento é registrada. A revisão de gameplay continua 0.8 porque nenhum atributo, cronômetro ou regra de combate foi alterado neste ciclo.

O Observatório agrupa por missão, rota, versão, preset/não preset, casco máximo, dano de canhão e número de projéteis. Isso evita parte da mistura anterior, mas não garante equivalência integral de build, clima, mapa ou habilidade. Relatórios antigos continuam nos grupos; o funil só considera os que contêm diagnóstico por fase. O painel conta lançamento, avaria, captura e vitória e classifica não vitórias por fase. As métricas adicionais por grupo incluem medianas de avaria, abordagem e conclusão da rota na síntese JSON. Não há upload nem alteração de save.

## Protocolo empírico (pendente)
Usar o laboratório isolado (?contractLab=ct001&ct001Stage=2|10|25&ct001Seed=20261110) para preservar o progresso da campanha e obter o JSON CT-001. Para a experiência de aceite e consequência usar o laboratório de fluxo RAM separado. Não misturar relatórios de fluxo RAM com a amostra econômica da campanha. Após publicação da v129, importar os JSONs novos no ct001-playtests.html.

1. Rodar M2/M10/M25 e tentar cada rota em cada missão. Repetir com sementes 20261110, 1234 e 9876: 27 tentativas planejadas, não 27 vitórias obrigatórias. A semente controla sorteios iniciais, mas o mapa não é determinístico.
2. Registrar todas as tentativas, inclusive fuga antes da decisão. Não repetir derrotas até obter uma amostra artificialmente favorável.
3. Anotar dispositivo, FPS percebido, manobras perto de ilhas, dificuldade de mira, dano recebido e legibilidade do prazo. Exportar os dois relatórios, CT-001 e ECONOMIA (JSON), quando disponíveis.
4. Comparar com missões reais equivalentes usando tools/ct001-calibration.cjs, incluindo fracassos e retiradas; grupo comparável exige amostra mínima conforme ciclo 7.
5. Avaliar as três rotas e consequências em viagem seguinte no fluxo RAM. Decidir se os prêmios provisórios de 80/125/100% são proporcionais ao risco e ao tempo. Não aprovar automaticamente.

## Validação
6 suítes direcionadas: perseguição 131, homologação 202, analytics 43, estados 64, captura integrada 22 e tática 343. Total 805 asserções aprovadas em execução JS com módulos Node simulados. CI remoto completo ainda pendente (81 lógicos + 27 Chromium = 108 arquivos esperados).

**Portão:** nenhum playtest empírico foi fornecido, portanto CT-001 permanece enabled:false e CT-002 não está aprovado para implementação. A homologação automatizada não substitui a avaliação humana de diversão e balanceamento. Não houve alterações de economia, atributos, save, efeitos ou pagamento real.
