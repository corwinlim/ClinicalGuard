import fs from 'node:fs';
import crypto from 'node:crypto';
export const sha256 = text => crypto.createHash('sha256').update(text).digest('hex');
export function prerequisite(receipt, step, manifestHash) {
  if (!receipt || receipt.schema !== 'evidencekit.build12.cli-receipt.v1') return 'MISSING_OR_WRONG_SCHEMA';
  if (receipt.step !== step || receipt.status !== 'CLI_EXIT_ZERO_UNREVIEWED' || receipt.exitCode !== 0) return 'CLI_NOT_SUCCESS';
  if (receipt.environment !== 'development' || receipt.registered !== true) return 'BAD_ENVIRONMENT_OR_REGISTRATION';
  if (receipt.manifestSha256 !== manifestHash) return 'STALE_MANIFEST';
  if (receipt.cloudVerified !== false) return 'INVALID_VERIFICATION_CLAIM';
  return 'CLI_EVIDENCE_PRESENT_UNREVIEWED';
}
if (process.argv[1] && import.meta.url === new URL(`file://${process.argv[1]}`).href) {
  const manifest=fs.readFileSync('manifest.yml');const hash=sha256(manifest);
  for(const step of ['lint','deploy','install']){
    const p=`../evidence/windows-build12/${step}-receipt.json`;
    let obj=null;try{obj=JSON.parse(fs.readFileSync(p,'utf8').replace(/^\uFEFF/,''));}catch{}
    console.log(`${step.toUpperCase()}=${prerequisite(obj,step,hash)}`);
  }
  console.log('JIRA_PANEL=UNVERIFIED');console.log('ROVO_ACTION=UNVERIFIED');console.log('MCP_OAUTH=UNVERIFIED');
}
