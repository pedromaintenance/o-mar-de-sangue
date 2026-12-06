# Ciclo 146 — Consolidação e portões de homologação
Auditoria de 06/12/2026. Documento de decisão, não build jogável v146. Branch documental separada da main v129 e de todas as candidatas. Nenhum merge, novo sistema, instrumentação, aprovação editorial ou publicação.

## 1. Inventário congelado
| PR | Build | SHA imutável | Lógica | Chromium | Execuções de workflow com sucesso |
|---|---|---|---:|---:|---:|
| #108 | v130 CT-001 | b1cf526d9638a21a45cf270a5ed984e096095993 | 82/82 | 28/28 | 33/33 |
| #109 | v136 naval | dd594ad22f467c2a1ea48524f1540ab34ede3927 | 86/86 | 31/31 | 35/35 |
| #110 | v137 combinação | 92a9b7a89cbf3093e313bbb33ff774ce5e2beea9 | 87/87 | 32/32 | 35/35 |
| #111 | v141 tripulação | de62399c81f14ee0f21fa9bfe1a5e56b4e6ed8b8 | 88/88 | 33/33 | 4/4 |
| #112 | v144 comboios | 690076595c3f9d2ac6380ba8a3d887a0d8fd3127 | 88/88 | 33/33 | 4/4 |
| #113 | v145 crônica | e7f119dc5cfa326cbbdc5cb9a5b77fc5f47cc252 | 88/88 | 33/33 | 4/4 |

