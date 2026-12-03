/* Regression inventory. Run each test in a fresh Node process so a failure
 * cannot hide failures in later files. Browser tests require the HTTP server
 * and playwright-core, provided by the integration workflow. */
'use strict';
const fs=require('node:fs');
const path=require('node:path');
const {spawnSync}=require('node:child_process');
const mode=process.argv[2]||'logic';
if(!['logic','browser'].includes(mode))throw Error('Usage: node tests/base-solida-runner.cjs logic|browser');
const tests=fs.readdirSync(__dirname).filter(f=>f.endsWith('.test.cjs')).sort();
const selected=tests.filter(file=>{
 const source=fs.readFileSync(path.join(__dirname,file),'utf8');
 const browser=/require\s*\(\s*['"](?:playwright-core|playwright|puppeteer)['"]\s*\)/.test(source);
 return mode==='browser'?browser:!browser;
});
if(!selected.length)throw Error('Empty regression inventory');
const results=[];
for(const file of selected){
 const r=spawnSync(process.execPath,[path.join('tests',file)],{
   cwd:path.resolve(__dirname,'..'),encoding:'utf8',timeout:mode==='browser'?900000:120000,maxBuffer:8*1024*1024
 });
 const passed=r.status===0&&!r.error;
 results.push({file,passed,exitCode:r.status,signal:r.signal,error:r.error?.message||null});
 console.log('\n'+(passed?'PASS ':'FAIL ')+file);
 if(r.stdout)console.log(r.stdout.trim());
 if(r.stderr)console.error(r.stderr.trim());
 if(r.error)console.error(r.error.message);
}
const failures=results.filter(x=>!x.passed);
console.log('\nREGRESSION SUMMARY '+JSON.stringify({mode,total:results.length,passed:results.length-failures.length,failed:failures.length,failures},null,2));
process.exitCode=failures.length?1:0;
