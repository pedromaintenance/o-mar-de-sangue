/* v150 — opt-in officer actions, no save writes. */
const SEA_OFFICERS=(function officersModule(){
 const ids=Object.freeze(["helm","gunner","carpenter","navigator"]),labels=Object.freeze({helm:"Timoneiro",gunner:"Artilheiro",carpenter:"Carpinteiro",navigator:"Navegador"});
 function config(p,s){if(!p||p.get("officerLab")!=="1"||s?.mode!=="sandbox"||s.contractId||!s.navalDamage||!s.arsenal||!s.repairLab)return null;const chosen=(p.get("officers")||"helm,gunner").split(",");return chosen.length===2&&new Set(chosen).size===2&&chosen.every(x=>ids.includes(x))?chosen:null;}
 function create(chosen){return {officers:[...chosen],orders:3,armed:false,radarUntil:0,stats:Object.fromEntries(ids.map(x=>[x,0]))};}
 function active(s){return !!s.officerLab&&!!s.player&&!s.ended&&!s.sinking&&!s.pausedByCaptain&&!s.atlasOpen&&!s.islandDocked&&!s.prizeLab?.pending;}
 function ready(s,id){return active(s)&&s.officerLab.officers.includes(id)&&s.officerLab.orders>0&&!s.repairLab?.active&&!(s.impulseRemaining>0);}
 function spend(s,id){const o=s.officerLab;o.orders--;o.stats[id]++;}
 function cancelArm(s){if(!s.officerLab?.armed)return false;s.officerLab.armed=false;return true;}
 function command(s,id,dir=1){if(!active(s)||!ids.includes(id))return false;const o=s.officerLab;if(id==="gunner"&&o.armed){cancelArm(s);return true;}if(!ready(s,id)||o.armed||Object.values(s.cannonCharge||{}).some(v=>v>0))return false;
 if(id==="helm"){if(![-1,1].includes(dir)||!(s.navalDamage.rudder>0)||!Number.isFinite(s.player.rotation)||!Number.isFinite(s.playerVelocity.x)||!Number.isFinite(s.playerVelocity.y))return false;s.player.rotation+=dir*Math.PI/4;s.playerVelocity.x*=.8;s.playerVelocity.y*=.8;spend(s,id);return true;}
 if(id==="gunner"){if(!(s.shipStats.balls>1))return false;o.armed=true;return true;}
 if(id==="carpenter"){if(!s.toggleRepair()||!s.repairLab.active)return false;s.repairLab.active.assisted=true;return true;}
 if(id==="navigator"){if(o.radarUntil>s.elapsed||!Number.isFinite(s.elapsed))return false;o.radarUntil=s.elapsed+8;spend(s,id);return true;}
 return false;}
 function selective(s,count){return ready(s,"gunner")&&s.officerLab.armed&&count>1;}
 function acceptShot(s,selected){if(selected&&s.officerLab?.armed&&s.officerLab.orders>0){cancelArm(s);spend(s,"gunner");return true;}return false;}
 function acceptRepair(s,assisted,result){if(assisted&&result&&s.officerLab?.officers.includes("carpenter")&&s.officerLab.orders>0){spend(s,"carpenter");return true;}return false;}
 function radar(s){return s.officerLab&&s.officerLab.radarUntil>s.elapsed?1.5:1;}
 function report(s){const o=s.officerLab;return o?{officers:[...o.officers],orders:o.orders,armed:o.armed,stats:{...o.stats}}:null;}
 function summary(s){const o=s.officerLab;return o.officers.map(id=>labels[id]).join(" / ")+" · "+o.orders+"/3 ORDENS"+(o.armed?" · SELETIVO":radar(s)>1?" · RADAR +50%":"")+"\n1 / SHIFT+1 GUINADA · 2 FOGO · 3 MUTIRÃO · 4 RADAR";}
 return Object.freeze({ids,labels,config,create,active,ready,command,cancelArm,selective,acceptShot,acceptRepair,radar,report,summary});
})();
if(typeof module!=='undefined')module.exports=SEA_OFFICERS;
