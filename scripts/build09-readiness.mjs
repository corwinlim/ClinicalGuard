import {readFileSync,existsSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
export function readiness(manifest, observedSteps=[]) {
 const registered=/ari:cloud:ecosystem::app\/[0-9a-fA-F-]{36}/.test(manifest);
 const required=['register','lint','deploy','install','jira-ui','rovo-action','mcp-oauth'];
 return {schema:'evidencekit.build09.readiness.v1',registered,required,observedSteps,
  missing:required.filter(step=>!observedSteps.includes(step)), cloudVerified:false,
  note:'This local checklist never attests to cloud execution; independent redacted proof must be human-reviewed.'};
}
if(process.argv[1] && path.resolve(process.argv[1])===fileURLToPath(import.meta.url)) {
 const file=path.join(path.dirname(fileURLToPath(import.meta.url)),'../manifest.yml');
 const m=readFileSync(file,'utf8');
 console.log(JSON.stringify(readiness(m,[]),null,2));
}
