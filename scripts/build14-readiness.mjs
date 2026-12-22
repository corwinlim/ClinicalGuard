import fs from 'node:fs';
import crypto from 'node:crypto';
import path from 'node:path';
const manifest = fs.readFileSync(new URL('../manifest.yml',import.meta.url),'utf8');
const registered = /ari:cloud:ecosystem::app\/[a-f0-9]{8}-[a-f0-9-]{27,}/i.test(manifest) && !manifest.includes('APP_ID_PLACEHOLDER');
const checks = {
  'jira-panel': manifest.includes('jira:issuePanel:'),
  'rovo-agent': manifest.includes('rovo:agent:'),
  'rovo-mcp': manifest.includes('rovo:mcp:'),
  'read-only-scope': manifest.includes('read:jira-work'),
  'no-write-scopes': !/^\s*-\s*write:[^\r\n]*/m.test(manifest),
  'development-registration': registered
};
const result={schema:'evidencekit.build14.local-readiness.v1',manifestSha256:crypto.createHash('sha256').update(manifest).digest('hex'),checks,localManifestReady:Object.values(checks).every(Boolean),forgeCloudVerified:false};
console.log(JSON.stringify(result,null,2));
if(!result.localManifestReady) process.exitCode=2;
