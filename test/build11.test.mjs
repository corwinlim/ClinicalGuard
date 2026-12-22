import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync, writeFileSync, rmSync} from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {auditReceipts} from '../scripts/build11-evidence-audit.mjs';
function sample(step){return JSON.stringify({schema:'evidencekit.build11.cli-receipt.v1',step,exitCode:0,status:'CLI_EXIT_ZERO_UNREVIEWED'});}
test('no receipts is NO_GO',()=>{const r=auditReceipts('/nonexistent-build11-path');assert.equal(r.decision,'NO_GO');assert.equal(r.cliReceipts.register,'MISSING');});
test('all zero CLI exits still NO_GO',()=>{const dir=mkdtempSync(path.join(os.tmpdir(),'evidencekit-'));try{for(const step of ['register','lint','deploy','install'])writeFileSync(path.join(dir,`${step}-receipt.json`),sample(step));const r=auditReceipts(dir);assert.equal(r.decision,'NO_GO');assert.equal(r.cloudVerified,false);assert.equal(r.cliReceipts.install,'CLI_EXIT_ZERO_UNREVIEWED');}finally{rmSync(dir,{recursive:true,force:true});}});
test('mismatched step is unaccepted',()=>{const dir=mkdtempSync(path.join(os.tmpdir(),'evidencekit-'));try{writeFileSync(path.join(dir,'lint-receipt.json'),sample('deploy'));assert.equal(auditReceipts(dir).cliReceipts.lint,'UNACCEPTED');}finally{rmSync(dir,{recursive:true,force:true});}});
test('malformed JSON is not accepted',()=>{const dir=mkdtempSync(path.join(os.tmpdir(),'evidencekit-'));try{writeFileSync(path.join(dir,'lint-receipt.json'),'{bad');assert.equal(auditReceipts(dir).cliReceipts.lint,'MALFORMED');}finally{rmSync(dir,{recursive:true,force:true});}});
