// O MAR DE SANGUE v1.9.0 — o arquipélago dos condenados e encontros de costa
/*
 * O MAR DE SANGUE — Pixel Art & Bestiário Abissal v1.0 — CARCAÇA
 * Aplicação web independente (GitHub Pages/PWA). Usa Phaser e imagens locais.
 * Salve a pasta inteira; não é um script isolado para editor online.
 * Sistema de abalroamento e colisões baseado na versão v0.2/v0.3.
 * Teclado: WASD/setas, Q bombordo, E estibordo, espaço ambos, ESC pausa.
 * Progresso local v3 é migrado para v4 automaticamente.
 */
// Xbox/USB/Bluetooth gamepads, via the native Gamepad API (no CDN or add-ons).
// Standard mapping: left stick axes 0/1, LT/RT 6/7, LB/RB 4/5,
// A 0, B 1, Menu/Start 9, D-pad 12-15.
// Modo desktop: canvas horizontal real, sem controles móveis sobrepostos.
// Usa o dispositivo (mouse/teclado), não só a proporção da janela,
// para evitar esconder os comandos num celular em paisagem.
// A disposição 16:9 é comum ao PC e ao telefone; apenas a entrada varia.
const SEA_DESKTOP = true;
const SEA_TOUCH = typeof window !== 'undefined' && (
    /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent || '') ||
    !!window.matchMedia?.('(pointer: coarse)').matches);
// Preferência de interface, independente do save e da entrada do gamepad.
const SEA_CONTROL_MODE = {
    key: 'carcaca.mar-de-sangue.gamepad-mode',
    gamepad: false,
    load() {
        try { this.gamepad = localStorage.getItem(this.key) === '1'; } catch (_) {}
        return this.gamepad;
    },
    toggle() {
        this.gamepad = !this.gamepad;
        try { localStorage.setItem(this.key, this.gamepad ? '1' : '0'); } catch (_) {}
        return this.gamepad;
    },
    touchEnabled() { return SEA_TOUCH && !this.gamepad; }
};
SEA_CONTROL_MODE.load();
const SEA_VIEW = { width: 1280, height: 720 };
// V109: +300% área de mapa, +20% visão por eixo, +400% PV dos chefes.
const SEA_WORLD_SCALE = Object.freeze({ linear: 2, vision: 1.2, bossHP: 5 });
// Câmera secundária deixa HUD, diálogos e controles sem zoom.
// A lista dinâmica inclui menus abertos durante a navegação.
const SEA_CAMERA_LAYERS = {
    attach(scene) {
        const world = scene.cameras.main;
        const hud = scene.cameras.add(0, 0, SEA_VIEW.width, SEA_VIEW.height,
            false, 'sea-hud-fixed');
        scene.seaHudCamera = hud;
        const classified = new WeakSet();
        const classify = () => {
            for (const obj of scene.children.list) {
                if (classified.has(obj)) continue;
                if (obj.scrollFactorX === 0 && obj.scrollFactorY === 0)
                    world.ignore(obj);
                else hud.ignore(obj);
                classified.add(obj);
            }
        };
        classify();
        scene.events.on(Phaser.Scenes.Events.PRE_RENDER, classify);
        scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
            scene.events.off(Phaser.Scenes.Events.PRE_RENDER, classify);
        });
    }
};

