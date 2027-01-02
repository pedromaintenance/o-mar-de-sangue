# Mobile — matriz de validação pendente
Baseline e8e0f2154b7d4c0aa9f36fcf93a4243c43866405. PortFinalLayout usa 780px ou coarse/hover:none até 1100px; camadas anteriores usam 1024px. Breakpoints adicionais 340,360,410,420,480,640,700,860,1150 e altura 600/700. Risco: regras divergentes em tablets e híbridos. Não é bug reproduzido.

| Viewport CSS px | Entrada | Verificar |
|---|---|---|
|360×640|touch|rolagem, cabeçalho, resultado|
|390×844|touch|home, estaleiro, contratos|
|844×390|touch/gamepad|paisagem, pausa, HUD|
|768×1024|touch|tablet e leitura ampliada|
|1366×768|mouse/teclado/gamepad|sem HUD touch|
|1920×1080|mouse/gamepad|layout desktop|
|1080×600|coarse|divergência 1024/1100|

Todas pendentes de execução. Testar rotação, safe areas, zoom, foco, scroll, valores longos, gamepad conectado/desconectado.