Baseline e8e0f2154b7d4c0aa9f36fcf93a4243c43866405. Auditoria estática; não valida estilos computados nem comportamento em dispositivos.

# Telas

SeaBoot → SeaPort (DOM) → Game (Phaser) → SeaPort/result. Porto: home, yard, help, settings, reset, restore, fps-compare, contracts, council, crew, gallery, result. Render reconstrói DOM; preservação de foco/scroll deve ser testada.

- 25: mount(scene) {
- 157: unmount(scene=null) {
- 172: goto(page,group) {
- 178: start(mode,contract=null) {
- 337: action(value) {
- 493: navigableButtons() {
- 642: update(time) {
- 717: settings() {
- 832: home(p) {
- 1088: yard(p) {
- 1253: result(r) {
- 1375: render(preferred=null) {

Pausa em canvas:
```js
/* O MAR DE SANGUE — Porto 3.1 | Diário do Capitão — A Maré Negra
 * Modal Phaser during combat. Palette, ornaments and control mode: all four
 * actions, hit boxes, focus contract, save/withdrawal and controls stay put.
 * The control mode is shared with the HTML port and combat engine.
 */
const SEA_UI = {
    pause(scene){
        const x=SEA_VIEW.width/2, y=SEA_VIEW.height/2,desktop=SEA_DESKTOP;
        const w=desktop?630:454,h=612,top=y-h/2;
        const edge=0x8b6b50,red=0x87333e,ink=0x0a1013;
        const root=scene.add.container(0,0).setScrollFactor(0).setDepth(360);
        scene.pauseElements=root;
        const add=o=>{root.add(o);return o};
        // Modal interception is vital: never send clicks to cannons underneath.
        add(scene.add.rectangle(x,y,SEA_VIEW.width,SEA_VIEW.height,0x05080b,.94)
            .setInteractive());
        // Iron frame, scorched timber and an inlaid dark-red ledger.
        add(scene.add.rectangle(x,y,w+6,h+6,0x080b0d,.99)
            .setStrokeStyle(2,0x49382e,.95));
        add(scene.add.rectangle(x,y,w,h,0x101719,.995)
            .setStrokeStyle(2,edge,.83));
        add(scene.add.rectangle(x,y,w-13,h-13,0x161619,.79)
            .setStrokeStyle(1,0x4d3a31,.85));
        add(scene.add.rectangle(x,top+68,w-26,117,0x20171b,.86));
        add(scene.add.rectangle(x,top+115,w-27,2,red,.75));
        add(scene.add.rectangle(x,top+h-86,w-27,2,red,.55));
        const ornament=scene.add.graphics();add(ornament);
        ornament.lineStyle(1,0xa58262,.7);
        ornament.lineBetween(x-w/2+28,top+120,x+w/2-28,top+120);
        ornament.lineBetween(x-w/2+28,top+h-80,x+w/2-28,top+h-80);
        ornament.lineStyle(1,0x55463b,.9);
        ornament.lineBetween(x-w/2+20,top+22,x-w/2+20,top+h-22);
        ornament.lineBetween(x+w/2-20,top+22,x+w/2-20,top+h-22);
        for(const cx of [x-w/2+13,x+w/2-13]){
            for(const cy of [top+13,top+h-13]){
                ornament.fillStyle(0x8b654b,.9);ornament.fillCircle(cx,cy,3);
                ornament.fillStyle(0x171317,1);ornament.fillCircle(cx,cy,1);
            }
        }
        const pauseProfile=scene.profile||SeaProfile.load();
        const pauseStage=SEA_PLAYER_SHIP.stage(pauseProfile.levels);
        const pauseConfig=typeof SEA_FACTIONS!=='undefined' ?
            SEA_FACTIONS.level20Asset(pauseProfile,pauseStage):null;
        const pauseFinal=pauseConfig?.texture||null;
        const stamp=scene.add.image(x,top+62,pauseFinal||
            (typeof SEA_FACTIONS==='undefined' ? 'player-ship-stages' :
              SEA_FACTIONS.texture(scene.profile||SeaProfile.load())),
            pauseFinal?0:pauseStage-1).setAlpha(.095);
        stamp.setScale(125/(pauseConfig?.frameHeight||
            SEA_PLAYER_SHIP.frameHeight));add(stamp);
        const label=(yy,value,size=16,color='#d7ccba',bold=false,wrap=w-65)=>{
            return add(scene.add.text(x,yy,value,{
                fontFamily:'Georgia',fontSize:size+'px',
                fontStyle:bold?'bold':'normal',color,align:'center',
                lineSpacing:7,wordWrap:{width:wrap}
            }).setOrigin(.5));
        };
        label(top+48,'✥  DIÁRIO DO CAPITÃO  ✥',desktop?27:23,'#e4ccb0',true);
        label(top+88,scene.mode==='mission'? `MISSÃO ${scene.stage}` : `SANDBOX · ONDA ${scene.wave}`,
            14,'#ad8871',true);
        label(top+153,scene.objectiveText(),desktop?18:16,'#e7d5bd',true);
        const width=w-76,colW=width/3;
        const metrics=[
            [`${Ma
```