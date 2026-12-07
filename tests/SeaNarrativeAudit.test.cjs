'use strict';
// c165 — deterministic DOM contract audit, not a real browser or visual test.
// Run: node tests/SeaNarrativeAudit.test.cjs [HTML path]
function verify(html,resolve){
 const scripts=[...html.matchAll(/<script(?: src="([^"]+)")?>([\s\S]*?)<\/script>/g)].map(m=>m[1]?resolve(m[1]):m[2]);
 let count=0;const check=(ok,msg)=>{if(!ok)throw Error(msg);count++;};
 check(scripts.length===15,'14 modules and one interface script');
 check(scripts.every(x=>typeof x==='string'&&x.length>0),'no missing modules');
 class Element{
  constructor(tag){this.tagName=tag;this.children=[];this.handlers={};this.textContent='';this.value='';this.disabled=false;this.className='';this.dataset={};this.attrs={};}
  appendChild(x){this.children.push(x);return x;}
  replaceChildren(){this.children=[];}
  addEventListener(k,f){this.handlers[k]=f;}
  setAttribute(k,v){this.attrs[k]=v;}
  fire(k){if(!this.disabled)this.handlers[k]?.();}
 }
 const ids=['status','node','advance','support','reset','message','tabs','panel','filter','timeline'];
 const els=Object.fromEntries(ids.map(x=>[x,new Element(x)]));
 const document={getElementById:id=>els[id],createElement:t=>new Element(t)};
 const read=new Function('document',scripts.join('\n')+'\nreturn ()=>JSON.stringify(s);')(document);
 const s=()=>JSON.parse(read());
 const walk=e=>[e,...e.children.flatMap(walk)];
 const all=()=>[...walk(els.tabs),...walk(els.panel),...walk(els.timeline)];
 const button=id=>{const x=all().find(e=>e.dataset.action===id);if(!x)throw Error('missing '+id);return x;};
 const click=id=>button(id).fire('click');
 const choose=(id,v)=>{els[id].value=v;els[id].fire('change');};
 const nested=(value)=>{const x=walk(els.panel).find(e=>e.tagName==='select'&&e.children.some(o=>o.value===value));if(!x)throw Error('missing select '+value);x.value=value;x.fire('change');};
 check(s().timeline.length===0,'empty state');
 click('voices');click('listen');check(s().dialogue.relations['VC-01'].trust===1,'initial trust');
 click('listen');check(s().dialogue.relations['VC-01'].trust===1,'repeat does not farm trust');
 nested('fear');click('listen');check(s().dialogue.relations['VC-01'].trust===2,'second topic');
 nested('secret');click('listen');check(s().dialogue.relations['VC-01'].revealed===true,'confidentiality threshold');
 choose('node','ruin');choose('node','porto');check(s().dialogue.relations['VC-01'].trust===2,'regional return');
 click('nightmares');click('PM-01');check(els.node.disabled&&els.advance.disabled&&els.support.disabled&&button('crew').disabled,'active horror lock');
 const locked=read();els.advance.fire('click');button('crew').fire('click');check(read()===locked,'disabled actions preserve state');
 click('inspect');check(button('inspect').disabled,'one inspection');click('ask');check(button('ask').disabled,'one witness');
 click('leave');check(s().nightmares.history[0].cause==='unresolved','cause unresolved');
 check(!els.node.disabled&&!els.advance.disabled,'unlock');check(button('PM-01').disabled,'closed occurrence cannot repeat');
 click('crew');click('select:helm');click('select:gunner');click('share:30');click('launch');click('salvage');
 check(button('rescue').disabled,'one wreck choice');click('finish');click('half');check(s().crew.ship.society.debt===15,'debt recorded');
 check(button('half').disabled,'no second settlement');
 els.support.fire('click');for(let i=0;i<8;i++)els.advance.fire('click');
 check(s().world.round===4&&s().crew.ship.society.voyage===1,'independent clocks');
 check(els.advance.disabled,'territorial limit');check(s().world.chronicle.events.length>0,'real events');
 const fact=s().world.chronicle.events[0];click('trace:'+fact.id);
 const paper=walk(els.panel).find(x=>x.className==='papers');check(paper.children.length===3,'three faction publications');check(walk(els.panel).some(x=>x.className==='fact'),'material evidence visible');
 const snapshot=read();choose('filter','crew');check(read()===snapshot,'filter does not alter session');
 check(els.timeline.children.length===s().timeline.filter(x=>x.source==='crew').length,'filtered archive');
 click('crew');click('next');check(s().crew.ship.society.voyage===2&&s().crew.ship.society.debt===15,'carried debt');
 click('repay');check(s().crew.ship.society.debt===0,'amortized debt');check(s().world.round===4,'naval action does not advance territory');
 click('select:carpenter');click('select:navigator');click('launch');click('rescue');click('finish');click('full');
 check(s().crew.ship.society.voyage===2&&s().crew.ship.society.closed,'second voyage closed');
 check(s().timeline.every((x,i)=>x.seq===i+1),'ordered archive');
 els.reset.fire('click');check(s().world.round===0&&s().crew.ship.society.voyage===1&&s().timeline.length===0,'full reset');
 check(s().dialogue.relations['VC-01'].trust===0&&s().nightmares.history.length===0,'reset narrative state');
 return count;
}
if(typeof module!=='undefined')module.exports=verify;
if(typeof require!=='undefined'&&require.main===module){
 const fs=require('node:fs'),path=require('node:path');
 const file=process.argv[2]||path.join(__dirname,'../prototypes/ecos-da-carcaca/remember.html');
 const n=verify(fs.readFileSync(file,'utf8'),q=>fs.readFileSync(path.resolve(path.dirname(file),q),'utf8'));
 console.log(n+' narrative DOM audit checks passed');
}
