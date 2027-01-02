# IA e escalonamento

Baseline e8e0f2154b7d4c0aa9f36fcf93a4243c43866405. HP escala por dificuldade, com fatores adicionais específicos; ataque cresce 16% por estágio adicional no sandbox e 9,5% na missão; velocidade limitada a +85%; recompensa base cresce 31% por dificuldade. Doutrinas e danos localizados excluem categorias especiais conforme guardas. 

[Fonte Game.js L991–1135](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/Game.js#L991-L1135)

```js
        const rank = this.currentDifficulty;
        // Sworn survivors draw the Court's attention; Court captains still
        // encounter independent pirates and can provoke friendly patrols.
        const pool = SEA_FACTION_POLITICS.allegiance(this)==='sobreviventes' ?
            ['patrulha','patrulha','corsario','ariete'] :
            ['patrulha','corsario','ariete'];
        if (rank >= 2) pool.push('fragata');
        if (rank >= 3) pool.push('bombardeiro','enguia');
        if (rank >= 4) pool.push('espectral','afogados');
        // A arquinau do culto não entra no sorteio comum: é um chefe único.
        if (rank >= 6) pool.push('galeao','coral');
        if (rank >= 7) pool.push('recife');
        if (rank >= 8) pool.push('caranguejo');
        if (rank >= 10) pool.push('tartaruga');
        return pool[(Math.floor(Math.random() * pool.length) + (seed % 2)) % pool.length];
    }
    findSandboxTentacleRebirthPosition(origin, radius) {
        // A próxima manifestação nasce longe do Kraken derrotado e do jogador.
        // Percorre o MAR INTEIRO: não reaparece instantaneamente na mesma batalha.
        for (let tries=0; tries<120; tries++) {
            const x=115+Math.random()*(this.W-230);
            const y=115+Math.random()*(this.H-230);
            if (Math.hypot(x-origin.x,y-origin.y)<1100) continue;
            if (Math.hypot(x-this.player.x,y-this.player.y)<850) continue;
            if (this.islands.some(isl=>Math.hypot(isl.x-x,isl.y-y)<isl.radius+radius+44)) continue;
            if (this.enemies.some(e=>!e.dead&&Math.hypot(e.x-x,e.y-y)<110)) continue;
            return {x,y};
        }
        return null; // Não sacrifica distância/segurança se o mapa estiver ocupado.
    }
    spawnEnemy(type = 'patrulha', spacing = 450, options = {}) {
        const f = SEA_FOES[type]; if (!f) return null;
        // Nenhum evento, onda ou contrato invoca o Kraken no sandbox diretamente.
        if (this.mode === 'sandbox' && type === 'kraken' && !options.fromTentacle) return null;
        if (this.mode === 'sandbox' && type === 'dagon' && !options.fromEye) return null;
        // O Senhor só aparece no seu encontro, jamais no sorteio de ondas.
        if (this.mode === 'sandbox' && type === 'dagon_senhor' && !options.fromWaveBoss) return null;
        if (this.mode === 'sandbox' && type === 'olho_dagon' &&
            (!options.fromDagon && (this.contractId || this.sandboxDagonTriggered ||
            this.enemies.some(e => !e.dead && e.sandboxDagonEye)))) return null;
        if (this.mode === 'sandbox' && type === 'tentaculo' &&
            (this.contractId || this.sandboxKrakenTriggered ||
            this.enemies.some(e => !e.dead && e.sandboxSentinel))) return null;
        // Prioridade ao chefe invocado; evita perder o gatilho com a fila cheia.
        if (this.enemies.filter(e => !e.dead).length >= 29 &&
            !options.fromTentacle && !options.fromEye && !options.fromDagon &&
            !options.fromWaveBoss) return null;
        const px = this.player?.x ?? this.W / 2, py = this.player?.y ?? this.H / 2;
        const rebirth = this.mode==='sandbox' && type==='tentaculo' && options.rebirthFrom;
        const spawnRandom=typeof options.random==='function'?options.random:Math.random;
        let pos = rebirth ? this.findSandboxTentacleRebirthPosition(options.rebirthFrom,f.radius) : null;
        const origin=options.origin||{x:px,y:py};
        for (let tries = 0; !rebirth && tries < 34; tries++) {
            const angle = spawnRandom() * 2 * Math.PI;
            const d = spacing + spawnRandom() * 260;
            const x = SEA_MATH.clamp(origin.x + Math.cos(angle) * d, 115, this.W - 115);
            const y = SEA_MATH.clamp(origin.y + Math.sin(angle) * d, 115, this.H - 115);
            if (Math.hypot(x - px, y - py) < 190) continue;
            if (this.islands.some(isl => Math.hypot(isl.x - x, isl.y - y) < isl.radius + f.radius + 44)) continue;
            if (this.enemies.some(e => !e.dead && Math.hypot(e.x - x, e.y - y) < (options.strictSpawn?e.radius+f.radius+24:110))) continue;
            if(options.strictSpawn&&Math.hypot(x-origin.x,y-origin.y)<spacing-1)continue;
            pos = { x, y }; break;
        }
        if (!pos && (rebirth||options.strictSpawn)) return null; // Nova tentativa segura na próxima atualização.
        if (!pos) pos = this.findWaterSpot(this.W / 2, this.H / 2, f.radius + 40);
        const scaleDifficulty = 1 + Math.max(0, this.currentDifficulty - 1) * (this.mode === 'sandbox' ? .24 : .12);
        const elite = ['almirante','nauabissal','kraken','dagon','dagon_senhor','cultista'].includes(type);
        // +400% PV exclusivamente para os seis chefes da definição elite.
        const maxhp = Math.round(f.hp * scaleDifficulty *
            (elite ? SEA_WORLD_SCALE.bossHP : 1)), id = ++this.foeSerial;
        let tex = ({ ariete:'foe-ram', corsario:'foe-corsair', bombardeiro:'foe-bombard',
            espectral:'foe-spectral', fragata:'foe-galleon', galeao:'foe-galleon',
            almirante:'foe-admiral', cultista:'foe-cult', nauabissal:'foe-dreadnought',
            enguia:'eel-swim', afogados:'drowned-animated', coral:'coral-animated', recife:'reef-devourer-animated',
            caranguejo:'foe-shell', tartaruga:'foe-turtle', tentaculo:'tentacle-animated', kraken:'kraken-animated', dagon:'dagon-animated', dagon_senhor:'dagon-lord-animated', olho_dagon:'dagon-eye-animated' })[type] || 'foe-sloop';
        // v1.5.1 — physical and visual scales both doubled from v1.3.
        // Render height is tied to the encounter collision radius, independent of sprite source dimensions.
        const v15Visuals = { patrulha:'v15-sloop', corsario:'v15-blood', ariete:'v15-ram',
            fragata:'v15-royal', bombardeiro:'v15-chapel', espectral:'v15-spectral',
            galeao:'v15-flagship', almirante:'v15-admiral', cultista:'v15-blood',
            nauabissal:'v15-merchant', tentaculo:'tentacle-animated', kraken:'kraken-animated', dagon:'dagon-animated',
            afogados:'drowned-animated', coral:'coral-animated', recife:'reef-devourer-animated' };
        if (type === 'cultista' && this.textures.exists('cult-barge-animated'))
            tex = 'cult-barge-animated';
        else if (type !== 'cultista' && v15Visuals[type] && this.textures.exists(v15Visuals[type]))
            tex = v15Visuals[type];
        // Spritesheet source height is ONE frame; four frames are side by side.
        const animated682 = (type==='dagon' && tex==='dagon-animated') ||
            (type==='dagon_senhor' && tex==='dagon-lord-animated') ||
            (type==='kraken' && tex==='kraken-animated');
        const sourceH = type==='olho_dagon' && tex==='dagon-eye-animated' ? 559 :
            type==='afogados' && tex==='drowned-animated' ? 646 :
            type==='caranguejo' && tex==='foe-shell' ? 646 :
            type==='tartaruga' && tex==='foe-turtle' ? 682 :
            type==='coral' && tex==='coral-animated' ? 644 :
            type==='recife' && tex==='reef-devourer-animated' ? 724 :
            type==='tentaculo' && tex==='tentacle-animated' ? 724 :
            animated682 ? 682 : (this.textures.get(tex).getSourceImage().height || 160);
        const supernatural = ['enguia','afogados','coral','recife','caranguejo','tartaruga','tentaculo','kraken','dagon','dagon_senhor','olho_dagon'].includes(type);
        const heightFactor = supernatural ? (elite ? 2.12 : 2.02) : ['foe-galleon','foe-admiral'].includes(tex) ? 2.35 : tex === 'foe-ram' ? 2.15 : 2.45;
        const initialMonsterFrame=(type==='dagon'||type==='dagon_senhor'||type==='coral'||type==='recife'||type==='afogados'||type==='kraken'||type==='tentaculo'||type==='olho_dagon'||type==='caranguejo'||type==='tartaruga'||(type==='cultista'&&tex==='cult-barge-animated'))?0:undefined;
        const ship = this.add.image(pos.x, pos.y, tex,
            type==='enguia'?0:initialMonsterFrame)
            .setScale((f.radius * 2.25) / sourceH).setDepth(15);
        const enemy = { id, type, ship, x: pos.x, y: pos.y, hp: maxhp, maxhp,
            cooldown:typeof options.random==='function'?
                450+Math.floor(spawnRandom()*801):Phaser.Math.Between(450,1250),
            heading:spawnRandom()*6.28,
            speed: f.speed * (1 + Math.min(.85, this.currentDifficulty * .014)),
            atk: f.atk * (1 + Math.max(0, this.currentDifficulty - 1) * (this.mode === 'sandbox' ? .16 : .095)),
            reward: Math.round(f.reward * (1 + this.currentDifficulty * .31)),
            vx: 0, vy: 0, radius: f.radius, mass: f.mass,
            lastRockContact: -1000, lastRamming: -1000, specialPhase: 0, dead: false,
            maxRange: f.range, cooldownBase: f.cooldown, pattern: f.pattern, elite, boss: elite, bar: null };
        if (type === 'cultista') {
            enemy.ritualReadyAt = this.elapsed + 7;
            enemy.cultReinforced = false;
            enemy.cultFrame = 0;
        }
        enemy.sandboxSentinel = this.mode==='sandbox' && type==='tentaculo';
        enemy.sandboxDagonEye = this.mode==='sandbox' && type==='olho_dagon' && !options.fromDagon;
        if(type==='olho_dagon') {enemy.eyeBornAt=this.elapsed;enemy.eyeHidden=true;enemy.eyeFrame=0;}
        enemy.spriteScale = ship.scaleX;
        enemy.visualPhase = id * 1.39;
        enemy.isMonster = supernatural;
        enemy.localDamage=!supernatural&&!elite&&typeof SEA_GUNNERY!=='undefined'?
            SEA_GUNNERY.newLocalDamage?.(this.contractId,options)||null:null;
        enemy.crewState=this.mode==='sandbox'&&!this.contractId&&enemy.localDamage?'fighting':null;
        enemy.navalRole=!supernatural&&!elite&&typeof SEA_GUNNERY!=='undefined'?
            SEA_GUNNERY.navalRole?.(type,this.contractId,options)||null:null;
        if(enemy.navalRole)enemy.reward=Math.round(enemy.reward*enemy.navalRole.reward);
        // Só navios explicitamente criados com esta opção podem ser capturados.
        enemy.capturable = options.capturable===true&&!supernatural&&!elite&&
            ['patrulha','corsario','fragata','galeao','bombardeiro'].includes(type);
        enemy.boardingDisabled = false;
        enemy.captured = false;
        enemy.chargeMs=0;enemy.chargeStage=0;
        enemy.threatCharging=false;
        enemy.lastCounterbatteryAt=-Infinity;
        enemy.counterbatteryNoticeUntil=0;
        enemy.wake = this.add.image(pos.x,pos.y,supernatural ? 'fx-violet-0' : 'fx-foam-0')
            .setDepth(13).setAlpha(0).setScale(supernatural ? 2.2 : 1.35);
        enemy.flashUntil = 0;
        enemy.lastHitVisualTime = -1000;
        enemy.nextDamageSmokeAt = 0;
```
[Fonte Game.js L2132–2275](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/Game.js#L2132-L2275)

```js
    updateEnemies(dt) {
        for (const e of this.enemies) {
            // Reset the presentation flag before neutral, disabled or evasion branches.
            e.threatCharging=false;
            if (e.dead) continue;
            if(SEA_BOARDING.updateDisabled(this,e,dt))continue;
            if((e.huntTarget||e.ct001Transport||e.ct001Escort||e.ct001Pursuer||e.ct001Ambush)&&SEA_CONTRACTS.evade(this,e,dt))continue;
            // An allied Court patrol wanders peacefully unless provoked.
            if(SEA_FACTION_POLITICS.neutralSail(this,e,dt))continue;
            const distance = Math.max(.01, Phaser.Math.Distance.Between(e.x, e.y, this.player.x, this.player.y));
            const aim = Math.atan2(this.player.x - e.x, -(this.player.y - e.y));
            const sideAngle = Phaser.Math.Angle.Wrap(aim - e.heading);
            const aggressive = e.isMonster || ['ram','chase','tentacle'].includes(e.pattern);
            const tentacleRoaming = e.sandboxSentinel && distance > 410;
            const eyeRoaming = e.sandboxDagonEye && distance > 430;
            const kiting = !e.isMonster && e.pattern === 'sniper' && distance < e.maxRange * .52;
            let desired;
            if (aggressive) desired = aim;
            else {
                const sign = Math.sin(sideAngle) >= 0 ? 1 : -1;
                desired = aim - sign * Math.PI * .5;
                if (e.pattern === 'flank') desired += .27;
                if (e.pattern === 'boss' || e.pattern === 'abyss') desired += .14;
            }
            if (kiting) desired = aim + Math.PI;
            if (tentacleRoaming || eyeRoaming) desired = e.heading + Math.sin(this.elapsed*.65+e.visualPhase)*.035;
            if (distance < (e.isMonster?1400:850)) {
                let throttle = (tentacleRoaming || eyeRoaming) ? .55 : aggressive ? 1 : distance > e.maxRange * .75 ? .8 : distance < 135 ? .38 : .57;
                if(e.navalRole){
                    const order=SEA_GUNNERY.navalOrder(e,distance,aim,this.playerVelocity,desired,throttle);
                    desired=order.desired;throttle=order.throttle;
                }
                if(e.crewState==='retreating'){desired=aim+Math.PI;throttle=1;}
                const diff = Phaser.Math.Angle.Wrap(desired - e.heading);
                const turnCap=1.75*dt*(e.localDamage?.rudderBroken?.8:1);
                e.heading += SEA_MATH.clamp(diff, -turnCap, turnCap);
                const thrust=e.isMonster?260:180;
                e.vx += Math.sin(e.heading) * thrust * throttle * dt;
                e.vy -= Math.cos(e.heading) * thrust * throttle * dt;
                e.cooldown -= dt * 1000;
                if (e.type === 'dagon_senhor') {
                    // A manifestação se intensifica em duas fases; nunca invoca o Arauto.
                    const life=e.hp/e.maxhp;
                    if(life<=.70 && e.specialPhase===0){
                        e.specialPhase=1;
                        this.announce('DAGON · OS OLHOS DA FOSSA SE ABREM!');
                        this.spawnDagonLordEyes(2);
                    }else if(life<=.35 && e.specialPhase===1){
                        e.specialPhase=2;
                        e.cooldownBase*=.78;
                        this.announce('DAGON · A FOSSA RECLAMA MAIS SANGUE!');
                        this.spawnDagonLordEyes(2);
                    }
                }
                if (e.type === 'cultista') {
                    if (!e.cultReinforced && e.hp / e.maxhp < .48) {
                        e.cultReinforced = true;
                        e.cooldownBase = Math.max(850, e.cooldownBase * .82);
                        this.announce('DAEGON · A ARQUINAU CONVOCA SEUS DEVOTOS!');
                        this.spawnEnemy('corsario', 570);
                        this.spawnEnemy('afogados', 650);
                    }
                    if (distance < 590 && this.elapsed >= e.ritualReadyAt) {
                        e.ritualReadyAt = this.elapsed + 13;
                        this.cultBargeRitual(e);
                    }
                }
                if(e.isMonster){
                    // Criaturas investem e chocam-se contra o casco; nenhuma
                    // arma de projéteis pode ser emitida por este ramo.
                    e.chargeMs=0;
                    if(e.type==='dagon_senhor'){
                        if(distance<e.maxRange && e.cooldown<=0){
                            this.dagonLordRift(e);
                            e.cooldown=e.cooldownBase*(.9+Math.random()*.3);
                        }
                    }else if(e.type==='olho_dagon') {
                        if(!e.eyeHidden && distance<e.maxRange && e.cooldown<=0){
                            this.dagonEyeFire(e,distance);
                            e.cooldown=e.cooldownBase*(.85+Math.random()*.3);
                        }
                    }else if(distance<e.radius+this.hullRadius+105&&e.cooldown<=0){
                        if(e.type==='kraken')this.tentacleAttack(e);
                        else if(e.type==='tentaculo')this.tentacleStrike(e);
                        else this.monsterLunge(e,distance);
                        e.cooldown=e.cooldownBase*(.85+Math.random()*.35);
                    }
                }else if(e.crewState!=='retreating'&&e.pattern!=='ram'&&distance<e.maxRange){
                    const duration=SEA_GUNNERY.chargeMs(Math.max(0,
                        (this.currentDifficulty-1)*.5));
                    e.chargeMs=Math.min(duration,(e.chargeMs||0)+dt*1000);
                    e.threatCharging=true;
                    const stage=Math.floor(e.chargeMs/duration*4);
                    if(stage!==e.chargeStage){
                        e.chargeStage=stage;
                        // A mensagem de contrabateria permanece legivel
                        // mesmo se a proxima preparacao ja tiver comecado.
                        if(!e.counterbatteryNoticeUntil ||
                           (this.time?.now??0)>=e.counterbatteryNoticeUntil)
                            e.label?.setText(SEA_FOES[e.type].name+
                                (stage>0?' · '+Math.min(100,stage*25)+'%':e.navalRole?' · '+e.navalRole.label:''));
                    }
                    if(e.chargeMs>=duration&&e.cooldown<=0){
                        this.enemyFire(e,distance);
                        e.chargeMs=0;e.chargeStage=0;e.threatCharging=false;
                        e.label?.setText(SEA_FOES[e.type].name+(e.navalRole?' · '+e.navalRole.label:''));
                        e.cooldown=e.cooldownBase*(1-Math.min(.44,.016*this.currentDifficulty))*
                            (.85+Math.random()*.35);
                    }
                }else{
                    if(e.chargeStage)e.label?.setText(SEA_FOES[e.type].name+(e.navalRole?' · '+e.navalRole.label:''));
                    e.chargeMs=0;e.chargeStage=0;
                }
            } else {
                e.chargeMs=0;e.chargeStage=0;
                e.heading += Math.sin(this.elapsed + e.id) * dt * .2;
                e.vx += Math.sin(e.heading) * 95 * dt;
                e.vy -= Math.cos(e.heading) * 95 * dt;
            }
            // Restaura a etiqueta normal sem deixar avisos presos
            // quando o alvo sai do alcance ou interrompe seu ataque.
            if(e.counterbatteryNoticeUntil &&
               (this.time?.now??0)>=e.counterbatteryNoticeUntil){
                e.counterbatteryNoticeUntil=0;
                const stage=e.chargeStage||0;
                e.label?.setText(SEA_FOES[e.type].name+
                    (stage>0?' · '+Math.min(100,stage*25)+'%':e.navalRole?' · '+e.navalRole.label:''));
            }
            SEA_WEATHER.enemyCurrent(this, e, dt);
            const drag = Math.exp(-1.25 * dt);
            e.vx *= drag; e.vy *= drag;
            const speed = Math.hypot(e.vx, e.vy);
            const cap=e.isMonster?e.speed*1.35:e.speed*(e.localDamage?.rudderBroken?.70:1);
            if (speed > cap) { e.vx *= cap / speed; e.vy *= cap / speed; }
            e.x += e.vx * dt; e.y += e.vy * dt;
            this.collideWorldBounds(e);
            for (const island of this.islands) {
                this.collideRock(e, island, false);
                if (e.dead) break;
            }
        }
    }
    cultBargeRitual(e) {
        // A nau cultista marca um ponto fixo no mar. O jogador tem quase
```
[Fonte SeaGunnery.js L10–46](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/SeaGunnery.js#L10-L46)

```js
  },
  // Normal fleet doctrine; scripted contracts and special creatures are excluded.
  navalRole(type,contractId,options={}){
    if(contractId||options.capturable||options.forcedHostile||options.huntTarget)return null;
    return ({corsario:{id:'intercept',label:'INTERCEPTADOR',reward:1.15},
      bombardeiro:{id:'standoff',label:'LONGO ALCANCE',reward:1.20},
      galeao:{id:'brace',label:'BATERIA PESADA',reward:1.25},
      ariete:{id:'charge',label:'INVESTIDA',reward:1.20}})[type]||null;
  },
  navalOrder(e,distance,aim,playerVelocity,desired,throttle){
    const id=e?.navalRole?.id;
    if(!id||!Number.isFinite(distance)||!Number.isFinite(aim))return {desired,throttle};
    if(id==='intercept'){
      // Lead the moving hull, capped to avoid chasing an imaginary distant point.
      const vx=Number(playerVelocity?.x)||0,vy=Number(playerVelocity?.y)||0;
      const lead=Math.min(.85,distance/Math.max(1,e.speed||150)*.35);
      let dx=vx*lead,dy=vy*lead;
      const magnitude=Math.hypot(dx,dy),cap=distance*.4;
      if(magnitude>cap){dx*=cap/magnitude;dy*=cap/magnitude;}
      desired=Math.atan2(Math.sin(aim)*distance+dx,Math.cos(aim)*distance-dy);
    }else if(id==='standoff'){
      const ratio=distance/Math.max(1,e.maxRange||670);
      if(ratio<.68){desired=aim+Math.PI;throttle=1;}
      else if(ratio>.85){desired=aim;throttle=.9;}
      else{throttle=.35;}
    }else if(id==='brace'){
      if(e.chargeMs>0&&distance<e.maxRange)throttle=Math.min(throttle,.28);
    }else if(id==='charge'){
      const delta=aim-e.heading;
      if(Math.cos(delta)>.85&&distance<400)throttle*=1.28;
    }
    return {desired,throttle};
  },
  newLocalDamage(contractId,options={}){
    return contractId||options.capturable||options.forcedHostile||options.huntTarget?null:
      {stern:0,battery:0,rudderBroken:false,batteryBroken:false};
  },
```
[Fonte SeaGunnery.js L293–380](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/SeaGunnery.js#L293-L380)

```js
  // Crew morale is derived from hull condition and existing system damage.
  crewMorale(e){
    if(!Number.isFinite(e?.hp)||!Number.isFinite(e?.maxhp)||e.maxhp<=0)return 100;
    return Math.max(0,Math.min(100,100*e.hp/e.maxhp-
      (e.localDamage?.rudderBroken?15:0)-(e.localDamage?.batteryBroken?15:0)));
  },
  updateMorale(s,e){
    if(!e?.crewState||e.dead||e.captured||e.neutral||e.provoked||e.boss||e.isMonster||
       e.capturable||!(e.hp>0)||s.ended||s.sinking)return null;
    const morale=this.crewMorale(e);
    if(morale<=20){
      e.crewState='surrendered';e.capturable=true;e.boardingDisabled=true;
      e.vx*=.25;e.vy*=.25;e.chargeMs=0;e.chargeStage=0;e.threatCharging=false;
      e.cooldown=Infinity;e.counterbatteryNoticeUntil=0;
      e.label?.setText('BANDEIRA BRANCA · ABORDÁVEL');e.label?.setColor?.('#d8ebc0');
      s.announce?.('RENDIÇÃO · APROXIME-SE DEVAGAR PARA ACEITAR');
      return 'surrendered';
    }
    if(morale<=45&&e.crewState==='fighting'){
      e.crewState='retreating';e.chargeMs=0;e.chargeStage=0;e.threatCharging=false;
      e.counterbatteryNoticeUntil=0;
      e.label?.setText('TRIPULAÇÃO EM RETIRADA');
      s.announce?.('MORAL ABALADA · INIMIGO EM RETIRADA');
      return 'retreating';
    }
    return null;
  },
  // First contact with the existing circular collision boundary, in hull-local
  // coordinates. Uses physical heading, never the artwork orientation.
  hitZone(e,p){
    if(![e?.x,e?.y,e?.heading,e?.radius,p?.px,p?.py,p?.x,p?.y].every(Number.isFinite)||e.radius<=0)return null;
    const x=p.px-e.x,y=p.py-e.y,dx=p.x-p.px,dy=p.y-p.py;
    const a=dx*dx+dy*dy,r=e.radius+4,c=x*x+y*y-r*r;
    if(a<=1e-9)return null;
    const b=x*dx+y*dy,disc=b*b-a*c;
    if(c>0&&disc<0)return null;
    const t=c<=0?0:(-b-Math.sqrt(disc))/a;
    if(t<0||t>1)return null;
    const hx=x+t*dx,hy=y+t*dy,m=Math.hypot(hx,hy);
    if(m<r*.15)return null;
    const longitudinal=(hx*Math.sin(e.heading)-hy*Math.cos(e.heading))/m;
    return longitudinal<-.55?'stern':longitudinal>.55?'bow':'battery';
  },
  recordLocalHit(e,p){
    const d=e?.localDamage;
    if(!d||e.dead||e.captured||e.boardingDisabled||e.neutral||e.provoked||e.isMonster||e.boss||
       !(e.hp>0)||!Number.isFinite(e.maxhp)||e.maxhp<=0||!Number.isFinite(p?.damage)||p.damage<=0)return null;
    const zone=this.hitZone(e,p);
    if(!zone||zone==='bow'||(zone==='battery'&&e.pattern==='ram'))return null;
    const flag=zone==='stern'?'rudderBroken':'batteryBroken';
    if(d[flag])return null;
    const threshold=e.maxhp*.2;
    d[zone]=Math.min(threshold,d[zone]+p.damage);
    if(d[zone]<threshold)return null;
    d[flag]=true;
    return zone==='stern'?'LEME AVARIADO':'BATERIA AVARIADA';
  },
  // Actual absolute velocity (not just the longitudinal HUD speed).
  // Same threshold for the salvo preview, live volley and salvage attraction.
  steady(s) {
    const v=s?.playerVelocity,cap=s?.shipStats?.maxSpeed;
    return !!v&&Number.isFinite(v.x)&&Number.isFinite(v.y)&&
      Number.isFinite(cap)&&cap>0&&!(s.impulseRemaining>0)&&Math.hypot(v.x,v.y)<=cap*.25;
  },
  // Armar canhões exige reduzir velas e firmar os pés no convés.
  // Uma bateria a preparar: 60% da velocidade máxima; duas: 45%.
  brace(speedSides=0) {
    const sides=Math.max(0,Math.min(2,Math.floor(Number(speedSides)||0)));
    return sides===0
      ? {speed:1,thrust:1,drag:0}
      : sides===1
        ? {speed:.60,thrust:.55,drag:.9}
        : {speed:.45,thrust:.38,drag:1.25};
  },
  recoil(damage=0,balls=1,braces=0,mass=1) {
    // 3.8a.0 gave ~11 speed units to a basic ship: imperceptible
    // because the lateral drag removes most of it in a few frames.
    // A basic battery now transfers ~65 units of lateral velocity.
    const power=Math.min(205,(16+Math.max(0,Number(damage)||0)*.38)*
      Math.sqrt(Math.max(1,Number(balls)||1))*3.2);
    return power*Math.exp(-Math.max(0,Number(braces)||0)/11)/
      Math.sqrt(Math.max(.7,Number(mass)||1));
  },
  // Contrabateria: tiros certeiros desorganizam a salva de navios comuns.
  // A janela comeca em 60% da preparacao e cada casco so pode sofrer
  // uma interrupcao a cada cinco segundos, sem bloqueio permanente.
  // Chefes, monstros e arietes conservam suas regras proprias.
  counterbatteryReady(enemy, now, requiredMs) {
```
