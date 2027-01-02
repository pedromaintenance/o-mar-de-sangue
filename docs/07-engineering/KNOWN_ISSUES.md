# Problemas conhecidos e riscos
Baseline e8e0f2154b7d4c0aa9f36fcf93a4243c43866405. Separação de evidência:

- Histórico relatado pelo usuário: interface mobile atabalhoada; HUD mobile em desktop; versões antigas persistindo; resultado poluído. Correções v194.1–3 registradas, não revalidadas nesta auditoria.
- Riscos estáticos: falha silenciosa de save, concorrência entre abas, CSS sobreposto, cache antigo, colisões quadráticas, divergência catálogo/runtime.
- Não confirmado: ocorrência atual, severidade real, taxa de reprodução.

Para cada reprodução registrar commit, dispositivo, viewport, modo de entrada, passos, esperado/observado, screenshot/log e teste de regressão. Não classificar hipótese como bug reproduzido.