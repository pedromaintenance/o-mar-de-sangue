# Ciclo 165 — O Conselho dos Navegantes
## Checkpoint e publicação
- Arco narrativo c159–164 preservado no commit ccdc9f4396f1c4f66b1ade1e9f61e81d74ded7aa e branch checkpoint/c164-alma-da-carcaca.
- Pré-alfa web independente: https://pedromaintenance.github.io/o-mar-de-sangue/playtests/c164/ (arquivo publicado em main, commit bf24ff39b2c8a6ad4d006fae8088f729a8b026f6). A disponibilidade HTTP do Pages não foi confirmada pela ferramenta de consulta.
- Campanha v129, candidata congelada v154 e saves não foram modificados. A publicação agrega apenas um HTML autônomo, sem registrar service worker, sem storage próprio, sem scripts externos. Os 14 módulos foram incorporados a partir do checkpoint. A PWA já instalada pode interferir na navegação offline; testar online e conferir o título c164.
## Auditoria automatizada
Os seis testes originais foram executados diretamente contra os módulos extraídos do HTML publicado, em ambiente JS com emulação CommonJS:
| Ciclo | Verificações aprovadas |
|---|---:|
| 159 Ecos | 78 |
| 160 Vozes | 199 |
| 161 Pesadelos | 67 |
| 162 Memórias | 80 |
| 163 Verdades | 375 |
| 164 Integração | 115 |
| Total | 914 |
Novo teste de contrato DOM: 32/32 verificações sobre o HTML publicado, incluindo execução dos scripts de navegador em DOM simulado, confiança sem farming, confidência, retorno regional, bloqueio e fechamento de ocorrência, partilha, dívida, relógios independentes, três versões de um fato, filtros e reset. Total 946 verificações nesta auditoria (não 946 testes independentes nem aprovação visual).
Executar no checkout c165: node tests/SeaNarrativeAudit.test.cjs
Para o HTML autônomo: node tests/SeaNarrativeAudit.test.cjs caminho/do/index.html
CI consultado: c163 contratos e regressão integrada aprovados (47764143327, 47764143351); c164 contratos aprovados (47765569841), regressão integrada ainda em andamento (47765569673); publicação main regressão integrada em andamento (47766032473). Não presumir conclusão.
## Roteiro de homologação humana (pendente)
1. Abrir URL online em desktop e Android; confirmar cabeçalho c164, sem erros JS, cinco abas legíveis, controles acessíveis e ausência de rolagem horizontal indevida.
2. Em Vozes, escutar trabalho e medo de Mara; repetir trabalho; abrir confidência, consultar outra região e retornar. Verificar confiança 2 e ausência de ganho duplicado.
3. Em Pesadelos, abrir a Nau sem Reflexo; verificar bloqueio de avanço/abas/região, examinar, ouvir e afastar-se. Confirmar diário e causa indeterminada.
4. Em Tripulação, selecionar timoneiro e artilheiro, partilha 30%, partir, recuperar carga, encerrar, pagar metade. Confirmar dívida 15. Avançar território até quatro ciclos; dívida e viagem não mudam. Iniciar nova viagem e amortizar. Verificar continuidade no arquivo.
5. Abrir um registro territorial e comparar três publicações. Identificar registro material, interpretação e eventual testemunho relacionado; avaliar qualidade literária, não só presença.
6. Filtrar memória por origem; conferir sequência, usar reset e confirmar estado vazio. Recarregar e confirmar perda de RAM (comportamento atual explicitamente esperado).
7. Abrir campanha principal em separado; verificar que não foi substituída e que o save de teste permanece sob controle do próprio jogo.
## Critério de saída
Implementação experimental auditada, ainda não homologada em navegador real nem por jogador. Sem integração física ao Phaser, sem persistência entre recargas e sem efeitos materiais da propaganda. Próximo ciclo: c166 Os Anais da Carcaça — especificação e protótipo de persistência versionada, isolada de saves da campanha. Não mesclar c165 por padrão.
