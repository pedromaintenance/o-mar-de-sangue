# D02-B — Diagnóstico, economia, HUD e PWA

Baseline e8e0f2154b7d4c0aa9f36fcf93a4243c43866405. Índice lexical, não AST; referências candidatas e assinaturas heurísticas.

## [SeaPerformance.js](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/SeaPerformance.js)

```js
/* O Mar de Sangue 3.6g — opt-in approximate Phaser frame diagnostics.
 * Presentation-only: no physics, enemy, economy or SeaProfile changes.
 * Phaser update delta is smoothed by the engine; figures are indicators,
 * not hardware/browser compositor benchmarks.
 */
const SEA_PERFORMANCE = {
  storageKey:'carcaca.mar.performance.visible.v1',
  enabled:false,scene:null,label:null,
  elapsedMs:0,frames:0,maxFrameMs:0,slowFrames:0,latest:null,
```

Declarações: SEA_PERFORMANCE.

Referências candidatas: SeaProfile, SEA_VIEW, SEA_DESKTOP.

- 13: load() 
- 18: reset() 
- 24: attach(scene) 
- 31: detach(scene) 
- 39: show() 
- 52: setEnabled(value) 
- 69: toggle() 
- 70: makeReport(samples,startedAt,source,seconds) 
- 107: report() 
- 119: sample(delta) 

## [SeaPerformanceCompare.js](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/SeaPerformanceCompare.js)

```js
/* 3.6i — local comparison of two previously exported FPS reports.
 * Validation and comparison are read-only. Never load or write SeaProfile.
 * Imported text is never interpolated into HTML.
 */
const SEA_PERFORMANCE_COMPARE = {
  maxFileBytes:256*1024,
  format:'mar-de-sangue-performance-report',
  number(value,label,min=0,max=1000000){
    if(typeof value!=='number'||!Number.isFinite(value)||
```

Declarações: SEA_PERFORMANCE_COMPARE.

Referências candidatas: SeaProfile.

- 8: number(value,label,min=0,max=1000000)
- 13: effectBudget(value,frames)
- 26: parse(raw)
- 102: compare(a,b)

## [SeaHullHUD.js](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/SeaHullHUD.js)

```js
/* Mobile hull readout — independent of Phaser FIT scale.
 * No gameplay state or save writes. DOM overlay is pointer-transparent;
 * the original canvas HUD remains a fallback if it cannot be mounted.
 */
const SEA_HULL_HUD = {
    preferenceKey:'carcaca.mar.hud.hull.large.v1',
    large:false,
    readPreference(){
        try{this.large=localStorage.getItem(this.preferenceKey)==='1';}catch(_){}
```

Declarações: SEA_HULL_HUD.

Referências candidatas: .

- 8: readPreference()
- 12: togglePreference()
- 17: values(current,maximum)
- 23: geometry(rect,viewportWidth,viewportHeight)
- 34: attach(scene)
- 70: sync(scene)
- 100: detach(scene)

## [SeaEconomyTelemetry.js](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/SeaEconomyTelemetry.js)

```js
/* V124 — economic measurement. No persistence, networking or balance changes.
 * An exported sample records settlement values, not a copy of the save.
 * Elapsed seconds = active simulation time (excludes pauses, may be slower
 * than wall time on low FPS). Keep laboratory rewards separate.
 */
const SEA_ECONOMY_TELEMETRY=Object.freeze({
  format:'mar-de-sangue-economy-playtest',
  schema:1,
  number(x){return typeof x==='number'&&Number.isFinite(x)&&x>=0?x:null;},
```

Declarações: SEA_ECONOMY_TELEMETRY.

Referências candidatas: SEA_PLAYER_SHIP.

- 9: number(x)
- 10: capture(s,r,commission,contractBounty)
- 33: validate(o)
- 56: summarize(samples)

## [SeaEconomyLab.js](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/SeaEconomyLab.js)

```js
/* Economy sandbox: opt-in URL, RAM-only profile, no campaign save access.
 * Pure price and visual rules shared with the CLI model. No global changes
 * outside the explicit lab. Reloading discards the experimental profile.
 */
const SEA_ECONOMY_LAB=(()=>{
 const curves=Object.freeze(['current','moderate','compressed']);
 const visuals=Object.freeze(['legacy','disciplines']);
 const groups=Object.freeze(['casco','motor','armas','apoio']);
 const caps=Object.freeze({bateria:18,cartas:19});
```

Declarações: SEA_ECONOMY_LAB.

Referências candidatas: SEA_CONTRACT_FLOW.



## [SeaContractFlow.js](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/SeaContractFlow.js)

```js
/* CT-001 lifecycle laboratory. A single real template in a RAM-only profile.
 * Production catalog and backup validation keep their original 3–6 requirement.
 */
const SEA_CONTRACT_FLOW=(()=>{
  const active=typeof SEA_ECONOMY_LAB!=='undefined'&&SEA_ECONOMY_LAB.active&&
    SEA_ECONOMY_LAB.config.stage>=2&&typeof location!=='undefined'&&
    new URLSearchParams(location.search).get('contractFlow')==='ct001';
  const model=active?Object.create(SEA_CONTRACT_STATE,{
    minOffers:{value:1},maxOffers:{value:1},
```

Declarações: SEA_CONTRACT_FLOW.

Referências candidatas: SEA_ECONOMY_LAB, SEA_CONTRACT_STATE.



## [PwaStatus.js](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/PwaStatus.js)

```js
/* O MAR DE SANGUE 3.6a — estado offline e atualização voluntária da PWA.
 * Purely interface state. Does not access SeaProfile, saves or game mechanics.
 */
const SEA_PWA = {
    ready:false,
    init() {
        if(this.ready || typeof document==='undefined')return;
        const offline=document.getElementById('pwa-offline');
        const update=document.getElementById('pwa-update');
```

Declarações: SEA_PWA.

Referências candidatas: SeaProfile.

- 6: init() 