import fs from 'node:fs';
import path from 'node:path';
const base = process.argv[2] || '../evidence/windows-build07';
const required = ['lint','register','deploy','install'];
const statuses = Object.fromEntries(required.map(k=>[k,'PENDING']));
if(fs.existsSync(base)){
  for(const name of fs.readdirSync(base).filter(n=>n.endsWith('.json')).sort()){
    let record;
    try { record=JSON.parse(fs.readFileSync(path.join(base,name),'utf8').replace(/^\uFEFF/,'')); }catch {continue;}
    if(record.schema!=='evidencekit.build07.cloud-gate.v1'||!required.includes(record.step))continue;
    if(record.outcome==='CLI_EXIT_ZERO_REQUIRES_MANUAL_PROOF' && record.exitCode===0) statuses[record.step]='CLI_EXIT_ZERO_ONLY';
    else if(record.outcome==='CLI_FAILED')statuses[record.step]='FAIL';
  }
}
const cloudReady = required.every(k=>statuses[k]==='VERIFIED_BY_INDEPENDENT_EVIDENCE');
const result = {schema:'evidencekit.build07.gate.v1',statuses,cloudReady,rovoAction:'PENDING_REAL_EXECUTION',externalMcp:'PENDING_REAL_OAUTH_CALL',overall:'NO_GO_FOR_SUBMISSION'};
console.log(JSON.stringify(result,null,2));
if(cloudReady)process.exit(0);
process.exit(3);
