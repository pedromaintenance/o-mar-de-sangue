/* O MAR DE SANGUE — Atlas 3.4: Carta dos Náufragos
 * Voyage map and bounded survey rewards. No profile writes or fog-of-war spoilers,
 * no alteration of ship/radar physics or enemy AI. Uses Phaser objects
 * already available to the Game scene and its fixed world coordinates.
 */
const SEA_ATLAS = {
    colors: {
        reef:0x8c9b9b, ruin:0xb49a7a, monastery:0xc9b394,
        daegon:0xbc6672, demeter:0x91b8a0, wreck:0xa38a75,
        parley:0xe0aa71
    },
    kindNames: {reef:'RECIFE',ruin:'RUÍNAS',monastery:'MOSTEIRO',
        daegon:'ALTAR DE DAEGON',demeter:'SANTUÁRIO',
        wreck:'NAUFRÁGIO',parley:'TRÊS BANDEIRAS'},
    // Full names describe geography, never unrevealed political encounters.
    islandNames: {reef:'RECIFES TABAXI',ruin:'RUÍNAS DA COSTA SUL',monastery:'MOSTEIRO TORTLE',
        daegon:'ALTAR DE DAEGON',demeter:'SANTUÁRIO DE DEMÉTER',wreck:'CEMITÉRIO DE NAUS',parley:'TRÊS BANDEIRAS'},
    landmarkInfo(s,id) {
        const island=this.landmarks(s).find(i=>i.id===id);
        if(!island||!s.player)return null;
        const dx=island.x-s.player.x,dy=island.y-s.player.y;
        const bearing=(Math.atan2(dx,-dy)*180/Math.PI+360)%360;
        return {id:island.id,name:island.politicalEcho&&!island.politicalEcho.resolved?'ECO POLÍTICO':this.islandNames[island.kind]||'ILHA',
            distance:Math.round(Math.hypot(dx,dy)),cardinal:dx===0&&dy===0?'AQUI':['N','NE','L','SE','S','SO','O','NO'][Math.round(bearing/45)%8],
            visited:!!s.islandVisits?.has(id),marked:s.chartWaypointId===id};
    },
    // Only discovered places can be waypoints. Entirely voyage-local.
    landmarks(s) {return (s.islands||[]).filter(i=>s.chartDiscovered?.has(i.id));},
    destination(s) {return this.landmarks(s).find(i=>i.id===s.chartWaypointId)||null;},
    navigation(s) {
        const contract=s.contract;
        const tracked=contract?.id==='ct001'&&['chase','board'].includes(contract.phase)?
            s.enemies?.find(e=>e.id===contract.targetEnemyId&&!e.dead):null;
        // A carta acompanha o único transporte identificado no manifesto.
        const island=tracked?{id:'CONVOIO',kind:'ct001',x:tracked.x,y:tracked.y,
            radius:tracked.radius,contractTracker:true}:this.destination(s);
        if(!island||!s.player)return null;
        const dx=island.x-s.player.x,dy=island.y-s.player.y;
        const bearing=(Math.atan2(dx,-dy)*180/Math.PI+360)%360;
        const head=((s.player.rotation||0)*180/Math.PI%360+360)%360;
        const turn=((bearing-head+540)%360)-180;
        const cardinal=['N','NE','L','SE','S','SO','O','NO'][Math.round(bearing/45)%8];
        return {island,distance:Math.round(Math.hypot(dx,dy)),
            bearing:Math.round(bearing)%360,turn:Math.round(turn),cardinal};
    },
    // Distress calls are independent of islands, cargo objectives and contracts.
    rescueInit(s){
        if(s.mode!=='sandbox'||s.contractId||s.contract||
           (typeof SEA_ECONOMY_LAB!=='undefined'&&SEA_ECONOMY_LAB.active))return null;
        return {nextAt:45,spawned:0,rescued:0,missed:0,gold:0,active:null,chronicle:[]};
    },
    rescueTypes:[
        {title:'BOTE DOS SOBREVIVENTES',gold:120,morale:8},
        {title:'NÁUFRAGOS DA COSTA SUL',gold:150,morale:10},
        {title:'ÚLTIMA LANTERNA',gold:180,morale:12}
    ],
    rescueSpot(s,index){
        const p=s.player;
        if(!p||![p.x,p.y,s.W,s.H].every(Number.isFinite))return null;
        const range=Math.min(400,(s.shipStats?.radar||460)*.85);
        if(range<220)return null;
        // Rotate candidate locations around the bow. Never place a castaway on a reef.
        for(let i=0;i<12;i++){
            const a=(p.rotation||0)+(index+i)*Math.PI/6;
            const x=p.x+Math.sin(a)*range,y=p.y-Math.cos(a)*range;
            if(x<150||x>s.W-150||y<150||y>s.H-150)continue;
            if((s.islands||[]).some(k=>Math.hypot(x-k.x,y-k.y)<k.radius+170))continue;
            if((s.enemies||[]).some(e=>!e.dead&&!e.captured&&!e.neutral&&Math.hypot(x-e.x,y-e.y)<180))continue;
            return {x,y};
        }
        return null;
    },
    rescueDilemmaChoices(s){
        const harbor=(s.islands||[]).filter(i=>!i.destroyed&&['demeter','monastery'].includes(i.kind))
            .sort((a,b)=>Math.hypot(a.x-s.player.x,a.y-s.player.y)-Math.hypot(b.x-s.player.x,b.y-s.player.y))[0]||null;
        return [
            {id:'rescue_welcome',name:'ACOLHER OS NÁUFRAGOS',hint:'+5 Sobreviventes · +5 moral',faction:'sobreviventes',reputation:5,morale:5},
            {id:'rescue_escort',name:'ESCOLTAR ATÉ UM ABRIGO',hint:harbor?'+12 Sobreviventes · +3 moral na chegada':'Nenhum abrigo seguro disponível',faction:'sobreviventes',reputation:12,morale:3,harbor,disabled:!harbor},
            {id:'rescue_court',name:'ENTREGAR OS NÁUFRAGOS À CORTE',hint:'+8 Corte · -5 moral',faction:'corte',reputation:8,morale:-5}
        ];
    },
    beginRescueDilemma(s){
        const r=s.rescueState,entry=r?.chronicle?.at(-1);
        if(!r||s.ended||s.sinking||s.islandDocked||r.pending||r.escort||entry?.result!=='rescued'||entry.decision)return false;
        r.pending={entry,index:r.spawned};return true;
    },
    rescuePoliticalEffect(s,choice,entry,index){
        const faction=choice.faction;
        s.alignment={...s.alignment,[faction]:Math.min(100,Math.max(0,(Number(s.alignment?.[faction])||0)+choice.reputation))};
        if(typeof SEA_GUNNERY!=='undefined'){
            SEA_GUNNERY.playerMoraleChange?.(s,choice.morale);
            SEA_GUNNERY.recordOfficerOpinion?.(s,choice,'rescue:'+index);
        }
        entry.decision=choice.id;entry.decisionStatus='completed';
    },
    chooseRescueDilemma(s,id){
        const r=s.rescueState,pending=r?.pending;
        if(!pending||s.ended||s.sinking)return false;
        if(id==='defer'){
            pending.entry.decision='defer';pending.entry.decisionStatus='closed';r.pending=null;return true;
        }
        const choice=this.rescueDilemmaChoices(s).find(c=>c.id===id&&!c.disabled);
        if(!choice)return false;
        r.pending=null;
        if(id==='rescue_escort'){
            pending.entry.decision=id;pending.entry.decisionStatus='underway';
            r.escort={entry:pending.entry,index:pending.index,choice,harbor:choice.harbor,
                x:choice.harbor.x,y:choice.harbor.y,title:'ESCOLTA · ABRIGO SEGURO',
                expires:s.elapsed+60,hold:0,condition:'SIGA PARA O ABRIGO'};
        }else this.rescuePoliticalEffect(s,choice,pending.entry,pending.index);
        return true;
    },
    updateRescueEscort(s,dt){
        const r=s.rescueState,a=r?.escort;
        if(!a||s.ended||s.sinking||s.pausedByCaptain||s.atlasOpen||s.islandDocked||!Number.isFinite(dt)||dt<=0)return null;
        if(s.elapsed>=a.expires||a.harbor.destroyed||!(s.islands||[]).includes(a.harbor)){
            a.entry.decisionStatus='failed';r.escort=null;return {kind:'escortFailed',active:a};
        }
        const distance=Math.hypot(s.player.x-a.x,s.player.y-a.y),speed=Math.hypot(s.playerVelocity?.x??Infinity,s.playerVelocity?.y??Infinity);
        const hostile=(s.enemies||[]).some(e=>!e.dead&&!e.neutral&&!e.captured&&!e.boardingDisabled&&
            !(e.type==='olho_dagon'&&e.eyeHidden)&&Math.hypot(e.x-s.player.x,e.y-s.player.y)<170);
        a.condition=distance>a.harbor.radius+125?'SIGA PARA O ABRIGO':speed>70||s.impulseRemaining>0?'DESACELERE':hostile?'AFASTE OS INIMIGOS':'SALVANDO';
        a.hold=a.condition==='SALVANDO'?Math.min(3,a.hold+Math.min(dt,.05)):0;
        if(a.hold<3-1e-8)return null;
        this.rescuePoliticalEffect(s,a.choice,a.entry,a.index);r.escort=null;
        return {kind:'escortCompleted',active:a};
    },
    rescueHint(s){
        const a=s.rescueState?.active||s.rescueState?.escort,p=s.player;
        if(!a||!p)return null;
        const dx=a.x-p.x,dy=a.y-p.y,dist=Math.hypot(dx,dy);
        const bearing=(Math.atan2(dx,-dy)*180/Math.PI+360)%360;
        return {...a,distance:Math.round(dist),cardinal:dist<1?'AQUI':['N','NE','L','SE','S','SO','O','NO'][Math.round(bearing/45)%8],
            seconds:Math.max(0,Math.ceil(a.expires-s.elapsed))};
    },
    rescueUpdate(s,dt){
        const r=s.rescueState;
        if(!r||s.ended||s.sinking||s.pausedByCaptain||s.atlasOpen||s.islandDocked||
           !Number.isFinite(dt)||dt<=0||!Number.isFinite(s.elapsed))return null;
        if(r.pending)return null;
        if(r.escort)return this.updateRescueEscort(s,dt);
        if(!r.active){
            if(r.spawned>=this.rescueTypes.length||s.elapsed<r.nextAt||s.horrorState?.active)return null;
            const spot=this.rescueSpot(s,r.spawned);
            if(!spot){r.nextAt=s.elapsed+5;return null;}
            const type=this.rescueTypes[r.spawned++];
            r.active={...type,...spot,expires:s.elapsed+45,hold:0,condition:'APROXIME-SE'};
            r.nextAt=s.elapsed+60;
            return {kind:'spawn',active:r.active};
        }
        const a=r.active;
        if(s.elapsed>=a.expires){
            r.missed++;r.active=null;r.chronicle.push({title:a.title,result:'missed',gold:0});
            return {kind:'missed',active:a};
        }
        const distance=Math.hypot(s.player.x-a.x,s.player.y-a.y);
        const speed=Math.hypot(s.playerVelocity?.x??Infinity,s.playerVelocity?.y??Infinity);
        const threatened=(s.enemies||[]).some(e=>!e.dead&&!e.neutral&&!e.captured&&!e.boardingDisabled&&
            !(e.type==='olho_dagon'&&e.eyeHidden)&&Math.hypot(e.x-a.x,e.y-a.y)<170);
        a.condition=distance>125?'APROXIME-SE':speed>70||s.impulseRemaining>0?'DESACELERE':threatened?'AFASTE OS INIMIGOS':'SALVANDO';
        a.hold=a.condition==='SALVANDO'?Math.min(3,a.hold+Math.min(dt,.05)):0;
        if(a.hold<3-1e-8)return null;
        r.active=null;r.rescued++;r.gold+=a.gold;
        r.chronicle.push({title:a.title,result:'rescued',gold:a.gold});
        if(typeof SEA_GUNNERY!=='undefined')SEA_GUNNERY.playerMoraleChange?.(s,a.morale);
        return {kind:'rescued',active:a};
    },
    // Supernatural hunts reuse real enemies and never overlap with distress calls.
    horrorTypes:[
        {type:'espectral',title:'A NAU SEM BANDEIRA',gold:160},
        {type:'afogados',title:'O CORO DOS AFOGADOS',gold:220}
    ],
    horrorInit(s){
        return s.rescueState?{nextAt:100,spawned:0,active:null,gold:0,defeated:0,missed:0,chronicle:[]}:null;
    },
    horrorHint(s){
        const a=s.horrorState?.active,e=a?.enemy,p=s.player;
        if(!a||!e||e.dead||!p)return null;
        const dx=e.x-p.x,dy=e.y-p.y,distance=Math.hypot(dx,dy);
        const bearing=(Math.atan2(dx,-dy)*180/Math.PI+360)%360;
        return {title:a.title,distance:Math.round(distance),cardinal:distance<1?'AQUI':['N','NE','L','SE','S','SO','O','NO'][Math.round(bearing/45)%8],
            seconds:Math.max(0,Math.ceil(a.expires-s.elapsed)),hp:Math.max(0,Math.ceil(e.hp)),
            pulse:a.pulseAt!=null&&!a.pulseUsed?Math.max(0,a.pulseAt-s.elapsed):null};
    },
    horrorResolve(s,e,direct){
        const h=s.horrorState,a=h?.active;
        if(!a||a.enemy!==e||s.ended||s.sinking)return null;
        // Combat runs before the event update. A kill at the deadline is not
        // eligible for the timed bonus, even if the normal loot is awarded.
        direct=!!direct&&Number.isFinite(s.elapsed)&&s.elapsed<a.expires;
        h.active=null;
        if(direct){h.defeated++;h.gold+=a.gold;}
        else h.missed++;
        h.chronicle.push({title:a.title,result:direct?'defeated':'lost',gold:direct?a.gold:0});
        return {kind:direct?'defeated':'lost',active:a};
    },
    horrorUpdate(s){
        const h=s.horrorState;
        if(!h||s.ended||s.sinking||s.pausedByCaptain||s.atlasOpen||s.islandDocked||!Number.isFinite(s.elapsed))return null;
        if(!h.active){
            if(h.spawned>=this.horrorTypes.length||s.elapsed<h.nextAt||s.rescueState?.active||s.rescueState?.pending||s.rescueState?.escort||
               (s.enemies||[]).some(e=>!e.dead&&e.boss))return null;
            const type=this.horrorTypes[h.spawned];
            const enemy=s.spawnEnemy?.(type.type,320,{strictSpawn:true,forcedHostile:true});
            if(!enemy){h.nextAt=s.elapsed+5;return null;}
            // Spectral crews cannot surrender. Existing monster/ship physics and loot remain.
            enemy.crewState=null;enemy.localDamage=null;enemy.capturable=false;
            enemy.horrorEncounter=true;
            h.spawned++;h.nextAt=s.elapsed+90;
            h.active={...type,enemy,expires:s.elapsed+55,pulseAt:null,pulseUsed:false};
            return {kind:'spawn',active:h.active};
        }
        const a=h.active,e=a.enemy;
        if(e.dead)return this.horrorResolve(s,e,false);
        if(s.elapsed>=a.expires){
            e.dead=true;
            for(const object of [e.ship,e.wake,e.bar,e.label])object?.destroy();
            return this.horrorResolve(s,e,false);
        }
        const near=Math.hypot(e.x-s.player.x,e.y-s.player.y)<=230;
        if(!a.pulseUsed&&a.pulseAt===null&&near){
            a.pulseAt=s.elapsed+2;
            return {kind:'warning',active:a};
        }
        if(!a.pulseUsed&&a.pulseAt!==null&&s.elapsed>=a.pulseAt){
            a.pulseUsed=true;
            if(near){
                const delta=typeof SEA_FACTION_POLITICS!=='undefined'?SEA_FACTION_POLITICS.curseAdded(s,10):10;
                s.curse=Math.min(100,Math.max(0,(s.curse||0)+delta));
                if(typeof SEA_WEATHER!=='undefined')SEA_WEATHER.announceTier?.(s);
            }
            return {kind:near?'curse':'evaded',active:a};
        }
        return null;
    },
    // A voyage may end before the next event tick. Record the unfinished
    // operation exactly once, without paying its bonus or inventing a kill.
    finishEmergent(s){
        const r=s.rescueState;
        if(r?.pending){r.pending.entry.decision='defer';r.pending.entry.decisionStatus='closed';r.pending=null;}
        if(r?.escort){r.escort.entry.decisionStatus='failed';r.escort=null;}
        for(const [state,kind] of [[s.rescueState,'rescue'],[s.horrorState,'horror']]){
            if(!state?.active)continue;
            const a=state.active;
            state.active=null;state.missed++;
            state.chronicle.push({title:a.title,result:kind==='rescue'?'missed':'lost',gold:0});
        }
    },
    // Report only untaken cargo already inside the existing square radar footprint.
    salvageHint(s) {
        const player=s?.player,range=Number(s?.shipStats?.radar);
        if(!player||!Number.isFinite(range)||range<=0)return null;
        let nearest=null,count=0;
        for(const t of s.treasures||[]){
            if(t.taken)continue;
            const dx=t.x-player.x,dy=t.y-player.y;
            if(!Number.isFinite(dx)||!Number.isFinite(dy)||Math.abs(dx)>range||Math.abs(dy)>range)continue;
            const distance=Math.hypot(dx,dy);count++;
            if(!nearest||distance<nearest.distance)nearest={dx,dy,distance};
        }
        if(!nearest)return null;
        const bearing=(Math.atan2(nearest.dx,-nearest.dy)*180/Math.PI+360)%360;
        return {count,distance:Math.round(nearest.distance),cardinal:nearest.distance===0?'AQUI':['N','NE','L','SE','S','SO','O','NO'][Math.round(bearing/45)%8]};
    },
    // Relative steering advice, based on the existing disclosed waypoint only.
    steeringHint(nav) {
        if(!nav||!Number.isFinite(nav.turn)||!Number.isFinite(nav.distance))return '';
        if(Math.abs(nav.turn)<=5)return 'PROA ALINHADA';
        return (nav.turn>0?'ESTIB. ':'BOMB. ')+Math.abs(Math.round(nav.turn))+'°';
    },
    focus(s,step) {
        const known=this.landmarks(s);
        if(!known.length)return false;
        const at=known.findIndex(i=>i.id===s.atlasFocusedId);
        const index=at<0?(step<0?known.length-1:0):(at+step+known.length)%known.length;
        s.atlasFocusedId=known[index].id;
        if(s.atlasOpen)this.render(s);
        return true;
    },
    mark(s,id=s.atlasFocusedId) {
        if(!this.landmarks(s).some(i=>i.id===id))return false;
        s.chartWaypointId=s.chartWaypointId===id?null:id;
        s.atlasFocusedId=id;
        if(s.atlasOpen)this.render(s);
        return true;
    },
    surveyReward:30,
    surveyLimit:10,
    discover(s,award=true) {
        if(!s.chartDiscovered||!s.player||!s.islands)return 0;
        const range=Math.max(0,s.shipStats?.radar||0);
        let earned=0;
        for(const isl of s.islands) {
            if(s.chartDiscovered.has(isl.id)||Math.hypot(isl.x-s.player.x,isl.y-s.player.y)>range+isl.radius)continue;
            s.chartDiscovered.add(isl.id);
            // Only physical discoveries after initial charting, never clues or repeat visits.
            if(award&&s.surveyPaid instanceof Set&&s.surveyPaid.size<this.surveyLimit&&
               !s.surveyPaid.has(isl.id)&&!s.ended&&!s.sinking){
                s.surveyPaid.add(isl.id);
                earned+=this.surveyReward;
            }
        }
        if(earned){
            s.surveyGold=(s.surveyGold||0)+earned;
            s.announce?.('CARTOGRAFIA +'+earned+' OURO · PRÊMIO NO RETORNO');
        }
        return earned;
    },
    init(s) {
        s.chartDiscovered=new Set();
        s.surveyPaid=new Set();
        s.surveyGold=0;
        s.atlasOpen=false;
        s.atlasElements=null;
        s.chartWaypointId=null;
        s.atlasFocusedId=null;
        s.atlasPoints=[];
        // Same footprint as the existing 80x80 radar, now tappable.
        s.chartHitbox={
            x:SEA_DESKTOP?SEA_VIEW.width-82:390,
            y:187,w:80,h:80
        };
        this.discover(s,false);
    },
    close(s) {
        if(!s.atlasOpen)return false;
        s.atlasElements?.destroy(true);
        s.atlasElements=null;
        s.atlasOpen=false;
        s.touchReset();
        return true;
    },
    toggle(s) {
        if(s.atlasOpen)return this.close(s);
        if(s.ended||s.sinking||s.pausedByCaptain||s.islandDocked)return false;
        s.touchReset();
        this.discover(s);
        if(!this.landmarks(s).some(i=>i.id===s.atlasFocusedId))
            s.atlasFocusedId=this.landmarks(s)[0]?.id??null;
        this.render(s);
        s.atlasOpen=true;
        return true;
    },
    render(s) {
        if(s.atlasElements)s.atlasElements.destroy(true);
        const desktop=SEA_DESKTOP,V=SEA_VIEW;
        const cx=V.width/2,cy=V.height/2;
        const top=desktop?15:65,w=desktop?680:444,h=desktop?690:662;
        const mapW=desktop?568:362,mapH=desktop?360:268;
        const mapX=cx,mapY=top+(desktop?323:308);
        const root=s.add.container(0,0).setScrollFactor(0).setDepth(460);
        s.atlasElements=root;
        const add=o=>{root.add(o);return o;};
        add(s.add.rectangle(cx,cy,V.width,V.height,0x03070a,.95)
            .setInteractive());
        add(s.add.rectangle(cx,top+h/2,w,h,0x101719,1)
            .setStrokeStyle(3,0x8c7053,.95));
        add(s.add.rectangle(cx,top+h/2,w-14,h-14,0x1e161b,.55)
            .setStrokeStyle(1,0x5b4939,.9));
        const txt=(x,y,value,size=13,color='#decbb0',options={})=>
            add(s.add.text(x,y,value,{
                fontFamily:options.mono?'monospace':'Georgia',fontSize:size+'px',
                fontStyle:options.bold?'bold':'normal',
                color,align:options.align||'center',
                wordWrap:{width:options.wrap||w-60},lineSpacing:4
            }).setOrigin(.5));
        txt(cx,top+35,'✥  CARTA DOS NÁUFRAGOS  ✥',desktop?27:21,'#e5c8a0',{bold:true});
        const focusInfo=this.landmarkInfo(s,s.atlasFocusedId);
        txt(cx,top+78,focusInfo?focusInfo.name+' #'+focusInfo.id:'O mundo conhecido termina onde a proa ainda não esteve.',
            desktop?14:12,'#e1c9a7',{bold:!!focusInfo});
        if(focusInfo)txt(cx,top+102,(focusInfo.visited?'VISITADA':'NÃO VISITADA')+' · '+focusInfo.distance+'u '+focusInfo.cardinal+
            (focusInfo.marked?' · DESTINO MARCADO':''),desktop?12:10,'#b8ab99',{mono:true});
        txt(cx,top+123,'CARTOGRAFIA '+(s.surveyPaid?.size||0)+'/'+this.surveyLimit+' · '+(s.surveyGold||0)+' OURO A LIQUIDAR',
            desktop?12:10,'#e6c88b',{mono:true});
        add(s.add.rectangle(mapX,mapY,mapW+10,mapH+10,0x060b0e,1)
            .setStrokeStyle(1,0xb0926c,.9));
        add(s.add.rectangle(mapX,mapY,mapW,mapH,0x111e23,1)
            .setStrokeStyle(1,0x534536,.95));
        // Clip with containment: every landmark is translated from real
        // world coordinates. No map click teleports or reveals unknown sites.
        const g=add(s.add.graphics());
        const L=mapX-mapW/2,T=mapY-mapH/2;
        const scaleX=mapW/s.W,scaleY=mapH/s.H;
        const known=this.landmarks(s),nav=this.navigation(s);
        s.atlasPoints=known.map(i=>({id:i.id,x:L+i.x*scaleX,y:T+i.y*scaleY}));
        if(nav)g.lineStyle(2,0xd2aa78,.64).lineBetween(
            L+s.player.x*scaleX,T+s.player.y*scaleY,
            L+nav.island.x*scaleX,T+nav.island.y*scaleY);
        g.lineStyle(1,0x53636a,.19);
        for(let k=1;k<6;k++){
            const vx=L+mapW*k/6,vy=T+mapH*k/6;
            g.lineBetween(vx,T+2,vx,T+mapH-2);
            g.lineBetween(L+2,vy,L+mapW-2,vy);
        }
        // Unvisited locations need discovery; visited ones are desaturated.
        let visible=0;
        for(const isl of known) {
            visible++;
            const mx=L+isl.x*scaleX,my=T+isl.y*scaleY;
            const visited=s.islandVisits?.has(isl.id);
            const color=visited?0x667074:(this.colors[isl.kind]||0xa88e7a);
            g.fillStyle(0x050b0d,1).fillCircle(mx,my,5);
            if(isl.politicalEcho&&!isl.politicalEcho.resolved&&!visited){
                // Political aftershocks are known through a clue, not map-wide discovery.
                g.lineStyle(2,0xe1b879,1).strokeCircle(mx,my,9);
                g.fillStyle(0xe1b879,1).fillRect(mx-3,my-3,6,6);
            }else if(isl.kind==='parley'&&!visited){
                g.lineStyle(1,0xe5b780,.95).strokeCircle(mx,my,7);
                g.fillStyle(color,1).fillRect(mx-3,my-3,6,6);
            }else if(isl.kind==='daegon'&&!visited) {
                // A dangerous altar is square: distinguish by shape and hue.
                g.fillStyle(color,1).fillRect(mx-4,my-4,8,8);
            }else if(isl.kind==='demeter'&&!visited) {
                // Sanctuary cross remains recognizable without color vision.
                g.lineStyle(2,color,1).lineBetween(mx-5,my,mx+5,my);
                g.lineBetween(mx,my-5,mx,my+5);
            }else{
                g.fillStyle(color,visited?.55:1).fillCircle(mx,my,3.5);
                if(visited)g.lineStyle(1,0x748384,.55).strokeCircle(mx,my,5);
            }
            if(isl.id===s.atlasFocusedId)
                g.lineStyle(1,0xeed6b2,.95).strokeCircle(mx,my,10);
            if(isl.id===s.chartWaypointId)
                g.lineStyle(2,0xf2b86d,1).strokeCircle(mx,my,14);
        }
        // Apenas o comboio identificado pelo manifesto é revelado neste contrato.
        const contract=s.contract;
        const convoy=contract?.id==='ct001'&&['chase','board'].includes(contract.phase)?
            s.enemies?.find(e=>e.id===contract.targetEnemyId&&!e.dead):null;
        if(convoy){
            const hx=L+convoy.x*scaleX,hy=T+convoy.y*scaleY;
            g.lineStyle(2,0xe1b879,.98).strokeCircle(hx,hy,10);
            g.lineStyle(1,0xe1b879,.92).strokeCircle(hx,hy,15);
            g.lineStyle(2,0xf2d9a5,1).lineBetween(hx-6,hy,hx+6,hy);
            g.lineBetween(hx,hy-6,hx,hy+6);
            txt(cx,top+(desktop?507:446),
                (contract.phase==='board'?'⚓ ABORDAR TRANSPORTE · ':'✥ COMBOIO EM MOVIMENTO · ')+
                Math.max(0,Math.ceil((contract.phase==='board'?contract.boardUntil:contract.escapeAt)-(s.elapsed||0)))+'s',
                desktop?12:10,'#e5bc88',{mono:true});
        }
        // One disclosed ship, not the location of any undiscovered island.
        const fugitive=typeof SEA_CONTRACTS!=='undefined'?SEA_CONTRACTS.hunted(s):null;
        if(fugitive){
            const hx=L+fugitive.x*scaleX,hy=T+fugitive.y*scaleY;
            g.lineStyle(2,0xe2ad70,.95).strokeCircle(hx,hy,8);
            g.lineStyle(1,0xf0d6ac,.95).strokeCircle(hx,hy,12);
            g.fillStyle(0xf0b67a,1).fillCircle(hx,hy,3.5);
            txt(cx,top+(desktop?507:446),'✦ PRESA MARCADA: FRAGATA EM MOVIMENTO · '+Math.max(0,Math.ceil(s.contract.escapeAt-(s.elapsed||0)))+'s',desktop?12:10,'#e5bc88',{mono:true});
        }
        const px=L+s.player.x*scaleX,py=T+s.player.y*scaleY;
        // The sailor's green arrow uses the actual heading; no route
        // guidance/waypoints are invented on the captain's behalf.
        g.fillStyle(0x0b1415,1).fillCircle(px,py,8);
        g.fillStyle(0xc6e4cc,1).fillCircle(px,py,5);
        const angle=s.player.rotation||0;
        g.lineStyle(2,0xc6e4cc,1).lineBetween(px,py,
            px+Math.sin(angle)*14,py-Math.cos(angle)*14);
        // Real world map cardinal orientation, not camera orientation.
        txt(L+14,T+13,'N',12,'#e1c99f',{bold:true});
        const visitedCount=Array.from(s.chartDiscovered).filter(id=>s.islandVisits?.has(id)).length;
        const focused=known.find(i=>i.id===s.atlasFocusedId);
        const labelFor=island=>island?.contractTracker?'COMBOIO DA CORTE':
            island?.politicalEcho&&!island.politicalEcho.resolved?
            'ECO POLÍTICO':this.kindNames[island?.kind]||'ILHA';
        const title=nav?labelFor(nav.island):focused?labelFor(focused):null;
        txt(cx,top+(desktop?525:463),
            nav?'◆ DESTINO MARCADO: '+title+' #'+nav.island.id:
                focused?'MARCO EM FOCO: '+title+' #'+focused.id:
                    'NENHUM MARCO CONHECIDO',
            desktop?13:11,nav?'#e4bf8b':'#d4c0a0',{bold:!!nav});
        txt(cx,top+(desktop?550:485),
            nav?'DIST '+nav.distance+' UNID. · RUMO '+nav.bearing+'° '+nav.cardinal+
                ' · '+(Math.abs(nav.turn)<=1?'PROA ALINHADA':
                    Math.abs(nav.turn)+'° '+(nav.turn>0?'ESTIB.':'BOMB.')):
                'ESCOLHA UM MARCO PARA TRAÇAR O RUMO',
            desktop?12:10,'#c5b5a3',{mono:true});
        txt(cx,top+(desktop?574:516),
            'CONHECIDAS '+visible+'  ·  VISITADAS '+visitedCount+
            '  ·  OUTRAS AINDA OCULTAS',
            desktop?12:10,'#c2ae95',{mono:true});
        txt(cx,top+(desktop?598:546),
            '▣ NEGOCIAÇÃO   ■ ALTAR   ✚ SANTUÁRIO   ○ VISITADA',
            desktop?12:10,'#bfaa8c',{mono:true});
        txt(cx,top+(desktop?622:574),
            'TOQUE: MARCAR · SETAS / DIRECIONAL: ESCOLHER · ENTER / A: MARCAR · ESC / B: FECHAR',
            desktop?11:10,'#b4a08a',{mono:true});
        const closeY=top+h-(desktop?30:40),closeW=desktop?300:322,closeH=48;
        add(s.add.rectangle(cx,closeY,closeW,closeH,0x362128,.98)
            .setStrokeStyle(2,0xa47d60,.95));
        txt(cx,closeY,'◀  RETORNAR À NAVEGAÇÃO',desktop?17:15,'#e5ceb4',{bold:true});
        s.atlasCloseHitbox={x:cx,y:closeY,w:closeW,h:closeH};
        // Canvas touches are routed by handleCaptainPointer; this full
        // backdrop prevents any shot or ship movement through the atlas.
        return root;
    },
    pointer(s,x,y) {
        if(!s.atlasOpen)return false;
        // Select the nearest marker, not the first array entry when symbols overlap.
        let point=null,best=12;
        for(const p of s.atlasPoints||[]){
            const distance=Math.hypot(p.x-x,p.y-y);
            if(distance<=12&&(!point||distance<best)){point=p;best=distance;}
        }
        if(point){this.mark(s,point.id);return true;}
        this.close(s);
        return true;
    }
};
