/* Mobile hull readout — independent of Phaser FIT scale.
 * No gameplay state or save writes. DOM overlay is pointer-transparent;
 * the original canvas HUD remains a fallback if it cannot be mounted.
 */
const SEA_HULL_HUD = {
    preferenceKey:'carcaca.mar.hud.hull.large.v1',
    large:false,
    readPreference(){
        try{this.large=localStorage.getItem(this.preferenceKey)==='1';}catch(_){}
        return this.large;
    },
    togglePreference(){
        this.large=!this.readPreference();
        try{localStorage.setItem(this.preferenceKey,this.large?'1':'0');}catch(_){}
        return this.large;
    },
    values(current,maximum){
        const max=Number.isFinite(maximum)?Math.max(1,Math.ceil(maximum)):1;
        const hp=Number.isFinite(current)?Math.max(0,Math.min(max,Math.ceil(current))):0;
        const ratio=hp/max;
        return {hp,max,ratio,tone:ratio<.28?'critical':ratio<.55?'warning':'normal'};
    },
    geometry(rect,viewportWidth,viewportHeight){
        if(!rect||rect.width<=0||rect.height<=0||viewportWidth<viewportHeight)return null;
        // Place the HTML readout BELOW the top canvas HUD (logical y=101),
        // inside the visible playfield, away from pause, radar and touch controls.
        const scale=rect.height/720;
        const left=Math.max(6,rect.left+Math.max(5,14*scale));
        const top=Math.max(6,rect.top+103*scale+4);
        const maxWidth=Math.floor(Math.min(250,rect.width*.46,viewportWidth-left-6,rect.right-left-5));
        if(maxWidth<100||top+50>Math.min(rect.bottom,viewportHeight))return null;
        return {left,top,maxWidth};
    },
    attach(scene){
        if(typeof document==='undefined'||typeof window==='undefined'||!scene?.game?.canvas)return null;
        this.detach(scene);
        const canvas=scene.game.canvas;
        const shell=document.getElementById('app-shell');
        if(!shell)return null;
        const root=document.createElement('div');
        root.id='sea-hull-hud';
        root.className='sea-hull-hud';
        root.hidden=true;
        root.setAttribute('role','group');
        root.setAttribute('aria-label','Casco da embarcação');
        const title=document.createElement('span');title.className='sea-hull-hud__label';title.textContent='CASCO';
        const value=document.createElement('strong');value.className='sea-hull-hud__value';
        const bar=document.createElement('div');bar.className='sea-hull-hud__bar';bar.setAttribute('aria-hidden','true');
        const fill=document.createElement('i');bar.append(fill);root.append(title,value,bar);
        shell.append(root);
        root.classList.toggle('sea-hull-hud--large',this.readPreference());
        const state={root,value,fill,canvas,lastKey:null,shown:false,dirty:true,geometry:null};
        scene.hullReadout=state;
        const invalidate=()=>{state.dirty=true;};
        const sync=()=>this.sync(scene);
        const dispose=()=>this.detach(scene);
        state.invalidate=invalidate;state.sync=sync;state.dispose=dispose;
        window.addEventListener('resize',invalidate);
        window.addEventListener('orientationchange',invalidate);
        document.addEventListener('fullscreenchange',invalidate);
        if(typeof ResizeObserver!=='undefined'){
            state.observer=new ResizeObserver(invalidate);state.observer.observe(canvas);
        }
        scene.events.on('prerender',sync);
        scene.events.once('shutdown',dispose);
        scene.events.once('destroy',dispose);
        this.sync(scene);
        return state;
    },
    sync(scene){
        const s=scene?.hullReadout;
        if(!s)return;
        if(s.dirty){
            s.dirty=false;
            s.geometry=this.geometry(s.canvas.getBoundingClientRect(),window.innerWidth,window.innerHeight);
            if(s.geometry){
                s.root.style.left=s.geometry.left+'px';
                s.root.style.top=s.geometry.top+'px';
                s.root.style.maxWidth=s.geometry.maxWidth+'px';
            }
        }
        const visible=!!s.geometry&&!scene.ended&&!scene.sinking&&!scene.pausedByCaptain&&
            !scene.atlasOpen&&!scene.islandDocked&&!document.body.classList.contains('port-ui-open');
        if(s.shown!==visible){
            s.shown=visible;s.root.hidden=!visible;
            // No double label. Canvas readout is restored under modal overlays
            // and whenever the DOM overlay is unavailable.
            scene.hud?.setVisible?.(!visible);
        }
        if(!visible)return;
        const v=this.values(scene.shipHP,scene.maxShipHP);
        const key=v.hp+'/'+v.max;
        if(key===s.lastKey)return;
        s.lastKey=key;
        const format=n=>n.toLocaleString('pt-BR');
        s.value.textContent=format(v.hp)+' / '+format(v.max);
        s.root.dataset.tone=v.tone;
        s.fill.style.width=(v.ratio*100)+'%';
    },
    detach(scene){
        const s=scene?.hullReadout;if(!s)return;
        scene.hullReadout=null;
        scene.events.off('prerender',s.sync);
        scene.events.off('shutdown',s.dispose);
        scene.events.off('destroy',s.dispose);
        window.removeEventListener('resize',s.invalidate);
        window.removeEventListener('orientationchange',s.invalidate);
        document.removeEventListener('fullscreenchange',s.invalidate);
        s.observer?.disconnect();
        s.root.remove();
        scene.hud?.setVisible?.(true);
    }
};
