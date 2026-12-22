import fs from 'node:fs';
// Lightweight structural guard, NOT a substitute for `forge lint`.
const source = fs.readFileSync('manifest.yml','utf8');
const rules = [
  [/jira:issuePanel:/, 'jira:issuePanel'],
  [/rovo:agent:/, 'rovo:agent'],
  [/rovo:mcp:/, 'rovo:mcp'],
  [/^  action:/m, 'action'],
  [/^  function:/m, 'function'],
  [/read:jira-work/, 'Jira read scope'],
  [/APP_ID_PLACEHOLDER/, 'unregistered app placeholder'],
];
for (const [re, label] of rules.slice(0,6)) {
  if (!re.test(source)) throw new Error(`MANIFEST_MISSING_${label}`);
}
if (/^\s*write:jira-work/m.test(source)) throw new Error('UNEXPECTED_WRITE_SCOPE');
console.log('MANIFEST_STRUCTURAL_GUARD=PASS (not Forge lint)');
console.log('FORGE_REGISTRATION='+(rules[6][0].test(source)?'NOT_REGISTERED':'CHECK_REQUIRED'));
