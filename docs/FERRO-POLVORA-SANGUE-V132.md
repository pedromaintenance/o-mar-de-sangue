# v132 — Anatomia do Navio (06-B)

Candidata experimental na PR #109, baseada na v131. Ativação apenas no sandbox com perfil RAM da Economia da Maré, curva current e visual legacy: `index.html?economyLab=current&economyVisual=legacy&economyStage=2&damageLab=1`. Abrir o Porto e escolher TESTAR AVARIAS · V132. Não usar URL de CT-001 ou boardingLab. A campanha e contratos permanecem com regras anteriores; o relatório experimental recebe formato separado mar-de-sangue-damage-lab (crédito real zero).

## Geometria

Mantém colisão circular existente. Localiza primeiro ponto de entrada do segmento do projétil no círculo; converte em coordenadas da proa física (sin θ, -cos θ) e estibordo (cos θ, sin θ). Proa >= 0,62 raio: velas; popa <= -0,62: leme; restante: lado do costado. Impacto iniciado dentro usa posição inicial; centro ambíguo não gera avaria. Não são hitboxes poligonais nem correspondência pixel-perfect com sprites.

A bala mantém exatamente o dano canônico ao casco. Avaria adicional do componente = dano efetivo / PV máximos × 100 × 8/18. Somente tiros de navios comuns elegíveis atingem componentes do jogador, após proteção e janela de invulnerabilidade. Rochas, monstros, chefes e aríetes não avariam componentes; seus danos normais permanecem. Inimigos capturáveis e CT-001 não participam. Cada viagem reinicia os quatro componentes em 100%. Sem munições alternativas, reparos novos ou alteração de captura nesta etapa.

## Efeitos

Velas multiplicam tração à frente e limite de velocidade por 0,4–1 (composição com brace e impulso). Leme multiplica giro por 0,4–1. Baterias têm recarga ×1–2,5 e ficam inutilizadas em zero, preservando o outro bordo e a exigência de soltura da tecla/gatilho. IA comum usa os mesmos multiplicadores e bloqueio de bateria no disparo; patrulhas neutras só passam a sofrer os efeitos de navegação após provocação. A IA não procura deliberadamente regiões avariadas. A regeneração existente restaura casco, não componentes. HUD de condições do jogador mostra V/L/B/E e aviso de impacto; etiqueta do inimigo mostra avarias ao sofrer dano. Sem novos sprites ou comandos.

## QA e limites

45 verificações puras executadas no ambiente JS; teste Node adicional usa o método updateShots real via VM e entra no inventário automático. CI/Chromium ainda precisam confirmar regressões, layout, FPS e comportamento do sandbox. Fórmula deliberadamente conservadora: sem regeneração do casco, uma embarcação pode afundar antes de inutilizar a bateria; a especialização de munição será 06-C. Não houve balanceamento humano. Nenhum preço, atributo persistente, recompensa ou esquema de save foi alterado. Cache PWA candidato atualizado apenas para incluir o módulo novo.

Fixture adicional Chromium: ativa pelo Porto, usa projéteis e disparo reais em cenário controlado, verifica avaria independente, HUD, JSON com nome próprio e save sentinela. A execução no CI ainda não está confirmada. O cooldown da IA é compartilhado pelo desenho legado; o multiplicador do último bordo afeta a próxima tentativa, não é uma bateria independente da IA como a do jogador.
