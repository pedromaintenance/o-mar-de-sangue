# D02 — Índice de módulos centrais

Baseline e8e0f2154b7d4c0aa9f36fcf93a4243c43866405. Oito arquivos centrais. Extração lexical, não AST: referências podem incluir comentários e métodos podem ser omitidos. Demais scripts da entrada principal indexados em [DEPENDENCIES](DEPENDENCIES.md); análise dinâmica pendente.

## [Game.js](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/Game.js)

3107 linhas. Declarações: SEA_DESKTOP, SEA_TOUCH, SEA_CONTROL_MODE, SEA_VIEW, SEA_WORLD_SCALE, SEA_CAMERA_LAYERS, SEA_GAMEPAD, SEA_SAVE_V4, SEA_SAVE_V3, SEA_SESSION, SEA_MATH, SEA_ECONOMY, SEA_UPGRADES, SEA_MISSION_TITLES, seaKrakenEncounterNumber, seaDagonLordEncounter, SEA_FOES, seaMissionPlan, SEA_PLAYER_SHIP, SeaProfile, seaCenterCanvas, SEA_VISUALS, SeaBoot, SeaPort, Game, config, game.

Referências externas candidatas: SEA_ECONOMY_LAB, SEA_FACTIONS, SEA_CONTRACT_STATE, SEA_GUNNERY, SEA_SAVE_TRANSFER, SEA_CONTRACT_FLOW, SEA_ISLAND_RULES, SEA_OCEAN_V3, SEA_MUSIC, SEA_PORT_UI, SEA_CT001_LAB, SEA_FACTION_POLITICS, SEA_CONTRACT_EFFECTS, SEA_PIXEL, SEA_COMBAT, SEA_CHARGE_FX, SEA_HULL_HUD, SEA_PERFORMANCE, SEA_WEATHER, SEA_ISLANDS, SEA_ATLAS, SEA_CONTRACTS, SEA_POLITICAL_EVENTS, SEA_AUDIO, SEA_EMERGENT_FX, SEA_IMPULSE, SEA_BOARDING, SEA_UI, SEA_CT001, SEA_ECONOMY_TELEMETRY.

