Baseline e8e0f2154b7d4c0aa9f36fcf93a4243c43866405. Auditoria estática; não valida estilos computados nem comportamento em dispositivos.

# Controles

Desktop não cria HUD touch quando SEA_TOUCH falso. Gamepad mode persistente desativa HUD touch mesmo em mobile. Teclado, gamepad e joystick convergem no loop. Pausa e configurações compartilham opção. Verificar dispositivos híbridos e mudança de orientação.

Índice lexical Game.js:
- 18: const SEA_TOUCH = typeof window !== 'undefined' && (
- 21: // Preferência de interface, independente do save e da entrada do gamepad.
- 22: const SEA_CONTROL_MODE = {
- 34: touchEnabled() { return SEA_TOUCH && !this.gamepad; }
- 36: SEA_CONTROL_MODE.load();
- 769: if(SEA_TOUCH&&typeof SEA_HULL_HUD!=='undefined')SEA_HULL_HUD.attach(this);
- 799: this.keys = this.input.keyboard.addKeys('UP,DOWN,LEFT,RIGHT,W,A,S,D,SPACE,Q,E,R,ESC,P,ENTER,F,M');
- 861: if (!this.handleCaptainPointer(p.x, p.y)) this.touchStart(p);
- 864: this.input.on('pointermove', p => { if (!this.isNativeTouchPointer(p)) this.touchMove(p); });
- 867: if (SEA_TOUCH) this.installNativeTouch();
- 1194: this.hud = this.add.text(14, SEA_TOUCH?33:37, '', {
- 1195: fontFamily:'monospace',fontSize:SEA_TOUCH?'24px':'12px',
- 1196: fontStyle:SEA_TOUCH?'bold':'normal',color:'#f3e8d5',
- 1197: stroke:SEA_TOUCH?'#060a0d':undefined,
- 1198: strokeThickness:SEA_TOUCH?3:0
- 1200: this.hudResources=SEA_TOUCH?this.add.text(290,35,'',{
- 1205: this.quest = this.add.text(15, SEA_TOUCH?69:63, '', {
- 1271: if (!SEA_TOUCH) return;
- 1298: const visible=SEA_CONTROL_MODE.touchEnabled();
- 1325: if (kind === 'start' && !this.handleCaptainPointer(point.x,point.y)) this.touchStart(point);
- 1326: if (kind === 'move') this.touchMove(point);
- 1345: touchStart(pointer) {
- 1347: if (!SEA_CONTROL_MODE.touchEnabled() || !this.touchLayout) return;
- 1352: this.touchMove(pointer);
- 1363: touchMove(pointer) {
- 1364: if (!SEA_CONTROL_MODE.touchEnabled() || !pointer || this.joystick.id !== pointer.id || !this.touchLayout) return;
- 1520: if (!SEA_CONTROL_MODE.touchEnabled() || !pos || !this.textures.exists('fx-muzzle-0')) return;
- 2810: this.hud.setText(SEA_TOUCH?hullText:
- 2812: if(SEA_TOUCH){
- 2822: this.impulseButtonText.setText(SEA_CONTROL_MODE.touchEnabled()?status:'IMPULSO · '+status);
- 2961: if(SEA_CONTROL_MODE.touchEnabled() && inside(this.impulseButtonHitbox)){
## Precisão D09
SEA_TOUCH é calculado na avaliação inicial do script: regex de user agent Android/iPhone/iPad/iPod/Mobile OU matchMedia('(pointer: coarse)').matches. Não é detecção contínua de conexão do controle nem de orientação. SEA_DESKTOP é constante true e SEA_VIEW é 1280×720; não interpretar SEA_DESKTOP como classificação física do dispositivo. A preferência gamepad-mode é independente do perfil e não comprova presença de gamepad. Testar híbridos, mudança de ponteiro e orientação em D16.
