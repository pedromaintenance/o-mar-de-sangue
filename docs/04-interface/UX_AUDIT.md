# UX — riscos e critérios de aceitação
Baseline e8e0f2154b7d4c0aa9f36fcf93a4243c43866405. Evidência estática; não confundir hipótese com defeito confirmado.

| Prioridade proposta | Risco | Aceitação |
|---|---|---|
|P0|Modal deixa toque passar|nenhum disparo ou movimento ao operar pausa|
|P0|HUD touch em desktop/gamepad|ausente no desktop e quando modo gamepad ativo; leituras permanecem|
|P1|Cascata de dez CSS|sem overflow horizontal e sem sobreposição em matriz MOBILE|
|P1|Reconstrução DOM|foco e rolagem preservados ao comprar e alternar opções|
|P1|Resultado poluído|Melhorar Navio, Jogar de Novo, Menu Principal em destaque; detalhes abaixo; debug só ambiente explícito|
|P1|Texto comprimido|legível, sem truncamento de ações, alvos touch adequados|
|P2|Identidade visual inconsistente|tokens e componentes compartilhados, tema escuro preservado|

Ordem proposta: registrar screenshots e estilos computados; criar testes de regressão; consolidar CSS por componente; validar novamente. Não refatorar durante revisão documental.