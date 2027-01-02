# Registro de não conformidades D09

Triagem documental; não certificação de regras ou correção de bugs. Todos os itens abaixo receberam tratamento documental; lacunas técnicas permanecem abertas. Nenhum aceite do proprietário.

| ID | Documento | Tratamento | Continuidade |
|---|---|---|---|
| NC-001 | GDD | Estados D03 obsoletos | D12 expansão |
| NC-002 | DEPENDENCIES | Etapas antigas | D11 grafo |
| NC-003 | GAME_LOOP | Liquidação já descrita | D11 |
| NC-004 | INVENTORY | CI histórico e PWA | D13 |
| NC-005 | MODULES | Módulos já indexados | D11 |
| NC-006 | OVERVIEW | Escopo estático esclarecido | D11 |
| NC-007 | MISSIONS | Referência IA | D14 |
| NC-008 | FACTIONS | Benefícios políticos | D14 |
| NC-009 | PROGRESSION | Trecho de código corrigido | D14 |
| NC-010 | SAVE_SYSTEM | RAM perde precedência | INT-01 aberto |
| NC-011 | MIGRATIONS | Fallback estrutural | INT-02 aberto |
| NC-012 | INPUT_SYSTEM | Detecção estática | D16 |
| NC-013 | SAVE_TRANSFER | Limites e recuperação | INT-03 aberto |
| NC-014 | LICENSES | Procedência não comprovada | D15/D18 evidências |
| NC-015 | TESTING | Escopo de três testes | D13 |
| NC-016 | TECHNICAL_DEBT | TD01/02 vinculados | R01 |
| NC-017 | FEATURE_MATRIX / DECISION_LOG | Estados e ADR11 | D10 |

## Evidência de verificação
Snapshot a5a2c3076d2888be3c3faf683b25a2edee7da543: 55 documentos (48 temáticos e 7 de governança/índice), 181 ocorrências de links relativos Markdown inline com caminho não vazio, zero destinos ausentes na árvore Git. Método: regex de links inline sem espaços, resolução de segmentos . e .., exclusão de URLs com esquema e fragmentos. Não verifica âncoras, links externos, links de referência ou semântica. Comparação com baseline e8e0f2154b7d4c0aa9f36fcf93a4243c43866405: 53 Markdown adicionados, README/ROADMAP modificados, zero removidos, zero alterações não Markdown. Árvores não truncadas.

## Aceite
D09 disponibilizado para avaliação; revisão global aberta. Não houve execução de testes ou playtest. D10 pode prosseguir sem presumir aprovação de D09.