- [L25](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/Game.js#L25) — `load()`
- [L29](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/Game.js#L29) — `toggle()`
- [L34](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/Game.js#L34) — `touchEnabled()`
- [L43](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/Game.js#L43) — `attach(scene)`
- [L68](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/Game.js#L68) — `poll()`
- [L104](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/Game.js#L104) — `safe(n)`
- [L105](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/Game.js#L105) — `cost(base, factor, level)`
- [L106](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/Game.js#L106) — `nice(n)`
- [L107](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/Game.js#L107) — `clamp(v, a, b)`
- [L114](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/Game.js#L114) — `upgradePrice(base, factor, level)`
- [L117](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/Game.js#L117) — `missionCommission(stage)`
- [L152](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/Game.js#L152) — `function seaKrakenEncounterNumber(stage)`
- [L157](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/Game.js#L157) — `function seaDagonLordEncounter(stage)`
- [L185](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/Game.js#L185) — `function seaMissionPlan(stage)`
- [L200](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/Game.js#L200) — `weakest(levels)`
- [L204](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/Game.js#L204) — `stage(levels)`
- [L209](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/Game.js#L209) — `progress(levels)`
- [L224](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/Game.js#L224) — `defaults()`
- [L229](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/Game.js#L229) — `load()`
- [L258](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/Game.js#L258) — `store(p)`
- [L259](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/Game.js#L259) — `price(u, level)`
- [L265](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/Game.js#L265) — `stats(p)`
- [L296](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/Game.js#L296) — `buy(id)`
- [L309](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/Game.js#L309) — `selectMode(mode)`
- [L310](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/Game.js#L310) — `joinFaction(id)`
- [L311](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/Game.js#L311) — `leaveFaction()`
- [L312](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/Game.js#L312) — `settle(opts)`
- [L348](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/Game.js#L348) — `reset()`
- [L354](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/Game.js#L354) — `function seaCenterCanvas(game)`
- [L370](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/Game.js#L370) — `distance2(a,b,c,d)`
- [L371](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/Game.js#L371) — `frames(name)`
- [L372](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/Game.js#L372) — `cyclic(name,sec)`
- [L373](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/Game.js#L373) — `lerp(a,b,t)`
- [L376](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/Game.js#L376) — `class SeaBoot extends Phaser.Scene`
- [L377](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/Game.js#L377) — `constructor()`
- [L378](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/Game.js#L378) — `preload()`
- [L563](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/Game.js#L563) — `create()`
- [L566](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/Game.js#L566) — `class SeaPort extends Phaser.Scene`
- [L567](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/Game.js#L567) — `constructor()`
- [L568](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/Game.js#L568) — `init(data)`
- [L574](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/Game.js#L574) — `create()`
- [L601](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/Game.js#L601) — `update(time,delta)`
- [L608](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/Game.js#L608) — `class Game extends Phaser.Scene`
- [L609](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/Game.js#L609) — `constructor()`
- [L610](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/Game.js#L610) — `init(data)`
- [L632](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/Game.js#L632) — `create()`
- [L888](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/Game.js#L888) — `createSeaLayers()`
- [L902](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/Game.js#L902) — `drawShipTextures()`
- [L903](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/Game.js#L903) — `buildWorld()`
- [L964](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/Game.js#L964) — `findWaterSpot(x, y, radius = 200)`
- [L973](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/Game.js#L973) — `drawSea(t)`
- [L990](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/Game.js#L990) — `chooseFoe(seed = 0)`
- [L1007](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/Game.js#L1007) — `findSandboxTentacleRebirthPosition(origin, radius)`
- [L1021](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/Game.js#L1021) — `spawnEnemy(type = 'patrulha', spacing = 450, options =`
- [L1148](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/Game.js#L1148) — `dropTreasure(x, y, fromEnemy = false, value = 14)`
- [L1162](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/Game.js#L1162) — `updateImpulse(dt,pad)`
- [L1180](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/Game.js#L1180) — `createHUD()`
- [L1268](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/Game.js#L1268) — `createTouchControls()`
- [L1297](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/Game.js#L1297) — `syncTouchControls()`
- [L1306](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/Game.js#L1306) — `isNativeTouchPointer(pointer)`
- [L1311](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/Game.js#L1311) — `installNativeTouch()`
- [L1339](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/Game.js#L1339) — `removeNativeTouch()`
- [L1345](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/Game.js#L1345) — `touchStart(pointer)`
- [L1363](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/Game.js#L1363) — `touchMove(pointer)`
- [L1379](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/Game.js#L1379) — `touchEnd(pointer)`
- [L1385](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/Game.js#L1385) — `releaseJoystick()`
- [L1393](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/Game.js#L1393) — `updateCannonHighlights()`
- [L1400](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/Game.js#L1400) — `touchReset()`
- [L1407](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/Game.js#L1407) — `resetCannonCharge()`
- [L1419](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/Game.js#L1419) — `updateCannonCharge(dt,pad)`
- [L1459](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/Game.js#L1459) — `fire(side = 'both')`
- [L1509](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/Game.js#L1509) — `v15Burst(x,y,start=0,scale=1)`
- [L1518](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/Game.js#L1518) — `triggerCannonUiFx(side)`
- [L1530](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/Game.js#L1530) — `makeShot(x, y, vx, vy, friendly, damage = 9, ttl = 1.5)`
- [L1535](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/Game.js#L1535) — `burst(x,y,kind='blast',scale=1)`
- [L1546](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/Game.js#L1546) — `animateWorldVisuals(dt=.016)`
- [L1709](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/Game.js#L1709) — `pixelFx(name,x,y,scale=1)`
- [L1716](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/Game.js#L1716) — `splash(x, y, color = 0xe4bbc1, r = 6)`
- [L1721](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/Game.js#L1721) — `damageShip(amount, x, y, source = 'normal')`
- [L1740](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/Game.js#L1740) — `impactFX(x, y, magnitude, label, isRock = false)`
- [L1774](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/Game.js#L1774) — `collideRock(body, island, isPlayer = false)`
- [L1815](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/Game.js#L1815) — `collideShips(a, b)`
- [L1892](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/Game.js#L1892) — `sinkEnemy(enemy, ramming = false)`
- [L1964](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/Game.js#L1964) — `collideWorldBounds(body, isPlayer = false)`
- [L1996](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/Game.js#L1996) — `update(time, delta)`
- [L2132](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/Game.js#L2132) — `updateEnemies(dt)`
- [L2274](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/Game.js#L2274) — `cultBargeRitual(e)`
- [L2297](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/Game.js#L2297) — `enemyFire(e, distance)`
- [L2319](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/Game.js#L2319) — `spawnDagonEyes(count=3)`
- [L2322](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/Game.js#L2322) — `summonSandboxDagon(eye)`
- [L2335](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/Game.js#L2335) — `spawnDagonLordEyes(count=2)`
- [L2338](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/Game.js#L2338) — `dagonLordRift(e)`
- [L2361](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/Game.js#L2361) — `dagonEyeFire(e,distance)`
- [L2370](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/Game.js#L2370) — `summonSandboxKraken(tentacle)`
- [L2380](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/Game.js#L2380) — `tentacleStrike(e)`
- [L2403](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/Game.js#L2403) — `tentacleAttack(e)`
- [L2427](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/Game.js#L2427) — `monsterLunge(e,distance)`
- [L2446](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/Game.js#L2446) — `paintEnemies()`
- [L2484](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/Game.js#L2484) — `segmentNear(x1, y1, x2, y2, px, py, radius)`
- [L2490](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/Game.js#L2490) — `updateShots(dt)`
- [L2567](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/Game.js#L2567) — `collectTreasures(dt)`
- [L2600](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/Game.js#L2600) — `progressBattle(dt)`
- [L2689](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/Game.js#L2689) — `objectiveText()`
- [L2698](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/Game.js#L2698) — `updateBatteryReadouts()`
- [L2716](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/Game.js#L2716) — `updateSeaRescue(dt)`
- [L2743](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/Game.js#L2743) — `updateSeaHorror()`
- [L2762](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/Game.js#L2762) — `updateLootReadout()`
- [L2779](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/Game.js#L2779) — `updateHUD()`
- [L2851](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/Game.js#L2851) — `drawRadar()`
- [L2927](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/Game.js#L2927) — `announce(msg)`
- [L2931](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/Game.js#L2931) — `setPausePadFocus(index)`
- [L2939](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/Game.js#L2939) — `handleCaptainPointer(x,y)`
- [L2967](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/Game.js#L2967) — `toggleCaptainMenu()`
- [L2985](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/Game.js#L2985) — `finish(won, withdrawn = false)`

## [PortUI.js](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/PortUI.js)

1407 linhas. Declarações: SEA_PORT_UI.

Referências externas candidatas: SeaProfile, SEA_UPGRADES, SEA_MUSIC, SEA_MATH, SEA_ECONOMY_LAB, SEA_SAVE_TRANSFER, SEA_PERFORMANCE_COMPARE, SEA_CONTRACT_FLOW, SEA_FACTION_POLITICS, SEA_ECONOMY_TELEMETRY, SEA_PERFORMANCE, SEA_CT001_LAB, SEA_GUNNERY, SEA_HULL_HUD, SEA_CONTROL_MODE, SEA_AUDIO, SEA_GAMEPAD, SEA_ECONOMY, SEA_FOES, SEA_CONTRACT_STATE, SEA_CONTRACT_EFFECTS, SEA_FACTIONS, SEA_PLAYER_SHIP, SEA_CONTRACTS, SEA_CT001, SEA_IMPULSE.

- [L12](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/PortUI.js#L12) — `text(value)`
- [L16](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/PortUI.js#L16) — `num(v)`
- [L17](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/PortUI.js#L17) — `img(name)`
- [L18](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/PortUI.js#L18) — `button(action,title,description='',icon='✦',kind='')`
- [L25](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/PortUI.js#L25) — `mount(scene)`
- [L157](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/PortUI.js#L157) — `unmount(scene=null)`
- [L172](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/PortUI.js#L172) — `goto(page,group)`
- [L178](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/PortUI.js#L178) — `start(mode,contract=null)`
- [L196](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/PortUI.js#L196) — `notify(message)`
- [L201](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/PortUI.js#L201) — `ct001Telemetry(report)`
- [L234](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/PortUI.js#L234) — `exportCT001Report()`
- [L258](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/PortUI.js#L258) — `exportEconomyLab()`
- [L268](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/PortUI.js#L268) — `exportEconomyReport()`
- [L283](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/PortUI.js#L283) — `exportBackup()`
- [L311](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/PortUI.js#L311) — `exportPerformance()`
- [L337](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/PortUI.js#L337) — `action(value)`
- [L493](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/PortUI.js#L493) — `navigableButtons()`
- [L504](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/PortUI.js#L504) — `navigationZone(button)`
- [L512](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/PortUI.js#L512) — `paintFocus(target)`
- [L521](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/PortUI.js#L521) — `focusTarget(target)`
- [L528](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/PortUI.js#L528) — `focusByAction(action)`
- [L537](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/PortUI.js#L537) — `moveFocus(direction)`
- [L602](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/PortUI.js#L602) — `changeYardTab(target)`
- [L633](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/PortUI.js#L633) — `switchYardTab(step)`
- [L638](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/PortUI.js#L638) — `setControllerMode(active)`
- [L642](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/PortUI.js#L642) — `update(time)`
- [L679](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/PortUI.js#L679) — `header(page,p)`
- [L695](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/PortUI.js#L695) — `music()`
- [L717](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/PortUI.js#L717) — `settings()`
- [L765](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/PortUI.js#L765) — `yardSummary(p)`
- [L774](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/PortUI.js#L774) — `missionBrief(p)`
- [L789](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/PortUI.js#L789) — `activeOfficer()`
- [L792](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/PortUI.js#L792) — `crew(p=SeaProfile.load())`
- [L810](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/PortUI.js#L810) — `gallery(p)`
- [L832](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/PortUI.js#L832) — `home(p)`
- [L899](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/PortUI.js#L899) — `council(p)`
- [L953](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/PortUI.js#L953) — `contracts()`
- [L1036](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/PortUI.js#L1036) — `upgradePreview(p,id)`
- [L1078](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/PortUI.js#L1078) — `specializationHint(p,group)`
- [L1088](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/PortUI.js#L1088) — `yard(p)`
- [L1122](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/PortUI.js#L1122) — `help()`
- [L1168](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/PortUI.js#L1168) — `fpsCompare()`
- [L1201](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/PortUI.js#L1201) — `restore()`
- [L1241](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/PortUI.js#L1241) — `reset()`
- [L1253](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/PortUI.js#L1253) — `result(r)`
- [L1375](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/PortUI.js#L1375) — `render(preferred=null)`

## [SeaMenus.js](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/SeaMenus.js)

129 linhas. Declarações: SEA_UI.

Referências externas candidatas: SEA_VIEW, SEA_DESKTOP, SeaProfile, SEA_PLAYER_SHIP, SEA_FACTIONS, SEA_MATH, SEA_WEATHER, SEA_ISLANDS, SEA_AUDIO, SEA_CONTROL_MODE.

- [L7](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/SeaMenus.js#L7) — `pause(scene)`

## [SeaGunnery.js](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/SeaGunnery.js)

459 linhas. Declarações: SEA_GUNNERY.

Referências externas candidatas: .

- [L5](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/SeaGunnery.js#L5) — `chargeMs(level=0)`
- [L12](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/SeaGunnery.js#L12) — `navalRole(type,contractId,options=`
- [L19](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/SeaGunnery.js#L19) — `navalOrder(e,distance,aim,playerVelocity,desired,throttle)`
- [L43](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/SeaGunnery.js#L43) — `newLocalDamage(contractId,options=`
- [L47](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/SeaGunnery.js#L47) — `officers()`
- [L55](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/SeaGunnery.js#L55) — `officerIdentity(id)`
- [L63](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/SeaGunnery.js#L63) — `officerAffinity(id)`
- [L71](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/SeaGunnery.js#L71) — `officerOpinion(s,choice)`
- [L102](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/SeaGunnery.js#L102) — `recordOfficerOpinion(s,choice,islandId)`
- [L116](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/SeaGunnery.js#L116) — `officerEventMorale(loyalty)`
- [L119](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/SeaGunnery.js#L119) — `officerEvents(id)`
- [L139](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/SeaGunnery.js#L139) — `recordOfficerEvent(s,trigger)`
- [L154](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/SeaGunnery.js#L154) — `normalizeOfficerXP(raw)`
- [L160](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/SeaGunnery.js#L160) — `officer(id,xp=0)`
- [L173](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/SeaGunnery.js#L173) — `captainAchievements(p)`
- [L188](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/SeaGunnery.js#L188) — `recordCaptainVoyage(p,opts,reward,previousAchievements=[])`
- [L201](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/SeaGunnery.js#L201) — `personalQuest(id)`
- [L209](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/SeaGunnery.js#L209) — `normalizeOfficerTrophies(raw)`
- [L212](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/SeaGunnery.js#L212) — `personalQuestProgress(s)`
- [L230](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/SeaGunnery.js#L230) — `personalQuestReward(profile,opts)`
- [L241](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/SeaGunnery.js#L241) — `officerExperience(profile,opts)`
- [L253](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/SeaGunnery.js#L253) — `officerForVoyage(id,contractId,experimental=false)`
- [L256](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/SeaGunnery.js#L256) — `officerStats(stats,id,xp=0)`
- [L269](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/SeaGunnery.js#L269) — `playerMoraleFactor(value)`
- [L272](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/SeaGunnery.js#L272) — `playerMoraleChange(s,delta)`
- [L282](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/SeaGunnery.js#L282) — `playerMoraleHit(s,lostHP)`
- [L287](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/SeaGunnery.js#L287) — `playerMoraleRest(s,dt)`
- [L294](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/SeaGunnery.js#L294) — `crewMorale(e)`
- [L299](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/SeaGunnery.js#L299) — `updateMorale(s,e)`
- [L322](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/SeaGunnery.js#L322) — `hitZone(e,p)`
- [L336](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/SeaGunnery.js#L336) — `recordLocalHit(e,p)`
- [L352](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/SeaGunnery.js#L352) — `steady(s)`
- [L359](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/SeaGunnery.js#L359) — `brace(speedSides=0)`
- [L367](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/SeaGunnery.js#L367) — `recoil(damage=0,balls=1,braces=0,mass=1)`
- [L380](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/SeaGunnery.js#L380) — `counterbatteryReady(enemy, now, requiredMs)`
- [L393](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/SeaGunnery.js#L393) — `newFeats()`
- [L397](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/SeaGunnery.js#L397) — `recordFeat(f,event,enemy,elapsed)`
- [L425](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/SeaGunnery.js#L425) — `threatStatus(enemy,now,requiredMs)`
- [L454](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/SeaGunnery.js#L454) — `ready(heldMs,requiredMs,now,lastShot,reload)`

## [SeaContracts.js](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/SeaContracts.js)

377 linhas. Declarações: SEA_CONTRACTS.

Referências externas candidatas: SeaProfile, SEA_FACTION_POLITICS, SEA_CT001, SEA_WEATHER.

- [L16](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/SeaContracts.js#L16) — `init(s,id)`
- [L67](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/SeaContracts.js#L67) — `decorate(s,id,commission)`
- [L74](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/SeaContracts.js#L74) — `target(s)`
- [L84](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/SeaContracts.js#L84) — `mark(s)`
- [L94](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/SeaContracts.js#L94) — `status(s)`
- [L116](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/SeaContracts.js#L116) — `scene(s,island)`
- [L127](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/SeaContracts.js#L127) — `options(s,island)`
- [L160](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/SeaContracts.js#L160) — `update(s,dt)`
- [L204](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/SeaContracts.js#L204) — `hunted(s)`
- [L209](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/SeaContracts.js#L209) — `launch(s,method='pursuit')`
- [L235](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/SeaContracts.js#L235) — `evade(s,e,dt)`
- [L265](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/SeaContracts.js#L265) — `onCapture(s,e)`
- [L269](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/SeaContracts.js#L269) — `onSink(s,e)`
- [L278](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/SeaContracts.js#L278) — `apply(s,choice)`

## [SeaIslands.js](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/SeaIslands.js)

596 linhas. Declarações: SEA_ISLANDS.

Referências externas candidatas: SEA_FACTIONS, SeaProfile, SEA_DESKTOP, SEA_VIEW, SEA_BOARDING, SEA_CONTRACTS, SEA_ATLAS, SEA_GUNNERY, SEA_EMERGENT_FX, SEA_AUDIO, SEA_POLITICAL_EVENTS, SEA_ISLAND_RULES, SEA_MATH, SEA_WEATHER, SEA_COMBAT.

- [L92](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/SeaIslands.js#L92) — `politicalRecord(s)`
- [L108](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/SeaIslands.js#L108) — `init(s)`
- [L141](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/SeaIslands.js#L141) — `nearest(s)`
- [L179](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/SeaIslands.js#L179) — `update(s,dt)`
- [L207](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/SeaIslands.js#L207) — `tryDock(s)`
- [L233](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/SeaIslands.js#L233) — `openRescueDilemma(s)`
- [L243](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/SeaIslands.js#L243) — `renderRescueDilemma(s)`
- [L259](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/SeaIslands.js#L259) — `close(s)`
- [L272](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/SeaIslands.js#L272) — `apply(s,choice)`
- [L427](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/SeaIslands.js#L427) — `showDestructionSmoke(s,island)`
- [L447](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/SeaIslands.js#L447) — `decisionHint(choice,quote)`
- [L460](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/SeaIslands.js#L460) — `screenButton(s,root,x,y,w,h,name,detail,index,disabled=false,choice=null)`
- [L481](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/SeaIslands.js#L481) — `render(s)`
- [L577](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/SeaIslands.js#L577) — `pointer(s,x,y)`
- [L584](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/SeaIslands.js#L584) — `navigate(s,direction)`
- [L590](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/SeaIslands.js#L590) — `select(s)`

## [SeaAtlas.js](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/SeaAtlas.js)

509 linhas. Declarações: SEA_ATLAS.

Referências externas candidatas: SEA_ECONOMY_LAB, SEA_GUNNERY, SEA_FACTION_POLITICS, SEA_WEATHER, SEA_DESKTOP, SEA_VIEW, SEA_CONTRACTS.

- [L18](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/SeaAtlas.js#L18) — `landmarkInfo(s,id)`
- [L28](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/SeaAtlas.js#L28) — `landmarks(s)`
- [L29](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/SeaAtlas.js#L29) — `destination(s)`
- [L30](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/SeaAtlas.js#L30) — `navigation(s)`
- [L47](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/SeaAtlas.js#L47) — `rescueInit(s)`
- [L57](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/SeaAtlas.js#L57) — `rescueSpot(s,index)`
- [L73](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/SeaAtlas.js#L73) — `rescueDilemmaChoices(s)`
- [L82](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/SeaAtlas.js#L82) — `beginRescueDilemma(s)`
- [L87](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/SeaAtlas.js#L87) — `rescuePoliticalEffect(s,choice,entry,index)`
- [L96](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/SeaAtlas.js#L96) — `chooseRescueDilemma(s,id)`
- [L113](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/SeaAtlas.js#L113) — `updateRescueEscort(s,dt)`
- [L128](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/SeaAtlas.js#L128) — `rescueHint(s)`
- [L136](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/SeaAtlas.js#L136) — `rescueUpdate(s,dt)`
- [L173](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/SeaAtlas.js#L173) — `horrorInit(s)`
- [L176](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/SeaAtlas.js#L176) — `horrorHint(s)`
- [L185](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/SeaAtlas.js#L185) — `horrorResolve(s,e,direct)`
- [L197](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/SeaAtlas.js#L197) — `horrorUpdate(s)`
- [L238](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/SeaAtlas.js#L238) — `finishEmergent(s)`
- [L250](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/SeaAtlas.js#L250) — `salvageHint(s)`
- [L266](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/SeaAtlas.js#L266) — `steeringHint(nav)`
- [L271](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/SeaAtlas.js#L271) — `focus(s,step)`
- [L280](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/SeaAtlas.js#L280) — `mark(s,id=s.atlasFocusedId)`
- [L289](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/SeaAtlas.js#L289) — `discover(s,award=true)`
- [L309](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/SeaAtlas.js#L309) — `init(s)`
- [L325](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/SeaAtlas.js#L325) — `close(s)`
- [L333](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/SeaAtlas.js#L333) — `toggle(s)`
- [L344](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/SeaAtlas.js#L344) — `render(s)`
- [L496](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/SeaAtlas.js#L496) — `pointer(s,x,y)`

## [SeaSaveTransfer.js](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/SeaSaveTransfer.js)

194 linhas. Declarações: SEA_SAVE_TRANSFER.

Referências externas candidatas: SEA_UPGRADES, SEA_CONTRACT_STATE, SEA_ECONOMY_LAB, SeaProfile.

- [L14](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/SeaSaveTransfer.js#L14) — `sameKeys(value,fields)`
- [L19](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/SeaSaveTransfer.js#L19) — `chronicle(value,sorties)`
- [L34](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/SeaSaveTransfer.js#L34) — `profile(value)`
- [L121](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/SeaSaveTransfer.js#L121) — `parse(text)`
- [L134](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/SeaSaveTransfer.js#L134) — `clearRollback()`
- [L139](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/SeaSaveTransfer.js#L139) — `lastRollback()`
- [L151](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/SeaSaveTransfer.js#L151) — `apply(candidate)`