const SEA_GAMEPAD = {
    previous: [], lastId: null,
    poll() {
        const neutral = { connected: false, x: 0, y: 0, port: false, starboard: false,
            up: false, down: false, left: false, right: false, a: false, b: false, menu: false, just: {} };
        if (typeof navigator === 'undefined' || typeof navigator.getGamepads !== 'function' ||
            (typeof document !== 'undefined' && document.visibilityState === 'hidden')) {
            this.previous = []; this.lastId = null; return neutral;
        }
        let pads;
        try { pads = navigator.getGamepads(); } catch (_) { this.previous = []; return neutral; }
        const pad = Array.from(pads || []).find(g => g && g.connected !== false);
        if (!pad) { this.previous = []; this.lastId = null; return neutral; }
        const padId = String(pad.index) + ':' + String(pad.id);
        if (padId !== this.lastId) { this.previous = []; this.lastId = padId; }
        const pressed = index => {
            const button = pad.buttons && pad.buttons[index];
            return !!button && (!!button.pressed || Number(button.value || 0) > .38);
        };
        const a = Number(pad.axes?.[0]) || 0, b = Number(pad.axes?.[1]) || 0;
        const magnitude = Math.min(1, Math.hypot(a, b)), deadzone = .16;
        const level = magnitude <= deadzone ? 0 : (magnitude - deadzone) / (1 - deadzone);
        const x = magnitude ? a / magnitude * level : 0, y = magnitude ? b / magnitude * level : 0;
        const buttons = Array.from({ length: 16 }, (_, i) => pressed(i));
        const just = {};
        for (let i = 0; i < buttons.length; i++) just[i] = buttons[i] && !this.previous[i];
        this.previous = buttons;
        return { connected: true, id: pad.id, x, y,
            port: buttons[6] || buttons[4], starboard: buttons[7] || buttons[5],
            up: buttons[12] || y < -.65, down: buttons[13] || y > .65,
            left: buttons[14] || x < -.65, right: buttons[15] || x > .65,
            a: buttons[0], b: buttons[1], menu: buttons[9], just };
    }
};
const SEA_SAVE_V4 = 'carcaca.mar-de-sangue.v4';
const SEA_SAVE_V3 = 'carcaca.mar-de-sangue.shipyard.v3';
let SEA_SESSION = null;
const SEA_MATH = {
    safe(n) { return Number.isFinite(n) ? Math.min(Number.MAX_SAFE_INTEGER, Math.max(0, Math.floor(n))) : Number.MAX_SAFE_INTEGER; },
    cost(base, factor, level) { return this.safe(Math.ceil(base * Math.pow(factor, Math.min(1000, level)))); },
    nice(n) { n = Math.max(0, n || 0); return n >= 1e12 ? (n / 1e12).toFixed(2) + 'T' : n >= 1e9 ? (n / 1e9).toFixed(2) + 'B' : n >= 1e6 ? (n / 1e6).toFixed(2) + 'M' : n >= 1e4 ? (n / 1e3).toFixed(1) + 'k' : String(Math.floor(n)); },
    clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
};
// Missões avançam a campanha; o mar aberto financia as melhorias.
const SEA_ECONOMY = Object.freeze({
    goldRewardMultiplier: 2,
    missionPayoutMultiplier: .25,
    upgradePriceMultiplier: 3,
    upgradePrice(base, factor, level) {
        return SEA_MATH.safe(Math.ceil(SEA_MATH.cost(base, factor, level) * this.upgradePriceMultiplier));
    },
    missionCommission(stage) {
        // Prêmio limitado, em vez de crescimento exponencial por missão.
        const rank = SEA_MATH.clamp(Math.floor(Number(stage) || 1), 1, 100);
        return SEA_MATH.safe(this.goldRewardMultiplier * Math.round(24 + 4.5 * rank + 6 * Math.sqrt(rank)));
    }
});
const SEA_UPGRADES = [
    { id: 'casco', icon: '▣', name: 'Casco de Ironwood', desc: '+35 integridade máxima', base: 35, factor: 1.47, group: 'casco' },
    { id: 'blindagem', icon: '◈', name: 'Placas de Golzdov', desc: 'Reduz dano de projéteis e rochas', base: 85, factor: 1.52, group: 'casco' },
    { id: 'velas', icon: '▲', name: 'Velas Escarlates', desc: '+20 velocidade e aceleração', base: 30, factor: 1.46, group: 'motor' },
    { id: 'leme', icon: '⌁', name: 'Leme Ancestral', desc: 'Curvas mais rápidas', base: 25, factor: 1.44, group: 'motor' },
    { id: 'impulso', icon: '➶', name: 'Mestres da Arrancada', desc: 'Recarga do impulso: 10s, tende exponencialmente a 2s', base: 75, factor: 1.55, group: 'motor' },
    { id: 'canhoes', icon: '✹', name: 'Canhões Rúnicos', desc: '+7 dano por bola de canhão', base: 40, factor: 1.49, group: 'armas' },
    { id: 'cadencia', icon: '❖', name: 'Serventes Treinados', desc: 'Reduz exponencialmente a preparação do tiro (2s inicialmente)', base: 65, factor: 1.54, group: 'armas' },
    { id: 'bateria', icon: '☷', name: 'Baterias Geminadas', desc: 'Mais projéteis por bordo a cada 3 níveis', base: 120, factor: 1.58, group: 'armas' },
    { id: 'alcance', icon: '➤', name: 'Pólvora Alquímica', desc: 'Projéteis mais rápidos e mais alcance', base: 52, factor: 1.48, group: 'armas' },
    { id: 'esporao', icon: '⚔', name: 'Esporão de Golzdov', desc: 'Amplifica dano de abalroamento', base: 45, factor: 1.52, group: 'casco' },
    { id: 'reforco', icon: '⬡', name: 'Escoras do Abismo', desc: 'Menos dano de choque e recuo dos canhões', base: 70, factor: 1.51, group: 'casco' },
    { id: 'oficina', icon: '✚', name: 'Carpinteiros de Bordo', desc: 'Reparo lento fora de combate', base: 110, factor: 1.57, group: 'apoio' },
    { id: 'ima', icon: '◉', name: 'Rede dos Catadores', desc: 'Captura ouro a uma distância maior', base: 44, factor: 1.48, group: 'apoio' },
    { id: 'cofre', icon: '◇', name: 'Cofre do Capitão', desc: 'Mais ouro resgatado por viagem', base: 65, factor: 1.59, group: 'apoio' },
    { id: 'cartas', icon: '✦', name: 'Cartas de Navegação', desc: 'Amplia o alcance do radar', base: 48, factor: 1.49, group: 'apoio' }
];
const SEA_MISSION_TITLES = [
    'O Ouro de Portomonte', 'Carga nas Águas Rubras', 'As Sentinelas de Daegon',
    'O Bloqueio dos Mercadores', 'O Almirante da Lua Morta', 'Rota dos Náufragos',
    'O Tesouro do Arquipélago', 'O Cerco dos Quatro Faróis', 'Sombras da Garganta',
    'A Ira do Kraken', 'Piratas da Maré Cinzenta', 'Os Cofres da Costa Sul',
    'O Reino de Peixes Mortos', 'A Caçada dos Ossos', 'Dagon, o Ídolo das Águas',
    'Os Dentes de Daegon', 'O Resgate das Redes', 'Tempestade na Boca do Abismo',
    'A Guarda do Mar Vermelho', 'A Fortaleza Abissal', 'Sinos sob as Ondas',
    'As Esmeraldas Perdidas', 'O Horizonte dos Afogados', 'A Frota das Lanternas',
    'A Devoradora de Juramentos'
];
// O Kraken ocupa a 2ª posição do ciclo de chefes a cada 20 missões.
function seaKrakenEncounterNumber(stage) {
    return stage >= 10 && (stage - 10) % 20 === 0 ? 1 + (stage - 10) / 20 : 0;
}
// Dagon, Senhor das Profundezas, tem estreia própria. Não desloca os
// encontros do Kraken (10/30/50...) nem da Devoradora (25/75...).
function seaDagonLordEncounter(stage) {
    return stage >= 40 && (stage - 40) % 100 === 0;
}
const SEA_FOES = {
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

// One mission specification for the actual voyage and the port briefing.
function seaMissionPlan(stage) {
    const objective=stage%5===0?'boss':stage%4===1?'kill':stage%4===2?'cargo':stage%4===3?'survive':'hunt';
    const bossTypes=['almirante','kraken','dagon','nauabissal'];
    const boss=objective==='boss'?(seaDagonLordEncounter(stage)?'dagon_senhor':
        stage%50===25?'cultista':bossTypes[(Math.floor(stage/5)-1)%bossTypes.length]):null;
    return {objective,boss,targetKills:objective==='boss'?1:3+Math.ceil(stage*.75),
        targetGold:70+stage*28,survivalTime:50+stage*3,huntTarget:1+Math.floor(stage/9)};
}

/** Quinze melhorias independentes; aparência limitada a 20 estágios.
 *  Níveis 0/1 exibem o casco inicial. Cada novo quadro exige que a
 *  MELHORIA MAIS BAIXA alcance aquele nível. Saves antigos permanecem válidos.
 */
const SEA_PLAYER_SHIP = {
    frameWidth: 260, frameHeight: 360, frameCount: 20,
    weakest(levels) {
        return Math.min(...SEA_UPGRADES.map(u =>
            Math.max(0, Math.floor(Number(levels?.[u.id]) || 0))));
    },
    stage(levels) {
        if(typeof SEA_ECONOMY_LAB!=='undefined'&&SEA_ECONOMY_LAB.active&&SEA_ECONOMY_LAB.config.visual==='disciplines')
            return SEA_ECONOMY_LAB.visual(levels,SEA_UPGRADES).stage;
        return SEA_MATH.clamp(this.weakest(levels), 1, this.frameCount);
    },
    progress(levels) {
        if(typeof SEA_ECONOMY_LAB!=='undefined'&&SEA_ECONOMY_LAB.active&&SEA_ECONOMY_LAB.config.visual==='disciplines'){
            const v=SEA_ECONOMY_LAB.visual(levels,SEA_UPGRADES);
            return {...v,next:v.stage<20?v.stage+1:null,experimental:true};
        }
        const weakest = this.weakest(levels);
        const stage = SEA_MATH.clamp(weakest, 1, this.frameCount);
        const next = stage < this.frameCount ? stage + 1 : null;
        const missing = next === null ? 0 : SEA_UPGRADES.filter(u =>
            Math.max(0, Math.floor(Number(levels?.[u.id]) || 0)) < next).length;
        return { stage, weakest, next, missing };
    }
};

const SeaProfile = {
    defaults() { const levels = {}; for (const x of SEA_UPGRADES) levels[x.id] = 0;
        return { version: 4, gold: 55, levels, sorties: 0, wins: 0, losses: 0, kills: 0, rammings: 0, earned: 0, best: 0,
            mission: 1, bestMission: 0, bestWave: 0, mode: 'mission',
            alignment:{sobreviventes:0,corte:0,culto:0}, faction:SEA_FACTIONS.initial(),
            contractProgress:SEA_CONTRACT_STATE.defaults() }; },
    load() {
        if(typeof SEA_ECONOMY_LAB!=='undefined'&&SEA_ECONOMY_LAB.active)
            return SEA_ECONOMY_LAB.load(()=>this.defaults(),SEA_UPGRADES);
        let raw = SEA_SESSION;
        try { raw = JSON.parse(localStorage.getItem(SEA_SAVE_V4)) || JSON.parse(localStorage.getItem(SEA_SAVE_V3)) || raw; } catch (e) {
            try { raw = JSON.parse(localStorage.getItem(SEA_SAVE_V3)) || raw; } catch (_) { /* editor sandbox */ }
        }
        const def = this.defaults();
        if (!raw || !raw.levels || typeof raw.gold !== 'number') return def;
        const levels = { ...def.levels };
        for (const u of SEA_UPGRADES) levels[u.id] = SEA_MATH.clamp(Math.floor(Number(raw.levels[u.id]) || 0), 0, 999999);
        const p = { ...def, ...raw, version: 4, levels, gold: SEA_MATH.safe(raw.gold), mission: Math.max(1, Math.floor(raw.mission || 1)),
            bestMission: Math.max(0, Math.floor(raw.bestMission || 0)), bestWave: Math.max(0, Math.floor(raw.bestWave || 0)) };
        // Additive migration for existing v4 saves: no change to levels or bank.
        p.alignment=Object.fromEntries(['sobreviventes','corte','culto'].map(k=>
            [k,SEA_MATH.clamp(Number(raw.alignment?.[k])||0,0,100)]));
        p.faction=SEA_FACTIONS.normalize(raw.faction);
        p.contractProgress=SEA_CONTRACT_STATE.normalize(raw.contractProgress);
        if(Object.hasOwn(raw,'officerXP')&&typeof SEA_GUNNERY!=='undefined')
            p.officerXP=SEA_GUNNERY.normalizeOfficerXP(raw.officerXP);
        if(Object.hasOwn(raw,'officerTrophies')&&typeof SEA_GUNNERY!=='undefined')
            p.officerTrophies=SEA_GUNNERY.normalizeOfficerTrophies(raw.officerTrophies);
        if(Object.hasOwn(raw,'captainChronicle')&&typeof SEA_SAVE_TRANSFER!=='undefined'){
            try{p.captainChronicle=SEA_SAVE_TRANSFER.chronicle(raw.captainChronicle,p.sorties);}
            catch(_){delete p.captainChronicle;}
        }
        if (!['mission', 'sandbox'].includes(p.mode)) p.mode = 'mission';
        return p;
    },
    store(p) { if(typeof SEA_ECONOMY_LAB!=='undefined'&&SEA_ECONOMY_LAB.active){SEA_ECONOMY_LAB.store(p);return;} SEA_SESSION = JSON.parse(JSON.stringify(p)); try { localStorage.setItem(SEA_SAVE_V4, JSON.stringify(p)); } catch (_) { /* keep RAM copy */ } },
    price(u, level) {
        const canonical=(item,n)=>SEA_ECONOMY.upgradePrice(item.base,item.factor,n);
        return typeof SEA_ECONOMY_LAB!=='undefined'&&SEA_ECONOMY_LAB.active?
            SEA_ECONOMY_LAB.price(u,level,SEA_ECONOMY_LAB.config.curve,canonical,SEA_ECONOMY.upgradePriceMultiplier,n=>SEA_MATH.safe(n)):
            canonical(u,level);
    },
    stats(p) {
        const u = p.levels;
        // Derived from owned levels; never stored in the profile or multiplied
        // onto previously modified stats. Disciplines can coexist.
        const specializations=[
            {id:'artillery',group:'armas',title:'ARTILHARIA RÚNICA',requires:['canhoes','cadencia','bateria'],effect:'+12% dano dos canhões',tactical:'Salva firme: +15% dano a até 25% da velocidade máxima'},
            {id:'ram',group:'casco',title:'PROA DE GOLZDOV',requires:['casco','esporao','reforco'],effect:'+15% dano de abalroamento',tactical:'Investida: +20% dano com proa alinhada durante a arrancada'},
            {id:'sailing',group:'motor',title:'VENTOS ESCARLATES',requires:['velas','leme','impulso'],effect:'+10% velocidade e +8% giro',tactical:'Manobra: +25% giro durante a arrancada'},
            {id:'survey',group:'apoio',title:'CARTÓGRAFOS DA MARÉ',requires:['cartas','ima','oficina'],effect:'+10% radar e alcance de coleta',tactical:'Rede firme: +50% força de atração a até 25% da velocidade máxima'}
        ].map(d=>{
            const met=d.requires.filter(id=>(Number(u[id])||0)>=3).length;
            return {...d,met,active:met===d.requires.length};
        });
        const has=id=>specializations.some(d=>d.id===id&&d.active);
        return {
            specializations,
            tactics:{steadyDamage:has('artillery')?1.15:1,impulseRam:has('ram')?1.20:1,
                impulseTurn:has('sailing')?1.25:1,steadyHaul:has('survey')?1.50:1},
            maxHP: 100 + u.casco * 35,
            armor: .82 * (1 - Math.exp(-u.blindagem / 18)),
            rockReduction: .72 * (1 - Math.exp(-(u.blindagem + u.casco * .35) / 20)),
            accel: 180 + u.velas * 25, maxSpeed: (198 + u.velas * 20)*(has('sailing')?1.10:1),
            turnSpeed: (2.25 + 3.1 * (1 - Math.exp(-u.leme / 14)))*(has('sailing')?1.08:1),
            cannonDamage: (23 + u.canhoes * 7)*(has('artillery')?1.12:1), reload: Math.max(90, 360 / (1 + u.cadencia * .12)),
            balls: Math.min(7, 1 + Math.floor(u.bateria / 3)),
            shotSpeed: 440 + Math.min(660, u.alcance * 22), shotTTL: 1.25 + Math.min(2.5, u.alcance * .10),
            ramDamage: (1 + u.esporao * .25)*(has('ram')?1.15:1), ramProtection: .8 * (1 - Math.exp(-u.reforco / 15)),
            repair: Math.min(25, u.oficina * .45), pickup: (43 + Math.min(270, u.ima * 12))*(has('survey')?1.10:1),
            goldBonus: 1 + u.cofre * .15, radar: (460 + Math.min(1750, u.cartas * 95))*(has('survey')?1.10:1)
        };
    },
    buy(id) {
        const p = this.load(); const u = SEA_UPGRADES.find(x => x.id === id);
        if (!u) return { ok: false, error: 'Melhoria não encontrada' };
        if(typeof SEA_ECONOMY_LAB!=='undefined'&&SEA_ECONOMY_LAB.active&&p.levels[id]>=20)
            return {ok:false,error:'Limite experimental de 20 níveis.'};
        const cost = this.price(u, p.levels[id]);
        if (p.gold < cost) return { ok: false, error: 'Ouro insuficiente' };
        const previousStage = SEA_PLAYER_SHIP.stage(p.levels);
        p.gold -= cost; p.levels[id]++; this.store(p);
        const stage = SEA_PLAYER_SHIP.stage(p.levels);
        return { ok: true, level: p.levels[id], gold: p.gold, cost,
            stage, evolved: stage > previousStage };
    },
    selectMode(mode) { const p = this.load(); p.mode = mode; this.store(p); },
    joinFaction(id) { const p=this.load(),out=SEA_FACTIONS.join(p,id); if(out.ok)this.store(p); return out; },
    leaveFaction() { const p=this.load(),out=SEA_FACTIONS.leave(p); if(out.ok)this.store(p); return out; },
    settle(opts) {
        const p = this.load(); const won = !!opts.won, withdrawn = !!opts.withdrawn;
        const contractModel=typeof SEA_CONTRACT_FLOW!=='undefined'?SEA_CONTRACT_FLOW.model:SEA_CONTRACT_STATE;
        if(opts.contractInstance&&!contractModel.canResolve(p,opts))
            throw Error('Instância de contrato não autorizada para liquidação.');
        const previousMission=p.mission;
        const chronicleEnabled=typeof SEA_GUNNERY!=='undefined'&&typeof SEA_GUNNERY.recordCaptainVoyage==='function'&&
            !(typeof SEA_ECONOMY_LAB!=='undefined'&&SEA_ECONOMY_LAB.active);
        const previousAchievements=chronicleEnabled?SEA_GUNNERY.captainAchievements(p).filter(a=>a.unlocked).map(a=>a.id):[];
        const retention = won ? 1 : withdrawn ? .75 : .4;
        const grossReward = SEA_MATH.safe(Math.floor(opts.collected * retention * (1 + p.levels.cofre * .15)));
        // A campanha consome provisões; só a transferência ao banco muda.
        // Saque coletado para objetivos de missão e loot no mar aberto permanecem intactos.
        const payoutFactor = opts.mode === 'mission' ? SEA_ECONOMY.missionPayoutMultiplier : 1;
        const reward = SEA_MATH.safe(Math.floor(grossReward * payoutFactor));
        p.gold = SEA_MATH.safe(p.gold + reward); p.earned = SEA_MATH.safe(p.earned + reward);
        p.sorties++; if (won) p.wins++; else if (!withdrawn) p.losses++;
        p.kills += opts.kills; p.rammings += opts.rammings;
        if(opts.alignment)for(const k of ['sobreviventes','corte','culto'])
            p.alignment[k]=SEA_MATH.clamp(Number(opts.alignment[k])||0,0,100);
        if(opts.faction)p.faction=SEA_FACTIONS.normalize(opts.faction);
        p.best = Math.max(p.best, opts.collected); p.bestWave = Math.max(p.bestWave, opts.wave || 0);
        if (opts.mode === 'mission' && won) {
            p.bestMission = Math.max(p.bestMission, opts.stage);
            p.mission = Math.max(p.mission, opts.stage + 1);
        }
        contractModel.afterSortie(p,opts,previousMission);
        const officerProgress=opts.officerId&&typeof SEA_GUNNERY!=='undefined'&&
            !(typeof SEA_ECONOMY_LAB!=='undefined'&&SEA_ECONOMY_LAB.active)?
            SEA_GUNNERY.officerExperience(p,opts):null;
        const officerQuestResult=officerProgress?SEA_GUNNERY.personalQuestReward(p,opts):null;
        const captainRecord=chronicleEnabled?SEA_GUNNERY.recordCaptainVoyage(p,opts,reward,previousAchievements):null;
        this.store(p);
        return { ...opts, ...(officerProgress?{officerProgress}:{}), ...(officerQuestResult?{officerQuestResult}:{}), ...(captainRecord?{newAchievements:captainRecord.newAchievements}:{}), reward, grossReward, campaignCost: grossReward - reward,
            payoutFactor, retention, bank: p.gold, mission: p.mission };
    },
    reset() { this.store(this.defaults()); }
};

// Corrige o posicionamento deslocado pelo centralizador do editor Phaser.
// O canvas usa dimensões calculadas pelo Scale.FIT, mas o posicionamento é
// centralizado em relação à janela do preview, não às margens do container.
function seaCenterCanvas(game) {
    if (typeof document === 'undefined') return;
    const canvas = game && game.canvas;
    if (!canvas || !canvas.style) return;
    const st = canvas.style;
    st.setProperty('position', 'fixed', 'important');
    st.setProperty('left', '50%', 'important');
    st.setProperty('top', '50%', 'important');
    st.setProperty('transform', 'translate(-50%, -50%)', 'important');
    st.setProperty('margin', '0', 'important');
    st.setProperty('display', 'block', 'important');
}


// Cosmetic motion is always applied to render objects, never to physics positions.
const SEA_VISUALS = {
    distance2(a,b,c,d) { const dx=a-c,dy=b-d; return dx*dx+dy*dy; },
    frames(name) { return Array.from({length:4},(_,i)=>'fx-'+name+'-'+i); },
    cyclic(name,sec) { return 'fx-'+name+'-'+(Math.floor(sec*9)%4); },
    lerp(a,b,t) { return a+(b-a)*t; }
};

class SeaBoot extends Phaser.Scene {
    constructor() { super('SeaBoot'); }
    preload() {
        this.load.setPath('');
        // Same catalog read by the permanent design laboratory.
        this.load.json(SEA_ISLAND_RULES.cacheKey,'laboratorio-ilhas/catalog.json');
        this.load.image('menu-bg', 'assets/menu_bg.png');
        this.load.image('sea-base', 'assets/tiles/sea_base.png');
        this.load.image('sea-blood', 'assets/tiles/sea_blood.png');
        this.load.image('sea-foam', 'assets/tiles/sea_foam.png');
        this.load.image('sea-mist', 'assets/tiles/sea_mist.png');
        SEA_OCEAN_V3.preload(this);
        // Atlas: proa para baixo; 4 linhas × 5 colunas, 260×360 px, vão de 40 px.
        this.load.spritesheet('player-ship-stages',
            'assets/player/mar_de_sangue_navio_proa_baixo_20_evolucoes.png',
            { frameWidth: 260, frameHeight: 360, spacing: 40, endFrame: 19 });
        for(const def of Object.values(SEA_FACTIONS.definitions))
            this.load.spritesheet(def.ship,def.atlas,{frameWidth:260,frameHeight:360,spacing:40,endFrame:19});
        // Navio de nível 20 dos Sobreviventes: quatro quadros originais RGBA.
        // O atlas de 20 evoluções continua intacto para os níveis 1–19.
        this.load.spritesheet(SEA_FACTIONS.final20.texture,SEA_FACTIONS.final20.image,{
            frameWidth:512,frameHeight:682,endFrame:3
        });
        // Culto de Dagon: quatro quadros 512×512; os demais níveis usam o atlas.
        this.load.spritesheet(SEA_FACTIONS.cultFinal20.texture,SEA_FACTIONS.cultFinal20.image,{
            frameWidth:512,frameHeight:512,endFrame:3
        });
        // Corte Feérica, nível 20: 4 quadros de 512×682; física intacta.
        this.load.spritesheet(SEA_FACTIONS.courtFinal20.texture,SEA_FACTIONS.courtFinal20.image,{
            frameWidth:512,frameHeight:682,endFrame:3
        });
        this.load.image('foe-sloop', 'assets/sprites/enemy_court_ship.png');
        this.load.image('foe-galleon', 'assets/sprites/enemy_galleon.png');
        this.load.image('foe-ram', 'assets/sprites/enemy_ram.png');
        this.load.image('foe-corsair', 'assets/sprites/enemy_corsair.png');
        this.load.image('foe-bombard', 'assets/sprites/enemy_bombard.png');
        this.load.image('foe-spectral', 'assets/sprites/enemy_spectral.png');
        this.load.image('foe-admiral', 'assets/sprites/enemy_admiral.png');
        // O arquivo contém quatro quadros lado a lado (512 × 646 cada).
        // É carregado como imagem; criamos o spritesheet após o preload,
        // mantendo compatibilidade com saves/instalações que ainda tenham a imagem antiga.
        this.load.image('foe-cult', 'assets/abyss/cult_barge.png');
        this.load.image('foe-dreadnought', 'assets/abyss/dreadnought.png');
        this.load.image('foe-drowned', 'assets/abyss/drowned_choir.png');
        // Recife Devorador: arte submersa original em quatro quadros RGBA 543×724,
        // com espaçamento transparente de 40 px entre quadros. Independente do Horror de Coral V15.
        this.load.spritesheet('reef-devourer-animated', 'assets/abyss/coral_horror.png', {
            frameWidth:543, frameHeight:724, spacing:40, endFrame:3
        });
        // Guardião Caranguejo: quatro quadros RGBA horizontais 512×646.
        // Templo Tartaruga: quatro quadros RGBA horizontais 512×682.
        // A água semitransparente e todos os pixels originais são preservados.
        this.load.spritesheet('foe-shell', 'assets/abyss/shell_guardian.png', {
            frameWidth:512, frameHeight:646, endFrame:3
        });
        this.load.spritesheet('foe-turtle', 'assets/abyss/temple_turtle.png', {
            frameWidth:512, frameHeight:682, endFrame:3
        });
        this.load.image('boss-kraken', 'assets/abyss/kraken.png');
        // Arauto de Dagon: spritesheet fornecida pelo criador (4 x 512×682).
        // Carregada uma vez; ele não altera a orientação visual ao navegar.
        this.load.spritesheet('dagon-animated', 'assets/v15/dagon_emerging.png', {
            frameWidth:512, frameHeight:682, endFrame:3
        });
        // Dagon, Senhor das Profundezas, usa asset e identidade separados do Arauto.
        this.load.spritesheet('dagon-lord-animated', 'assets/abyss/dagon.png', {
            frameWidth:512, frameHeight:682, endFrame:3
        });
        this.load.image('fx-tentacle', 'assets/abyss/kraken_tentacle.png');
        this.load.spritesheet('dagon-eye-animated', 'assets/abyss/dagon_eye.png', {frameWidth:512,frameHeight:559,endFrame:3});
        this.load.spritesheet('fx-cannon-charge', 'assets/fx/cannon_charge_sparks.png', {frameWidth:96,frameHeight:96,endFrame:4});
        this.load.image('fx-splash-0', 'assets/fx/splash_0.png');
        this.load.image('fx-splash-1', 'assets/fx/splash_1.png');
        this.load.image('fx-splash-2', 'assets/fx/splash_2.png');
        this.load.image('fx-splash-3', 'assets/fx/splash_3.png');
        this.load.image('v15-chapel', 'assets/v15/ship_chapel.png');
        this.load.image('v15-blood', 'assets/v15/ship_blood.png');
        this.load.image('v15-royal', 'assets/v15/ship_royal.png');
        this.load.image('v15-ram', 'assets/v15/ship_ram.png');
        this.load.image('v15-spectral', 'assets/v15/ship_spectral.png');
        this.load.image('v15-admiral', 'assets/v15/ship_admiral.png');
        this.load.image('v15-sloop', 'assets/v15/ship_sloop.png');
        this.load.image('v15-merchant', 'assets/v15/ship_merchant.png');
        this.load.image('v15-flagship', 'assets/v15/ship_flagship.png');
        this.load.image('v15-wrecked', 'assets/v15/ship_wrecked.png');
        // Kraken coroado: PNG RGBA original, 4 quadros horizontais de 512 x 682.
        // Apenas textura/quadros mudam; rumo e ataques continuam como antes.
        this.load.spritesheet('kraken-animated', 'assets/v15/beast_kraken.png', {
            frameWidth:512, frameHeight:682, endFrame:3
        });
        // O novo Dagon usa exclusivamente a textura dagon-animated.
        // Tentáculo submerso: 4 quadros RGBA (543 × 724), espaçados por 40 px.
        // Transparência parcial da água preservada no PNG fornecido.
        this.load.spritesheet('tentacle-animated', 'assets/v15/beast_tentacle.png', {
            frameWidth:543, frameHeight:724, spacing:40, endFrame:3
        });
        // Cortejo dos Afogados submerso: RGBA original, quatro quadros 512 x 646.
        this.load.spritesheet('drowned-animated', 'assets/v15/beast_drowned.png', {
            frameWidth:512, frameHeight:646, endFrame:3
        });
        // Original-resolution transparent serpent sheet: 4 frames, 512 × 565 px each.
        // Its head is at the BOTTOM: paintEnemies offsets its artwork by 180 degrees.
        this.load.spritesheet('eel-swim', 'assets/v15/beast_eel_swim.webp', {
            frameWidth:512, frameHeight:565, endFrame:3
        });
        // Horror de Coral submerso: 4 quadros RGBA originais, 512 × 644.
        // Criatura de orientação fixa: nunca segue o rumo de navegação.
        this.load.spritesheet('coral-animated', 'assets/v15/beast_coral.png', {
            frameWidth:512, frameHeight:644, endFrame:3
        });
        this.load.image('v15-fx-0', 'assets/v15/fx_frame_00.png');
        this.load.image('v15-fx-1', 'assets/v15/fx_frame_01.png');
        this.load.image('v15-fx-2', 'assets/v15/fx_frame_02.png');
        this.load.image('v15-fx-3', 'assets/v15/fx_frame_03.png');
        this.load.image('v15-fx-4', 'assets/v15/fx_frame_04.png');
        this.load.image('v15-fx-5', 'assets/v15/fx_frame_05.png');
        this.load.image('v15-fx-6', 'assets/v15/fx_frame_06.png');
        this.load.image('v15-fx-7', 'assets/v15/fx_frame_07.png');
        this.load.image('v15-fx-8', 'assets/v15/fx_frame_08.png');
        this.load.image('v15-fx-9', 'assets/v15/fx_frame_09.png');
        this.load.image('v15-fx-10', 'assets/v15/fx_frame_10.png');
        this.load.image('v15-fx-11', 'assets/v15/fx_frame_11.png');
        this.load.image('v15-fx-12', 'assets/v15/fx_frame_12.png');
        this.load.image('v15-fx-13', 'assets/v15/fx_frame_13.png');
        this.load.image('v15-fx-14', 'assets/v15/fx_frame_14.png');
        this.load.image('v15-fx-15', 'assets/v15/fx_frame_15.png');
        this.load.image('fx-muzzle-0', 'assets/fx/muzzle_0.png');
        this.load.image('fx-muzzle-1', 'assets/fx/muzzle_1.png');
        this.load.image('fx-muzzle-2', 'assets/fx/muzzle_2.png');
        this.load.image('fx-muzzle-3', 'assets/fx/muzzle_3.png');
        this.load.image('fx-splinters-0', 'assets/fx/splinters_0.png');
        this.load.image('fx-splinters-1', 'assets/fx/splinters_1.png');
        this.load.image('fx-splinters-2', 'assets/fx/splinters_2.png');
        this.load.image('fx-splinters-3', 'assets/fx/splinters_3.png');
        this.load.image('fx-foam-0', 'assets/fx/foam_0.png');
        this.load.image('fx-foam-1', 'assets/fx/foam_1.png');
        this.load.image('fx-foam-2', 'assets/fx/foam_2.png');
        this.load.image('fx-foam-3', 'assets/fx/foam_3.png');
        this.load.image('fx-gold-0', 'assets/fx/gold_0.png');
        this.load.image('fx-gold-1', 'assets/fx/gold_1.png');
        this.load.image('fx-gold-2', 'assets/fx/gold_2.png');
        this.load.image('fx-gold-3', 'assets/fx/gold_3.png');
        this.load.image('fx-violet-0', 'assets/fx/violet_0.png');
        this.load.image('fx-violet-1', 'assets/fx/violet_1.png');
        this.load.image('fx-violet-2', 'assets/fx/violet_2.png');
        this.load.image('fx-violet-3', 'assets/fx/violet_3.png');
        this.load.image('fx-blast-0', 'assets/fx/blast_0.png');
        this.load.image('fx-blast-1', 'assets/fx/blast_1.png');
        this.load.image('fx-blast-2', 'assets/fx/blast_2.png');
        this.load.image('fx-blast-3', 'assets/fx/blast_3.png');
        this.load.image('fx-smoke-0', 'assets/fx/smoke_0.png');
        this.load.image('fx-smoke-1', 'assets/fx/smoke_1.png');
        this.load.image('fx-smoke-2', 'assets/fx/smoke_2.png');
        this.load.image('fx-smoke-3', 'assets/fx/smoke_3.png');
        this.load.image('fx-shrine-glow', 'assets/fx/shrine_glow.png');
        this.load.image('island-reef', 'assets/islands/island_reef.png');
        this.load.image('island-ruin', 'assets/islands/island_ruin.png');
        this.load.image('island-monastery', 'assets/islands/island_monastery.png');
        this.load.image('island-daegon', 'assets/islands/island_daegon.png');
        this.load.image('island-demeter', 'assets/islands/island_demeter.png');
        this.load.image('island-wreck', 'assets/islands/island_wreck.png');
        // Destruction VFX: 4 original RGBA frames (512×682) with transparent 80px gutters.
        this.load.spritesheet('island-destruction-smoke', 'assets/islands/island_destruction_smoke.png', {
            frameWidth:512, frameHeight:682, spacing:80, endFrame:3
        });
        // Oito quadros da moeda pirata, normalizados em células RGBA 272x272.
        this.load.spritesheet('treasure-coin', 'assets/items/treasure_coin.png', {
            frameWidth:272, frameHeight:272, endFrame:7
        });
        this.load.image('treasure-crate', 'assets/items/treasure_crate.png');
        // Baú amaldiçoado flutuante: quatro quadros RGBA horizontais de 512 x 682.
        this.load.spritesheet('treasure-chest', 'assets/items/treasure_chest.png', {
            frameWidth:512, frameHeight:682, endFrame:3
        });
        this.load.image('command-console-analog', 'assets/ui/command_console_analog.png');
        this.load.image('hud-helm-landscape', 'assets/ui/hud-helm-landscape.png');
        this.load.image('hud-combat-landscape', 'assets/ui/hud-combat-landscape.png');

        const cx = this.scale.width / 2;
        const cy = this.scale.height / 2;
        this.add.rectangle(cx, cy, 426, 28, 0x0f1720, .88).setStrokeStyle(1, 0xcaa077);
        this._bar = this.add.rectangle(cx - 208, cy, 4, 20, 0xe6c58f).setOrigin(0, .5);
        this._txt = this.add.text(cx, cy - 44, 'Carregando O Mar de Sangue…', {
            fontFamily: 'Georgia', fontSize: '18px', color: '#f6d59b'
        }).setOrigin(.5);
        this.load.on('progress', (v)=>{ this._bar.width = 4 + 416 * v; });
    }
    create() { this.scene.start('SeaPort'); }
}

class SeaPort extends Phaser.Scene {
    constructor() { super('SeaPort'); }
    init(data) {
        this.page=data?.page||'menu';
        this.mode=data?.mode||SeaProfile.load().mode;
        this.yardGroup=data?.group||'armas';
        this.report=data?.report||null;
    }
    create() {
        seaCenterCanvas(this.game);
        SEA_MUSIC.setMood('crimson');
        SEA_MUSIC.load();
        // O porto é completamente independente da renderização procedimental
        // do Phaser. O jogo começa somente ao pressionar um botão de ação.
        if (typeof SEA_PORT_UI !== 'undefined' && SEA_PORT_UI.mount(this))return;
        console.error('A interface do porto não carregou. Exibindo acesso emergencial.');
        const center=SEA_VIEW.width/2;
        this.add.rectangle(center,SEA_VIEW.height/2,SEA_VIEW.width,SEA_VIEW.height,0x10151e);
        this.add.text(center,SEA_VIEW.height*.28,'O MAR DE SANGUE',{
            fontFamily:'Georgia',fontSize:'30px',color:'#f4d3a0'}).setOrigin(.5);
        const addFallback=(label,y,handler)=>{
            const t=this.add.text(center,y,label,{fontFamily:'Georgia',
                fontSize:'20px',color:'#ffdfab',
                backgroundColor:'#362630',padding:{x:20,y:13}})
                .setOrigin(.5).setInteractive({useHandCursor:true});
            t.on('pointerdown',handler);
        };
        addFallback('MISSÕES',SEA_VIEW.height*.47,()=>{
            const p=SeaProfile.load();SeaProfile.selectMode('mission');
            this.scene.start('Game',{mode:'mission',stage:p.mission});
        });
        addFallback('SANDBOX',SEA_VIEW.height*.59,()=>{
            SeaProfile.selectMode('sandbox');this.scene.start('Game',{mode:'sandbox'});
        });
    }
    update(time,delta) {
        SEA_MUSIC.tick(Math.min((delta||16)/1000,.05),'port');
        if (typeof SEA_PORT_UI !== 'undefined' && SEA_PORT_UI.scene===this)
            SEA_PORT_UI.update(time);
    }
}

class Game extends Phaser.Scene {
    constructor() { super('Game'); }
    init(data) {
        const p = SeaProfile.load();
        this.mode = data?.mode || p.mode || 'mission';
        this.stage = data?.stage || p.mission || 1;
        this.wave = 1;
        const ct001Lab=!(typeof SEA_ECONOMY_LAB!=='undefined'&&SEA_ECONOMY_LAB.active)&&this.mode==='sandbox'&&!data?.contract&&
            typeof location!=='undefined'&&
            new URLSearchParams(location.search).get('contractLab')==='ct001';
        this.ct001LabConfig=ct001Lab?
            SEA_CT001_LAB.config(location.search,p.mission):null;
        if(this.ct001LabConfig)this.stage=this.ct001LabConfig.stage;
        this.contractFlowOffer=typeof SEA_CONTRACT_FLOW!=='undefined'&&SEA_CONTRACT_FLOW.active&&this.mode==='sandbox'&&data?.contractFlow?
            SEA_CONTRACT_FLOW.accepted(p,data.contractFlow):null;
        if(this.contractFlowOffer)this.stage=this.contractFlowOffer.mission;
        this.contractId=ct001Lab||this.contractFlowOffer?'ct001':
            this.mode==='sandbox' &&
            (['rescue','smuggle','hunt'].includes(data?.contract) ||
            Object.hasOwn(SEA_FACTION_POLITICS.commissions,data?.contract||'')) ?
            data.contract : null;
        this.officerId=data?.officer&&typeof SEA_GUNNERY!=='undefined'?SEA_GUNNERY.officerForVoyage?.(data.officer,this.contractId,
            typeof SEA_ECONOMY_LAB!=='undefined'&&SEA_ECONOMY_LAB.active)?.id||null:null;
    }
    create() {
        seaCenterCanvas(this.game);
        // Dobrar cada eixo quadruplica a área navegável.
        this.W = 4400 * SEA_WORLD_SCALE.linear;
        this.H = 3400 * SEA_WORLD_SCALE.linear;
        this.profile = SeaProfile.load();
        // Somente cenário CT-001 explícito: navio/bandeira locais à cena.
        // O save v4 permanece intacto e nunca recebe este equipamento.
        if(this.ct001LabConfig?.benchmark)
            this.profile=SEA_CT001_LAB.sceneProfile(this.profile,this.ct001LabConfig);
        this.shipStats = SeaProfile.stats(this.profile);
        SEA_FACTION_POLITICS.shipStats(this);
        this.officerXP=this.officerId?SEA_GUNNERY.normalizeOfficerXP(this.profile.officerXP)[this.officerId]:0;
        if(this.officerId)this.shipStats=SEA_GUNNERY.officerStats(this.shipStats,this.officerId,this.officerXP);
        // Normaliza o atlas do chefe em runtime. A arte original tem 4 quadros
        // horizontais sem espaçamento, proa para baixo. Não afeta outros navios.
        if (!this.textures.exists('cult-barge-animated') && this.textures.exists('foe-cult')) {
            const source = this.textures.get('foe-cult').getSourceImage();
            if (source && source.width % 4 === 0 && source.width / source.height >= 2.5) {
                this.textures.addSpriteSheet('cult-barge-animated', source, {
                    frameWidth: source.width / 4, frameHeight: source.height, endFrame: 3
                });
            }
        }
        this.maxShipHP = this.shipStats.maxHP;
        this.shipHP = this.maxShipHP;
        this.playerVelocity = { x: 0, y: 0 }; this.hullRadius = 68;
        this.gold = 0; this.kills = 0; this.bossKills = 0; this.rammingSinks = 0; this.impactCount = 0; this.rockHits = 0;
        this.combatFeats=SEA_GUNNERY.newFeats();
        this.surrenderCaptures=0;
        this.crewMorale=SEA_GUNNERY.officer?.(this.officerId,this.officerXP)?.morale||70;this.crewLastHit=0;
        this.officerChronicle=[];this.officerNotice=null;this.officerRepairTotal=0;
        this.officerLoyalty=this.officerId?60:null;this.officerOpinions=[];
        this.officerQuestCounters=new Set();
        if(this.officerId&&this.profile.officerTrophies?.[this.officerId]===true)this.officerLoyalty=70;
        this.impactMessage = null; this.pauseElements = null; this.huntKills=0;
        this.sandboxKrakenTriggered = false; // Kraken atualmente desperto no sandbox.
        this.sandboxDagonTriggered = false;
        this.pendingDagonLord = false;
        this.missionBossDefeated = false;
        this.nextDagonEyeSpawnAt = 0;
        this.nextTentacleSpawnAt = 0;
        this.sandboxTentacleRebirthFrom = null; // Posição da última derrota do Kraken.
        this.elapsed = 0; this.waveElapsed = 0; this.ended = false; this.pausedByCaptain = false;
        this.gracePeriod = 3.0; // tempo para orientar o navio antes do primeiro ataque
        this.resultsBanked = false; this.speed = 0; this.lastImpact = -1000;
        this.lastRockContact = -1000; this.lastShot = -1000;
        this.lastPortShot = -1000; this.lastStarboardShot = -1000; this.lastDamageTime = -1000;
        // Controle independente por dedo: a mão do leme não impede a dos canhões.
        this.joystick = { id: null, x: 0, y: 0, centerX: 140, centerY: 576, radius: 55, deadzone: .12 };
        this.cannonPointers = new Map();
        this.touchControlObjects = [];
        this.touchLayout = null;
        this.cannonHighlights = null;
        this.cannonUiFx = null;
        this.cannonCharge = {port:0,starboard:0};
        // Um único disparo por acionamento: soltar é obrigatório para rearmar.
        this.cannonNeedsRelease = {port:false,starboard:false};
        this.cannonBracing = 0;
        this.recoilVisual = 0;this.recoilDamping = 0;
        this.impulseRemaining=0;this.lastImpulseAt=-1000;
        this.impulseKeyHeld=false;this.impulseTapQueued=false;
        this.shots = []; this.enemies = []; this.islands = []; this.treasures = [];
        this.landmarkGlows = []; this.flotsam = []; this.effectsActive = 0; this.effectsLimit = 48;
        this.foeSerial = 0; this.waveClock = 0; this.nextSpawnTime = 0; this.targetKills = 0; this.targetGold = 0;
        this.survivalTime = 0; this.goalName = ''; this.bossAlert = '';
        this.currentDifficulty = this.mode === 'mission' ? this.stage :
            this.contractId==='ct001'?Math.min(25,Math.max(2,this.stage)):1;
        // A expedição consome efeitos existentes somente no fechamento do save.
        SEA_CONTRACT_EFFECTS.enter(this);
        if (this.mode === 'mission') {
            const plan=seaMissionPlan(this.stage);
            this.objective=plan.objective;this.missionBoss=plan.boss;
            this.targetKills=plan.targetKills;this.targetGold=plan.targetGold;
            this.survivalTime=plan.survivalTime;this.huntTarget=plan.huntTarget;this.huntKills=0;
        } else { this.objective = 'endless'; }
        this.cameras.main.setBackgroundColor('#2b1929');
        this.cameras.main.setBounds(0, 0, this.W, this.H);
        this.cameras.main.setZoom(1 / SEA_WORLD_SCALE.vision);
        this.createSeaLayers();
        SEA_PIXEL.seaInit(this);
        this.buildWorld();
        const start = this.findWaterSpot(this.W / 2, this.H / 2, 400);
        // Começa navegando rumo ao sul: a proa aparece para BAIXO na tela.
        // A física usa 0 = norte, por isso a imagem recebe π localmente.
        this.player = this.add.container(start.x, start.y).setDepth(20).setRotation(Math.PI);
        const playerStage=SEA_PLAYER_SHIP.stage(this.profile.levels);
        this.playerShipAnimation=SEA_FACTIONS.level20Asset(this.profile,playerStage);
        const finalShipTexture=SEA_FACTIONS.level20Texture(this.profile,playerStage);
        this.playerShipAnimated=!!this.playerShipAnimation;
        this.playerShipFrame=0;
        // Cada facção tem altura de quadro própria; colisão, raio e rumo intactos.
        const playerFrameHeight=this.playerShipAnimation?.frameHeight||
            SEA_PLAYER_SHIP.frameHeight;
        const playerScale=(this.hullRadius*2.25)/playerFrameHeight;
        this.playerSprite = this.add.image(0, 0,
            finalShipTexture||SEA_FACTIONS.texture(this.profile),
            this.playerShipAnimated?0:playerStage-1)
            .setScale(playerScale).setRotation(Math.PI);
        this.playerVisual = this.add.container(0, 0);
        this.playerVisual.add(this.playerSprite);
        SEA_COMBAT.init(this);
        this.player.add(this.playerVisual);
        this.playerWake = this.add.image(start.x,start.y,'fx-foam-0').setDepth(13).setAlpha(0).setScale(1.75);
        SEA_CHARGE_FX.init(this);
        this.playerHull = {
            ship: this.player, isPlayer: true, radius: this.hullRadius, mass: 1.5,
            get x() { return this.ship.x; }, set x(v) { this.ship.x = v; },
            get y() { return this.ship.y; }, set y(v) { this.ship.y = v; },
            get heading() { return this.ship.rotation; },
            get lastRamming() { return this.ship._lastRamming ?? -1000; },
            set lastRamming(v) { this.ship._lastRamming = v; }
        };
        this.cameras.main.startFollow(this.player, true, .095, .095);
        const startingFoes = this.contractId==='ct001' ? 0 :
            this.mode === 'mission' ? (this.objective === 'boss' ? 5 : 7) : 6;
        for (let i = 0; i < startingFoes; i++) this.spawnEnemy(this.chooseFoe(i), 430 + i * 95);
        // Primeira aparição garantida no roteiro; depois entra no conjunto aleatório.
        if (this.mode === 'mission' && this.stage === 7) this.spawnEnemy('recife', 720);
        // Só existe um tentáculo errante no mar aberto; ele guarda o encontro com o Kraken.
        if (this.mode === 'sandbox' && !this.contractId) this.spawnEnemy('tentaculo', 1000);
        if (this.mode === 'sandbox' && !this.contractId) this.spawnEnemy('olho_dagon', 1250);
        if (this.objective === 'boss') {
            // Boss identity is already defined by the shared mission plan.
            this.spawnEnemy(this.missionBoss, this.missionBoss === 'kraken' ? 560 : 600);
            // Missão 10: primeiro Kraken sem reforços; missão 30: 4 tentáculos;
            // em confrontos posteriores, até 7 tentáculos independentes.
            const krakenEncounter = seaKrakenEncounterNumber(this.stage);
            if (this.missionBoss === 'kraken' && krakenEncounter >= 2) {
                const reinforcements = Math.min(7, krakenEncounter * 2);
                for (let i=0;i<reinforcements;i++)
                    this.spawnEnemy('tentaculo', 470 + i * 75);
            }
            this.bossAlert = `ALERTA · ${SEA_FOES[this.missionBoss].name}`;
        }
        if (this.objective === 'hunt') for(let j = 0; j < Math.min(3,this.huntTarget); j++) this.spawnEnemy('fragata', 570 + j * 90);
        this.createHUD();
        if(SEA_TOUCH&&typeof SEA_HULL_HUD!=='undefined')SEA_HULL_HUD.attach(this);
        SEA_PERFORMANCE.attach(this);
        SEA_WEATHER.init(this);
        SEA_ISLANDS.init(this);
        SEA_ATLAS.init(this);
        this.rescueState=SEA_ATLAS.rescueInit?.(this)||null;this.rescueMarker=null;
        this.horrorState=SEA_ATLAS.horrorInit?.(this)||null;
        this.emergentFx=null;this.emergentFxKind=null;this.emergentFxAt=-Infinity;
        const contractReady=SEA_CONTRACTS.init(this,this.contractId);
        if(this.contractFlowOffer){
            if(!contractReady){
                this.scene.start('SeaPort',{page:'contracts'});return;
            }
            const instanceId=this.contractFlowOffer.id;
            this.events.once('shutdown',()=>{
                if(!this.resultsBanked){const p=SeaProfile.load();if(SEA_CONTRACT_FLOW.abandon(p,instanceId))SeaProfile.store(p);}
            });
        }
        // Laboratório opt-in: ?boardingLab=1; não altera a campanha nem contratos publicados.
        if(this.mode==='sandbox'&&!this.contractId&&typeof location!=='undefined'&&
           new URLSearchParams(location.search).get('boardingLab')==='1'){
            const test=this.spawnEnemy('fragata',670,{capturable:true});
            if(test)test.label?.setText('⚓ LABORATÓRIO · FRAGATA CAPTURÁVEL');
        }
        SEA_POLITICAL_EVENTS.init(this);
        SEA_MUSIC.load();
        SEA_AUDIO.bind(this, SEA_DESKTOP ? 520 : 468, 22, true);
        this.createTouchControls();
        this.syncTouchControls();
        if (this.bossAlert) this.announce(this.bossAlert);
        this.keys = this.input.keyboard.addKeys('UP,DOWN,LEFT,RIGHT,W,A,S,D,SPACE,Q,E,R,ESC,P,ENTER,F,M');
        // Não vincular eventos de disparo imediato: updateCannonCharge
        // é o único caminho do jogador e exige press→carga→tiro→release.
        this.onPause = () => {
            if (this.atlasOpen) { SEA_ATLAS.close(this); return; }
            if (this.islandDocked) SEA_ISLANDS.close(this);
            else if (!this.ended) this.toggleCaptainMenu();
        };
        this.onDock = e => { if (!e?.repeat && !this.atlasOpen) SEA_ISLANDS.tryDock(this); };
        this.onAtlas = e => { if(!e?.repeat) SEA_ATLAS.toggle(this); };
        this.onPerformance = e => {if(!e?.repeat) SEA_PERFORMANCE.toggle();};
        // Q/E/ESPAÇO agora são lidos enquanto estão pressionados por quadro.
        // Não disparar instantaneamente no keydown.
        this.input.keyboard.on('keydown-ESC', this.onPause);
        this.input.keyboard.on('keydown-P', this.onPause);
        this.input.keyboard.on('keydown-F', this.onDock);
        this.input.keyboard.on('keydown-M', this.onAtlas);
        this.input.keyboard.on('keydown-F3', this.onPerformance);
        this.onPauseMenuKey = e => {
            if (this.atlasOpen) {
                if (e.code === 'ArrowDown' || e.code === 'ArrowRight') {
                    e.preventDefault?.(); SEA_ATLAS.focus(this,1);
                } else if (e.code === 'ArrowUp' || e.code === 'ArrowLeft') {
                    e.preventDefault?.(); SEA_ATLAS.focus(this,-1);
                } else if (e.code === 'Enter') {
                    e.preventDefault?.(); SEA_ATLAS.mark(this);
                }
                return;
            }
            if (this.islandDocked) {
                if (e.code === 'ArrowDown' || e.code === 'ArrowUp') {
                    e.preventDefault?.();
                    SEA_ISLANDS.navigate(this,e.code==='ArrowDown'?1:-1);
                } else if (e.code === 'Enter') SEA_ISLANDS.select(this);
                return;
            }
            if (!this.pausedByCaptain || !this.pausePadOptions?.length) return;
            if (e.code === 'ArrowDown') {
                e.preventDefault?.(); this.setPausePadFocus((this.pausePadIndex + 1) % this.pausePadOptions.length);
            } else if (e.code === 'ArrowUp') {
                e.preventDefault?.(); this.setPausePadFocus((this.pausePadIndex - 1 + this.pausePadOptions.length) % this.pausePadOptions.length);
            } else if (e.code === 'Enter') this.pausePadOptions[this.pausePadIndex].onTap();
        };
        this.input.keyboard.on('keydown', this.onPauseMenuKey);
        this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
            this.input.keyboard.off('keydown-SPACE', this.onBoth);
            this.input.keyboard.off('keydown-Q', this.onPort);
            this.input.keyboard.off('keydown-E', this.onStarboard);
            this.input.keyboard.off('keydown-ESC', this.onPause);
            this.input.keyboard.off('keydown-P', this.onPause);
            this.input.keyboard.off('keydown-F', this.onDock);
            this.input.keyboard.off('keydown-M', this.onAtlas);
            this.input.keyboard.off('keydown-F3', this.onPerformance);
            if(typeof SEA_EMERGENT_FX!=='undefined')SEA_EMERGENT_FX.clear(this);
            SEA_PERFORMANCE.detach(this);
            this.input.keyboard.off('keydown', this.onPauseMenuKey);
        });
        // Eventos por pointer: soltar um dedo NÃO cancela o movimento dos demais.
        // Mouse (desktop) usa Phaser. Touch (celular) usa changedTouches diretamente:
        // Phaser pode reciclar a atribuição de pointers quando um de dois dedos sai.
        this.input.on('pointerdown', p => {
            if (!this.isNativeTouchPointer(p)) {
                if (!this.handleCaptainPointer(p.x, p.y)) this.touchStart(p);
            }
        });
        this.input.on('pointermove', p => { if (!this.isNativeTouchPointer(p)) this.touchMove(p); });
        this.input.on('pointerup', p => { if (!this.isNativeTouchPointer(p)) this.touchEnd(p); });
        this.input.on('pointerupoutside', p => { if (!this.isNativeTouchPointer(p)) this.touchEnd(p); });
        if (SEA_TOUCH) this.installNativeTouch();
        this.onLoseFocus = () => this.touchReset();
        window.addEventListener('blur', this.onLoseFocus);
        this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
            this.touchReset();
            this.removeNativeTouch();
            window.removeEventListener('blur', this.onLoseFocus);
        });
        const tip = this.add.text(SEA_VIEW.width / 2, 137,
            (this.contract ? 'CONTRATO · '+SEA_CONTRACTS.offers[this.contract.id].title :
             this.mode === 'mission' ? `MISSÃO ${this.stage}` : 'SANDBOX INFINITO') +
            (SEA_DESKTOP
                ? '\nSEGURE Q/E ATÉ A SALVA · SOLTAR CANCELA A CARGA\nR: IMPULSO PARA FUGIR OU ABALROAR · X NO XBOX'
                : '\nARRASTE O ANALÓGICO PARA NAVEGAR!\nSEGURE ATÉ DISPARAR · SOLTAR CANCELA A CARGA\nCARREGAR DESACELERA · SOLTE PARA REARMAR'), {
                fontFamily: 'Georgia', fontSize: '15px', color: '#ffe4bc', align: 'center', lineSpacing: 6,
                backgroundColor: '#111e29eb', padding: { x: 12, y: 12 }
            }).setOrigin(.5, 0).setDepth(160).setScrollFactor(0);
        this.tweens.add({ targets: tip, alpha: 0, delay: 3700, duration: 950, onComplete: () => tip.destroy() });
        SEA_CAMERA_LAYERS.attach(this);
        this.updateHUD();
    }
    createSeaLayers() {
        // A água V3 fica ancorada no mundo; espuma e névoa são camadas sutis.
        if (SEA_OCEAN_V3.create(this)) {
            this.seaBlood = this.add.tileSprite(SEA_VIEW.width / 2, SEA_VIEW.height / 2, SEA_VIEW.width, SEA_VIEW.height, 'sea-blood').setScrollFactor(0).setDepth(-109).setAlpha(.10);
            this.seaFoam = this.add.tileSprite(SEA_VIEW.width / 2, SEA_VIEW.height / 2, SEA_VIEW.width, SEA_VIEW.height, 'sea-foam').setScrollFactor(0).setDepth(-108).setAlpha(.17);
            this.seaMist = this.add.tileSprite(SEA_VIEW.width / 2, SEA_VIEW.height / 2, SEA_VIEW.width, SEA_VIEW.height, 'sea-mist').setScrollFactor(0).setDepth(-107).setAlpha(.24);
            return;
        }
        // Fallback para falha de carregamento dos chunks WebP.
        this.seaBase = this.add.tileSprite(SEA_VIEW.width / 2, SEA_VIEW.height / 2, SEA_VIEW.width, SEA_VIEW.height, 'sea-base').setScrollFactor(0).setDepth(-110);
        this.seaBlood = this.add.tileSprite(SEA_VIEW.width / 2, SEA_VIEW.height / 2, SEA_VIEW.width, SEA_VIEW.height, 'sea-blood').setScrollFactor(0).setDepth(-109).setAlpha(.85);
        this.seaFoam = this.add.tileSprite(SEA_VIEW.width / 2, SEA_VIEW.height / 2, SEA_VIEW.width, SEA_VIEW.height, 'sea-foam').setScrollFactor(0).setDepth(-108).setAlpha(.56);
        this.seaMist = this.add.tileSprite(SEA_VIEW.width / 2, SEA_VIEW.height / 2, SEA_VIEW.width, SEA_VIEW.height, 'sea-mist').setScrollFactor(0).setDepth(-107).setAlpha(.57);
    }
    drawShipTextures() { return; }
    buildWorld() {
        const rng = new Phaser.Math.RandomDataGenerator(['carcaca-mar-sangue-pwa']);
        const spots = [];
        const kinds = ['reef', 'ruin', 'monastery', 'daegon', 'demeter', 'wreck'];
        // Preserva densidade e espaçamento nos novos trechos do mapa.
        for (let row = 0; row < 5 * SEA_WORLD_SCALE.linear; row++)
            for (let col = 0; col < 7 * SEA_WORLD_SCALE.linear; col++) {
            const x = 295 + col * 628 + rng.between(-145, 145);
            const y = 285 + row * 670 + rng.between(-150, 150);
            if (Math.hypot(x - this.W / 2, y - this.H / 2) < 570) continue;
            spots.push([x, y, rng.between(52, 108), kinds[(row * 7 * SEA_WORLD_SCALE.linear + col) % kinds.length]]);
        }
        for (let i = 0; i < 35 * SEA_WORLD_SCALE.linear ** 2; i++) {
            const x = rng.between(150, this.W - 150), y = rng.between(150, this.H - 150), radius = rng.between(22, 52);
            if (Math.hypot(x - this.W / 2, y - this.H / 2) < 550) continue;
            if (spots.some(z => Math.hypot(z[0] - x, z[1] - y) < z[2] + radius + 90)) continue;
            spots.push([x, y, radius, radius < 34 ? 'reef' : kinds[rng.between(0, kinds.length - 1)]]);
        }
        const labels = ['COSTA SUL', 'DENTES DE DAEGON', 'ILHA DAS TARTARUGAS', 'FAROL VERMELHO', 'RECIFES TABAXI', 'RUÍNAS DE TETRA', 'PORTO DE SAL', 'ILHA DO TEMPLO'];
        const keyMap = { reef: 'island-reef', ruin: 'island-ruin', monastery: 'island-monastery', daegon: 'island-daegon', demeter: 'island-demeter', wreck: 'island-wreck', parley: 'island-wreck' };
        // Exactly one of the existing wreck landmarks hosts the political
        // encounter per voyage; position, dimensions and RNG are unchanged.
        let parleyPlaced = false;
        spots.forEach(([x, y, radius, baseKind], i) => {
            const kind = baseKind === 'wreck' && !parleyPlaced ? 'parley' : baseKind;
            if(kind === 'parley') parleyPlaced = true;
            this.islands.push({ id: i, x, y, radius, kind });
            const islandScaleMap = { reef: 1.0, ruin: 1.0, monastery: 1.08, daegon: 1.0, demeter: 1.08, wreck: 1.08 };
            const img = this.add.image(x, y, keyMap[kind] || 'island-reef').setDepth(0).setScale(((radius * 2.8) / 256) * (islandScaleMap[kind] || 1));
            this.islands[this.islands.length-1].image=img;
            if (kind !== 'reef') {
                const tint = kind === 'demeter' ? 0xb6e6b1 : kind === 'daegon' ? 0xcf7894 : 0x82bbb4;
                const glow = this.add.image(x + radius*.12, y - radius*.16, 'fx-shrine-glow')
                    .setScale(Math.max(.7,radius/46)).setTint(tint).setAlpha(.28).setDepth(1);
                this.landmarkGlows.push({ glow, x, y, kind, islandId:i, phase: i*.51,
                    alpha: kind==='demeter'?.52:.30, nextSparkAt:1.2+(i%13)*.68 });
            }
            if (radius > 82 && i % 3 === 0) {
                this.add.text(x, y + radius + 25, labels[i % labels.length], {
                    fontFamily: 'monospace', fontSize: '13px', color: kind === 'demeter' ? '#dde7d2' : '#e1bca0',
                    backgroundColor: '#151b24a9', padding: { x: 5, y: 3 }
                }).setOrigin(.5).setDepth(4);
            }
        });
        for (let i = 0; i < 52 * SEA_WORLD_SCALE.linear ** 2; i++) {
            const x = rng.between(130, this.W - 130), y = rng.between(130, this.H - 130);
            if (this.islands.some(isl => Math.hypot(isl.x - x, isl.y - y) < isl.radius + 55)) continue;
            this.dropTreasure(x, y, false, 10 + Math.floor(this.currentDifficulty * 1.1) + rng.between(0, 14));
        }
        for (let i = 0; i < 16 * SEA_WORLD_SCALE.linear ** 2; i++) {
            const x = rng.between(120, this.W - 120), y = rng.between(120, this.H - 120);
            if (this.islands.some(isl => Math.hypot(isl.x - x, isl.y - y) < isl.radius + 60)) continue;
            const kind = i % 2 ? 'treasure-crate' : 'treasure-chest';
            const s = this.add.image(x, y, kind, kind==='treasure-chest'?0:undefined)
                .setDepth(.2).setAlpha(.34).setRotation((i % 7) * .3)
                .setScale((0.42 + (i % 3) * .06) * (kind==='treasure-chest'?.22:1.6));
            this.flotsam.push({ sprite: s, y, phase: i*.63 });
        }
        const border = this.add.graphics().setDepth(2).lineStyle(6, 0xba8c77, .36);
        border.strokeRect(5, 5, this.W - 10, this.H - 10);
    }
    findWaterSpot(x, y, radius = 200) {
        for (let attempt = 0; attempt < 90; attempt++) {
            let px = attempt ? Phaser.Math.Between(120, this.W - 120) : x;
            let py = attempt ? Phaser.Math.Between(120, this.H - 120) : y;
            if (Math.hypot(px - this.W / 2, py - this.H / 2) < 300 && attempt > 0) continue;
            if (!this.islands.some(isl => Math.hypot(isl.x - px, isl.y - py) < isl.radius + radius)) return { x: px, y: py };
        }
        return { x: this.W / 2, y: this.H / 2 };
    }
    drawSea(t) {
        if (!this.seaBase) return;
        const sx = this.cameras.main.scrollX || 0, sy = this.cameras.main.scrollY || 0;
        if (this.seaV3Active) {
            SEA_OCEAN_V3.update(this, t);
        } else {
            this.seaBase.tilePositionX = sx * .18 + t * 9;
            this.seaBase.tilePositionY = sy * .10 + t * 6;
        }
        // Camadas antigas preservadas com opacidade menor sobre o novo oceano.
        this.seaBlood.tilePositionX = sx * .25 + t * 16;
        this.seaBlood.tilePositionY = sy * .16 + t * 10;
        this.seaFoam.tilePositionX = sx * .40 + t * 20;
        this.seaFoam.tilePositionY = sy * .28 + t * 15;
        this.seaMist.tilePositionX = sx * .08 - t * 3;
        this.seaMist.tilePositionY = sy * .05 - t * 2;
    }
    chooseFoe(seed = 0) {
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
        enemy.bar = this.add.graphics().setDepth(22);
        enemy.label = this.add.text(pos.x, pos.y - f.radius - 54, f.name+(enemy.navalRole?' · '+enemy.navalRole.label:''), {
            fontFamily: 'monospace', fontSize: '12px', color: elite ? '#ffe2a2' : '#edb6b8',
            backgroundColor: '#131720bd', padding: { x: 2, y: 2 }
        }).setOrigin(.5).setDepth(24);
        this.enemies.push(enemy);
        SEA_FACTION_POLITICS.markEnemy(this,enemy,options);
        SEA_CONTRACT_EFFECTS.onSpawn(this,enemy,options);
        if(type==='dagon') this.spawnDagonEyes(3);
        // O Senhor só invoca olhos ao perder integridade; diferente do Arauto.
        return enemy;
    }
    dropTreasure(x, y, fromEnemy = false, value = 14) {
        const coin=this.add.container(x,y).setDepth(8);
        const kind=fromEnemy?'treasure-chest':((Math.floor(x+y+value)%3===0)?'treasure-crate':'treasure-coin');
        // O baú mantém proporções no jogo apesar do novo quadro-fonte de 512x682.
        const scaleMap={'treasure-coin':.16,'treasure-crate':.84,'treasure-chest':.22};
        const sprite=this.add.image(0,0,kind,(kind==='treasure-chest'||kind==='treasure-coin')?0:undefined)
            .setScale(scaleMap[kind]||.38).setAngle(((x+y)%18)-9);
        coin.add(sprite);
        const sparkle=this.add.image(0,-22,'fx-gold-0').setScale(fromEnemy?1.02:.72).setAlpha(.72);
        coin.add(sparkle);
        this.treasures.push({x,y,coin,value:Math.round(value),taken:false,phase:(x+y)*.021,
            sparkle,chestSprite:kind==='treasure-chest'?sprite:null,chestFrame:0,
            coinSprite:kind==='treasure-coin'?sprite:null,coinFrame:0});
    }
    updateImpulse(dt,pad) {
        const held=!!this.keys?.R?.isDown;
        const pressed=(held&&!this.impulseKeyHeld)||!!pad?.just?.[2]||!!this.impulseTapQueued;
        this.impulseKeyHeld=held;this.impulseTapQueued=false;
        this.impulseRemaining=Math.max(0,(this.impulseRemaining||0)-Math.max(0,dt));
        if(!pressed||this.ended||this.sinking||this.atlasOpen||this.pausedByCaptain||this.islandDocked)return false;
        if(!SEA_IMPULSE.ready(this.elapsed,this.lastImpulseAt,this.profile?.levels?.impulso||0))return false;
        this.lastImpulseAt=this.elapsed;this.impulseRemaining=SEA_IMPULSE.duration;
        const fx=Math.sin(this.player.rotation),fy=-Math.cos(this.player.rotation);
        this.playerVelocity.x+=fx*SEA_IMPULSE.thrust(this.shipStats.maxSpeed);
        this.playerVelocity.y+=fy*SEA_IMPULSE.thrust(this.shipStats.maxSpeed);
        const sp=Math.hypot(this.playerVelocity.x,this.playerVelocity.y),cap=this.shipStats.maxSpeed*SEA_IMPULSE.speedFactor(this.impulseRemaining);
        if(sp>cap){this.playerVelocity.x*=cap/sp;this.playerVelocity.y*=cap/sp;}
        this.resetCannonCharge();
        this.cannonNeedsRelease.port=true;this.cannonNeedsRelease.starboard=true;
        this.cameras?.main?.shake?.(110,.0011);
        return true;
    }
    createHUD() {
        this.add.rectangle(SEA_DESKTOP ? 266 : 240, 51, SEA_DESKTOP ? 532 : 480, 101, 0x080e12, .97).setScrollFactor(0).setDepth(90);
        this.add.rectangle(SEA_DESKTOP ? 266 : 240, 51, SEA_DESKTOP ? 524 : 472, 93, 0x11171a, .92).setStrokeStyle(1, 0x715b45, .9).setScrollFactor(0).setDepth(91);
        // Maré Negra 3.2: graphic trim never intercepts gameplay pointers.
        this.add.rectangle(SEA_DESKTOP ? 266 : 240, 3, SEA_DESKTOP ? 518 : 466, 3, 0x8e3940, .8).setScrollFactor(0).setDepth(92);
        this.add.rectangle(SEA_DESKTOP ? 266 : 240, 30, SEA_DESKTOP ? 502 : 458, 1, 0x534337, .8).setScrollFactor(0).setDepth(92);
        this.damageFlash = this.add.rectangle(SEA_VIEW.width / 2, SEA_VIEW.height / 2,
            SEA_VIEW.width, SEA_VIEW.height, 0x99283a, 0).setScrollFactor(0).setDepth(82);
        this.statusBars=this.add.graphics().setScrollFactor(0).setDepth(101);
        this.add.text(14, 9, this.mode === 'mission' ? `MISSÃO ${this.stage} · ${this.missionBoss==='dagon_senhor' ? 'Dagon, Senhor das Profundezas' : SEA_MISSION_TITLES[(this.stage - 1) % SEA_MISSION_TITLES.length]}` : `O MAR DE SANGUE · SANDBOX ONDA ${this.wave}`, {
            fontFamily: 'Georgia', fontSize: '14px', fontStyle: 'bold', color: '#ddc5a4'
        }).setScrollFactor(0).setDepth(100);
        // No celular, mostrar o casco ATUAL / MÁXIMO em fonte grande.
        // Ouro e velocidade continuam visíveis, em um bloco separado.
        this.hud = this.add.text(14, SEA_TOUCH?33:37, '', {
            fontFamily:'monospace',fontSize:SEA_TOUCH?'24px':'12px',
            fontStyle:SEA_TOUCH?'bold':'normal',color:'#f3e8d5',
            stroke:SEA_TOUCH?'#060a0d':undefined,
            strokeThickness:SEA_TOUCH?3:0
        }).setScrollFactor(0).setDepth(103);
        this.hudResources=SEA_TOUCH?this.add.text(290,35,'',{
            fontFamily:'monospace',fontSize:'15px',fontStyle:'bold',
            color:'#e9cb9d',lineSpacing:1,
            stroke:'#060a0d',strokeThickness:2
        }).setScrollFactor(0).setDepth(103):null;
        this.quest = this.add.text(15, SEA_TOUCH?69:63, '', {
            fontFamily: 'monospace', fontSize: '12px', color: '#d2b58f'
        }).setScrollFactor(0).setDepth(100);
        // Botão visível em desktop e celular; clique e toque passam pelo mesmo
        // roteador, evitando disputas entre Phaser e o joystick nativo.
        this.pauseButtonHitbox = {x: SEA_DESKTOP ? 454 : 412, y: 78, w: 120, h: 40};
        const ph=this.pauseButtonHitbox;
        this.add.rectangle(ph.x,ph.y,ph.w,ph.h,0x301d22,.99)
            .setStrokeStyle(2,0xb98e72).setDepth(111).setScrollFactor(0);
        this.add.text(ph.x,ph.y,'☰ PAUSA',{
            fontFamily:'Georgia',fontSize:'16px',fontStyle:'bold',color:'#f3d6b5'
        }).setOrigin(.5).setDepth(112).setScrollFactor(0);
        // O botão existe em desktop e mobile; o toque nativo passa pelo roteador.
        const ib=this.impulseButtonHitbox={x:1104,y:630,w:94,h:94};
        // O botão de impulso é parte do HUD de combate. Texto de recarga discreto.
        // Two persistent readouts above the existing combat console; no new hitboxes.
        this.batteryReadouts=Object.fromEntries([['port',1051,'BOMBORDO'],['starboard',1158,'ESTIBORDO']].map(([side,x,label])=>
            [side,this.add.text(x,437,label+'\n',{
                fontFamily:'monospace',fontSize:'13px',fontStyle:'bold',align:'center',
                color:'#ddc5a4',backgroundColor:'#101014e6',padding:{x:4,y:3},lineSpacing:2
            }).setOrigin(.5).setScrollFactor(0).setDepth(114)]));
        this.impulseButtonText=this.add.text(1104,699,'',{
            fontFamily:'monospace',fontSize:'11px',fontStyle:'bold',color:'#f3d6a8',align:'center',
            backgroundColor:'#101014aa',padding:{x:3,y:1}
        }).setOrigin(.5).setScrollFactor(0).setDepth(114);
        if (!SEA_DESKTOP) this.add.text(240, 566, 'ANALÓGICO: RUMO / PROPULSÃO    •    CANHÕES LATERAIS', {
            fontFamily: 'monospace', fontSize: '10px', color: '#bbab93',
            stroke: '#101720', strokeThickness: 3
        }).setOrigin(.5).setScrollFactor(0).setDepth(103);
        this.impactMessage = this.add.text(SEA_VIEW.width / 2, 125, '', { fontFamily: 'monospace', fontSize: '16px',
            color: '#f3d8b1', align: 'center', backgroundColor: '#241419df', padding: { x: 8, y: 5 }
        }).setOrigin(.5).setScrollFactor(0).setDepth(140).setAlpha(0);
        // Voyage-local salvage feedback, independent of mission and combat messages.
        this.lootReadout=this.add.text(14,108,'',{
            fontFamily:'monospace',fontSize:'12px',color:'#e6c88b',
            backgroundColor:'#101014dc',padding:{x:5,y:3},lineSpacing:2
        }).setScrollFactor(0).setDepth(112).setVisible(false);
        this.crewReadout=this.add.text(14,170,'',{
            fontFamily:'monospace',fontSize:'12px',color:'#d6c4a8',
            backgroundColor:'#101014dc',padding:{x:5,y:3}
        }).setScrollFactor(0).setDepth(112).setVisible(false);
        this.rescueReadout=this.add.text(14,265,'',{
            fontFamily:'monospace',fontSize:'12px',color:'#b9f2dc',
            backgroundColor:'#101014dc',padding:{x:5,y:3},lineSpacing:2
        }).setScrollFactor(0).setDepth(112).setVisible(false);
        this.lootRecent=null;
        this.lootScanAt=0;
        this.lootNearby=null;
        this.radar = this.add.graphics().setScrollFactor(0).setDepth(110);
        this.add.text(SEA_DESKTOP ? SEA_VIEW.width - 112 : 390, 144, 'CARTA · M', { fontFamily: 'monospace', fontSize: '10px', color: '#c3ae8c' })
            .setScrollFactor(0).setDepth(112);
        // Compact radar key, separate from its existing touch target.
        this.add.text(SEA_DESKTOP?SEA_VIEW.width-126:338,124,'+ ALIADO  □ AVARIADO',{
            fontFamily:'monospace',fontSize:'9px',color:'#b7e3bf',
            backgroundColor:'#091014d9',padding:{x:2,y:1}
        }).setScrollFactor(0).setDepth(112);
        // A small sea/curse badge sits BELOW the unchanged radar.
        this.hudConditions=this.add.text(SEA_DESKTOP?SEA_VIEW.width-126:338,239,'',{
            fontFamily:'monospace',fontSize:'10px',fontStyle:'bold',color:'#c8b2a0',
            lineSpacing:2,backgroundColor:'#091014d9',padding:{x:5,y:4},
            wordWrap:{width:132}
        }).setScrollFactor(0).setDepth(112);
    }
    createTouchControls() {
        // HUDs separados: os desenhos podem ser redimensionados sem mudar as áreas de toque.
        // No PC, a interface de toque nunca é criada.
        if (!SEA_TOUCH) return;
        const helm=this.add.image(140, 573, 'hud-helm-landscape')
            .setDisplaySize(270, 270).setScrollFactor(0).setDepth(102).setAlpha(.94);
        const combat=this.add.image(1104, 576, 'hud-combat-landscape')
            .setDisplaySize(320, 240).setScrollFactor(0).setDepth(102).setAlpha(.96);
        const jc={x:140,y:576}, port={x:1051,y:548}, starboard={x:1158,y:548};
        this.joystick.centerX=jc.x; this.joystick.centerY=jc.y; this.joystick.radius=55;
        const shadow=this.add.circle(jc.x+2,jc.y+4,25,0x140d0c,.66)
            .setScrollFactor(0).setDepth(110);
        const knob=this.add.circle(jc.x,jc.y,24,0x704d2b,1)
            .setStrokeStyle(3,0xc79058,.96).setScrollFactor(0).setDepth(111);
        const inner=this.add.circle(jc.x,jc.y,10,0x25303d,.92)
            .setStrokeStyle(2,0xd8b17a,.8).setScrollFactor(0).setDepth(112);
        this.joystick.knob=knob;this.joystick.shadow=shadow;this.joystick.inner=inner;
        this.cannonHighlights={
            port:this.add.circle(port.x,port.y,38,0xffb35d,0).setScrollFactor(0).setDepth(108),
            starboard:this.add.circle(starboard.x,starboard.y,38,0xffb35d,0).setScrollFactor(0).setDepth(108)
        };
        this.touchLayout={
            joystick:{x:jc.x,y:jc.y,radius:94},
            port:{x:port.x,y:port.y,radius:48},
            starboard:{x:starboard.x,y:starboard.y,radius:48}
        };
        this.cannonUiFx={port,starboard};
        this.touchControlObjects.push(helm,combat,shadow,knob,inner,...Object.values(this.cannonHighlights));
    }
    syncTouchControls() {
        const visible=SEA_CONTROL_MODE.touchEnabled();
        if (!visible) this.touchReset();
        for (const obj of this.touchControlObjects) obj.setVisible(visible);
        // Leituras de recarga continuam úteis com teclado e controle,
        // mas ficam numa faixa discreta, fora do painel tátil.
        this.batteryReadouts?.port?.setPosition(1051,visible?437:655);
        this.batteryReadouts?.starboard?.setPosition(1158,visible?437:655);
    }
    isNativeTouchPointer(pointer) {
        const event = pointer?.event;
        return event && (event.pointerType === 'touch' ||
            event.type?.startsWith('touch') || 'changedTouches' in event);
    }
    installNativeTouch() {
        this.touchCanvas = this.game.canvas;
        const options = { passive: false };
        this.nativeTouchHandlers = {};
        const consume = (kind, event) => {
            if (!this.scene.isActive() || this.ended) return;
            event.preventDefault();
            const rect = this.touchCanvas.getBoundingClientRect();
            const xScale = this.scale.width / Math.max(1, rect.width);
            const yScale = this.scale.height / Math.max(1, rect.height);
            for (const touch of Array.from(event.changedTouches || [])) {
                const point = { id: `touch-${touch.identifier}`,
                    x: (touch.clientX - rect.left) * xScale,
                    y: (touch.clientY - rect.top) * yScale };
                if (kind === 'start' && !this.handleCaptainPointer(point.x,point.y)) this.touchStart(point);
                if (kind === 'move') this.touchMove(point);
                if (kind === 'end') this.touchEnd(point);
            }
        };
        const handlers = {
            touchstart: e => consume('start', e),
            touchmove: e => consume('move', e),
            touchend: e => consume('end', e),
            touchcancel: e => consume('end', e)
        };
        for (const [type, fn] of Object.entries(handlers)) this.touchCanvas.addEventListener(type, fn, options);
        this.nativeTouchHandlers = handlers;
    }
    removeNativeTouch() {
        if (this.touchCanvas && this.nativeTouchHandlers)
            for (const [type, fn] of Object.entries(this.nativeTouchHandlers))
                this.touchCanvas.removeEventListener(type, fn);
        this.nativeTouchHandlers = null;
    }
    touchStart(pointer) {
        if (this.ended || this.pausedByCaptain || this.islandDocked || this.atlasOpen || !pointer) return;
        if (!SEA_CONTROL_MODE.touchEnabled() || !this.touchLayout) return;
        const { joystick, port, starboard } = this.touchLayout;
        const near = (area) => Math.hypot(pointer.x - area.x, pointer.y - area.y) <= area.radius;
        if (near(joystick) && this.joystick.id === null) {
            this.joystick.id = pointer.id;
            this.touchMove(pointer);
            return;
        }
        // Canhões são independentes e funcionam enquanto o primeiro dedo gira o leme.
        // Ambas as baterias também podem ser acionadas com dois dedos diferentes.
        if (near(port) || near(starboard)) {
            const side = near(port) ? 'port' : 'starboard';
            this.cannonPointers.set(pointer.id, side);
            this.updateCannonHighlights();
        }
    }
    touchMove(pointer) {
        if (!SEA_CONTROL_MODE.touchEnabled() || !pointer || this.joystick.id !== pointer.id || !this.touchLayout) return;
        const j = this.joystick;
        let x = (pointer.x - j.centerX) / j.radius;
        let y = (pointer.y - j.centerY) / j.radius;
        const magnitude = Math.hypot(x, y);
        if (magnitude > 1) { x /= magnitude; y /= magnitude; }
        // Eixos analógicos com zona morta: desvio sutil é suave; centro não deriva.
        const remap = v => Math.abs(v) < j.deadzone ? 0 : Math.sign(v) *
            (Math.abs(v) - j.deadzone) / (1 - j.deadzone);
        j.x = remap(x); j.y = remap(y);
        const dx = x * j.radius, dy = y * j.radius;
        j.knob?.setPosition(j.centerX + dx, j.centerY + dy);
        j.shadow?.setPosition(j.centerX + dx + 2, j.centerY + dy + 4);
        j.inner?.setPosition(j.centerX + dx, j.centerY + dy);
    }
    touchEnd(pointer) {
        if (!pointer) return;
        if (this.joystick?.id === pointer.id) this.releaseJoystick();
        this.cannonPointers?.delete(pointer.id);
        this.updateCannonHighlights();
    }
    releaseJoystick() {
        const j = this.joystick;
        if (!j) return;
        j.id = null; j.x = 0; j.y = 0;
        j.knob?.setPosition(j.centerX, j.centerY);
        j.shadow?.setPosition(j.centerX + 2, j.centerY + 4);
        j.inner?.setPosition(j.centerX, j.centerY);
    }
    updateCannonHighlights() {
        if (!this.cannonHighlights) return;
        const sides = new Set(this.cannonPointers.values());
        for (const [side, circle] of Object.entries(this.cannonHighlights)) {
            circle.setAlpha(sides.has(side) ? .16 : 0);
        }
    }
    touchReset() {
        this.resetCannonCharge();
        this.releaseJoystick();
        this.cannonPointers?.clear();
        this.impulseTapQueued=false;
        this.updateCannonHighlights();
    }
    resetCannonCharge() {
        if(!this.cannonCharge)return;
        // Pausa, Atlas, atracação e perda de foco interrompem a preparação.
        // Não permitir que um botão ainda pressionado reinicie a carga
        // ao fechar o modal; requer uma nova soltura.
        for(const side of ['port','starboard']){
            if(this.cannonCharge[side]>0)this.cannonNeedsRelease[side]=true;
            this.cannonCharge[side]=0;
        }
        this.cannonBracing=0;
        if(typeof SEA_CHARGE_FX!=='undefined')SEA_CHARGE_FX.clear(this);
    }
    updateCannonCharge(dt,pad) {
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
        }
        return fired;
    }
    v15Burst(x,y,start=0,scale=1) {
        if (!this.textures.exists('v15-fx-'+start) || this.effectsActive >= this.effectsLimit) return;
        const spr=this.add.image(x,y,'v15-fx-'+start).setScale(scale).setDepth(48);
        this.effectsActive++;
        for(let i=1;i<4;i++) this.time.delayedCall(i*70,()=>{
            if(spr.active && this.textures.exists('v15-fx-'+(start+i))) spr.setTexture('v15-fx-'+(start+i));
        });
        this.time.delayedCall(300,()=>{if(spr.active)spr.destroy();this.effectsActive=Math.max(0,this.effectsActive-1);});
    }
    triggerCannonUiFx(side) {
        const pos = this.cannonUiFx?.[side];
        if (!SEA_CONTROL_MODE.touchEnabled() || !pos || !this.textures.exists('fx-muzzle-0')) return;
        const spr = this.add.image(pos.x, pos.y, 'fx-muzzle-0').setScrollFactor(0).setDepth(113).setScale(0.25);
        const frames = ['v15-fx-0','v15-fx-1','v15-fx-2'];
        if (this.textures.exists(frames[0])) spr.setTexture(frames[0]);
        frames.slice(1).forEach((frame, i) => this.time.delayedCall((i + 1) * 55, () => { if (spr.active) spr.setTexture(frame); }));
        this.tweens.add({ targets: spr, alpha: 0, duration: 190, delay: 70, onComplete: () => spr.destroy() });
        const highlight = this.cannonHighlights?.[side];
        if (highlight) { highlight.setAlpha(.22); this.tweens.add({ targets: highlight, alpha: 0, duration: 180 }); }
    }

    makeShot(x, y, vx, vy, friendly, damage = 9, ttl = 1.5) {
        const sprite = this.add.circle(x, y, friendly ? 10 : 11, friendly ? 0xffd6a1 : 0xd78aa5)
            .setStrokeStyle(2, friendly ? 0xffffff : 0x512a47).setDepth(30).setAlpha(.95);
        this.shots.push({ x, y, px: x, py: y, vx, vy, friendly, object: sprite, ttl, damage });
    }
    burst(x,y,kind='blast',scale=1) {
        if(this.ended || this.effectsActive >= this.effectsLimit) return;
        const key = 'fx-'+kind+'-0';
        if(!this.textures.exists(key))return;
        const spr=this.add.image(x,y,key).setScale(scale).setDepth(46);
        this.effectsActive++;
        const duration=kind==='smoke'?520:kind==='violet'?500:340;
        this.tweens.add({targets:spr,alpha:0,scale:scale*1.22,duration,
            onUpdate: tween => { if(spr.active) spr.setTexture('fx-'+kind+'-'+Math.min(3,Math.floor(tween.progress*4))); },
            onComplete:()=>{if(spr.active)spr.destroy();this.effectsActive=Math.max(0,this.effectsActive-1);}});
    }
    animateWorldVisuals(dt=.016) {
        SEA_COMBAT.animate(this);
        // Throttled visual update. Physics uses unmodified player/enemy positions.
        const t=this.elapsed;
        if(this.playerShipAnimated && this.playerSprite?.active){
            const frame=Math.floor(t*this.playerShipAnimation.fps)%this.playerShipAnimation.frameCount;
            if(frame!==this.playerShipFrame){
                this.playerSprite.setFrame(frame);
                this.playerShipFrame=frame;
            }
        }
        if(this.playerVisual) {
            this.recoilVisual=(this.recoilVisual||0)*Math.exp(-8*Math.max(0,Math.min(dt,.05)));
            this.playerVisual.x=this.recoilVisual;
            this.playerVisual.y=Math.sin(t*3.5)*1.5;
            this.playerVisual.rotation=Math.sin(t*2.1)*.025;
        }
        const speed=Math.hypot(this.playerVelocity.x,this.playerVelocity.y);
        if(this.playerWake) {
            this.playerWake.setPosition(this.player.x - Math.sin(this.player.rotation)*62,
                this.player.y + Math.cos(this.player.rotation)*62)
                .setRotation(this.player.rotation).setTexture(SEA_VISUALS.cyclic('foam',t))
                .setAlpha(Math.min(.75, speed/175));
        }
        for(const e of this.enemies) {
            if(e.dead || !e.ship?.active)continue;
            const near=SEA_VISUALS.distance2(e.x,e.y,this.player.x,this.player.y)<1100*1100;
            if(!near) {e.ship.setVisible(false);e.wake?.setVisible(false);if(e.bar)e.bar.setVisible(false);if(e.label)e.label.setVisible(false);continue;}
            e.ship.setVisible(true);e.wake?.setVisible(true);if(e.bar)e.bar.setVisible(true);if(e.label)e.label.setVisible(true);
            const pulse=Math.sin(t*(e.boss?2.35:3.4)+e.visualPhase);
            if((e.type==='dagon' && e.ship.texture.key==='dagon-animated') ||
               (e.type==='dagon_senhor' && e.ship.texture.key==='dagon-lord-animated')){
                // Quatro quadros em sequência, sem aplicar heading à imagem.
                // Apenas a textura muda; IA, redemoinhos e conjurações continuam intactos.
                const frame=Math.floor((t*(e.type==='dagon_senhor'?2.5:4)+e.visualPhase)%4);
                if(e.dagonFrame!==frame){
                    e.ship.setFrame(frame);
                    e.dagonFrame=frame;
                }
            }
            if(e.type==='olho_dagon' && e.ship.texture.key==='dagon-eye-animated'){
                // 0 submerso, 1 emerge, 2/3 visível alternando para atacar.
                // Retorno 1 -> 0 representa o mergulho; sprite nunca gira.
                const phase=((t-e.eyeBornAt+e.visualPhase*.3)%9+9)%9;
                const frame=phase<1.1?0:phase<1.65?1:phase<6.55?(Math.floor(phase*3)%2?3:2):phase<7.15?1:0;
                e.eyeHidden=frame<2;
                if(e.eyeFrame!==frame){e.ship.setFrame(frame);e.eyeFrame=frame;}
            }
            if(e.type==='tentaculo' && e.ship.texture.key==='tentacle-animated'){
                // Oscilação natural: 1-2-3-4-3-2 a cada 175 ms.
                // Altera somente o quadro visual; física e ataques intactos.
                const sequence=[0,1,2,3,2,1];
                const frame=sequence[Math.floor((t*1000/175+e.visualPhase)%sequence.length)];
                if(e.tentacleFrame!==frame){e.ship.setFrame(frame);e.tentacleFrame=frame;}
            }
            if(e.type==='cultista' && e.ship.texture.key==='cult-barge-animated'){
                // Vela e tentáculos oscilam em quatro quadros; não mudam a física.
                const frame=Math.floor((t*3+e.visualPhase)%4);
                if(e.cultFrame!==frame){e.ship.setFrame(frame);e.cultFrame=frame;}
            }
            if(e.type==='kraken' && e.ship.texture.key==='kraken-animated'){
                // Apenas animação visual de 4 fps; o Kraken mantém a própria
                // orientação, comportamento, tentáculos e colisões.
                const frame=Math.floor((t*4+e.visualPhase)%4);
                if(e.krakenFrame!==frame){e.ship.setFrame(frame);e.krakenFrame=frame;}
            }
            if(e.type==='caranguejo' && e.ship.texture.key==='foe-shell'){
                // Água e pinças serpenteiam em 0-1-2-3-2-1; orientação fixa.
                // Física, alcance, IA e colisões do Guardião ficam intactos.
                const sequence=[0,1,2,3,2,1];
                const frame=sequence[Math.floor((t*1000/190+e.visualPhase)%sequence.length)];
                if(e.crabFrame!==frame){e.ship.setFrame(frame);e.crabFrame=frame;}
            }
            if(e.type==='tartaruga' && e.ship.texture.key==='foe-turtle'){
                // O templo move-se com a água em 4 quadros, sem girar o casco.
                const sequence=[0,1,2,3,2,1];
                const frame=sequence[Math.floor((t*1000/230+e.visualPhase)%sequence.length)];
                if(e.turtleFrame!==frame){e.ship.setFrame(frame);e.turtleFrame=frame;}
            }
            if(e.type==='afogados' && e.ship.texture.key==='drowned-animated'){
                // Quatro quadros animados, sem mudar rotação, colisões, IA ou ataques.
                const frame=Math.floor((t*4+e.visualPhase)%4);
                if(e.drownedFrame!==frame){e.ship.setFrame(frame);e.drownedFrame=frame;}
            }
            if(e.type==='recife' && e.ship.texture.key==='reef-devourer-animated'){
                // Animação original 1-2-3-4-3-2; apenas apresentação, sem alterar física.
                const sequence=[0,1,2,3,2,1];
                const frame=sequence[Math.floor((t*1000/175+e.visualPhase)%sequence.length)];
                if(e.reefFrame!==frame){e.ship.setFrame(frame);e.reefFrame=frame;}
            }
            if(e.type==='coral' && e.ship.texture.key==='coral-animated'){
                // Coral submerso pulsa em quatro quadros, sempre com rotação visual 0°.
                const frame=Math.floor((t*4+e.visualPhase)%4);
                if(e.coralFrame!==frame){e.ship.setFrame(frame);e.coralFrame=frame;}
            }
            if(e.type==='enguia' && e.ship.texture.key==='eel-swim'){
                // This is a four-frame swim loop; animation never rotates the physics body.
                const frame=Math.floor((t*5.5+e.visualPhase)%4);
                if(e.eelFrame!==frame){e.ship.setFrame(frame);e.eelFrame=frame;}
            }
            if(e.isMonster) {
                const dx=(e.type==='enguia'? .045: .012)*pulse;
                e.ship.setScale(e.spriteScale*(1+dx),e.spriteScale*(1-dx*.48));
                e.ship.setAlpha(e.type==='olho_dagon' && e.eyeHidden ? (e.eyeFrame===0?0:.78) : e.type==='afogados' ? .79+.18*(.5+.5*pulse) : 1);
            } else {
                e.ship.setScale(e.spriteScale);
                e.ship.setAlpha(1);
            }
            e.ship.setY(e.y+Math.sin(t*2.7+e.visualPhase)*(e.boss?2.5:1.15));
            if(e.wake) {
                const sx=Math.sin(e.heading),sy=-Math.cos(e.heading);
                e.wake.setPosition(e.x-sx*e.radius*.85,e.y-sy*e.radius*.85)
                    .setRotation(e.heading).setTexture(SEA_VISUALS.cyclic(e.isMonster?'violet':'foam',t+e.visualPhase))
                    .setAlpha(e.isMonster?.36+Math.abs(pulse)*.28:Math.min(.7,Math.hypot(e.vx,e.vy)/180));
            }
            if(e.flashUntil && this.time.now > e.flashUntil){e.ship.clearTint();e.flashUntil=0;}
        }
        for(const o of this.landmarkGlows){
            if(!o.glow.active)continue;
            if(o.destroyed){o.glow.setVisible(false);continue;}
            const near=SEA_VISUALS.distance2(o.x,o.y,this.player.x,this.player.y)<780*780;
            o.glow.setVisible(near);
            if(near) {
                o.glow.setAlpha(o.alpha*(.55+.45*Math.sin(t*1.7+o.phase)**2));
                // Sparse temple auras. Staggered and limited by the global VFX budget.
                if((o.kind==='demeter'||o.kind==='daegon') &&
                   t>=o.nextSparkAt && this.effectsActive<this.effectsLimit-12){
                    this.burst(o.x,o.y,o.kind==='demeter'?'gold':'violet',.32);
                    o.nextSparkAt=t+5.7+(o.phase%2.8);
                }
            }
        }
        for(const f of this.flotsam){
            if(!f.sprite.active)continue;
            const near=SEA_VISUALS.distance2(f.sprite.x,f.y,this.player.x,this.player.y)<750*750;
            f.sprite.setVisible(near);
            if(near){
                f.sprite.y=f.y+Math.sin(t*1.9+f.phase)*2;
                if(f.sprite.texture.key==='treasure-chest'){
                    const frame=Math.floor((t*4+f.phase)%4);
                    if(f.chestFrame!==frame){f.sprite.setFrame(frame);f.chestFrame=frame;}
                }
            }
        }
        for(const loot of this.treasures){
            if(loot.taken || !loot.coin?.active)continue;
            const near=SEA_VISUALS.distance2(loot.x,loot.y,this.player.x,this.player.y)<750*750;
            loot.coin.setVisible(near);
            if(near){
                loot.coin.y=loot.y-5+Math.sin(t*2.5+loot.phase)*3;
                if(loot.chestSprite?.active){
                    const frame=Math.floor((t*4+loot.phase)%4);
                    if(loot.chestFrame!==frame){loot.chestSprite.setFrame(frame);loot.chestFrame=frame;}
                }
                if(loot.coinSprite?.active){
                    // Oito posições de rotação em 10 FPS, sem mudar coleta ou colisões.
                    const frame=Math.floor((t*10+loot.phase)%8);
                    if(loot.coinFrame!==frame){loot.coinSprite.setFrame(frame);loot.coinFrame=frame;}
                }
                if(loot.sparkle)loot.sparkle.setTexture(SEA_VISUALS.cyclic('gold',t+loot.phase)).setAlpha(.55+.3*Math.sin(t*3+loot.phase)**2);
            }
        }
    }
    pixelFx(name,x,y,scale=1) {
        const key='fx-'+name+'-0';
        if (!this.textures.exists(key)) return;
        const spr=this.add.image(x,y,key).setDepth(44).setScale(scale);
        for(let i=1;i<4;i++)this.time.delayedCall(i*62,()=>{if(spr.active)spr.setTexture('fx-'+name+'-'+i);});
        this.time.delayedCall(260,()=>{if(spr.active)spr.destroy();});
    }
    splash(x, y, color = 0xe4bbc1, r = 6) {
        this.v15Burst(x,y,8,Math.min(.46,Math.max(.16,r/90)));
        const ring = this.add.circle(x, y, r, 0x000000, 0).setStrokeStyle(2, color, .8).setDepth(11);
        this.tweens.add({ targets: ring, scale: 3, alpha: 0, duration: 380, onComplete: () => ring.destroy() });
    }
    damageShip(amount, x, y, source = 'normal') {
        if (this.ended || this.sinking || this.islandDocked || this.elapsed < this.gracePeriod || this.time.now - this.lastImpact < 330) return false;
        this.lastImpact = this.time.now; this.lastDamageTime = this.time.now;
        const reduction = source === 'rock' ? this.shipStats.rockReduction :
            source === 'ram' ? this.shipStats.ramProtection : this.shipStats.armor;
        amount = Math.max(1, Math.round(amount * (1 - reduction)));
        const hpBefore=this.shipHP;
        this.shipHP = Math.max(0, this.shipHP - amount);
        if(Number.isFinite(this.crewMorale))SEA_GUNNERY.playerMoraleHit?.(this,hpBefore-this.shipHP);
        if(this.officerId==='carpenter'&&this.shipHP<=this.maxShipHP*.6)
            SEA_GUNNERY.recordOfficerEvent(this,'hullCrisis');
        this.cameras.main.shake(120, .004); this.burst(x,y,'smoke',.75);
        this.splash(x, y, 0xffd4ad, 11);
        SEA_COMBAT.damagePlayer(this, x, y, amount);
        this.updateHUD();
        if (this.shipHP <= 0) SEA_COMBAT.sinkPlayer(this);
        return true;
    }
    // Exibe fragmentos de madeira, espuma e a força do impacto.
    impactFX(x, y, magnitude, label, isRock = false) {
        this.v15Burst(x,y,12,Math.min(.68,magnitude/580+.18)); this.burst(x,y,'blast',Math.min(2.1,magnitude/120+.7));
        const strength = Phaser.Math.Clamp(magnitude / 170, 0.25, 1);
        this.splash(x, y, isRock ? 0xffbdb1 : 0xffd69d, 9 + strength * 15);
        for (let i = 0; i < 7; i++) {
            const a = Math.PI * 2 * i / 7 + this.elapsed;
            const particle = this.add.circle(x, y, 2 + (i % 3),
                isRock ? 0xb5a8a2 : 0xc78a61).setDepth(42);
            this.tweens.add({ targets: particle,
                x: x + Math.cos(a) * (18 + magnitude * 0.19),
                y: y + Math.sin(a) * (18 + magnitude * 0.19),
                alpha: 0, scale: 0.25, duration: 350 + i * 28,
                onComplete: () => particle.destroy() });
        }
        const text = this.add.text(x, y - 40, label, {
            fontFamily: 'monospace', fontSize: '17px', fontStyle: 'bold',
            color: isRock ? '#ffc2b0' : '#ffe0a4',
            stroke: '#120c12', strokeThickness: 4
        }).setOrigin(0.5).setDepth(55);
        this.tweens.add({ targets: text, y: y - 90, alpha: 0,
            duration: 950, onComplete: () => text.destroy() });
        if (this.impactMessage) {
            this.impactMessage.setText(label);
            this.impactMessage.alpha = 1;
        }
        if (this.impactMessage) this.tweens.add({ targets: this.impactMessage,
            alpha: 0, delay: 700, duration: 420 });
        this.cameras.main.shake(100 + Math.min(125, magnitude),
            0.002 + strength * 0.005);
        SEA_AUDIO.play(isRock ? 'rock' : 'ram', strength * 1.35);
    }

    // Madeira contra rocha: obstáculo sólido, restituição, arrasto e dano.
    // body tem x,y e vx,vy; caso seja o jogador usa playerVelocity.
    collideRock(body, island, isPlayer = false) {
        const dx = body.x - island.x;
        const dy = body.y - island.y;
        const minDist = island.radius + (isPlayer ? this.hullRadius : body.radius);
        const dsq = dx * dx + dy * dy;
        if (dsq >= minDist * minDist) return false;
        const dist = Math.sqrt(dsq);
        const nx = dist > 0.00001 ? dx / dist : 1;
        const ny = dist > 0.00001 ? dy / dist : 0;
        // Resolve penetração ANTES de aplicar forças, evitando atravessar ilhas.
        body.x = island.x + nx * (minDist + 1.2);
        body.y = island.y + ny * (minDist + 1.2);
        const v = isPlayer ? this.playerVelocity : { x: body.vx, y: body.vy };
        const normalSpeed = v.x * nx + v.y * ny;
        if (normalSpeed < 0) {
            const impact = -normalSpeed;
            // Pequeno ricochete e fricção na componente tangencial.
            v.x = (v.x - (1.30 * normalSpeed) * nx) * 0.86;
            v.y = (v.y - (1.30 * normalSpeed) * ny) * 0.86;
            const now = this.time.now;
            if (impact > 29 && now - (body.lastRockContact || -1000) > 620) {
                body.lastRockContact = now;
                const dmg = Phaser.Math.Clamp(Math.round((impact - 16) * 0.17), 3, 30 + this.currentDifficulty * 2);
                if (isPlayer) {
                    this.rockHits++;
                    const hurt = this.damageShip(dmg, body.x, body.y, 'rock');
                    this.impactFX(body.x, body.y, impact,
                        hurt ? `ROCHA -${dmg} CASCO` : 'ROCHA! RICOCHETE', true);
                } else {
                    body.hp -= dmg;
                    this.impactFX(body.x, body.y, impact, `ROCHEDO -${dmg}`, true);
                    if(!(body.capturable&&SEA_BOARDING.onDamage(this,body))&&body.hp<=0)this.sinkEnemy(body,false);
                }
            }
        }
        if (!isPlayer) { body.vx = v.x; body.vy = v.y; }
        return true;
    }

    // Colisão de duas embarcações com conservação aproximada de impulso.
    // O jogador pesa mais do que um barco de patrulha da Corte.
    collideShips(a, b) {
        if (a.dead || b.dead) return false;
        const nx0 = b.x - a.x, ny0 = b.y - a.y;
        const minDist = a.radius + b.radius;
        const sq = nx0 * nx0 + ny0 * ny0;
        if (sq >= minDist * minDist) return false;
        const dist = Math.sqrt(sq);
        const nx = dist > 0.00001 ? nx0 / dist : 1;
        const ny = dist > 0.00001 ? ny0 / dist : 0;
        const invA = 1 / a.mass, invB = 1 / b.mass;
        const penetration = minDist - dist + 0.6;
        a.x -= nx * penetration * invA / (invA + invB);
        a.y -= ny * penetration * invA / (invA + invB);
        b.x += nx * penetration * invB / (invA + invB);
        b.y += ny * penetration * invB / (invA + invB);
        const va = a.isPlayer ? this.playerVelocity : { x: a.vx, y: a.vy };
        const vb = b.isPlayer ? this.playerVelocity : { x: b.vx, y: b.vy };
        const closingSpeed = -((vb.x - va.x) * nx + (vb.y - va.y) * ny);
        if (closingSpeed <= 0) return true;
        // Impulso elástico parcial: faz os dois cascos se repelirem.
        const j = (1 + 0.36) * closingSpeed / (invA + invB);
        va.x -= j * invA * nx;
        va.y -= j * invA * ny;
        vb.x += j * invB * nx;
        vb.y += j * invB * ny;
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
            if (a.hp <= 0) this.sinkEnemy(a, false);
            if (b.hp <= 0) this.sinkEnemy(b, false);
        }
        return true;
    }

    sinkEnemy(enemy, ramming = false) {
        if (enemy.dead) return;
        // Um transporte capturável é incapacitado em vez de conceder uma morte,
        // saque ou progresso de missão. Outros inimigos seguem intocados.
        if(enemy.capturable&&!enemy.captured){
            SEA_BOARDING.onDamage(this,enemy);
            if(enemy.boardingDisabled){enemy.hp=Math.max(1,enemy.hp);return;}
        }
        enemy.dead = true;
        if (this.mode==='sandbox' && !this.contractId && enemy.type==='kraken' &&
            this.sandboxKrakenTriggered) {
            // Derrotar o chefe encerra apenas este ciclo, não a lenda do Kraken.
            this.sandboxKrakenTriggered = false;
            this.sandboxTentacleRebirthFrom = {x:enemy.x,y:enemy.y};
            this.nextTentacleSpawnAt = this.elapsed + 5;
            // O tentáculo que acordou o Kraken não pode permanecer como cópia viva.
            for (const remnant of this.enemies) {
                if (remnant.dead || !remnant.sandboxSentinel) continue;
                remnant.dead = true;
                remnant.ship?.destroy();
                remnant.wake?.destroy();
                remnant.bar?.destroy();
                remnant.label?.destroy();
            }
            this.announce('O KRAKEN RECUOU · SUA SOMBRA VOLTARÁ A VAGAR PELO MAR');
        }
        if (enemy.sandboxDagonEye && !this.sandboxDagonTriggered) this.nextDagonEyeSpawnAt=this.elapsed+12;
        if (enemy.type==='dagon' && this.mode==='sandbox' && this.sandboxDagonTriggered) {
            this.sandboxDagonTriggered=false;
            this.nextDagonEyeSpawnAt=this.elapsed+7;
            for (const eye of this.enemies) if(!eye.dead && eye.type==='olho_dagon') {
                eye.dead=true;eye.ship?.destroy();eye.wake?.destroy();eye.bar?.destroy();eye.label?.destroy();
            }
        }
        if (enemy.sandboxSentinel && !this.sandboxKrakenTriggered)
            this.nextTentacleSpawnAt = this.elapsed + 12;
        SEA_WEATHER.onSink(this, enemy, ramming);
        if(enemy.wake) enemy.wake.destroy();
        this.burst(enemy.x,enemy.y,enemy.boss?'blast':'smoke',enemy.boss?2.4:1.4);
        // Differentiate eldritch dissolution from the splintering of wooden hulls.
        if(this.effectsActive<this.effectsLimit-10 &&
           SEA_VISUALS.distance2(enemy.x,enemy.y,this.player.x,this.player.y)<980*980)
            this.burst(enemy.x,enemy.y,enemy.isMonster?'violet':'splinters',
                enemy.isMonster?(enemy.boss?1.6:.9):(enemy.boss?1.25:.82));
        SEA_COMBAT.sinkEnemy(this, enemy);
        enemy.bar.destroy();
        if (enemy.label) enemy.label.destroy();
        this.dropTreasure(enemy.x, enemy.y, true, enemy.reward);
        this.kills++;
        if (this.objective === 'hunt' && enemy.type === 'fragata') this.huntKills = (this.huntKills || 0) + 1;
        this.totalKills = (this.totalKills || 0) + 1;
        if(Number.isFinite(this.crewMorale)&&(ramming||enemy.featDirectKill)&&!enemy.provoked&&!enemy.neutral&&enemy.reward>0){
            SEA_GUNNERY.playerMoraleChange?.(this,enemy.boss?12:5);
            if(this.officerId==='gunner'&&enemy.featDirectKill)SEA_GUNNERY.recordOfficerEvent(this,'directKill');
        }
        if (enemy.boss) this.bossKills = (this.bossKills || 0) + 1;
        if (this.mode==='mission' && this.objective==='boss' &&
            enemy.type===this.missionBoss) this.missionBossDefeated = true;
        if (ramming) this.rammingSinks++;
        if(this.combatFeats&&(ramming||enemy.featDirectKill)&&!this.ended&&!this.sinking){
            const prize=SEA_GUNNERY.recordFeat(this.combatFeats,ramming?'ram':'kill',enemy,this.elapsed);
            if(prize)this.announce(prize.text);
        }
        this.splash(enemy.x, enemy.y, 0xffc697, 16);
        if(enemy.horrorEncounter){
            const event=SEA_ATLAS.horrorResolve(this,enemy,ramming||enemy.featDirectKill);
            if(event&&typeof SEA_EMERGENT_FX!=='undefined')SEA_EMERGENT_FX.clear(this);
            if(event)this.announce(event.kind==='defeated'?'HORROR VENCIDO · +'+event.active.gold+' OURO NO RETORNO':'O HORROR SE DISSIPOU');
        }
        SEA_CONTRACTS.onSink(this,enemy);
    }

    collideWorldBounds(body, isPlayer = false) {
        const r = isPlayer ? this.hullRadius : body.radius;
        const v = isPlayer ? this.playerVelocity : { x: body.vx, y: body.vy };
        let magnitude = 0;
        if (body.x < r) {
            body.x = r + 1;
            magnitude = Math.max(magnitude, -v.x);
            v.x = Math.abs(v.x) * 0.3;
        }
        if (body.x > this.W - r) {
            body.x = this.W - r - 1;
            magnitude = Math.max(magnitude, v.x);
            v.x = -Math.abs(v.x) * 0.3;
        }
        if (body.y < r) {
            body.y = r + 1;
            magnitude = Math.max(magnitude, -v.y);
            v.y = Math.abs(v.y) * 0.3;
        }
        if (body.y > this.H - r) {
            body.y = this.H - r - 1;
            magnitude = Math.max(magnitude, v.y);
            v.y = -Math.abs(v.y) * 0.3;
        }
        if (!isPlayer) { body.vx = v.x; body.vy = v.y; }
        if (isPlayer && magnitude > 32) {
            const dmg = Phaser.Math.Clamp(Math.round(magnitude * 0.10), 3, 18);
            this.damageShip(dmg, body.x, body.y, 'rock');
            this.impactFX(body.x, body.y, magnitude, `BORDA -${dmg} CASCO`, true);
        }
    }

    update(time, delta) {
        SEA_PERFORMANCE.sample(delta);
        const pad = SEA_GAMEPAD.poll();
        SEA_MUSIC.tick(Math.min((delta || 16) / 1000, .05),
            SEA_MUSIC.resolveMood(this));
        if (this.ended || this.sinking) return;
        if(this.atlasOpen||this.islandDocked||this.pausedByCaptain)
            this.resetCannonCharge();
        // Xbox View (button 8) opens/returns the voyage atlas. Pause and
        // island dialogs take precedence; no fire or ship physics under it.
        if (this.atlasOpen) {
            if(pad.just?.[8] || pad.just?.[1] || pad.just?.[9]) {
                SEA_ATLAS.close(this); return;
            }
            if(pad.just?.[12] || pad.just?.[14]) SEA_ATLAS.focus(this,-1);
            else if(pad.just?.[13] || pad.just?.[15]) SEA_ATLAS.focus(this,1);
            if(pad.just?.[0]) SEA_ATLAS.mark(this);
            return;
        }
        if (pad.just?.[8] && !this.islandDocked && !this.pausedByCaptain) {
            SEA_ATLAS.toggle(this); return;
        }
        if (this.islandDocked) {
            if (pad.just[1] || pad.just[9]) SEA_ISLANDS.close(this);
            else if (pad.just[0]) SEA_ISLANDS.select(this);
            else {
                const dir=pad.up?-1:pad.down?1:0;
                if (!dir) this.islandNavAt=0;
                else if(time>=(this.islandNavAt||0)){
                    SEA_ISLANDS.navigate(this,dir);
                    this.islandNavAt=time+230;
                }
            }
            return;
        }
        if (pad.just[0] && this.islandCandidate?.allowed) {
            SEA_ISLANDS.tryDock(this);
            return;
        }
        if (pad.just[9] || (pad.just[1] && !this.pausedByCaptain)) { this.toggleCaptainMenu(); return; }
        if (this.pausedByCaptain) {
            if (pad.just[1]) { this.toggleCaptainMenu(); return; }
            const move = pad.up ? -1 : pad.down ? 1 : 0;
            if (!move) this.pauseNavAt = 0;
            if (move && time >= (this.pauseNavAt || 0)) {
                this.setPausePadFocus((this.pausePadIndex || 0) + move);
                this.pauseNavAt = time + 235;
            }
            if (pad.just[0]) this.pausePadOptions?.[this.pausePadIndex || 0]?.onTap();
            return;
        }
        const dt = Math.min(delta / 1000, .05);
        this.elapsed += dt; this.waveElapsed += dt;
        // Discovery is only recorded while sailing; no persistent save writes.
        if(this.chartDiscovered && this.elapsed >= (this.chartScanAt||0)) {
            const discovered=SEA_ATLAS.discover(this);
            if(discovered>0&&this.officerId==='navigator')SEA_GUNNERY.recordOfficerEvent(this,'survey');
            this.chartScanAt=this.elapsed+.5;
        }
        if (this.waveElapsed > .065) { this.waveElapsed = 0; this.drawSea(this.elapsed); }
        SEA_PIXEL.seaUpdate(this,dt);
        this.updateImpulse(dt,pad);
        const keyboardTurn = Number(this.keys.RIGHT.isDown || this.keys.D.isDown) -
            Number(this.keys.LEFT.isDown || this.keys.A.isDown);
        const keyboardThrottle = Number(this.keys.UP.isDown || this.keys.W.isDown) -
            Number(this.keys.DOWN.isDown || this.keys.S.isDown);
        const turn = SEA_MATH.clamp(keyboardTurn + this.joystick.x + pad.x, -1, 1);
        const throttle = SEA_MATH.clamp(keyboardThrottle - this.joystick.y - pad.y, -1, 1);
        const turnBonus=this.impulseRemaining>0?(this.shipStats.tactics?.impulseTurn||1):1;
        this.player.rotation += turn * this.shipStats.turnSpeed * turnBonus * dt;
        const faceX = Math.sin(this.player.rotation), faceY = -Math.cos(this.player.rotation);
        const up = throttle > 0.01, down = throttle < -0.01;
        // The charge is deliberate: steering works, but sails/thrust and
        // top speed must be reduced while the gun crew braces for a salvo.
        this.updateCannonCharge(dt,pad);
        const brace=SEA_GUNNERY.brace(this.cannonBracing||0);
        if (up) { this.playerVelocity.x += faceX * this.shipStats.accel * throttle * brace.thrust * dt; this.playerVelocity.y += faceY * this.shipStats.accel * throttle * brace.thrust * dt; }
        if (down) { this.playerVelocity.x += faceX * 210 * throttle * dt; this.playerVelocity.y += faceY * 210 * throttle * dt; }
        const vx = this.playerVelocity.x, vy = this.playerVelocity.y;
        const forward = vx * faceX + vy * faceY;
        const sideX = vx - forward * faceX, sideY = vy - forward * faceY;
        const friction = Math.exp(-((up || down ? .58 : 1.28)+brace.drag)*dt);
        // After a salvo, momentarily preserve lateral inertia; otherwise
        // the original side drag erases the kick almost immediately.
        const lateral = Math.exp(-(this.recoilDamping>0?.75:2.35)*dt);
        this.recoilDamping=Math.max(0,(this.recoilDamping||0)-dt);
        this.playerVelocity.x = (forward * faceX + sideX * lateral) * friction;
        this.playerVelocity.y = (forward * faceY + sideY * lateral) * friction;
        const sp = Math.hypot(this.playerVelocity.x, this.playerVelocity.y);
        const speedCap=this.shipStats.maxSpeed*brace.speed*SEA_IMPULSE.speedFactor(this.impulseRemaining||0);
        if (sp > speedCap) { this.playerVelocity.x *= speedCap / sp; this.playerVelocity.y *= speedCap / sp; }
        this.player.x += this.playerVelocity.x * dt;
        this.player.y += this.playerVelocity.y * dt;
        this.collideWorldBounds(this.player, true);
        for (const isl of this.islands) this.collideRock(this.player, isl, true);
        this.updateEnemies(dt);
        SEA_WEATHER.update(this, dt);
        if (this.sinking) return;
        if(Number.isFinite(this.crewMorale))SEA_GUNNERY.playerMoraleRest?.(this,dt);
        SEA_ISLANDS.update(this,dt);
        for (let i = 0; i < this.enemies.length; i++) {
            const e = this.enemies[i]; if (e.dead) continue;
            if(!(e.type==='olho_dagon' && e.eyeHidden))this.collideShips(this.playerHull, e);
            if (this.ended) break;
            for (let j = i + 1; j < this.enemies.length; j++) if (!this.enemies[j].dead && !(e.type==='olho_dagon'&&e.eyeHidden) &&
                !(this.enemies[j].type==='olho_dagon'&&this.enemies[j].eyeHidden)) this.collideShips(e, this.enemies[j]);
        }
        if (this.ended || this.sinking) return;
        this.speed = Math.round(this.playerVelocity.x * faceX + this.playerVelocity.y * faceY);
        this.paintEnemies();
        this.animateWorldVisuals(dt);
        this.updateShots(dt);
        if (this.sinking) return;
        SEA_CONTRACTS.update(this,dt);
        if (this.ended) return;
        SEA_CONTRACT_EFFECTS.update(this,dt);
        if (this.ended) return;
        SEA_POLITICAL_EVENTS.update(this);
        SEA_FACTION_POLITICS.desertion(this);
        if (this.ended) return;
        this.collectTreasures(dt);
        if(this.rescueState)this.updateSeaRescue(dt);
        if(this.islandDocked){this.updateHUD();return;}
        if(this.horrorState)this.updateSeaHorror();
        this.progressBattle(dt);
        if (this.ended) return;
        if (this.shipStats.repair > 0 && this.elapsed * 1000 - this.lastDamageTime > 5300) {
            const before=this.shipHP;
            this.shipHP = Math.min(this.maxShipHP, this.shipHP + this.shipStats.repair * dt);
            if(this.officerId==='carpenter'){
                this.officerRepairTotal=(this.officerRepairTotal||0)+Math.max(0,this.shipHP-before);
                if(this.officerRepairTotal>=this.maxShipHP*.1)SEA_GUNNERY.recordOfficerEvent(this,'repair');
            }
        }
        this.updateHUD();
    }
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
        // um segundo para escapar; a explosão não persegue o barco.
        if (e.dead || this.ended || this.sinking) return;
        const x = this.player.x, y = this.player.y, radius = 145;
        const sigil = this.add.circle(x, y, radius, 0x811326, .17)
            .setStrokeStyle(4, 0xff445d, .93).setDepth(18);
        this.tweens.add({ targets: sigil, scale: 1.12, alpha: .44, duration: 890 });
        this.announce('DAEGON · SIGILO DE SANGUE! SAIA DO CÍRCULO!');
        this.time.delayedCall(950, () => {
            if (sigil.active) sigil.destroy();
            if (e.dead || this.ended || this.sinking) return;
            this.burst(x, y, 'violet', 1.8);
            this.splash(x, y, 0xee3756, 13);
            if (Math.hypot(this.player.x - x, this.player.y - y) <= radius + this.hullRadius * .35) {
                const hurt = this.damageShip(Math.round(e.atk * .68), x, y, 'cannon');
                if (hurt) {
                    this.curse = Math.min(100, (this.curse || 0) + 12);
                    this.announce('MALDIÇÃO DE DAEGON · +12%');
                }
            }
        });
    }
    enemyFire(e, distance) {
        // Monstros nunca passam pelo emissor de projéteis.
        if(e.isMonster)return;
        const dx = (this.player.x - e.x) / distance, dy = (this.player.y - e.y) / distance;
        const rx = Math.cos(e.heading), ry = Math.sin(e.heading);
        const sign = dx * rx + dy * ry > 0 ? 1 : -1;
        const sideVX = rx * sign, sideVY = ry * sign;
        const fireDX = (e.pattern === 'chase' || e.pattern === 'sniper') ? dx : sideVX;
        const fireDY = (e.pattern === 'chase' || e.pattern === 'sniper') ? dy : sideVY;
        const bullets = e.type === 'cultista' ? 5 : e.boss ? 3 : e.pattern === 'broadside' && (e.type === 'galeao' || e.type === 'tartaruga') ? 2 : 1;
        for (let j = 0; j < bullets; j++) {
            const offset = (j - (bullets - 1) / 2) * (e.type === 'cultista' ? 22 : 15);
            this.makeShot(e.x + fireDX * 31 + Math.sin(e.heading) * offset,
                e.y + fireDY * 31 - Math.cos(e.heading) * offset,
                fireDX * (e.pattern === 'sniper' ? 370 : 265), fireDY * (e.pattern === 'sniper' ? 370 : 265),
                false, e.atk*(e.localDamage?.batteryBroken?.75:1), e.pattern === 'sniper' ? 2.2 : 1.85);
        }
        const impulse=SEA_GUNNERY.recoil(e.atk,bullets,0,e.mass);
        e.vx-=fireDX*impulse;e.vy-=fireDY*impulse;
        this.splash(e.x + fireDX * 29, e.y + fireDY * 29, e.boss ? 0xffac83 : 0xc8a8bd, 7);
        if (distance < 840) SEA_AUDIO.play('enemy', e.boss ? .8 : .46, distance);
    }
    spawnDagonEyes(count=3) {
        for(let i=0;i<count;i++)this.spawnEnemy('olho_dagon',440+i*115,{fromDagon:true});
    }
    summonSandboxDagon(eye) {
        if(this.mode!=='sandbox'||this.contractId||!eye?.sandboxDagonEye||
            (this.enemies?.some(e=>!e.dead&&e.type==='dagon_senhor'))||
            this.sandboxDagonTriggered||this.ended)return null;
        const boss=this.spawnEnemy('dagon',640,{fromEye:true});
        if(!boss)return null;
        this.sandboxDagonTriggered=true;
        this.announce('O OLHO TESTEMUNHOU · DAGON DESPERTOU!');
        this.burst(eye.x,eye.y,'violet',2.3);
        return boss;
    }
    // Garras do Senhor não repetem a investida do Arauto: abrem fendas
    // telegrafadas sob a rota futura do navio. Os olhos são reforços, não gatilhos.
    spawnDagonLordEyes(count=2) {
        for(let i=0;i<count;i++) this.spawnEnemy('olho_dagon',510+i*130,{fromDagon:true});
    }
    dagonLordRift(e) {
        if(e.dead||this.ended)return;
        const r=140, lead=.45;
        const cx=SEA_MATH.clamp(this.player.x+this.playerVelocity.x*lead,r,this.W-r);
        const cy=SEA_MATH.clamp(this.player.y+this.playerVelocity.y*lead,r,this.H-r);
        const warning=this.add.circle(cx,cy,r,0x6e142d,.18)
            .setStrokeStyle(4,0xff93a7,.92).setDepth(36);
        this.tweens.add({targets:warning,alpha:.70,scale:1.06,duration:920,
            onComplete:()=>warning.destroy()});
        this.announce('DAGON · FENDA DE SANGUE! AFASTE-SE!');
        this.time.delayedCall(1050,()=>{
            if(this.ended||this.sinking||e.dead||!e.ship?.active)return;
            this.burst(cx,cy,'violet',2.1);
            this.splash(cx,cy,0xff617b,19);
            if(Math.hypot(this.player.x-cx,this.player.y-cy)<r+this.hullRadius){
                const hurt=this.damageShip(Math.max(1,Math.round(e.atk*.72)),cx,cy,'ram');
                if(hurt){
                    this.curse=Math.min(100,(this.curse||0)+12);
                    this.announce('DAGON · A FOSSA MARCOU SEU CASCO · MALDIÇÃO +12%');
                }
            }
        });
    }
    dagonEyeFire(e,distance) {
        if(e.dead||e.eyeHidden||this.ended)return;
        const dx=(this.player.x-e.x)/Math.max(1,distance);
        const dy=(this.player.y-e.y)/Math.max(1,distance);
        this.makeShot(e.x+dx*28,e.y+dy*28,dx*355,dy*355,false,e.atk,2.1);
        const shot=this.shots[this.shots.length-1];
        if(shot)shot.dagonEyeCurse=25;
        this.splash(e.x,e.y,0xff415e,9);
    }
    summonSandboxKraken(tentacle) {
        if (this.mode !== 'sandbox' || this.contractId || !tentacle?.sandboxSentinel ||
            this.sandboxKrakenTriggered || this.enemies?.some(e=>!e.dead&&e.type==='dagon_senhor') || this.ended) return null;
        const boss = this.spawnEnemy('kraken', 640, {fromTentacle:true});
        if (!boss) return null;
        this.sandboxKrakenTriggered = true;
        this.announce('O TENTÁCULO DESPERTOU O KRAKEN!');
        this.burst(tentacle.x,tentacle.y,'violet',2.2);
        return boss;
    }
    tentacleStrike(e) {
        if (e.dead || this.ended) return;
        const cx=this.player.x+this.playerVelocity.x*.25;
        const cy=this.player.y+this.playerVelocity.y*.25;
        const radius=66;
        const warning=this.add.circle(cx,cy,radius,0x922838,.16)
            .setStrokeStyle(3,0xf3a29b,.9).setDepth(36);
        this.tweens.add({targets:warning,alpha:.58,scale:1.08,duration:370,
            onComplete:()=>warning.destroy()});
        this.time.delayedCall(450,()=>{
            if(this.ended || e.dead || !e.ship?.active) return;
            // Reutiliza o mesmo sprite real do inimigo na investida emergindo.
            const fx=this.add.image(cx,cy,'tentacle-animated',Math.floor(this.elapsed*4)%4)
                .setDepth(36).setScale(.24).setAlpha(.90);
            this.tweens.add({targets:fx,alpha:0,scale:.33,duration:500,
                onComplete:()=>fx.destroy()});
            this.splash(cx,cy,0xf2bcc1,11);
            if(Math.hypot(this.player.x-cx,this.player.y-cy)<radius+this.hullRadius) {
                const hurt=this.damageShip(e.atk,cx,cy,'ram');
                if(hurt) this.summonSandboxKraken(e);
            }
        });
    }
    tentacleAttack(e) {
        if (e.dead || this.ended) return;
        const cx=this.player.x + this.playerVelocity.x*.3, cy=this.player.y + this.playerVelocity.y*.3;
        const r=62;
        // Aviso claro antes do golpe, especialmente em tela de toque.
        const warning=this.add.circle(cx,cy,r,0x922838,.14).setStrokeStyle(3,0xf39d8d,.9).setDepth(36);
        this.tweens.add({ targets:warning,alpha:.52,scale:1.10,duration:470,onComplete:()=>warning.destroy() });
        this.announce('KRAKEN · TENTÁCULOS À VISTA!'); this.burst(cx,cy,'violet',1.5);
        this.time.delayedCall(560,()=>{
            if (this.ended || !e.ship.active || e.dead) return;
            const fx=this.add.image(cx,cy,'fx-tentacle').setDepth(36).setScale(.75).setAlpha(.9);
            this.tweens.add({targets:fx,alpha:0,scale:1.3,duration:570,onComplete:()=>fx.destroy()});
            this.splash(cx,cy,0xf2bcc1,20);
            if (Math.hypot(this.player.x-cx,this.player.y-cy)<r+this.hullRadius) {
                this.damageShip(e.atk,cx,cy,'ram');
            }
        });
        if (e.hp/e.maxhp<.51 && e.specialPhase<1) {
            e.specialPhase=1;
            this.announce('O KRAKEN ENFURECEU · ENGUiAS EMERGEM');
            for(let i=0;i<2;i++)this.spawnEnemy('enguia',340+i*80);
            e.cooldownBase*=.76;
        }
    }
    monsterLunge(e,distance) {
        if(e.dead||this.ended)return;
        const dx=(this.player.x-e.x)/Math.max(1,distance);
        const dy=(this.player.y-e.y)/Math.max(1,distance);
        const impulse=e.speed*(e.type==='dagon'?2.1:1.35);
        e.vx+=dx*impulse;e.vy+=dy*impulse;
        this.splash(e.x,e.y,0x79d2ca,9);
        if(e.type==='dagon'){
            this.announce('DAGON · INVESTIDA DO ABISMO!');
            // As duas fases de reforcos do chefe continuam existindo.
            if(e.hp/e.maxhp<.66&&e.specialPhase===0){
                e.specialPhase=1;
                this.spawnEnemy('afogados',380);this.spawnEnemy('afogados',450);
            }else if(e.hp/e.maxhp<.34&&e.specialPhase===1){
                e.specialPhase=2;
                this.spawnEnemy('coral',390);this.spawnEnemy('caranguejo',470);
            }
        }
    }
    paintEnemies() {
        const gunnery=typeof SEA_GUNNERY!=='undefined'?SEA_GUNNERY:null;
        const duration=gunnery?.chargeMs(Math.max(0,((this.currentDifficulty||1)-1)*.5));
        for (const e of this.enemies) {
            if (e.dead) continue;
            // Apenas navios e a enguia giram conforme o rumo; todos os demais
            // monstros mantêm o sprite vertical (0°), inclusive os animados.
            // A enguia, a barca cultista e o aríete V15 têm a arte voltada
            // para baixo e recebem +PI somente na apresentação.
            // e.heading continua controlando IA, movimento, ataques e esteiras.
            const artFacesDown=e.type==='enguia'||e.type==='cultista'||
                (e.type==='ariete'&&e.ship.texture.key==='v15-ram');
            const fixedMonsterArt=e.isMonster && e.type!=='enguia';
            e.ship.setPosition(e.x,e.y).setRotation(
                fixedMonsterArt ? 0 : e.heading+(artFacesDown?Math.PI:0));
            if (e.label) {
                e.label.setPosition(e.x, e.y - e.radius - 54);
                const d=e.localDamage;
                if((d?.rudderBroken||d?.batteryBroken)&&typeof e.label.text==='string'){
                    const suffix=' · AVARIA: '+[d.rudderBroken?'LEME':'',d.batteryBroken?'CANHÕES':''].filter(Boolean).join('/');
                    const label=e.label.text.split(' · AVARIA: ')[0]+suffix;
                    if(e.label.text!==label)e.label.setText(label);
                }
            }
            const width=e.boss?112:58;
            e.bar.clear(); e.bar.fillStyle(0x160f1c, .84).fillRect(e.x - width/2-1, e.y - e.radius - 32, width+2, 8);
            e.bar.fillStyle(e.boss ? 0xf3bb6e : 0xc87c86).fillRect(e.x - width/2, e.y - e.radius - 31, Math.max(0, width * e.hp / e.maxhp), 6);
            const threat=gunnery?.threatStatus?.(e,this.time?.now,duration);
            if(threat?.progress>0){
                // A distinct preparation bar below hull HP: gold = interruptible now.
                const y=e.y-e.radius-22;
                e.bar.fillStyle(0x160f1c,.9).fillRect(e.x-width/2-1,y-1,width+2,5);
                e.bar.fillStyle(threat.state==='counterbattery'?0xffdc86:0xd77956,1)
                    .fillRect(e.x-width/2,y,width*threat.progress,3);
            }
        }
    }
    // Colisão contínua de projéteis para não atravessar cascos quando estão rápidos.
    segmentNear(x1, y1, x2, y2, px, py, radius) {
        const dx = x2 - x1, dy = y2 - y1, d2 = dx * dx + dy * dy;
        const t = d2 > 0 ? SEA_MATH.clamp(((px - x1) * dx + (py - y1) * dy) / d2, 0, 1) : 0;
        const vx = x1 + t * dx - px, vy = y1 + t * dy - py;
        return vx * vx + vy * vy < radius * radius;
    }
    updateShots(dt) {
        for (let i = this.shots.length - 1; i >= 0; i--) {
            const p = this.shots[i]; p.px = p.x; p.py = p.y;
            p.x += p.vx * dt; p.y += p.vy * dt; p.ttl -= dt;
            p.object.setPosition(p.x, p.y);
            let hit = false;
            for (const isl of this.islands) {
                if (this.segmentNear(p.px, p.py, p.x, p.y, isl.x, isl.y, isl.radius + 4)) {
                    hit = true; this.splash(p.x, p.y, 0xd3b19d, 4); break;
                }
            }
            if (!hit && p.friendly) {
                for (const e of this.enemies) {
                    if (e.dead || e.crewState==='surrendered' || (e.type==='olho_dagon' && e.eyeHidden)) continue;
                    if (this.segmentNear(p.px, p.py, p.x, p.y, e.x, e.y, e.radius + 4)) {
                        hit = true; SEA_FACTION_POLITICS.provoke(e);
                        e.hp = Math.max(0, e.hp - p.damage);
                        SEA_BOARDING.onDamage(this,e);
                        if(e.localDamage){
                            const damage=SEA_GUNNERY.recordLocalHit?.(e,p);
                            if(damage)this.announce?.(damage+' · '+SEA_FOES[e.type].name);
                        }
                        // Um impacto durante os ultimos 40% do preparo
                        // interrompe a proxima salva de um navio nao-chefe.
                        // A verificacao ocorre apos o dano: nao mostra aviso
                        // se o tiro ja afundou a embarcacao.
                        const gunWindup=SEA_GUNNERY.chargeMs(Math.max(0,
                            (this.currentDifficulty-1)*.5));
                        if(!e.boardingDisabled&&SEA_GUNNERY.counterbatteryReady(e,this.time.now,gunWindup)){
                            e.chargeMs=0;e.chargeStage=0;
                            e.lastCounterbatteryAt=this.time.now;
                            e.counterbatteryNoticeUntil=this.time.now+650;
                            e.label?.setText(SEA_FOES[e.type].name+' · SALVA INTERROMPIDA');
                            if(this.officerId==='gunner'&&!e.neutral&&!e.provoked&&e.reward>0){
                                SEA_GUNNERY.recordOfficerEvent(this,'counter');
                                if(this.officerQuestCounters?.size<2)this.officerQuestCounters.add(e);
                            }
                            if(this.combatFeats&&!this.ended&&!this.sinking){
                                const prize=SEA_GUNNERY.recordFeat(this.combatFeats,'counter',e,this.elapsed);
                                if(prize)this.announce(prize.text);
                            }
                        }
                        if(e.sandboxSentinel) this.summonSandboxKraken(e);
                        if(e.sandboxDagonEye) this.summonSandboxDagon(e);
                        if(e.ship?.active){e.ship.setTintFill(0xffe3b9);e.flashUntil=this.time.now+120;}
                        SEA_COMBAT.hitEnemy(this, e, p.x, p.y, p.damage);
                        this.splash(p.x, p.y, 0xffdfb4, 9);
                        if (e.hp <= 0) { e.featDirectKill=true; this.sinkEnemy(e); }
                        else if(e.crewState)SEA_GUNNERY.updateMorale(this,e);
                        break;
                    }
                }
            } else if (!hit && this.segmentNear(p.px, p.py, p.x, p.y, this.player.x, this.player.y, this.hullRadius)) {
                hit = true;
                const hurt=this.damageShip(p.damage,p.x,p.y,'cannon');
                if(hurt && p.dagonEyeCurse){
                    this.curse=Math.min(100,(this.curse||0)+p.dagonEyeCurse);
                    this.announce('OLHO DE DAGON · MALDIÇÃO +'+p.dagonEyeCurse+'%');
                    if(this.mode==='sandbox'&&!this.sandboxDagonTriggered){
                        const witness=this.enemies.find(e=>!e.dead&&e.sandboxDagonEye);
                        if(witness)this.summonSandboxDagon(witness);
                    }
                }
            }
            if (hit || p.ttl <= 0 || p.x < 0 || p.y < 0 || p.x > this.W || p.y > this.H) {
                // Every third missed projectile raises distant foam, never collision debris.
                if(!hit && p.ttl<=0 && p.x>=0 && p.x<=this.W &&
                   p.y>=0 && p.y<=this.H &&
                   SEA_VISUALS.distance2(p.x,p.y,this.player.x,this.player.y)<900*900 &&
                   this.effectsActive<this.effectsLimit-12){
                    this.missedWaterShots=(this.missedWaterShots||0)+1;
                    if(this.missedWaterShots%3===0)this.burst(p.x,p.y,'foam',.42);
                }
                p.object.destroy(); this.shots.splice(i, 1);
            }
        }
    }
    collectTreasures(dt) {
        const range = this.shipStats.pickup;
        const haulBonus=this.shipStats.tactics?.steadyHaul>1&&SEA_GUNNERY.steady(this)?
            this.shipStats.tactics.steadyHaul:1;
        let gained=0,count=0;
        for (const t of this.treasures) {
            if (t.taken) continue;
            const dist = Math.hypot(this.player.x - t.x, this.player.y - t.y);
            if (dist < range + 90 && range > 50) {
                // A rede puxa lentamente a carga até o navio.
                const strength = Math.min(1, dt * (2 + this.profile.levels.ima * .1)*haulBonus);
                t.x += (this.player.x - t.x) * strength;
                t.y += (this.player.y - t.y) * strength;
                t.coin.setPosition(t.x, t.y - 5);
            }
            if (Math.hypot(this.player.x - t.x, this.player.y - t.y) < Math.max(96, range + 16)) {
                t.taken = true;
                const before=this.gold;
                // Double the actual recovered amount once, after the existing faction bonus.
                this.gold = SEA_MATH.safe(this.gold + 2 * SEA_FACTION_POLITICS.treasure(this,t.value));
                gained+=this.gold-before;count++;
                t.coin.destroy(); this.burst(t.x,t.y,'gold',.75); this.splash(t.x,t.y,0xf9d77b,8);
                SEA_AUDIO.play('gold', .65);
            }
        }
        if(count){
            if(gained>0&&Number.isFinite(this.crewMorale))SEA_GUNNERY.playerMoraleChange?.(this,Math.min(12,count*3));
            const now=this.elapsed||0,prior=this.lootRecent;
            const active=prior&&prior.until>now;
            this.lootRecent={gold:gained+(active?prior.gold:0),count:count+(active?prior.count:0),until:now+2};
            this.lootScanAt=0;
        }
    }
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
        if (this.contract)return SEA_CONTRACTS.status(this);
        if (this.mode === 'sandbox') return `ONDA ${this.wave} · +${Math.max(0, Math.ceil(52 - this.waveClock))}s até reforços`;
        if (this.objective === 'boss') return `ENFRENTAR ${SEA_FOES[this.missionBoss]?.name || 'O CHEFE'} · ${this.missionBoss==='dagon_senhor' ? Number(!!this.missionBossDefeated) : (this.bossKills || 0)}/1`;
        if (this.objective === 'kill') return `CAÇA À CORTE · ${this.kills}/${this.targetKills} navios`;
        if (this.objective === 'hunt') return `ROMPER BLOQUEIO · FRAGATAS ${this.huntKills || 0}/${this.huntTarget}`;
        if (this.objective === 'cargo') return `RECUPERAR CARGA · ${SEA_MATH.nice(this.gold)}/${SEA_MATH.nice(this.targetGold)} ouro`;
        return `SOBREVIVER AO CERCO · ${Math.max(0, Math.ceil(this.survivalTime - this.waveClock))} s`;
    }
    updateBatteryReadouts() {
        if(!this.batteryReadouts||!SEA_GUNNERY.batteryStatus)return;
        const requiredMs=SEA_GUNNERY.chargeMs(this.profile?.levels?.cadencia||0);
        const colors={idle:'#c8b2a0',arming:'#ffe0a1',reload:'#d8a98a',release:'#a9d6bc',blocked:'#e5a0a0'};
        for(const side of ['port','starboard']){
            const readout=this.batteryReadouts[side];
            const status=SEA_GUNNERY.batteryStatus({
                heldMs:this.cannonCharge?.[side]||0,requiredMs,now:this.time.now,
                lastShot:this[side==='port'?'lastPortShot':'lastStarboardShot'],
                reload:this.shipStats.reload,needsRelease:!!this.cannonNeedsRelease?.[side],
                impulse:this.impulseRemaining>0
            });
            const firm=this.shipStats.tactics?.steadyDamage>1&&SEA_GUNNERY.steady(this);
            const text=(side==='port'?'BOMBORDO':'ESTIBORDO')+(firm?' ✦':'')+'\n'+status.text;
            if(readout.text!==text)readout.setText(text);
            if(readout.style.color!==colors[status.state])readout.setColor(colors[status.state]);
        }
    }
    updateSeaRescue(dt){
        const event=SEA_ATLAS.rescueUpdate(this,dt);
        if(typeof SEA_EMERGENT_FX!=='undefined')SEA_EMERGENT_FX.sync(this);
        if(!event)return;
        const a=event.active;
        if(event.kind==='escortCompleted'||event.kind==='escortFailed'){
            if(event.kind==='escortCompleted')SEA_AUDIO.play('escortBell',.8);
            this.announce(event.kind==='escortCompleted'?'ESCOLTA CONCLUÍDA · REPUTAÇÃO DOS SOBREVIVENTES':'ESCOLTA INTERROMPIDA · SEM REPUTAÇÃO EXTRA');return;
        }
        if(event.kind==='spawn'){
            const marker=this.add.container(a.x,a.y).setDepth(12);
            marker.add(this.add.circle(0,0,26,0x102b30,.7).setStrokeStyle(2,0x9bdcd3,.95));
            marker.add(this.add.rectangle(0,0,40,18,0x91694c,.95).setStrokeStyle(2,0xd4c9a5));
            marker.add(this.add.text(0,-48,'SOS · '+a.title,{fontFamily:'monospace',fontSize:'12px',color:'#b9f2dc',backgroundColor:'#101014dd'}).setOrigin(.5));
            this.rescueMarker=marker;
            SEA_AUDIO.play('rescueBeacon',.8);
            this.announce('PEDIDO DE SOCORRO · CONSULTE O RADAR');
        }else{
            this.rescueMarker?.destroy(true);this.rescueMarker=null;
            if(event.kind==='rescued'){
                this.announce('SALVAMENTO CONCLUÍDO · +'+a.gold+' OURO NO RETORNO');
                SEA_AUDIO.play('escortBell',.7);
                this.splash(a.x,a.y,0xb9f2dc,12);
                SEA_ISLANDS.openRescueDilemma?.(this);
            }else this.announce('A LANTERNA SE APAGOU · SALVAMENTO PERDIDO');
        }
    }
    updateSeaHorror(){
        const event=SEA_ATLAS.horrorUpdate(this);
        if(typeof SEA_EMERGENT_FX!=='undefined')SEA_EMERGENT_FX.sync(this);
        if(!event)return;
        const a=event.active,e=a.enemy;
        if(event.kind==='spawn'){
            e.label?.setText(a.title)?.setColor?.('#d8b3fa');
            SEA_AUDIO.play('horrorEcho',.85);
            this.announce('ECO SOBRENATURAL · '+a.title);
        }else if(event.kind==='warning'){
            SEA_AUDIO.play('curseWarning',.9);
            this.announce('PULSO DE MALDIÇÃO · AFASTE-SE 230u EM 2s');
            this.burst(e.x,e.y,'violet',1.5);
        }else if(event.kind==='curse'||event.kind==='evaded'){
            SEA_AUDIO.play('curseRelease',event.kind==='curse'?.85:.4);
            this.announce(event.kind==='curse'?'O MAR MARCOU A NAU · MALDIÇÃO':'PULSO EVITADO');
            this.splash(e.x,e.y,0xc397e8,12);
        }else if(event.kind==='lost')this.announce('O HORROR DESAPARECEU NA MARÉ');
    }
    updateLootReadout() {
        const label=this.lootReadout;
        if(!label)return;
        const now=this.elapsed||0;
        if(now>=(this.lootScanAt||0)){
            this.lootNearby=SEA_ATLAS.salvageHint?.(this)||null;
            this.lootScanAt=now+.25;
        }
        const recent=this.lootRecent,near=this.lootNearby;
        const lines=[];
        if(recent&&recent.until>now)lines.push('SAQUE +'+SEA_MATH.nice(recent.gold)+' OURO · '+recent.count+' CARGA'+(recent.count===1?'':'S'));
        if(near)lines.push('CARGAS NO RADAR: '+near.count+' · MAIS PRÓXIMA '+near.distance+'u '+near.cardinal);
        if(near&&this.shipStats.tactics?.steadyHaul>1&&SEA_GUNNERY.steady(this))lines.push('REDE FIRME · ATRAÇÃO +50%');
        const text=lines.join('\n');
        if(label.text!==text)label.setText(text);
        label.setVisible(!!text);
    }
    updateHUD() {
        this.updateBatteryReadouts();
        this.updateLootReadout();
        if(this.rescueReadout){
            const rescue=SEA_ATLAS.rescueHint?.(this),horror=SEA_ATLAS.horrorHint?.(this);
            const text=rescue?(this.rescueState?.escort?'ROTA · ':'SOS · ')+rescue.title+' · '+rescue.seconds+'s\n'+
                rescue.distance+'u '+rescue.cardinal+' · '+rescue.condition+
                (rescue.condition==='SALVANDO'?' '+Math.floor(rescue.hold/3*100)+'%':''):
                horror?'ECO · '+horror.title+' · '+horror.seconds+'s\n'+horror.distance+'u '+horror.cardinal+' · '+horror.hp+' PV'+
                    (horror.pulse!==null?' · PULSO '+horror.pulse.toFixed(1)+'s':''):'';
            const eventColor=horror?'#d8b3fa':this.rescueState?.escort?'#f6d19b':'#b9f2dc';
            if((horror||rescue)&&this.rescueReadout.style.color!==eventColor)this.rescueReadout.setColor(eventColor);
            if(this.rescueReadout.text!==text)this.rescueReadout.setText(text);
            const visible=!!(rescue||horror);
            if(this.rescueReadout.visible!==visible)this.rescueReadout.setVisible(visible);
        }
        if(this.crewReadout&&Number.isFinite(this.crewMorale)){
            const factor=SEA_GUNNERY.playerMoraleFactor?.(this.crewMorale)??1;
            const officer=SEA_GUNNERY.officer?.(this.officerId,this.officerXP);
            const quest=officer?SEA_GUNNERY.personalQuestProgress?.(this):null;
            const text='MORAL '+Math.floor(this.crewMorale)+'% · '+(factor>1?'INSPIRADA +10% DANO':factor<1?'ABALADA -10% DANO':'FIRME')+
                (officer?'\nOFICIAL: '+(SEA_GUNNERY.officerIdentity?.(officer.id)?.name||officer.name).toUpperCase()+' · N'+officer.rank+
                    (Number.isFinite(this.officerLoyalty)?' · L '+this.officerLoyalty:''):'')+
                (quest&&!quest.owned?'\nMISSÃO: '+(quest.ready?'RETORNE AO PORTO':quest.detail):'')+
                (this.officerNotice?.until>this.elapsed?'\n✦ '+this.officerNotice.title:'');
            if(this.crewReadout.text!==text)this.crewReadout.setText(text);
            const color=factor>1?'#a9d6bc':factor<1?'#e5a0a0':'#d6c4a8';
            if(this.crewReadout.style.color!==color)this.crewReadout.setColor(color);
            this.crewReadout.setVisible(true);
        }
        const hullText='CASCO '+Math.max(0,Math.ceil(this.shipHP))+' / '+SEA_MATH.nice(this.maxShipHP);
        this.hud.setText(SEA_TOUCH?hullText:
            `CASCO ${Math.ceil(this.shipHP)}/${SEA_MATH.nice(this.maxShipHP)}   OURO ${SEA_MATH.nice(this.gold)}   NÓS ${Math.abs(this.speed | 0)}`);
        if(SEA_TOUCH){
            // Preserva legibilidade mesmo com cascos muito altos em saves antigos.
            this.hud.setScale(Math.min(1,260/Math.max(1,this.hud.width)));
            this.hudResources?.setText('OURO '+SEA_MATH.nice(this.gold)+
                '\nNÓS '+Math.abs(this.speed|0));
        }
        if(this.impulseButtonText){
            const cd=SEA_IMPULSE.cooldown(this.profile?.levels?.impulso||0);
            const remaining=Math.max(0,cd-(this.elapsed-this.lastImpulseAt));
            const status=this.impulseRemaining>0?'ARRANCADA':remaining>0?`${remaining.toFixed(1)}s`:'PRONTO';
            this.impulseButtonText.setText(SEA_CONTROL_MODE.touchEnabled()?status:'IMPULSO · '+status);
        }
        this.quest.setText((typeof SEA_ECONOMY_LAB!=='undefined'&&SEA_ECONOMY_LAB.active?'LAB ECONÔMICO · ':'')+this.objectiveText());
        // Keep unusually long mission text away from the fixed pause button.
        this.quest.setScale(Math.max(.78,Math.min(1,(SEA_DESKTOP?370:320)/Math.max(1,this.quest.width))));
        const curse=Math.round(this.curse||0);
        const nav=SEA_ATLAS.navigation(this);
        this.hudConditions.setText((SEA_WEATHER.names?.[this.seaEvent]||'MAR SERENO')+
            '\nMALDIÇÃO '+curse+'%'+(nav?'\nDESTINO '+nav.bearing+'° · '+nav.distance+'u'+
                '\n'+SEA_ATLAS.steeringHint(nav):''));
        this.hudConditions.setColor(curse>=65?'#f0a3a3':'#c8b2a0');
        if(this.statusBars){
            const g=this.statusBars;g.clear();
            const hp=SEA_MATH.clamp(this.shipHP/this.maxShipHP,0,1);
            this.hud.setColor(hp<.28?'#f2a5a0':'#e8d9c4');
            const required=SEA_GUNNERY.chargeMs(this.profile?.levels?.cadencia||0);
            const p=SEA_MATH.clamp((this.cannonCharge?.port||0)/required,0,1);
            const st=SEA_MATH.clamp((this.cannonCharge?.starboard||0)/required,0,1);
            const parts=[[16,151,hp,hp<.28?0xc14c55:hp<.55?0xc4a26c:0x91b3a4],[175,63,p,0xc3a273],[249,63,st,0xc3a273]];
            for(const [x,w,value,color] of parts){
                // Original x and width preserved; thicker contrast at y=92.
                g.fillStyle(0x04090c,.96).fillRect(x,92,w,7);
                g.fillStyle(0x534438,.8).fillRect(x+1,93,w-2,5);
                if(value>0)g.fillStyle(color,.98).fillRect(x+1,93,Math.max(0,(w-2)*value),5);
            }
        }
        this.drawRadar();
        if(this.hullReadout&&typeof SEA_HULL_HUD!=='undefined')SEA_HULL_HUD.sync(this);
    }
    drawRadar() {
        if (!this.radar || !this.player) return;
        const x = SEA_DESKTOP ? SEA_VIEW.width - 82 : 390, y = 187, size = 74, range = this.shipStats.radar, g = this.radar;
        g.clear(); g.fillStyle(0x091216, .96); g.fillRoundedRect(x - 40, y - 35, 80, 80, 4);
        g.lineStyle(1, 0x977658, .91); g.strokeRect(x - 40, y - 35, 80, 80);
        g.lineStyle(1, 0x6b716c, .29); g.strokeCircle(x, y + 5, 24);
        g.lineStyle(1, 0x6b716c, .17); g.lineBetween(x - 32, y + 5, x + 32, y + 5); g.lineBetween(x, y - 27, x, y + 37);
        for (const isl of this.islands) {
            const dx = (isl.x - this.player.x) / range * (size / 2), dy = (isl.y - this.player.y) / range * (size / 2);
            if (Math.abs(dx) <= 37 && Math.abs(dy) <= 37) {
                const col = this.islandVisits?.has(isl.id) ? 0x5f717d : isl.kind === 'demeter' ? 0xbad7b5 : isl.kind === 'daegon' ? 0xc66f7d : 0x926f6d;
                g.fillStyle(col, .85); g.fillCircle(x + dx, y + 5 + dy, isl.radius > 70 ? 3.2 : 2.3);
            }
        }
        const duration=SEA_GUNNERY.chargeMs(Math.max(0,(this.currentDifficulty-1)*.5));
        for (const e of this.enemies) {
            if (e.dead||e.captured||(e.type==='olho_dagon'&&e.eyeHidden)) continue;
            const dx = (e.x - this.player.x) / range * (size / 2), dy = (e.y - this.player.y) / range * (size / 2);
            if (Math.abs(dx)>37||Math.abs(dy)>37)continue;
            const threat=SEA_GUNNERY.threatStatus?.(e,this.time.now,duration);
            const mx=x+dx,my=y+5+dy;
            if(threat?.state==='ally'){
                g.lineStyle(1.5,0xb7e3bf,1).lineBetween(mx-3,my,mx+3,my);
                g.lineBetween(mx,my-3,mx,my+3);
            }else if(threat?.state==='disabled'){
                g.lineStyle(1.5,0xd8ebc0,1).strokeRect(mx-3,my-3,6,6);
            }else{
                g.fillStyle(e.boss ? 0xf1c48e : 0xd67680,1).fillCircle(mx,my,e.boss?4:2.6);
                if(threat?.state==='charging'||threat?.state==='counterbattery'){
                    g.lineStyle(1.5,threat.state==='counterbattery'?0xffdc86:0xe68c67,1).strokeCircle(mx,my,5.5);
                }else if(threat?.state==='interrupted'){
                    g.lineStyle(1.5,0xb7e3bf,1).lineBetween(mx-4,my+4,mx+4,my-4);
                }
            }
        }
        for (const t of this.treasures) {
            if (t.taken) continue;
            const dx = (t.x - this.player.x) / range * (size / 2), dy = (t.y - this.player.y) / range * (size / 2);
            if (Math.abs(dx) <= 37 && Math.abs(dy) <= 37) { g.fillStyle(0xddba82, 1); g.fillCircle(x + dx, y + 5 + dy, 1.8); }
        }
        const rescue=this.rescueState?.active||this.rescueState?.escort;
        if(rescue){
            const dx=(rescue.x-this.player.x)/range*37,dy=(rescue.y-this.player.y)/range*37;
            const edge=Math.max(1,Math.abs(dx)/32,Math.abs(dy)/32);
            const mx=x+dx/edge,my=y+5+dy/edge;
            if(this.rescueState.escort){
                g.lineStyle(2,0xf6d19b,1);
                g.lineBetween(mx,my-6,mx+6,my);g.lineBetween(mx+6,my,mx,my+6);
                g.lineBetween(mx,my+6,mx-6,my);g.lineBetween(mx-6,my,mx,my-6);
            }else{
                g.lineStyle(2,0x9bdcd3,1).strokeCircle(mx,my,4.5);
                g.lineBetween(mx-3,my,mx+3,my);g.lineBetween(mx,my-3,mx,my+3);
            }
        }
        const horror=this.horrorState?.active?.enemy;
        if(horror&&!horror.dead){
            const dx=(horror.x-this.player.x)/range*37,dy=(horror.y-this.player.y)/range*37;
            const edge=Math.max(1,Math.abs(dx)/32,Math.abs(dy)/32),mx=x+dx/edge,my=y+5+dy/edge;
            g.lineStyle(2,0xd8b3fa,1).strokeCircle(mx,my,6);
        }
        // Waypoint is a manual navigation aid, never autopilot. A target
        // beyond radar reach is pinned to the rim, not falsely shown nearby.
        const nav=SEA_ATLAS.navigation(this);
        if(nav) {
            const dx=(nav.island.x-this.player.x)/range*(size/2);
            const dy=(nav.island.y-this.player.y)/range*(size/2);
            const edge=Math.max(1,Math.abs(dx)/32,Math.abs(dy)/32);
            const mx=x+dx/edge,my=y+5+dy/edge;
            g.lineStyle(2,0xf6d19b,.98).strokeCircle(mx,my,4.5);
            g.fillStyle(0xf6d19b,.94).fillCircle(mx,my,1.7);
        }
        // marcador do jogador com rumo
        g.fillStyle(0xd7edca); g.fillCircle(x, y + 5, 3);
        const hx = x + Math.sin(this.player.rotation) * 7, hy = y + 5 - Math.cos(this.player.rotation) * 7;
        g.lineStyle(2, 0xd7edca, .9); g.lineBetween(x, y + 5, hx, hy);
    }
    announce(msg) {
        if (this.impactMessage) { this.impactMessage.setText(msg); this.impactMessage.alpha = 1;
            this.tweens.add({ targets: this.impactMessage, alpha: 0, delay: 1250, duration: 650 }); }
    }
    setPausePadFocus(index) {
        if (!this.pausePadOptions?.length) return;
        this.pausePadIndex = ((index % this.pausePadOptions.length) + this.pausePadOptions.length) % this.pausePadOptions.length;
        this.pausePadOptions.forEach((item,i)=>{
            item.box.setStrokeStyle(i===this.pausePadIndex?4:2,
                i===this.pausePadIndex?0xffe2a0:item.base);
        });
    }
    handleCaptainPointer(x,y) {
        if (this.ended || this.sinking) return false;
        const inside=(h)=>h&&Math.abs(x-h.x)<=h.w/2&&Math.abs(y-h.y)<=h.h/2;
        if (this.atlasOpen) return SEA_ATLAS.pointer(this,x,y);
        if (this.islandDocked) return SEA_ISLANDS.pointer(this,x,y);
        if (this.pausedByCaptain) {
            const option=this.pausePadOptions?.find(o=>inside(o.hit));
            if (option) option.onTap();
            // Pausa cobre toda a tela; jamais transfere o toque para os canhões.
            return true;
        }
        if (this.chartHitbox && inside(this.chartHitbox)) {
            SEA_ATLAS.toggle(this);return true;
        }
        if (this.islandCandidate && inside(this.anchorHitbox)) {
            SEA_ISLANDS.tryDock(this);
            return true;
        }
        if (inside(this.pauseButtonHitbox)) {
            this.toggleCaptainMenu();
            return true;
        }
        if(SEA_CONTROL_MODE.touchEnabled() && inside(this.impulseButtonHitbox)){
            this.impulseTapQueued=true;
            return true;
        }
        return false;
    }
    toggleCaptainMenu() {
        if (this.ended || this.sinking || this.islandDocked || this.atlasOpen) return;
        if (this.pausedByCaptain) {
            this.pauseElements?.destroy(true);
            this.pauseElements=null;
            this.pausedByCaptain=false;
            this.pausePadOptions=null;
            this.pauseNavAt=0;
            this.touchReset();
            return;
        }
        this.pausedByCaptain=true;
        this.touchReset();
        this.pausePadOptions=[];
        this.pausePadIndex=0;
        this.pauseNavAt=0;
        SEA_UI.pause(this);
    }
    finish(won, withdrawn = false) {
        if (this.ended || this.resultsBanked) return;
        if(this.contractFlowOffer&&won&&!this.contract?.completed){won=false;withdrawn=true;}
        if (won) SEA_AUDIO.play('victory', 1);
        else if (withdrawn) SEA_AUDIO.play('gold', .8);
        else if (!this.sinking) SEA_AUDIO.play('defeat', 1);
        this.ended = true; this.resultsBanked = true; this.pausedByCaptain = false;
        this.playerVelocity.x = this.playerVelocity.y = 0;
        if (this.pauseElements) { this.pauseElements.destroy(true); this.pauseElements = null; }
        if (this.atlasOpen) SEA_ATLAS.close(this);
        SEA_ATLAS.finishEmergent?.(this);
        if(typeof SEA_EMERGENT_FX!=='undefined')SEA_EMERGENT_FX.clear(this);
        this.rescueMarker?.destroy(true);this.rescueMarker=null;
        let commission = 0;
        if (won && this.mode === 'mission') commission = SEA_ECONOMY.missionCommission(this.stage);
        const contractBounty=won&&this.contract?.completed ? this.contract.bounty : 0;
        if(won)SEA_FACTION_POLITICS.bonusAtSettlement(this);
        SEA_FACTIONS.recordContract(this,this.contract);
        const settlement={won,withdrawn,mode:this.mode,stage:this.stage,wave:this.wave,
            collected:SEA_MATH.safe(this.gold+commission+contractBounty+(this.surveyGold||0)+(this.combatFeats?.gold||0)+(this.rescueState?.gold||0)+(this.horrorState?.gold||0)),kills:this.kills,
            featGold:this.combatFeats?.gold||0,featChains:this.combatFeats?.chains||0,
            featRammings:this.combatFeats?.rammings||0,featCounters:this.combatFeats?.counters||0,
            surveyGold:this.surveyGold||0,surveyCount:this.surveyPaid?.size||0,
            surrenderCaptures:this.surrenderCaptures||0,
            rescueGold:this.rescueState?.gold||0,rescueCount:this.rescueState?.rescued||0,rescueMissed:this.rescueState?.missed||0,
            horrorGold:this.horrorState?.gold||0,horrorCount:this.horrorState?.defeated||0,horrorMissed:this.horrorState?.missed||0,
            crewMorale:Number.isFinite(this.crewMorale)?Math.floor(this.crewMorale):70,
            officerId:this.officerId||null,officerElapsed:this.elapsed,officerContract:!!this.contractId,
            officerQuest:this.officerId?SEA_GUNNERY.personalQuestProgress?.(this):null,
            rammings:this.rammingSinks,islands:this.islandVisits?.size||0,
            alignment:this.alignment,faction:this.faction};
        const laboratory=this.contract?.id==='ct001'&&this.contract.lab===true;
        if(!laboratory&&this.contract?.instanceId)
            settlement.contractInstance={instanceId:this.contract.instanceId,
              templateId:this.contract.templateId,route:this.contract.route};
        // Contrato ainda experimental: relatório simulado, SEM gravar ouro,
        // reputação, missões, vitórias, estatísticas ou recompensas no save v4.
        const profile=laboratory?SeaProfile.load():null;
        const retention=won?1:withdrawn?.75:.4;
        const previewReward=laboratory?SEA_MATH.safe(Math.floor(settlement.collected*
            retention*(1+(this.profile.levels?.cofre||0)*.15))):0;
        const report=laboratory?{...settlement,laboratory:true,reward:0,
            previewReward,bank:profile.gold,mission:profile.mission,
            retention,grossReward:previewReward,campaignCost:0}:
            SeaProfile.settle(settlement);
        // The after-action chronicle is passed to Port in memory, not the save.
        if(laboratory){
            report.labElapsedSeconds=Math.max(0,Math.round(this.elapsed));
            report.labShip={maxHP:this.maxShipHP,remainingHP:Math.round(this.shipHP),
                cannonDamage:Math.round(this.shipStats.cannonDamage),
                balls:this.shipStats.balls};
        }
        report.contractEffectsUsed=SEA_CONTRACT_EFFECTS.report(this);
        report.contractEffectPreview=laboratory&&won?
            SEA_CONTRACT_EFFECTS.describeRoute(this.contract?.route):null;
        report.rescueChronicle=(this.rescueState?.chronicle||[]).slice(0,3).map(entry=>({...entry}));
        report.horrorChronicle=(this.horrorState?.chronicle||[]).slice(0,2).map(entry=>({...entry}));
        report.officerChronicle=(this.officerChronicle||[]).slice(0,2).map(entry=>({...entry}));
        report.officerOpinions=(this.officerOpinions||[]).slice(0,8).map(entry=>({...entry}));
        report.officerLoyalty=this.officerId?this.officerLoyalty:null;
        report.politicalChronicle=(this.politicalEvents||[]).slice(0,8).map(entry=>({
            text:String(entry.text||''),terms:String(entry.terms||'')
        }));
        if(this.contract){
            report.contractTitle=this.contract.commission ?
                this.contract.commissionTitle :
                SEA_CONTRACTS.offers[this.contract.id].title;
            report.contractBounty=contractBounty;
            report.contractCompleted=!!this.contract.completed;
            report.contractSeized=!!this.contract.intercepted;
            report.contractEscaped=!!this.contract.escaped;
            report.contractHunt=this.contract.id==='hunt';
            report.contractRoute=this.contract.id==='ct001'?null:(this.contract.route||null);
            report.contractCapture=this.contract.id==='ct001'&&!!this.contract.boarded;
            report.contractDiagnostics=this.contract.id==='ct001'?SEA_CT001.metrics(this):null;
            // Temporary expedition decisions recorded in the debrief; no save schema changes.
            report.contractDecision=this.contract.id==='ct001'?
                (this.contract.route==='free'?'LIBERTAR OS PRISIONEIROS':
                 this.contract.route==='loot'?'TOMAR O COFRE':
                 this.contract.route==='sell'?'VENDER O MANIFESTO':'NENHUMA ROTA ESCOLHIDA'):
                this.contract.id==='rescue'?
                (this.contract.evacuation==='all'?'TODOS A BORDO · CORSÁRIOS NA ESTEIRA':'EVACUAÇÃO PRIORITÁRIA'):
                this.contract.id==='hunt'?
                (this.contract.method==='evidence'?'PROVAS E INFORMANTES':'PERSEGUIÇÃO IMEDIATA'):
                (this.contract.route==='hidden'?'ENTREGA CLANDESTINA':
                 this.contract.route==='inform'?'DENÚNCIA À CORTE':'ACORDO COM OS FISCAIS');
        }
        if(typeof SEA_ECONOMY_LAB!=='undefined'&&SEA_ECONOMY_LAB.active){
            report.economyLab=SEA_ECONOMY_LAB.capture(this,report,SEA_PLAYER_SHIP.stage(this.profile.levels));
            if(this.contractFlowOffer){
                report.economyLab.contractInstance=this.contractFlowOffer.id;
                report.economyLab.route=this.contract?.route||null;
                report.economyLab.contractBounty=contractBounty;
                report.economyLab.nextEffects=SEA_CONTRACT_FLOW.model.normalize(SeaProfile.load().contractProgress).pendingEffects;
            }
        }else if(typeof SEA_ECONOMY_TELEMETRY!=='undefined'){
            try{report.economyTelemetry=SEA_ECONOMY_TELEMETRY.capture(this,report,commission,contractBounty);}
            catch(_){/* Diagnostics must never interrupt settlement or the return to port. */}
        }
        // Ir ao porto garante que todos os efeitos e eventos da cena sejam encerrados.
        this.scene.start('SeaPort', { page: 'result', report });
    }
}
const config = {
    type: Phaser.AUTO,
    width: SEA_VIEW.width,
    height: SEA_VIEW.height,
    parent: 'game-container',
    backgroundColor: '#251423',
    pixelArt: true,
    antialias: false,
    roundPixels: true,
    render: { pixelArt: true, antialias: false, roundPixels: true },
    input: { activePointers: 3 },
    scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.NO_CENTER },
    scene: [SeaBoot, SeaPort, Game]
};
const game = new Phaser.Game(config);
// A posição inicial é corrigida no primeiro frame e em cada tela.
if (typeof window !== 'undefined' && typeof requestAnimationFrame !== 'undefined') {
    requestAnimationFrame(() => seaCenterCanvas(game));
}
