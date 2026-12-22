import test from 'node:test';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import fs from 'node:fs';import os from 'node:os';import path from 'node:path';
test('missing real proofs cannot pass',()=>{const dir=fs.mkdtempSync(path.join(os.tmpdir(),'b08-'));try{const p=spawnSync(process.execPath,['scripts/build08-proof-audit.mjs',dir],{encoding:'utf8'});assert.equal(p.status,0);const o=JSON.parse(p.stdout);assert.equal(o.complete,false);assert.equal(o.gates.install.status,'MISSING');}finally{fs.rmSync(dir,{recursive:true,force:true});}});
test('even files in every gate do not auto-assert cloud PASS',()=>{const dir=fs.mkdtempSync(path.join(os.tmpdir(),'b08-'));try{for(const n of ['register','lint','deploy','install','jira-panel','rovo-action','mcp-oauth'])fs.writeFileSync(path.join(dir,`${n}.txt`),'sample only');const p=spawnSync(process.execPath,['scripts/build08-proof-audit.mjs',dir],{encoding:'utf8'});const o=JSON.parse(p.stdout);assert.equal(o.complete,false);assert.equal(o.gates.rovo_action?.status,undefined);assert.equal(o.gates['rovo-action'].status,'PRESENT_UNVERIFIED');}finally{fs.rmSync(dir,{recursive:true,force:true});}});
