import {test} from 'node:test';
import assert from 'node:assert/strict';
import {diagnose,baseline,RESULTS} from './triage.mjs';
const cases=[
 ['local link',{link:'down'},'LOCAL_LINK'],
 ['absent route',{route:'absent'},'LOCAL_ROUTE'],
 ['dns timeout',{tcpA:'ok',knownLookup:'timeout'},'DNS_PATH'],
 ['dns servfail',{tcpB:'ok',knownLookup:'servfail'},'DNS_PATH'],
 ['name not found',{tcpA:'ok',knownLookup:'nxdomain'},'NAME_NOT_FOUND'],
 ['two controls fail',{tcpA:'failed',tcpB:'failed',knownLookup:'timeout'},'UPSTREAM_TRANSPORT'],
 ['tls error',{tcpA:'ok',knownLookup:'resolved',https:'tls_error'},'SERVICE_TLS'],
 ['unexpected redirect',{tcpA:'ok',knownLookup:'resolved',https:'unexpected'},'UNEXPECTED_HTTP'],
 ['http okay despite failed ping',{https:'expected',ping:'failed',knownLookup:'resolved'},'TESTED_PATH_OK'],
 ['single failed control',{tcpA:'failed'},'INSUFFICIENT'],
 ['only ping failed',{ping:'failed'},'INSUFFICIENT'],
 ['unknown neighbor',{neighbor:'unknown',tcpA:'failed',tcpB:'failed'},'INSUFFICIENT'],
 ['down with successful tcp',{link:'down',tcpA:'ok'},'INSUFFICIENT'],
 ['route absent with successful https',{route:'absent',https:'expected'},'INSUFFICIENT'],
 ['successful http with failed lookup',{https:'expected',knownLookup:'timeout'},'INSUFFICIENT'],
 ['stale sample',{windowSeconds:121},'INSUFFICIENT'],
 ['unvalidated controls',{independentControls:false,tcpA:'failed',tcpB:'failed'},'INSUFFICIENT'],
 ['non-existing-name control',{knownExistingName:false,tcpA:'ok',knownLookup:'timeout'},'INSUFFICIENT'],
 ['invalid family',{family:'mixed'},'INSUFFICIENT'],
 ['invalid status',{tcpA:'surprise'},'INSUFFICIENT'],
 ['ipv6 sample',{family:'ipv6',tcpA:'ok',knownLookup:'timeout'},'DNS_PATH'],
 ['application failed, not necessarily TLS',{knownLookup:'resolved',tcpA:'ok',https:'failed'},'INSUFFICIENT'],
 ['missing field',{link:undefined},'INSUFFICIENT'],
 ['missing route with unknown link',{route:'absent',link:'unknown'},'INSUFFICIENT'],
 ['all unknown',{},'INSUFFICIENT'],
];
for(const [name,patch,expected] of cases) test(name,()=>{const r=diagnose({...baseline,...patch});assert.equal(r.code,expected);assert.equal(r.rule,RESULTS[expected][0]);assert.ok(r.next)});
test('bad input',()=>assert.equal(diagnose(null).code,'INSUFFICIENT'));
