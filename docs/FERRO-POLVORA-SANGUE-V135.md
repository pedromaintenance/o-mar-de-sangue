# v135 — Direito de Presa (06-E)

Candidata experimental na PR #109. URL: `index.html?economyLab=current&economyVisual=legacy&economyStage=2&damageLab=1&arsenalLab=1&repairLab=1&prizeLab=1`. No porto, TESTAR PRESAS · V135. Sem prizeLab=1 a v134 continua com as regras anteriores. CT-001 e boardingLab não entram no modo.

## Rendição e abordagem

Navios comuns elegíveis com casco vivo e velas, bombordo e estibordo a 25% ou menos rendem-se uma vez. Leme não é exigido. Desliga ataque e usa a deriva do motor de abordagem existente, mas **não** marca capturable nem aplica o piso de casco da regra CT-001. Tiros e colisões posteriores podem afundar a presa rendida; captura e afundamento são terminais exclusivos. Chefes, monstros, aríetes, neutros não provocados e alvos legados ficam de fora. Aproximação: gap -20..138, velocidade própria <=67, relativa <=74. F/A/toque usa roteador de abordagem já existente. Durante reparo não se pode abordar. Abordagem remove o navio sem matar, sem loot de afundamento e sem callback de contrato. Uma decisão pendente por vez.

## Decisões (hipóteses de design)

- Saquear carga: 50% da recompensa normal de afundamento, alinhamento Sobreviventes -2.
- Libertar cativos: sem ouro, Sobreviventes +6, Culto -3. Disponível apenas em corsários e galeões, marcados por convenção experimental como transportadores de cativos (não é afirmação de lore canônica).
- Entregar manifesto: sem ouro, Corte +4, Culto -2.
- Alinhamento limitado a 0..100, efeito somente no perfil RAM ao fechar a viagem. Não há prêmio por navio capturado além da escolha. Encerrar viagem sem escolher registra unresolved, sem crédito ou efeito político. Saque entra no ouro normal da expedição RAM e segue retenção existente. Sem recrutamento, tripulação simulada ou inventário de navios.

Painel de decisão não modal, J/K, direcional Xbox cima/baixo ou toque, respeita pausa/carta/atracação. O combate continua durante a escolha. Captura pendente bloqueia nova captura, não bloqueia navegação. Liberação registrada como evento, sem contagem individual de cativos.

## QA

53 verificações do modelo executadas no ambiente JS. Teste Node usa métodos reais de projéteis e captura em VM. Regressão v134 83/84: teste naval-impulse-3-8b exigia condição literal; restaurado guard separado para impulso e reparo, sem afrouxar o teste. Fixture Chromium acrescentada: projéteis controlados, rendição, roteador de abordagem, decisão por teclado, alinhamento e exportação. Chromium e CI ainda pendentes. JSON mar-de-sangue-prize-lab inclui histórico, rendições, capturas, afundamentos após rendição, escolhas, saque, libertações e casos não resolvidos, além de arsenal e reparos. Nenhum preço, recompensa canônica, save persistente ou catálogo alterado. Próximo ciclo: estabilização e homologação, não ampliar mecânicas até validar regressões e playtests.