115/115 execuções nas seis candidatas consultadas; arquivos de regressão repetidos entre versões, não testes exclusivos. Evidências: [v130](https://github.com/pedromaintenance/o-mar-de-sangue/actions/runs/47222007389), [v136](https://github.com/pedromaintenance/o-mar-de-sangue/actions/runs/47679788018), [v137](https://github.com/pedromaintenance/o-mar-de-sangue/actions/runs/47681044328), [v141](https://github.com/pedromaintenance/o-mar-de-sangue/actions/runs/47691710685), [v144](https://github.com/pedromaintenance/o-mar-de-sangue/actions/runs/47704179977), [v145](https://github.com/pedromaintenance/o-mar-de-sangue/actions/runs/47705142084). Jobs v144 146254832488/146254832773, v145 146257858097/146257858326 verificados nos logs; 228 verificações de comboios e 228 de crônica, seis trajetórias e fixture Chromium territorial aprovados. SeaPrize-visual aprovado nas duas versões após limpeza de tesouros no fixture; a origem da falha transitória v142 permanece não comprovada. Sem revisão manual dos pixels, sem hardware físico. Os seis PRs estavam em rascunho, abertos, sem comentários de usuários (API issues/comments, 0 em cada PR); não significa inexistência de relatórios fora dessas fontes. Nenhum JSON humano novo apresentado na conversa ou evidência de homologação nos PRs consultados. Os counts não autenticam autoria humana.

Main permanece d366de5dcec365d0bba2bbca48f5d3ae08184ff4. As branches 07 e 08 divergem de v137: compare v141...v145 mostra 4 commits de cada lado, ancestral comum v137, mudanças compartilhadas em ROADMAP.md, módulos e fixtures próprios. v145 NÃO inclui o protótipo v141. PR #113 é incremental sobre #112, não sobre #111; não mesclar seis PRs como se fossem independentes, pois v137 inclui v130/v136. Todos os SHAs permanecem congelados.

## 2. Primeira homologação: executar protocolos existentes (45 expedições planejadas)
Preferir a candidata combinada [ZIP v137](https://github.com/pedromaintenance/o-mar-de-sangue/archive/92a9b7a89cbf3093e313bbb33ff774ce5e2beea9.zip). Extrair em diretório exclusivo; abrir PowerShell na raiz que contém index.html:
```powershell
py -m http.server 8765 --bind 127.0.0.1
```
Usar perfil de navegador e origem exclusivos do teste. Não abrir via file://. CT-001 em http://127.0.0.1:8765/ct001-playtests.html; Batismo em http://127.0.0.1:8765/economy-lab.html. Para separar completamente os protocolos, é possível servir a mesma árvore também na porta 8766 e usar perfil distinto. Não fazer operações de gestão de porto na origem de campanha: modo CT-001 dedicado não isola todas essas operações. Para celular físico, bind 0.0.0.0 apenas em rede local confiável, abrir IP LAN do PC:8765 e permitir firewall somente na rede privada se necessário. Não expor à Internet; PWA offline em HTTP LAN não garantida.

### 2A. Operação Mar de Provas (27 células)
[Protocolo original](https://github.com/pedromaintenance/o-mar-de-sangue/blob/92a9b7a89cbf3093e313bbb33ff774ce5e2beea9/docs/contratos/CT-001-CICLO-11.md): M2/M10/M25 × sementes 20261110/1234/9876 × free/loot/sell. Começar por M2-S20261110-free, no Observatório clicar célula e TESTAR CT-001; escolher rota pretendida se possível. Exportar TESTE CT-001 e ECONOMIA quando disponível, inclusive derrotas/retiradas. Identidade estável por expedição; reexportação não é nova tentativa. Uma rota escolhida diferente é desvio; falha antes da decisão pode contar cobertura. Guardar JSON original, painel volátil. O protocolo interno continua v130 no pacote v137. Registrar SHA do pacote junto ao protocolo. Cobertura não é aprovação. CT-001 continua enabled:false; CT-002/CT-003 e catálogo bloqueados até aprovação editorial/técnica e calibração econômica.

### 2B. Batismo de Fogo (18 viagens)
[Protocolo original](https://github.com/pedromaintenance/o-mar-de-sangue/blob/92a9b7a89cbf3093e313bbb33ff774ce5e2beea9/docs/BATISMO-DE-FOGO-V136.md) e [ficha CSV existente](https://github.com/pedromaintenance/o-mar-de-sangue/blob/92a9b7a89cbf3093e313bbb33ff774ce5e2beea9/docs/batismo-de-fogo-v136-playtests.csv). M2/M10/M25 × teclado/mouse, touch físico, Xbox físico × controle bala sólida / arsenal completo. Começar M2 PC controle e M2 PC arsenal, cada uma por preset novo; TESTAR PRESAS · V136. Sem compras ou facções. Tentar captura no arsenal, reparar avaria se ocorrer, testar retirada; exportar JSON e registrar hardware, viewport, controle, onda, duração, clareza e falhas. Manter resultados desfavoráveis. O JSON mantém build v136 e sampleKind unclassified; não adulterar. Candidata empacotada v137. M1 opcional, sem contar nas 18. Nenhuma captura automatizada ou fixture conta como expedição humana. Alvos e ondas variam, não inferir causalidade forte.

### 2C. Decisão
Zero tolerância para crash, corrupção, duplicação de recompensa, estoque negativo, modo incorreto, captura indevida, dano incorreto, falha de comando/pausa ou HUD ilegível. Avaliar capturas naturais por preset (ao menos uma ou registrar bloqueio e ajustar), não exigir vitória. CT-001 requer análise editorial e econômica dos relatórios e decisões. Aprovação explícita de cada protocolo separada de cobertura; QA físico obrigatório. Para primeiro lote, 1 CT-001 + par naval M2 PC (3 viagens das 45), não novo critério de homologação. Parar de expandir instrumentação sem falha observada.

## 3. Dependências e propostas pendentes
| Frente | Evidência | Lacuna e portão |
|---|---|---|
| 04 CT-001 | 110/110 e pacote 119/119 | 27 células humanas, calibrar recompensas e aprovar editorialmente |
| 05 Licitações | bloqueada | CT-001 aprovado; CT-002/003 um a um, catálogo/contratos |
| 06 Ferro, Pólvora e Sangue | 117/117 + pacote | 18 viagens; altas baterias podem afundar antes da captura, munição pode faltar; decidir balanceamento |
| 07 Os Homens do Convés | v141 121/121, 500 verificações, 130 cenários | Oficiais/recursos ainda abstratos; nau de manobra sem física; sobrenatural não implementado; carta 50% dominada em certas condições; repouso/partilha RAM, reposição gratuita; confiança afeta ordens mas segurança/solidariedade descritivas; aprovação de design |
| 08 Guerra das Três Bandeiras | v145 121/121, 995 verificações, cinco políticas + 50 cotações + quatro políticas + seis trajetórias | Rede e poder hipotéticos; comboios sem movimento/IA; reputação/obrigações entre facções e campanha, pactos e divergência narrativa ainda não implementados em profundidade; quatro ciclos RAM; aprovação da lore, economia, design e persistência |

Interfaces futuras (propostas, não implementações): (a) avarias/arsenal/reparos/presa do 06 → ações de oficiais do 07, preservar eventos aceitos e custos, não duplicar kits/ordens; (b) tesouro e partilha do 07 → fluxo único de liquidação SeaProfile.settle, resolver retenção e dívidas; (c) autoridade, rotas e comboios do 08 → encontros/contratos do 04/05, sem dupla contagem de ouro e sem redefinir juramento; (d) alinhar estoques comunitários, tributos, dinheiro pessoal e recursos do navio, que são unidades distintas; (e) revisão geográfica e lore antes de materializar a rede. Não prometer integração dos módulos isolados como simples importação. Não implementar save v5 sem design explícito, migração reversível, validação de saves legados, backups e testes de rollback. Não mudar save v4 agora.

## 4. Próxima ação
Executar primeiro lote humano na v137; entregar JSONs originais + fichas/notas de controle. Depois revisar dados e decidir se é necessário corrigir algum candidato. Não iniciar outra expansão ou incremento vazio. Não integrar 07/08 antes da decisão de homologação da v137, aprovação de design e definição de contratos entre sistemas. PRs #108–113 continuam congelados; este documento não é autorização para merge. Versão pública não alterada.
