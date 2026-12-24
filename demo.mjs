import {mkdtempSync,mkdirSync,readFileSync,writeFileSync,copyFileSync,rmSync,existsSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {resolve,join} from 'node:path';
import {spawn,execFileSync} from 'node:child_process';
import {createInterface} from 'node:readline';
import assert from 'node:assert/strict';
import {baseline,diagnose} from './triage.mjs';
const root=resolve(import.meta.dirname);
const out=resolve(process.argv[2]||join(root,'evidence'));
assert(!existsSync(out),'Choose a new output directory; existing evidence is not overwritten');
mkdirSync(out,{recursive:true});
const home=mkdtempSync(join(tmpdir(),'knolo-nettriage-'));
const env={HOME:home,PATH:process.env.PATH,LANG:'C.UTF-8',TMPDIR:home};
const bin=n=>join(root,'node_modules','.bin',n);
const run=(n,...args)=>execFileSync(bin(n),args,{env,cwd:home,encoding:'utf8',timeout:60000});
const save=(name,value)=>writeFileSync(join(out,name),JSON.stringify(value,null,2)+'\n');
let child;
try {
  const box=join(home,'box.json'), managed=join(home,'managed');
  mkdirSync(managed);
  run('knolo-box','init','--config',box,'--skills',join(root,'skills'),'--managed-skills',managed,'--agent','publisher');
  run('knolo-box','build','--config',box);
  const pkg=join(home,'export');
  run('knolo-box','export','--config',box,'--out',pkg,'--license','Apache-2.0');
  // The actual published packages determine the export contract; copy only known safe artifacts.
  const source=join(home,'.knolo','box');
  const pin=JSON.parse(readFileSync(join(source,'pins.json'),'utf8')).scopes.skills;
  const pack=join(out,'network-triage.v5');
  copyFileSync(join(pkg,'skills.v5'),pack);
  const policy=join(home,'policy.json');
  copyFileSync(join(source,'policy.json'),policy);
  run('knolo','verify',pack);
  const config=join(home,'mcp.json');
  const audit=join(home,'audit');
  mkdirSync(audit);
  run('knolo','mount','add','sha256:'+pin.sha256,'--path',pack,'--policy',policy,'--config',config,'--id','skills','--agent','receiver','--audit-dir',audit);
  child=spawn(bin('knolo-mcp'),['--config',config],{env,cwd:home,stdio:['pipe','pipe','pipe']});
  let id=0;
  const pending=new Map();
  createInterface({input:child.stdout}).on('line',line=>{try{const m=JSON.parse(line);const cb=pending.get(m.id);if(cb){pending.delete(m.id);cb(m)}}catch{}});
  child.stderr.on('data',()=>{});
  function rpc(method,params={}) {
    const key=++id;
    return new Promise((ok,no)=>{
      const timer=setTimeout(()=>{pending.delete(key);no(new Error('MCP timeout: '+method))},30000);
      pending.set(key,m=>{clearTimeout(timer);if(m.error||m.result?.isError)no(new Error(JSON.stringify(m)));else ok(m.result)});
      child.stdin.write(JSON.stringify({jsonrpc:'2.0',id:key,method,params})+'\n');
    });
  }
  await rpc('initialize',{protocolVersion:'2025-11-25',capabilities:{},clientInfo:{name:'network-triage-demo',version:'1.0.0'}});
  child.stdin.write(JSON.stringify({jsonrpc:'2.0',method:'notifications/initialized'})+'\n');
  const tools=await rpc('tools/list');
  assert(tools.tools.some(x=>x.name==='knolo_search'));
  const fixtures=[
    ['route',{route:'absent'}],
    ['dns',{tcpA:'ok',knownLookup:'timeout'}],
    ['transport',{tcpA:'failed',tcpB:'failed',knownLookup:'timeout'}],
    ['http',{tcpA:'ok',knownLookup:'resolved',https:'tls_error'}],
    ['uncertain',{ping:'failed'}],
  ];
  const report=[];
  for(const [name,patch] of fixtures){
    const sample={...baseline,...patch}, outcome=diagnose(sample);
    const query=outcome.rule;
    const search=(await rpc('tools/call',{name:'knolo_search',arguments:{query,imageIds:['skills']}})).structuredContent;
    assert(search?.hits?.length,'no hit for '+query);
    const hit=search.hits[0];
    const found=(await rpc('tools/call',{name:'knolo_get',arguments:{imageId:hit.imageId,objectId:hit.objectId,stateRoot:hit.stateRoot}})).structuredContent;
    assert(found.content.includes(query),'wrong rule: '+query);
    const receipt=search.receipts[0].receiptId, file=join(out,name+'.receipt.json');
    run('knolo','receipt','export',receipt,'--config',config,'--out',file,'--redact');
    const verification=JSON.parse(run('knolo','receipt','verify',file,'--pack',pack));
    assert.equal(verification.ok,true);
    const citation=JSON.parse(run('knolo','receipt','cite',file,'--pack',pack));
    save(name+'.verify.json',verification);
    save(name+'.cite.json',citation);
    report.push({name,sample,outcome,receipt,verified:verification.ok});
  }
  const tampered=join(home,'tampered.v5'), bytes=readFileSync(pack);bytes[bytes.length-1]^=1;writeFileSync(tampered,bytes);
  let rejected=false;try{run('knolo','receipt','verify',join(out,'dns.receipt.json'),'--pack',tampered)}catch{rejected=true}
  assert(rejected,'tampered image unexpectedly verified');
  save('summary.json',{pin:{sha256:pin.sha256,stateRoot:pin.stateRoot},report,tamperRejected:rejected,synthetic:true});
  console.log('PASS: five rule receipts verified and cited; tampered image rejected.');
}finally{
  child?.kill();
  rmSync(home,{recursive:true,force:true});
}
