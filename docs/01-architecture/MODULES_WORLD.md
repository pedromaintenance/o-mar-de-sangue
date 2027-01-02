# D02-B — Efeitos, clima, política e regras de navegação

Baseline e8e0f2154b7d4c0aa9f36fcf93a4243c43866405. Índice lexical: referências incluem possíveis comentários, não constituem grafo de chamadas. Assinaturas heurísticas.

## [SeaEffects.js](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/SeaEffects.js)

Cabeçalho original:
```js
/* O MAR DE SANGUE v1.7 — áudio e feedback de combate. Sem novos assets. */
const SEA_AUDIO = {
    key: 'carcaca.mar-de-sangue.audio.v1',
    enabled: (() => { try { return localStorage.getItem('carcaca.mar-de-sangue.audio.v1') !== 'off'; } catch (_) { return true; } })(),
    ctx: null, master: null, noise: null, last: {},
    effectsKey: 'carcaca.mar.sfx.volume',
    effectsVolume: (() => {
        try {
            const raw=localStorage.getItem('carcaca.mar.sfx.volume');
```

Declarações: SEA_AUDIO, SEA_COMBAT, SEA_EMERGENT_FX.

Referências candidatas: .

- 15: setEffectsVolume(n) 
- 23: unlock() 
- 42: toggle() 
- 49: bind(scene, x, y, fixed = false) 
- 66: play(kind, power = 1, distance = 0) 
- 137: init(s) 
- 146: scars(s) 
- 166: animate(s) 
- 183: floating(s, x, y, amount, color = '#ffd9a0') 
- 194: debris(s, x, y, radius, monster = false) 
- 211: hitEnemy(s, e, x, y, amount) 
- 219: damagePlayer(s, x, y, amount) 
- 229: sinkEnemy(s, e) 
- 254: sinkPlayer(s) 
- 279: describe(s)
- 287: clear(s)
- 291: sync(s)

## [SeaWeather.js](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/SeaWeather.js)

Cabeçalho original:
```js
/* O MAR DE SANGUE v1.8.1 — Mar Vivo + FLAC lossless hospedado.
 * O navegador recebe automaticamente os FLACs publicados em assets/audio/.
 * Cópias locais antigas MP3 servem como alternativa, nunca substituem o FLAC.
 */
const SEA_MUSIC = {
    dbName: 'carcaca-mar-de-sangue-music', storeName: 'tracks',
    names: { crimson: 'Beneath The Crimson Tide', black: 'Beneath the Black Tide' },
    paths: { crimson: './assets/audio/Beneath%20The%20Crimson%20Tide.flac',
        black: './assets/audio/Beneath%20The%20Black%20Tide.flac' },
```

Declarações: SEA_MUSIC, SEA_WEATHER.

Referências candidatas: SEA_AUDIO, SEA_VIEW, SEA_MATH, SEA_DESKTOP.

- 28: db() 
- 37: supportsFlac() 
- 50: async readStored(db, key) 
- 60: async writeStored(key, blob) 
- 75: async load() 
- 132: use(id, blob) 
- 149: count() 
- 150: setVolume(n) 
- 155: resolveMood(s) 
- 165: setMood(mood) 
- 172: status() 
- 178: async importFiles(files) 
- 205: selectFiles(scene) 
- 220: addPortControls(scene) 
- 230: onGesture() 
- 234: prime() 
- 243: tick(dt, mood) 
- 268: init(s)
- 291: onSink(s,e,ramming=false) 
- 297: announceTier(s)
- 305: choose(s)
- 318: transition(s,next)
- 344: update(s,dt)
- 364: applyForces(s,dt)
- 401: enemyCurrent(s,e,dt)
- 406: render(s,dt)

## [SeaPoliticalEvents.js](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/SeaPoliticalEvents.js)

Cabeçalho original:
```js
/* O MAR DE SANGUE — Sprint 01: Ecos da Maré Sangrenta.
 * Encontros políticos de uma só ocorrência por viagem.
 * Não altera topologia, contratos, física, perfis ou a versão do save.
 * O nome "reputação" fica reservado para um sistema persistente futuro.
 */
const SEA_POLITICAL_EVENTS = {
    events: Object.freeze({
        refugees: {
            kind:'wreck', title:'REFUGIADOS SOB AS VELAS',
```

Declarações: SEA_POLITICAL_EVENTS.

Referências candidatas: SEA_ISLAND_RULES.

- 168: echoEncounter(s,island) 
- 181: scheduleEcho(s,source,originalChoice) 
- 209: resolveEcho(s,choice,changes) 
- 225: pursue(s,type) 
- 229: init(s) 
- 259: encounter(s,island) 
- 274: record(s,choice,changes) 
- 288: update(s) 

## [SeaFactions.js](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/SeaFactions.js)

