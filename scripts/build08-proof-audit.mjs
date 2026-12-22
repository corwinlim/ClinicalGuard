import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
// Pass filenames from the dedicated cloud-proof directory; only locally present files count.
const root = path.resolve(process.argv[2] || '../evidence/windows-build08');
const gates=['register','lint','deploy','install','jira-panel','rovo-action','mcp-oauth'];
const out={schema:'evidencekit.build08.proof-audit.v1', generatedAtUtc:new Date().toISOString(), proofRoot:root, gates:{}, complete:false};
for(const gate of gates){
 const filename=path.join(root,`${gate}.txt`);
 if(!fs.existsSync(filename)){out.gates[gate]={status:'MISSING'};continue;}
 const b=fs.readFileSync(filename);
 out.gates[gate]={status:'PRESENT_UNVERIFIED',bytes:b.length,sha256:crypto.createHash('sha256').update(b).digest('hex')};
}
// Even when all files exist, audit stays pending until a human verifies authenticity and product behavior.
out.complete=false; out.decision='NO_GO_CLOUD_UNVERIFIED';
console.log(JSON.stringify(out,null,2));
