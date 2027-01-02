# D02-B — Contratos, abordagem e renderização

Baseline e8e0f2154b7d4c0aa9f36fcf93a4243c43866405. Índice lexical, não AST; referências candidatas e assinaturas heurísticas.

## [SeaBoarding.js](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/SeaBoarding.js)

```js
/* O Mar de Sangue — motor de abordagens (laboratório CT-001).
 * Ativo para transportes explicitamente capturáveis e navios rendidos no sandbox.
 * Um navio capturável perde propulsão e armas abaixo de 24% do casco;
 * NÃO afunda, NÃO concede loot nem conta como navio destruído.
 * A abordagem é a curta distância, com baixa velocidade relativa.
 */
const SEA_BOARDING = Object.freeze({
  disableAt:0.24,
```

Declarações: SEA_BOARDING.

Referências candidatas: SEA_GUNNERY, SEA_CONTRACTS.

- 12: onDamage(s,e)
- 27: updateDisabled(s,e,dt)
- 40: nearest(s)
- 57: board(s,e)

## [SeaContractState.js](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/SeaContractState.js)

```js
/* O Mar de Sangue — quadro de contratos e consequências persistentes v1.
 * Pure data/model: no Phaser, DOM, economy transfer or automatic payouts.
 * CONTRACTS_APPROVED must contain >=3 templates before creating any offers.
 * CT-001 is intentionally NOT authorized: it is still a laboratory draft.
 */
const SEA_CONTRACT_STATE=Object.freeze({
  version:1,
  minOffers:3,maxOffers:6,
```

Declarações: SEA_CONTRACT_STATE.

Referências candidatas: .

- 20: defaults()
- 23: exact(value,keys)
- 28: uint(n,min=0,max=Number.MAX_SAFE_INTEGER)
- 31: instanceId(id)
- 35: templateId(id)
- 38: validate(value)
- 84: normalize(raw)
- 87: seed()
- 94: rng(seed)
- 98: generate(activeMission,templates=this.approvedTemplates,seed=this.seed())
- 116: grant(progress,instanceId,templateId,route,nextSortie)
- 124: hasSettled(profile,instanceId)
- 128: canSettle(profile,contract)
- 136: canResolve(profile,opts)
- 144: abandon(profile,instanceId)
- 152: afterSortie(profile,opts,previousMission)
- 172: accept(profile,instanceId)

## [SeaContractEffects.js](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/SeaContractEffects.js)

```js
/* O Mar de Sangue — efeitos da PRÓXIMA expedição (v1).
 * No save writes on scene entry, update, combat or lab.
 * Effects are stored by SeaContractState only for approved paid contracts.
 */
const SEA_CONTRACT_EFFECTS=Object.freeze({
  descriptions:Object.freeze({
    'fx-ct001-demeter-abrigo':'ABRIGO DE DEMÉTER · +15% do casco, uma vez, após sair de combate',
    'fx-ct001-cacadores-tributo':'COBRADORES DO DÍZIMO · um encontro hostil extra',
```

Declarações: SEA_CONTRACT_EFFECTS.

Referências candidatas: SEA_CONTRACT_FLOW, SEA_CONTRACT_STATE.