Cabeçalho original:
```js
/* O MAR DE SANGUE — Conselho das Três Bandeiras.
 * Alignment is influence; allegiance is an explicit, exclusive oath.
 * A completed faction trial is a permanent proof, not a temporary reward.
 */
const SEA_FACTIONS = {
  threshold:40,
  // A colheita dourada só aparece com TODOS os quinze aprimoramentos
  // no estágio visual 20 e com a bandeira dos Sobreviventes.
  final20:Object.freeze({
```

Declarações: SEA_FACTIONS.

Referências candidatas: .

- 63: initial()
- 67: normalize(f)
- 79: faction(s)
- 80: texture(profile)
- 81: level20Asset(profile,stage)
- 88: level20Texture(profile,stage)
- 91: visualPreview(faction,stage)
- 97: preview(faction,stage)
- 102: status(p,id)
- 113: join(p,id)
- 122: leave(p)
- 134: proofFromChoice(choice)
- 143: recordChoice(s,choice)
- 150: recordContract(s,contract)

## [SeaFactionPolitics.js](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/SeaFactionPolitics.js)

Cabeçalho original:
```js
/* MAR DE SANGUE V101 — efeitos políticos por bandeira.
 * Bônus multiplicativos são aplicados uma única vez; não se acumulam com
 * viagens nem alteram os 15 níveis do estaleiro.
 */
const SEA_FACTION_POLITICS={
  commissions:Object.freeze({
    'faction-rescue':Object.freeze({faction:'sobreviventes',base:'rescue',
      title:'CORREDOR DE DEMÉTER',desc:'Escolte novos sobreviventes até o santuário. A comunidade sustenta quem retorna.'}),
    'faction-hunt':Object.freeze({faction:'corte',base:'hunt',
```

Declarações: SEA_FACTION_POLITICS.

Referências candidatas: SEA_FACTIONS, SEA_CONTRACTS, SEA_WEATHER.

- 14: allegiance(s)
- 15: commission(id,profile)
- 19: bounty(p,id)
- 27: shipStats(s)
- 31: treasure(s,raw)
- 35: healing(s,base)
- 39: curseAdded(s,points)
- 45: isNeutral(s,type,options=
- 49: markEnemy(s,e,options=
- 56: provoke(e)
- 62: neutralSail(s,e,dt)
- 84: desertion(s)
- 99: bonusAtSettlement(s)

## [SeaIslandRules.js](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/SeaIslandRules.js)

Cabeçalho original:
```js
/* O MAR DE SANGUE — regras porcentuais do Laboratório das Ilhas.
 * A ÚNICA fonte de números e textos é laboratorio-ilhas/catalog.json,
 * carregado no Phaser Boot; os contratos especiais continuam independentes.
 */
const SEA_ISLAND_RULES = {
    cacheKey:'mar-ilhas-v2',
    alignmentKeys:{FS:'sobreviventes',FC:'corte',FD:'culto'},
    statsKeys:{D:'cannonDamage',S:'maxSpeed',R:'radar',T:'turnSpeed'},
    titles:{G:'ouro',H:'casco',C:'maldição',D:'dano',S:'velocidade',
```

Declarações: SEA_ISLAND_RULES.

Referências candidatas: SEA_FACTION_POLITICS, SEA_WEATHER.

- 38: catalog(s) 
- 42: event(s,id) 
- 43: parse(formula) 
- 52: options(s,id,props=
- 65: preview(s,choice) 
- 132: price(s,choice) 
- 138: commit(s,choice) 

## [SeaImpulse.js](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/SeaImpulse.js)

Cabeçalho original:
```js
/* 3.8b — Arrancada naval; somente fórmulas determinísticas.
 * Cooldown inicia no acionamento: 10s no nível 0, tende a 2s.
 * Invulnerabilidade NÃO é concedida: abalroamentos continuam arriscados.
 */
const SEA_IMPULSE=Object.freeze({
    duration:.7,
    cooldown(level=0) {
        const n=Math.max(0,Math.min(999999,Number(level)||0));
        return 2+8*Math.exp(-.13*n);
```

Declarações: SEA_IMPULSE.

Referências candidatas: .

- 7: cooldown(level=0) 
- 11: ready(now,last,level=0) 
- 15: speedFactor(remaining) 
- 19: thrust(maxSpeed) 

## [SeaCannonChargeFx.js](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/SeaCannonChargeFx.js)

Cabeçalho original:
```js
/* 3.8a.5 — Faísca legível: RGBA válido + blend aditivo sem borrão.
 * Só apresentação: dois sprites persistentes, nenhum emissor de partículas
 * nem alteração na preparação, no recuo ou no orçamento de efeitos.
 */
const SEA_CHARGE_FX = Object.freeze({
    key: 'fx-cannon-charge',
    sides: Object.freeze(['port','starboard']),
    positions: Object.freeze({port:-55,starboard:55}),
    init(s) {
```

Declarações: SEA_CHARGE_FX.

Referências candidatas: SEA_GUNNERY.

- 9: init(s) 
- 25: clear(s) 
- 29: sync(s) 