# Dívida técnica consolidada
Baseline e8e0f2154b7d4c0aa9f36fcf93a4243c43866405. Prioridades propostas, riscos estáticos.

| ID | Prioridade | Evidência | Ação |
|---|---|---|---|
|TD01|P0|store silencia falha|avisar e preservar save|
|TD02|P0|load inválido retorna defaults|recuperação sem sobrescrever|
|TD03|P0|interfaces modais e input compartilhado|regressão de toque/gamepad|
|TD04|P1|10 CSS sobrepostos|consolidar por componente após screenshots|
|TD05|P1|Game.js 3107 linhas|extrair responsabilidades incrementalmente|
|TD06|P1|globais SEA_*|contratos explícitos entre módulos|
|TD07|P1|cache-first e precache atômico|validar deploy e atualização|
|TD08|P1|read-modify-write local|testar concorrência abas|
|TD09|P2|colisão quadrática|medir antes de otimizar|
|TD10|P2|DOM reconstruído|testar foco/scroll|
|TD11|P2|procedência assets pendente|inventário de direitos|
|TD12|P2|catálogo versus opções runtime|verificar paridade narrativa|

Referências: ../04-interface/UX_AUDIT.md, ../05-data/DATA_INTEGRITY.md, ../01-architecture/DEPENDENCIES.md.