- 16: describeRoute(route)
- 20: enter(s)
- 32: pending(s,id)
- 35: onSpawn(s,e,options=
- 50: update(s,dt)
- 77: report(s)

## [SeaConvoyNavigation.js](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/SeaConvoyNavigation.js)

```js
/* O Mar de Sangue — rotas navegáveis para comboios, sem Phaser.
 * Planejamento A* em grade, obstáculos circulares e suavização por visada.
 * Executado UMA VEZ no lançamento do CT-001, nunca por quadro.
 */
const SEA_CONVOY_NAV = Object.freeze({
  step:220,
  padding:34,
  pointClear(p,islands,radius){
```

Declarações: SEA_CONVOY_NAV.

Referências candidatas: SEA_GUNNERY.

- 8: pointClear(p,islands,radius)
- 12: lineClear(a,b,islands,radius)
- 24: plan(s,start,exitEast,radius)
- 125: captureWindow(s,target,route,stage)

## [SeaContractLab.js](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/SeaContractLab.js)

```js
/* O Mar de Sangue — CT-001 v0.8: bancada de QA, SEM progresso.
 * Somente o Sandbox com ?contractLab=ct001 usa esses parâmetros.
 * Bandeira, equipamento e missão selecionados são cópias de cena;
 * nunca gravar configurações simuladas em SeaProfile.
 */
const SEA_CT001_LAB=Object.freeze({
  version:'0.8',
  seedDefault:20261110,
```

Declarações: SEA_CT001_LAB.

Referências candidatas: SeaProfile, SEA_FACTIONS.

- 21: config(query,actualStage)
- 35: sceneProfile(real,config)
- 46: rng(seed)

## [SeaContractCT001.js](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/SeaContractCT001.js)

```js
/* O Mar de Sangue — CT-001 v0.8, vertical slice de laboratório.
 * Isolado: só roda quando Game recebe contractId 'ct001' pelo parâmetro
 * explícito ?contractLab=ct001 no modo sandbox. Não gera ofertas nem
 * altera os contratos legados. Rotas e prazo auditáveis; QA visual pendente.
 */
const SEA_CT001 = Object.freeze({
  id:'ct001',
  title:'O Dízimo dos Afogados',
```

Declarações: SEA_CT001.

Referências candidatas: SEA_ECONOMY, SEA_CT001_LAB, SEA_CONVOY_NAV, SEA_FOES, SEA_WEATHER, SEA_ISLANDS.

- 16: active(s)
- 17: band(stage)
- 18: baseBounty(stage)
- 27: init(s)
- 54: target(s)
- 63: mark(s)
- 70: status(s)
- 92: scene(s,island)
- 101: options(s,island)
- 132: discard(e)
- 137: launch(s)
- 177: evade(s,e,dt)
- 221: escort(s,e,dt)
- 265: onCapture(s,e)
- 285: fail(s,reason='O COMBOIO ESCAPOU')
- 294: record(s,route,description,terms)
- 312: update(s)
- 342: metrics(s)
- 360: apply(s,choice)

## [SeaOceanV3.js](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/SeaOceanV3.js)

```js
/* O MAR DE SANGUE — Oceano V3 (apenas apresentação).
 * Quatro chunks de 1024 px, oito quadros a 160 ms; atlas 4x2.
 * As posições são ancoradas no mundo e recicladas conforme a câmera.
 * Em dispositivos com pouca memória gráfica, usa os chunks estáticos.
 */
const SEA_OCEAN_V3 = {
    tileSize: 1024,
    frames: 8,
```

Declarações: SEA_OCEAN_V3.

Referências candidatas: SEA_TOUCH, SEA_VIEW, SEA_PIXEL.

- 11: key(index) 
- 13: variant(col,row) 
- 20: preload(scene) 
- 36: available(scene) 
- 39: create(scene) 
- 62: update(scene, elapsedSeconds, force = false) 

## [SeaPixelPolish.js](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/SeaPixelPolish.js)

```js
/* O Mar de Sangue v1.9.1 — acabamento pixel-art procedural
 * Os atlas ilustrados ficam como direção de arte; estes elementos são leves,
 * desenhados em blocos de pixels e não dependem de downloads binários.
 */
const SEA_PIXEL = {
  palette: [0x0e1521,0x142432,0x283442,0x4b2736,0x7e3341,0x9b554f,0xcda76e,0xe8cf9e,0x245858,0x3b8781],
  hash(x,y,seed=11) {
    let n=((x*374761393+y*668265263+seed*2246822519)|0);
```

Declarações: SEA_PIXEL.

Referências candidatas: SEA_DESKTOP, SEA_VIEW.

- 7: hash(x,y,seed=11) 
- 12: star(g,x,y,size=9) 
- 19: skull(g,x,y,size=2) 
- 30: rope(g,x,y,w) 
- 38: menu(scene) 
- 75: seaInit(scene) 
- 83: seaFrame(scene,t) 
- 142: seaUpdate(scene,dt) 