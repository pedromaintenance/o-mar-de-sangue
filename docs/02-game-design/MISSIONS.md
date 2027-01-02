# Missões e bestiário base
Baseline e8e0f2154b7d4c0aa9f36fcf93a4243c43866405. [Game.js L140–195](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/Game.js#L140-L195).

Objetivo: múltiplos de 5 são chefes; demais estágio mod 4: 1 abates, 2 carga, 3 sobrevivência, 0 caça. Alvos: abates 3+ceil(0,75 estágio), chefe 1; ouro 70+28 estágio; sobrevivência 50+3 estágio segundos; caça 1+floor(estágio/9). Chefes: ciclo almirante, kraken, dagon, nauabissal; exceções Dagon Senhor a partir de 40 a cada 100 e Devoradora quando estágio mod 50=25. 

## Catálogo base (não escalado)
```js
    patrulha: { name: 'Patrulha da Corte', tint: 0xa47d8d, hp: 60, speed: 100, atk: 10, reward: 22, radius: 58, mass: 1, range: 430, cooldown: 1900, pattern: 'broadside' },
    corsario: { name: 'Corsário de Sangue', tint: 0xcc746b, hp: 68, speed: 150, atk: 11, reward: 29, radius: 54, mass: .95, range: 330, cooldown: 1150, pattern: 'chase' },
    ariete: { name: 'Aríete do Abismo', tint: 0xe1a765, hp: 125, speed: 160, atk: 9, reward: 41, radius: 78, mass: 1.85, range: 125, cooldown: 5000, pattern: 'ram' },
    fragata: { name: 'Fragata Sombria', tint: 0x9177bc, hp: 135, speed: 108, atk: 18, reward: 49, radius: 70, mass: 1.55, range: 510, cooldown: 1750, pattern: 'broadside' },
    bombardeiro: { name: 'Bombardeiro Élfico', tint: 0xb8b1a7, hp: 90, speed: 82, atk: 23, reward: 57, radius: 64, mass: 1.1, range: 670, cooldown: 2450, pattern: 'sniper' },
    espectral: { name: 'Nau Espectral', tint: 0x7fd0c2, hp: 115, speed: 133, atk: 20, reward: 62, radius: 62, mass: 1.05, range: 490, cooldown: 1400, pattern: 'flank' },
    galeao: { name: 'Galeão Uln-Shayr', tint: 0xefb9b8, hp: 205, speed: 89, atk: 27, reward: 95, radius: 86, mass: 2.5, range: 550, cooldown: 1700, pattern: 'broadside' },
    almirante: { name: 'Almirante das Sombras', tint: 0xffc970, hp: 390, speed: 117, atk: 36, reward: 170, radius: 102, mass: 3.4, range: 670, cooldown: 1150, pattern: 'boss' },
    cultista: { name: 'A Devoradora de Juramentos', hp: 720, speed: 90, atk: 40, reward: 440, radius: 120, mass: 5.6, range: 630, cooldown: 1450, pattern: 'boss' },
    nauabissal: { name: 'Fortaleza Abissal', hp: 470, speed: 74, atk: 43, reward: 210, radius: 118, mass: 4.2, range: 590, cooldown: 1280, pattern: 'boss' },
    enguia: { name: 'Enguia das Profundezas', hp: 77, speed: 183, atk: 16, reward: 39, radius: 52, mass: .78, range: 168, cooldown: 2500, pattern: 'chase' },
    afogados: { name: 'Cortejo dos Afogados', hp: 100, speed: 125, atk: 18, reward: 53, radius: 60, mass: .91, range: 335, cooldown: 1900, pattern: 'flank' },
    coral: { name: 'Horror de Coral', hp: 143, speed: 64, atk: 22, reward: 62, radius: 76, mass: 1.65, range: 480, cooldown: 2250, pattern: 'sniper' },
    recife: { name: 'Recife Devorador', hp: 198, speed: 72, atk: 27, reward: 90, radius: 89, mass: 2.45, range: 145, cooldown: 3100, pattern: 'ram' },
    caranguejo: { name: 'Guardião Caranguejo', hp: 196, speed: 92, atk: 22, reward: 75, radius: 84, mass: 2.8, range: 145, cooldown: 5000, pattern: 'ram' },
    tartaruga: { name: 'Templo-Tartaruga', hp: 268, speed: 58, atk: 28, reward: 109, radius: 102, mass: 3.6, range: 445, cooldown: 2400, pattern: 'broadside' },
    tentaculo: { name: 'Tentáculo Errante', hp: 145, speed: 95, atk: 20, reward: 64, radius: 73, mass: 2.2, range: 185, cooldown: 3250, pattern: 'tentacle' },
    kraken: { name: 'KRAKEN — O Abismo Desperta', hp: 690, speed: 61, atk: 53, reward: 380, radius: 166, mass: 7.5, range: 380, cooldown: 2750, pattern: 'tentacle' },
    olho_dagon: { name: 'Olho de Dagon', hp: 138, speed: 83, atk: 18, reward: 75, radius: 74, mass: 1.8, range: 590, cooldown: 2300, pattern: 'eye' },
    dagon: { name: 'Arauto de Dagon', hp: 860, speed: 78, atk: 56, reward: 510, radius: 176, mass: 8.7, range: 590, cooldown: 2150, pattern: 'abyss' },
    dagon_senhor: { name: 'Dagon · Senhor das Profundezas', hp: 1800, speed: 48, atk: 82, reward: 1200, radius: 245, mass: 14, range: 660, cooldown: 2450, pattern: 'abyss' }
};

```

## Condições de avanço (implementação de referência)
```js
    progressBattle(dt) {
        if (this.ended) return;
        this.waveClock += dt;
        if (this.contract?.id==='ct001') {
            // O laboratório tem escoltas roteirizadas; nada de ondas aleatórias.
        } else if (this.contract) {
            // One-off contract sortie: regular enemies remain dangerous, but
            // endless waves must not overtake a two-stop rescue objective.
            const alive=this.enemies.reduce((n,e)=>n+(!e.dead?1:0),0);
            if(alive<3&&this.elapsed>this.nextSpawnTime){
                this.spawnEnemy(this.chooseFoe(),460);
                this.nextSpawnTime=this.elapsed+7;
            }
        } else if (this.mode === 'sandbox') {
            // Ciclos independentes: tentáculo/Kraken e olho/Dagon.
            if(!this.sandboxDagonTriggered && !this.enemies.some(e=>!e.dead&&e.type==='dagon_senhor') &&
                this.elapsed>=this.nextDagonEyeSpawnAt &&
                !this.enemies.some(e=>e.sandboxDagonEye&&!e.dead)){
                const eye=this.spawnEnemy('olho_dagon',1150);
                this.nextDagonEyeSpawnAt=this.elapsed+(eye?15:3);
            }
            // Ciclo sandbox: tentáculo solitário -> Kraken -> novo tentáculo distante.
            if (!this.sandboxKrakenTriggered && !this.enemies.some(e=>!e.dead&&e.type==='dagon_senhor') &&
                this.elapsed >= this.nextTentacleSpawnAt &&
                !this.enemies.some(e => e.sandboxSentinel && !e.dead)) {
                const origin = this.sandboxTentacleRebirthFrom;
                const next = this.spawnEnemy('tentaculo', 980, origin ? {rebirthFrom:origin} : {});
                if (next) {
                    this.sandboxTentacleRebirthFrom = null;
                    this.nextTentacleSpawnAt = this.elapsed + 14;
                    if (origin) this.announce('UM TENTÁCULO SOLITÁRIO EMERGIU EM OUTRAS ÁGUAS');
                } else {
                    this.nextTentacleSpawnAt = this.elapsed + 2;
                }
            }
            if (this.waveClock > 52) {
                this.waveClock -= 52; this.wave++; this.currentDifficulty = this.wave;
                this.shipHP = Math.min(this.maxShipHP, this.shipHP + Math.max(8, this.maxShipHP * .10));
                this.announce(`ONDA ${this.wave} · AS SOMBRAS SE FORTALECEM`);
                // A estreia no sandbox é garantida na onda 3, com encontros aleatórios depois.
                if (this.wave === 3) this.spawnEnemy('recife', 610);
                if (this.wave % 5 === 0) {
                    // A cada 60 ondas, a 20ª reserva um encontro próprio do Senhor.
                    // Se Kraken/Arauto estiverem ativos, o encontro aguarda.
                    if(this.wave % 60 === 20) this.pendingDagonLord=true;
                    else {
                    const bosses=['almirante','nauabissal'];
                    // Cultista é o chefe das ondas 15, 45, 75...;
                    // não substitui o ciclo de invocação do Kraken ou Dagon.
                    const selected=this.wave % 30 === 15 ? 'cultista' :
                        bosses[(this.wave / 5 - 1) % bosses.length];
                    this.spawnEnemy(selected, 530);
                    this.announce(`ONDA ${this.wave} · ${SEA_FOES[selected].name}`);
                    }
                }
                for (let j = 0; j < Math.min(9, 2 + Math.floor(this.wave / 2)); j++) this.spawnEnemy(this.chooseFoe(j), 490 + j * 50);
                this.dropTreasure(this.player.x + 150, this.player.y + 150, false, 20 + this.wave * 17);
            }
            if(this.pendingDagonLord && !this.sandboxKrakenTriggered && !this.sandboxDagonTriggered &&
                !this.enemies.some(e=>!e.dead && e.type==='dagon_senhor')){
                const lord=this.spawnEnemy('dagon_senhor',860,{fromWaveBoss:true});
                if(lord){
                    this.pendingDagonLord=false;
                    this.announce('A FOSSA SE ABRIU · DAGON, SENHOR DAS PROFUNDEZAS!');
                }
            }
            const alive = this.enemies.reduce((n, e) => n + (!e.dead ? 1 : 0), 0);
            if (alive < Math.min(11, 4 + this.wave * .35) && this.elapsed > this.nextSpawnTime) {
                this.spawnEnemy(this.chooseFoe(), 460); this.nextSpawnTime = this.elapsed + 4;
            }
        } else {
            // Missões escalam em dificuldade e alternam objetivos reais.
            if (this.objective === 'boss' &&
                (this.missionBoss==='dagon_senhor' ? this.missionBossDefeated : (this.bossKills || 0)>=1))
                return this.finish(true);
            if (this.objective === 'kill' && this.kills >= this.targetKills) return this.finish(true);
            if (this.objective === 'hunt' && this.huntKills >= this.huntTarget) return this.finish(true);
            if (this.objective === 'cargo' && this.gold >= this.targetGold) return this.finish(true);
            if (this.objective === 'survive' && this.waveClock >= this.survivalTime) return this.finish(true);
            let alive = this.enemies.reduce((n, e) => n + (!e.dead ? 1 : 0), 0);
            if (alive < 5 && this.elapsed > this.nextSpawnTime) {
                this.spawnEnemy(this.objective === 'hunt' && (this.huntKills || 0) < this.huntTarget ? 'fragata' : this.chooseFoe(), 440);
                this.nextSpawnTime = this.elapsed + 3;
            }
        }
        // Limpeza de objetos antigos — necessária para o modo infinito.
        if ((this.elapsed | 0) % 10 === 0 && this.enemies.length > 75) this.enemies = this.enemies.filter(e => !e.dead);
        if ((this.elapsed | 0) % 15 === 0 && this.treasures.length > 120) this.treasures = this.treasures.filter(t => !t.taken);
    }
    objectiveText() {
```

Escalonamento e IA descritos em [ENEMIES_AI](ENEMIES_AI.md); validação dinâmica pendente.
