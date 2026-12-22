import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
const root = path.resolve(import.meta.dirname, '../..');
const manifestPath = path.join(root, 'forge', 'manifest.yml');
const text = fs.readFileSync(manifestPath, 'utf8');
const sha256 = crypto.createHash('sha256').update(text).digest('hex');
const installed = /ari:cloud:ecosystem::app\/[0-9a-fA-F]{8}-[0-9a-fA-F-]{27,}/.test(text) && !text.includes('APP_ID_PLACEHOLDER');
const needed = ['jira:issuePanel:', 'rovo:agent:', 'rovo:mcp:', 'action:', 'function:'];
const gates = Object.fromEntries(['register', 'lint', 'deploy', 'install', 'panel', 'rovo', 'mcp'].map(x => [x, 'NOT_VERIFIED']));
const receiptDir = path.join(root, 'evidence', 'cloud');
for (const step of ['register','lint','deploy','install']) {
 const p=path.join(receiptDir, `${step}.json`);
 if (!fs.existsSync(p)) continue;
 try {
  const r=JSON.parse(fs.readFileSync(p,'utf8'));
  // Receipts are collected by a script but are not independent evidence of platform operation.
  if(r.step === step && r.exitCode === 0 && r.manifestSha256 === sha256 && r.environment === 'development') gates[step]='COMMAND_REPORTED_SUCCESS_UNVERIFIED';
  else gates[step]='RECEIPT_MISMATCH_OR_FAILURE';
 }catch{gates[step]='INVALID_RECEIPT';}
}
const report={schema:'codegeist.build15.shipgate.v1', generatedUtc:new Date().toISOString(),manifestSha256:sha256,
  appIdRegistered:installed,manifestModulesPresent:needed.every(s=>text.includes(s)),
  localBuildGate:'RUN_NPM_CHECK_SEPARATELY',gates,judgeInstallLink:'NOT_PROVIDED',publicVideo:'NOT_PROVIDED',devpostSubmission:'NOT_VERIFIED',
  overall:'NO_GO',notes:['A command exit status alone is not independent cloud verification.','Review screenshots and Rovo/MCP calls separately.','Never include secrets in shared logs.']};
const dest=path.join(root,'evidence','build15-ship-audit.json');
fs.mkdirSync(path.dirname(dest),{recursive:true});fs.writeFileSync(dest,JSON.stringify(report,null,2)+'\n');
console.log(JSON.stringify(report,null,2));
