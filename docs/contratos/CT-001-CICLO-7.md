# CT-001 — Ciclo 7: resolução e calibração econômica

**Data:** 03/12/2026. **Revisão autoral:** 0.7. **PWA candidato:** v126.

## Base

A v125 passou em 77/77 testes lógicos, 25/25 testes Chromium e 33 workflows associados ao PR #103. Foi integrada à main em 79b53b54. O laboratório econômico continua isolado e não modifica as curvas reais.

## Encerramento das instâncias

O motor de estado exige oferta aceita, template autorizado, missão ativa correspondente e ausência no histórico terminal. A resolução exige modo sandbox, resultado coerente e, para uma vitória CT-001, rota válida. Vitória encerra como done e concede a consequência da rota. Derrota ou retirada encerra como failed, sem efeito. Abandono explícito pelo método de domínio abandon() encerra como failed, sem pagamento nem expedição adicional. Nenhuma instância terminal pode ser aceita novamente.

A expedição anterior mantém a retenção normal do saque. A recompensa contratual depende da conclusão e vitória. As proteções não habilitam o catálogo; approvedTemplates continua vazio. A interface de aceite, lançamento real e abandono continua pendente. Não há política nova de recuperação de expedição interrompida por fechamento da página.

CT-001 só pode registrar conclusão se estiver na fase correta da rota escolhida, sem fracasso anterior. As três escolhas e os seus efeitos mantêm os valores provisórios.

## Calibração por dados

Exportar **ECONOMIA (JSON)** ao final de missões da campanha e de partidas CT-001 no laboratório dedicado. O exportador v124+ registra créditos reais ou simulados separadamente; agora também registra contractRoute. Relatórios antigos sem rota entram no grupo unknown.

```sh
node tools/ct001-calibration.cjs campanha1.json campanha2.json contrato1.json contrato2.json
```

O comparador valida as amostras com SEA_ECONOMY_TELEMETRY, deduplica e agrupa pela missão ativa, nível de cofre, estágio visual e casco máximo. Outros níveis de equipamento, habilidade e contexto podem diferir; o agrupamento não garante equivalência integral da build. Exclui registros sem tempo positivo, sem casco máximo válido, de outras modalidades e de etapas diferentes da missão ativa.

Indicadores: n, vitórias, taxa de conclusão, crédito por minuto (inclui fracassos), mediana de crédito por vitória, mediana do prêmio contratual simulado com multiplicador de cofre, razão entre prêmio e crédito típico de missão bem-sucedida, razão de rendimento por minuto. Os dados por rota são condicionais a alcançar a decisão e não representam taxas globais de sucesso. O grupo unknown preserva falhas antes da escolha e amostras antigas.

O mínimo exploratório padrão é 5 amostras de cada modalidade e 3 vitórias em cada grupo, com mediana de crédito real positiva. Não é um teste estatístico de suficiência, nem autorização para ativação. A meta de prêmio nominal de 4–8 vezes o crédito típico de missão permanece uma hipótese editorial. Não confundir prêmio nominal por vitória com taxa de ouro por minuto. Não houve dados de jogadores fornecidos neste ciclo; o comparador vazio retorna grupos vazios e approval:false.

## Verificações

- 69 asserções na nova suíte de resolução e calibração.
- 687 asserções de persistência, 64 de estados do CT-001, 22 de integração captura/contrato e 106 de perseguição.
- 948 verificações aprovadas em execução JS com módulos Node simulados, usando fixtures controladas, não partidas observadas.
- CI remoto v126 e QA físico ainda pendentes.

## Portão editorial

CT-001 continua enabled:false. Sem novas ofertas ou pagamento real. Nenhum preço, atributo, recompensa de produção ou duração de expedição alterado. Antes da aprovação: amostras reais e de laboratório, comparar três rotas, revisar risco por etapa e recompensas, confirmar regressões, implementar aceite/lançamento/abandono e política de interrupção. Só então desenvolver CT-002 como próximo contrato autoral.
