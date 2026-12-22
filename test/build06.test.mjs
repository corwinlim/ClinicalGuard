import test from 'node:test';
import assert from 'node:assert/strict';
import {actionInput, reviewRecord} from '../src/evidence-core.mjs';
import {reviewJiraIssue} from '../src/jira-review.mjs';
import {actionFailure} from '../src/action-error.mjs';

test('Build06: accepts Forge action payload envelope', () => {
  assert.equal(actionInput({payload:{issueKey:'DEMO-12'}}),'DEMO-12');
});
test('Build06: accepts Rovo action direct arguments', () => {
  assert.equal(actionInput({issueKey:'DEMO-12'}),'DEMO-12');
});
test('Build06: rejects conflicting direct vs payload arguments', () => {
  assert.throws(()=>actionInput({issueKey:'DEMO-1',payload:{issueKey:'DEMO-2'}}),/ISSUE_CONTEXT_MISMATCH/);
});
test('Build06: rejects conflicting context vs payload arguments', () => {
  assert.throws(()=>actionInput({payload:{issueKey:'DEMO-2'},context:{jira:{issueKey:'DEMO-1'}}}),/ISSUE_CONTEXT_MISMATCH/);
});
test('Build06: refuses invalid issue keys from any source', () => {
  assert.throws(()=>actionInput({payload:{issueKey:'DEMO-1?fields=all'},issueKey:'DEMO-1'}),/INVALID_ISSUE_KEY/);
});
test('Build06: ADF unexpected primitive is incomplete, no approval', async () => {
  const r=await reviewJiraIssue('DEMO-1',async()=>({key:'DEMO-1',fields:{description:17}}));
  assert.equal(r.sourceComplete,false); assert.equal(r.releaseApproved,false);
});
test('Build06: empty Jira description is complete but unverified', async () => {
  const r=await reviewJiraIssue('DEMO-1',async()=>({key:'DEMO-1',fields:{description:null}}));
  assert.equal(r.sourceComplete,true); assert.equal(r.referencesVerified,false);
});
test('Build06: failure contains no supplied secrets', () => {
  const r=actionFailure(new Error('upstream token=private_secret_2026'));
  assert.equal(JSON.stringify(r).includes('private_secret_2026'),false);
});
