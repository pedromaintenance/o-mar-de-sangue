# Combate naval

Baseline e8e0f2154b7d4c0aa9f36fcf93a4243c43866405. Preparação e intervalo de recarga são mecanismos distintos. Preparação = 2000 exp(-0,105 n) ms; dano inclui moral e salva firme. Abordagem não equivale a abate. Os trechos abaixo preservam a implementação para auditoria.

[Fonte SeaGunnery.js L4–42](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/SeaGunnery.js#L4-L42)

```js
const SEA_GUNNERY = Object.freeze({
  chargeMs(level=0) {
    const n=Math.max(0,Math.min(999999,Number(level)||0));
    // 2 segundos no nivel 0; decai exponencialmente e tende a zero.
    // O intervalo de recarga existente ainda limita salvas consecutivas.
    return 2000*Math.exp(-.105*n);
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
```
[Fonte Game.js L1420–1505](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/Game.js#L1420-L1505)

```js
        if(!this.cannonCharge||!this.keys||!this.shipStats)return;
        if(this.impulseRemaining>0){
            this.resetCannonCharge();
            this.cannonNeedsRelease.port=true;this.cannonNeedsRelease.starboard=true;
            return;
        }
        const pressed={
            port:!!(this.keys.Q.isDown||this.keys.SPACE.isDown||pad?.port||
                [...(this.cannonPointers?.values()||[])].includes('port')),
            starboard:!!(this.keys.E.isDown||this.keys.SPACE.isDown||pad?.starboard||
                [...(this.cannonPointers?.values()||[])].includes('starboard'))
        };
        const required=SEA_GUNNERY.chargeMs(this.profile?.levels?.cadencia||0);
        for(const side of ['port','starboard']){
            if(!pressed[side]){
                // Apenas a soltura completa de TODAS as fontes daquele bordo
                // rearma a bateria (teclado + gamepad + múltiplos dedos).
                this.cannonCharge[side]=0;
                this.cannonNeedsRelease[side]=false;
                continue;
            }
            if(this.cannonNeedsRelease[side])continue;
            this.cannonCharge[side]=Math.min(required,this.cannonCharge[side]+
                Math.max(0,Math.min(dt,.05))*1000);
            const last=this[side==='port'?'lastPortShot':'lastStarboardShot'];
            if(SEA_GUNNERY.ready(this.cannonCharge[side],required,this.time.now,
                    last,this.shipStats.reload)&&this.fire(side)){
                this.cannonCharge[side]=0;
                this.cannonNeedsRelease[side]=true;
            }
        }
        // Only genuinely charging batteries slow the ship: holding after
        // the single shot cannot apply a fresh penalty or auto-reload.
        this.cannonBracing=Number(this.cannonCharge.port>0)+
            Number(this.cannonCharge.starboard>0);
        if(typeof SEA_CHARGE_FX!=='undefined')SEA_CHARGE_FX.sync(this);
    }
    // Rumo/colisão continuam físicos; o atlas tem proa para baixo e só a rotação visual é compensada.
    // Bombordo = esquerda do capitão, estibordo = direita.
    fire(side = 'both') {
        if (!this.player || this.ended || this.sinking || this.pausedByCaptain || this.islandDocked || this.atlasOpen) return false;
        let fired = false;
        const rot = this.player.rotation;
        const rightX = Math.cos(rot), rightY = Math.sin(rot);
        const foreX = Math.sin(rot), foreY = -Math.cos(rot);
        const sides = side === 'both' ? [-1, 1] : [side === 'port' ? -1 : 1];
        // Snapshot the firing condition before this broadside changes velocity.
        const steadyBonus=this.shipStats.tactics?.steadyDamage>1&&SEA_GUNNERY.steady(this)?
            this.shipStats.tactics.steadyDamage:1;
        const moraleFactor=SEA_GUNNERY.playerMoraleFactor?.(this.crewMorale)??1;
        const cannonDamage=this.shipStats.cannonDamage*steadyBonus*moraleFactor;
        for (const sign of sides) {
            const key = sign < 0 ? 'lastPortShot' : 'lastStarboardShot';
            if (this.time.now - this[key] < this.shipStats.reload) continue;
            this[key] = this.time.now;
            fired = true;
            const count = this.shipStats.balls;
            for (let j = 0; j < count; j++) {
                const along = (j - (count - 1) / 2) * 18;
                const x = this.player.x + sign * rightX * 54 + foreX * along;
                const y = this.player.y + sign * rightY * 54 + foreY * along;
                const speed = this.shipStats.shotSpeed;
                const dirX = sign * rightX, dirY = sign * rightY;
                this.makeShot(x, y, dirX * speed + this.playerVelocity.x * .22,
                    dirY * speed + this.playerVelocity.y * .22, true,
                    cannonDamage, this.shipStats.shotTTL);
                this.splash(x, y, 0xffdfab, 5);
                this.v15Burst(x,y,0,.27); this.v15Burst(x,y,4,.19);
            }
            // Conservação de impulso: baterias mais fortes deslocam mais;
            // as Escoras do Abismo amortecem sem anular instantaneamente o empuxo.
            const recoil=SEA_GUNNERY.recoil(cannonDamage,count,
                this.profile?.levels?.reforco||0,1.5);
            this.playerVelocity.x -= sign * rightX * recoil;
            this.playerVelocity.y -= sign * rightY * recoil;
            // The player camera follows the hull, making tiny displacements
            // hard to perceive. Brief hull lean + soft camera shake sell
            // the impulse, without moving the collision volume or hitboxes.
            this.recoilVisual=SEA_MATH.clamp((this.recoilVisual||0)-sign*recoil*.22,-24,24);
            this.recoilDamping=Math.max(this.recoilDamping||0,.5);
            this.cameras?.main?.shake?.(145,Math.min(.0038,.0016+recoil/26000));
            this.triggerCannonUiFx(sign < 0 ? 'port' : 'starboard');
        }
        if (fired) {
            SEA_AUDIO.play('cannon', .85 + Math.min(.45, this.shipStats.balls * .11));
            if(steadyBonus>1)this.announce?.('SALVA FIRME · +15% DANO');
```
[Fonte Game.js L1840–1885](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/Game.js#L1840-L1885)

```js
        if (!a.isPlayer) { a.vx = va.x; a.vy = va.y; }
        if (!b.isPlayer) { b.vx = vb.x; b.vy = vb.y; }
        // A surrendered ship remains a physical obstacle but cannot ram or be rammed for damage.
        if(a.crewState==='surrendered'||b.crewState==='surrendered')return true;
        if (closingSpeed < 27) return true; // Encostar devagar não destrói o casco.
        const now = this.time.now;
        if (now - (a.lastRamming || -1000) < 530 ||
            now - (b.lastRamming || -1000) < 530) return true;
        a.lastRamming = now;
        b.lastRamming = now;
        this.impactCount++;
        const damage = Phaser.Math.Clamp(Math.round((closingSpeed - 16) * 0.14), 3, 28 + Math.floor(this.currentDifficulty * 2));
        // Bonus por abalroar com a proa alinhada ao outro barco.
        const dotA = Math.sin(a.heading) * nx - Math.cos(a.heading) * ny;
        const dotB = Math.sin(b.heading) * -nx - Math.cos(b.heading) * -ny;
        const bonusA = dotA > 0.72 ? 1.35 : 1;
        const bonusB = dotB > 0.72 ? 1.35 : 1;
        const da = Math.max(2, Math.round(damage * (bonusB > 1 ? 1.22 : 1) * (bonusA > 1 ? 0.65 : 1)));
        const db = Math.max(2, Math.round(damage * (bonusA > 1 ? 1.45 : 1) * (bonusB > 1 ? 0.65 : 1)));
        const hitX = (a.x + b.x) * 0.5, hitY = (a.y + b.y) * 0.5;
        if (a.isPlayer || b.isPlayer) {
            const pd = a.isPlayer ? da : db;
            const ed = a.isPlayer ? db : da;
            const playerHit = this.damageShip(pd, hitX, hitY, 'ram');
            const enemy = a.isPlayer ? b : a;
            SEA_FACTION_POLITICS.provoke(enemy);
            const bowAligned=(a.isPlayer?dotA:dotB)>.72;
            const ramBonus=this.impulseRemaining>0&&bowAligned?(this.shipStats.tactics?.impulseRam||1):1;
            const ramDamage=Math.round(ed*this.shipStats.ramDamage*ramBonus);
            enemy.hp = Math.max(0, enemy.hp - ramDamage);
            SEA_BOARDING.onDamage(this,enemy);
            // Abalroar o tentáculo é atacá-lo; sofrer seu impacto é ser atingido.
            if (enemy.sandboxSentinel) this.summonSandboxKraken(enemy);
            if (enemy.sandboxDagonEye) this.summonSandboxDagon(enemy);
            if (enemy.type==='olho_dagon' && playerHit) this.curse=Math.min(100,(this.curse||0)+25);
            this.impactFX(hitX, hitY, closingSpeed,
                `${ramBonus>1?"INVESTIDA":"ABALROAMENTO"} -${playerHit ? Math.round(pd * (1 - this.shipStats.ramProtection)) : 0} / -${ramDamage}`);
            if (enemy.hp <= 0) this.sinkEnemy(enemy, true);
            else if(enemy.crewState)SEA_GUNNERY.updateMorale(this,enemy);
        } else {
            a.hp -= da;
            b.hp -= db;
            SEA_BOARDING.onDamage(this,a);
            SEA_BOARDING.onDamage(this,b);
            this.impactFX(hitX, hitY, closingSpeed,
                `CASCO CONTRA CASCO`);
```
[Fonte SeaBoarding.js L1–83](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/SeaBoarding.js#L1-L83)

```js
/* O Mar de Sangue — motor de abordagens (laboratório CT-001).
 * Ativo para transportes explicitamente capturáveis e navios rendidos no sandbox.
 * Um navio capturável perde propulsão e armas abaixo de 24% do casco;
 * NÃO afunda, NÃO concede loot nem conta como navio destruído.
 * A abordagem é a curta distância, com baixa velocidade relativa.
 */
const SEA_BOARDING = Object.freeze({
  disableAt:0.24,
  maxGap:138,
  maxPlayerSpeed:67,
  maxRelativeSpeed:74,
  onDamage(s,e){
    if(!e?.capturable||e.dead||e.captured)return false;
    if(e.boardingDisabled){e.hp=Math.max(1,Math.min(e.maxhp,e.hp));return false;}
    if(!Number.isFinite(e.hp)||!Number.isFinite(e.maxhp)||e.maxhp<=0||
       e.hp>e.maxhp*this.disableAt)return false;
    e.hp=Math.max(1,Math.round(e.maxhp*.16));
    e.boardingDisabled=true;
    e.vx=(Number(e.vx)||0)*.25;
    e.vy=(Number(e.vy)||0)*.25;
    e.cooldown=Infinity;e.chargeMs=0;e.chargeStage=0;
    e.label?.setText('⚓ NAVIO AVARIADO · ABORDÁVEL');
    e.label?.setColor?.('#d8ebc0');
    s?.announce?.('VELAS E CANHÕES INUTILIZADOS · APROXIME-SE DEVAGAR PARA ABORDAR');
    return true;
  },
  updateDisabled(s,e,dt){
    if(!e?.boardingDisabled||e.dead||e.captured)return false;
    const safeDt=Math.max(0,Math.min(.1,Number(dt)||0));
    const damp=Math.exp(-4*safeDt);
    e.vx=(Number(e.vx)||0)*damp;
    e.vy=(Number(e.vy)||0)*damp;
    e.x+=e.vx*safeDt;
    e.y+=e.vy*safeDt;
    e.chargeMs=0;e.chargeStage=0;
    s?.collideWorldBounds?.(e);
    for(const isl of s?.islands||[]){s?.collideRock?.(e,isl,false);if(e.dead)break;}
    return true;
  },
  nearest(s){
    if(!s?.player||s.ended||s.sinking||s.islandDocked)return null;
    const pv=s.playerVelocity||{x:0,y:0};
    const speed=Math.hypot(pv.x||0,pv.y||0);
    let chosen=null;
    for(const e of s.enemies||[]){
      if(e.dead||e.captured||!e.capturable||!e.boardingDisabled)continue;
      const distance=Math.hypot(s.player.x-e.x,s.player.y-e.y);
      const gap=distance-(s.hullRadius||0)-e.radius;
      if(gap < -20 || gap > this.maxGap)continue;
      const relativeSpeed=Math.hypot((pv.x||0)-(e.vx||0),(pv.y||0)-(e.vy||0));
      const candidate={boarding:true,enemy:e,gap,speed,relativeSpeed,
        allowed:speed<=this.maxPlayerSpeed&&relativeSpeed<=this.maxRelativeSpeed};
      if(!chosen||gap<chosen.gap)chosen=candidate;
    }
    return chosen;
  },
  board(s,e){
    const near=this.nearest(s);
    if(!near||!near.allowed||near.enemy!==e)return false;
    e.captured=true;
    e.dead=true;
    for(const key of ['ship','wake','bar','label'])e[key]?.destroy?.();
    s.capturedVessels=(s.capturedVessels||0)+1;
    s.islandCandidate=null;
    s.anchorButton?.setVisible?.(false);
    s.anchorText?.setVisible?.(false);
    s.anchorHint?.setVisible?.(false);
    s.anchorPulse?.clear?.();
    if(e.crewState==='surrendered'){
      // Surrender spoils are a normal collectible chest, doubled only on pickup.
      s.surrenderCaptures=(s.surrenderCaptures||0)+1;
      if(Number.isFinite(s.crewMorale)&&typeof SEA_GUNNERY!=='undefined')SEA_GUNNERY.playerMoraleChange?.(s,8);
      s.dropTreasure?.(e.x,e.y,true,Math.round(Math.max(0,e.reward||0)*1.25));
      s?.announce?.('RENDIÇÃO ACEITA · SAQUE +25% · RECOLHA O BAÚ');
    }else{
      s?.announce?.('ABORDAGEM CONCLUÍDA · EMBARCAÇÃO CAPTURADA, NÃO AFUNDADA');
      // Apenas contrato explicitamente interessado em captura recebe o callback.
      if(typeof SEA_CONTRACTS!=='undefined')SEA_CONTRACTS.onCapture?.(s,e);
    }
    return true;
  }
});

```
