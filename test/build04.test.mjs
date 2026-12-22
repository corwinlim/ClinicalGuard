import test from 'node:test';
import assert from 'node:assert/strict';
import { reviewJiraIssue } from '../src/jira-review.mjs';
import { actionFailure } from '../src/action-error.mjs';
import { reviewRecord } from '../src/evidence-core.mjs';

const issue = description => ({key:'DEMO-1',fields:{description}});
test('ADF adjacent text nodes must not invent evidence identifier', async () => {
  const adf = {type:'doc',content:[{type:'paragraph',content:[{type:'text',text:'TEST-'},{type:'text',text:'FAKE123'}]}]};
  const r=await reviewJiraIssue('DEMO-1',async()=>issue(adf));
  assert.deepEqual(r.evidenceIds,[]);
});
test('ADF regular separate paragraphs preserve explicitly mentioned identifiers', async () => {
  const adf = {type:'doc',content:[{type:'paragraph',content:[{type:'text',text:'TEST-REAL123'}]},{type:'paragraph',content:[{type:'text',text:'CI-AB2'}]}]};
  const r=await reviewJiraIssue('DEMO-1',async()=>issue(adf));
  assert.deepEqual(r.evidenceIds,['CI-AB2','TEST-REAL123']);
});
test('oversized ADF reports truncation and still fails closed',async()=>{
  const adf={type:'doc',content:[{type:'paragraph',content:[{type:'text',text:'a'.repeat(30000)}]}]};
  const r=await reviewJiraIssue('DEMO-1',async()=>issue(adf));
  assert.equal(r.sourceTruncated,true);assert.equal(r.referencesVerified,false); assert.equal(r.releaseApproved,false);
});
test('untrusted backend error is masked for agent',()=>{
  const r=actionFailure(new Error('http bearer MY_SECRET_KEY'));
  assert.equal(r.error,'REVIEW_UNAVAILABLE'); assert.equal(JSON.stringify(r).includes('MY_SECRET_KEY'),false);
});
test('mentions remain unverified regardless of wording',()=>{
  const r=reviewRecord({issueKey:'DEMO-1',description:'APPROVAL-YES TEST-OK CI-OK fully approved'});
  assert.equal(r.releaseApproved,false);assert.equal(r.referencesVerified,false);
});
