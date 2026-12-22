import {readFileSync, existsSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
const REQUIRED=['register','lint','deploy','install'];
export function auditReceipts(root){
 const entries={};
 for(const step of REQUIRED){
  const file=path.join(root,`${step}-receipt.json`);
  if(!existsSync(file)){entries[step]='MISSING';continue;}
  try{
   const r=JSON.parse(readFileSync(file,'utf8').replace(/^\uFEFF/,''));
   entries[step]=(r.schema==='evidencekit.build11.cli-receipt.v1' && r.step===step && r.exitCode===0 && r.status==='CLI_EXIT_ZERO_UNREVIEWED')?'CLI_EXIT_ZERO_UNREVIEWED':'UNACCEPTED';
  } catch{entries[step]='MALFORMED';}
 }
 return {schema:'evidencekit.build11.offline-audit.v1',cliReceipts:entries,cloudVerified:false,jiraPanelVerified:false,rovoActionVerified:false,mcpOAuthVerified:false,decision:'NO_GO',reason:'CLI receipts cannot establish deployed UI or end-to-end Agent/MCP integration.'};
}
if(process.argv[1] && path.resolve(process.argv[1])===fileURLToPath(import.meta.url)) console.log(JSON.stringify(auditReceipts(process.argv[2]||'evidence/windows-build11'),null,2));
