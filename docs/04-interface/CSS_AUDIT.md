Baseline e8e0f2154b7d4c0aa9f36fcf93a4243c43866405. Auditoria estática; não valida estilos computados nem comportamento em dispositivos.

# Cascata CSS

Ordem: style.css → PortUI.css → PortThemeAbyss.css → PortMobileCompact.css → PortViewportFit.css → PortSettings.css → PortContractsV115.css → PortMobileReadability.css → SeaHullHUD.css → PortFinalLayout.css.

[Primeiras oito folhas](CSS_AUDIT_PART1.md): 1700 linhas, 27 ocorrências !important.

- SeaHullHUD.css: 25 linhas, 3 !important; media: (orientation:portrait)
- PortFinalLayout.css: 192 linhas, 3 !important; media: (max-width:780px),(hover:none) and (pointer:coarse) and (max-width:1100px); (max-width:480px) and (orientation:portrait); (orientation:landscape) and (max-height:600px) and (max-width:780px), (orientation:landscape) and (max-height:600px) and (max-width:1100px) and (hover:none) and (pointer:coarse); (max-width:780px),(hover:none) and (pointer:coarse) and (max-width:1100px); (max-width:480px) and (orientation:portrait); (max-width:340px) and (orientation:portrait)

Sobreposição de seletores de hero, ações, estaleiro e cabeçalho entre camadas. Ordem sozinha não resolve especificidade. Consolidar somente após capturar estilos computados e screenshots.