import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { actionIssueKey } from '../src/evidence-core.mjs';
test('official two-argument payload and context',()=> assert.equal(actionIssueKey({issueKey:'DEMO-7'},{jira:{issueKey:'DEMO-7'}}),'DEMO-7'));
test('conflicting official action payload and context rejected',()=> assert.throws(()=>actionIssueKey({issueKey:'DEMO-7'},{jira:{issueKey:'OTHER-3'}}),/ISSUE_CONTEXT_MISMATCH/));
test('context cannot supply invalid issue key',()=> assert.throws(()=>actionIssueKey({issueKey:'DEMO-7'},{jira:{issueKey:'../secrets'}}),/INVALID_ISSUE_KEY/));
test('legacy single argument still supported',()=> assert.equal(actionIssueKey({payload:{issueKey:'DEMO-7'},context:{issueKey:'DEMO-7'}}),'DEMO-7'));
test('Forge action entrypoint exposes two parameters',()=>assert.match(fs.readFileSync(new URL('../src/action.js',import.meta.url),'utf8'),/reviewIssueAction\(payload, context\)/));
