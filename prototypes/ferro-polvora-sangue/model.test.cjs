const model=require("./model.js");
const runChecks=function runChecks(m){
 let count=0; function eq(a,b,name){if(!Object.is(a,b))throw Error(name+": "+a+" != "+b);count++;}
 let s=m.create(),original=JSON.stringify(s);
 eq(m.effects(s).speed,1,"healthy speed");eq(m.effects(s).turn,1,"healthy turn");eq(m.effects(s).portReload,1,"healthy reload");
 let a=m.impact(s,"chain","sails");eq(a.sails,68,"chain sails");eq(a.hull,94,"chain hull");eq(a.rudder,100,"independent");
 eq(JSON.stringify(s),original,"immutable");eq(m.impact(s,"chain","port"),s,"invalid target");eq(m.impact(s,"unknown","sails"),s,"invalid ammo");
 eq(m.impact(s,"ball","__proto__"),s,"invalid part");eq(m.impact(s,"toString","sails"),s,"inherited ammo");
 let b=m.impact(s,"scatter","port");eq(b.port,74,"scatter");eq(b.starboard,100,"other battery");eq(m.effects(b).portReload>1,true,"reload penalty");eq(m.effects(b).starboardReload,1,"other reload");
 let r=m.repair(a,"sails");eq(r.sails,93,"repair amount");eq(r.hull,a.hull,"no hull repair");eq(r.repairs,1,"repair charge");r=m.repair(r,"sails");eq(r.sails,100,"repair cap");eq(r.repairs,0,"second charge");eq(m.repair(r,"rudder"),r,"no charges");eq(m.repair(s,"port"),s,"no waste on healthy part");
 let t=m.create();for(let i=0;i<3;i++)t=m.impact(t,"chain","sails");for(const p of ["port","starboard"])for(let i=0;i<3;i++)t=m.impact(t,"scatter",p);
 const near={gap:138,speed:67,relativeSpeed:74,eligible:true};
 eq(t.sails,4,"sails disabled enough");eq(t.port,22,"port suppressed");eq(t.starboard,22,"starboard suppressed");eq(t.hull,52,"capture hull survival");
 eq(m.boarding(t,near),true,"capture permitted");eq(m.boarding(t,{...near,eligible:false}),false,"eligibility gate");eq(m.boarding(t,{...near,gap:139}),false,"distance gate");eq(m.boarding(t,{...near,speed:68}),false,"speed gate");eq(m.boarding(t,{...near,relativeSpeed:75}),false,"relative gate");eq(m.boarding(t,{...near,speed:-1}),false,"negative speed");eq(m.boarding(t,{...near,gap:NaN}),false,"invalid gap");eq(m.boarding(t,{...near,gap:-21}),false,"overlap");
 let captured=m.capture(t,near);eq(captured.captured,true,"captured");eq(m.capture(captured,near),captured,"idempotent");eq(m.impact(captured,"ball","sails"),captured,"terminal damage");eq(m.repair(captured,"port"),captured,"terminal repair");
 let dead=m.create();for(let i=0;i<6;i++)dead=m.impact(dead,"ball","sails");eq(dead.hull,0,"hull floor");eq(m.boarding(dead,near),false,"dead cannot board");eq(m.repair(dead,"sails"),dead,"dead cannot repair");
 for(const p of m.parts){let q=m.create();const type=p==="port"||p==="starboard"?"scatter":"chain";for(let i=0;i<20&&q.hull>0;i++)q=m.impact(q,type,p);eq(q[p],0,"part floor "+p);const f=m.effects(q);eq(f.speed>=.4&&f.turn>=.4&&f.portReload<=2.5&&f.starboardReload<=2.5,true,"bounded effects "+p);}
 return count;
};
console.log(runChecks(model)+" verificações aprovadas");
