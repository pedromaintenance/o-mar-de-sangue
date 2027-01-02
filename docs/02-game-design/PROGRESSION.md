# Progressão e estaleiro
Baseline e8e0f2154b7d4c0aa9f36fcf93a4243c43866405. Fonte [Game.js L101–311](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/Game.js#L101-L311).

Perfil inicial: 55 ouro, missão 1, quinze níveis zero. Preço normal = 3 × ceil(base × fator^min(1000,n)), sujeito à saturação MAX_SAFE_INTEGER. Aparência = clamp(mínimo dos quinze níveis,1,20). Laboratório pode substituir curva e aparência; não confundir com campanha.

## Catálogo canônico e atributos
```js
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
```

## Fórmulas derivadas e especializações
```js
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
```

Especializações coexistem, exigem três melhorias específicas no nível 3. Atributos derivados não são armazenados no perfil. Compra desconta ouro e incrementa nível; laboratório limita nível a 20. Perfil normal normaliza níveis até 999999 ao carregar.
