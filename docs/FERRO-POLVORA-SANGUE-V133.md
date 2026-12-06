# v133 — Arsenal Naval (06-C)

Candidata experimental, PR #109. Pré-requisito: laboratório v132 de avarias, perfil RAM, sem contrato. URL: `index.html?economyLab=current&economyVisual=legacy&economyStage=2&damageLab=1&arsenalLab=1`. No porto, TESTAR ARSENAL · V133. Sem arsenalLab=1, v132 mantém as regras antigas. Nenhum preço, atributo persistente, recompensa, contrato ou save canônico modificado.

## Munições

| Tipo | Multiplicador de casco | Dano de componente por dano-base / PV máximos × 100 | Estoque por viagem |
|---|---:|---:|---:|
| Bala sólida | 1 | 8/18 em qualquer setor | ilimitado |
| Corrente | 6/18 | 32/18 em velas e leme; zero nos demais | 6 salvas |
| Dispersão | 5/18 | 26/18 nas baterias; zero nos demais | 6 salvas |

Dano ao casco usa valor fracionário, sem arredondar cada projétil. Especial no setor errado mantém dano reduzido ao casco; criaturas e chefes não recebem avaria localizada, mas recebem dano reduzido da munição especial. Bala sólida conserva dano canônico. Contrabateria segue a regra vigente; sem ampliação de captura ou reparo neste ciclo. IA usa munição anterior.

Cada bordo consome uma unidade por salva efetivamente disparada, independentemente de quantidade de projéteis. Salva bilateral consome duas, e somente o primeiro bordo dispara se houver uma restante. Nenhum consumo em recarga, bateria destruída, seleção ou cancelamento. Seleção fica bloqueada durante carga; esgotamento não substitui silenciosamente a munição, exige seleção explícita; ciclo pula estoques vazios e bala sólida sempre disponível. Estoques reiniciados a cada expedição. Sem aquisição ou reposição por porto. Os números são provisórios; o custo por salva favorece melhorias de bateria, hipótese a testar.

## Controles e feedback

T (teclado), Y (Xbox, botão 3) ou toque/clique no painel de munição acima dos canhões. Todos usam a mesma função de seleção, respeitam modais e bloqueio durante carga. Texto mostra tipo, quantidade, reservas de corrente e dispersão e aviso de esgotamento. Projéteis com cores e tamanhos diferentes; nenhum sprite externo. Um tiro por acionamento preservado.

## Evidência e limites

46 verificações do modelo executadas no ambiente JS. Novo teste Node usa métodos fire/updateShots reais em VM, e fixture Chromium exercita seleção por T, roteador de toque, evento sintético de Y, bloqueio de carga, disparo real e exportação. Ambas aguardam confirmação no CI. Regressões e teste físico pendentes. JSON distinto `mar-de-sangue-arsenal-lab`, crédito real zero, inclui estoque e contagem de salvas, projéteis, impactos em inimigos, dano efetivo ao casco e avaria acumulada por munição. Impactos em ilhas e projéteis ainda em voo não são contabilizados como acertos em inimigos. Não interpretar diferença como taxa de erro definitiva. Relatórios não pertencem ao CT-001 nem à amostra de economia convencional. Cache candidato v133.

Próximo: 06-D — reparo canalizado e interrompível, recurso limitado; avaliar primeiro evidências de seleção e legibilidade.
