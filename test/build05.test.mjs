import test from 'node:test';
import assert from 'node:assert/strict';
import {reviewJiraIssue} from '../src/jira-review.mjs';
import {actionFailure} from '../src/action-error.mjs';
import {actionInput, reviewRecord} from '../src/evidence-core.mjs';
const wrap= d => ({key:'DEMO-1',fields:{description:d}});
test('Build05: full ADF scan is explicitly marked complete',async()=>{
 const r=await reviewJiraIssue('DEMO-1',async()=>wrap({type:'doc',content:[{type:'paragraph',content:[{type:'text',text:'TEST-AA2'}]}]}));
 assert.equal(r.sourceComplete,true); assert.equal(r.sourceTruncated,false);
});
test('Build05: oversized plain-text description is incomplete',async()=>{
 const r=await reviewJiraIssue('DEMO-1',async()=>wrap('x'.repeat(20100)));
 assert.equal(r.sourceComplete,false); assert.equal(r.releaseApproved,false); assert.match(r.caution,/incomplete/);
});
test('Build05: excessive ADF nesting cannot claim completeness',async()=>{
 let node={type:'text',text:'TEST-AA2'};
 for(let i=0;i<40;i++)node={type:'paragraph',content:[node]};
 const r=await reviewJiraIssue('DEMO-1',async()=>wrap(node));
 assert.equal(r.sourceComplete,false);assert.equal(r.referencesVerified,false);
});
test('Build05: truncated ADF does not certify missing categories',async()=>{
 const r=await reviewJiraIssue('DEMO-1',async()=>wrap({type:'doc',content:[{type:'paragraph',content:[{type:'text',text:'TEST-AA2 CI-AA2 APPROVAL-AA2'+'x'.repeat(21000)}]}]}));
 assert.equal(r.sourceComplete,false);assert.equal(r.releaseApproved,false);
});
test('Build05: reject issue key used as URL-injection',()=>{
 assert.throws(()=>actionInput({issueKey:'DEMO-1&expand=all'}),/INVALID_ISSUE_KEY/);
});
test('Build05: error sanitization never returns raw upstream details',()=>{
 const r=actionFailure(new Error('401 user@private.example token=secret'));
 assert.equal(r.error,'REVIEW_UNAVAILABLE');assert.equal(JSON.stringify(r).includes('private.example'),false);
});
test('Build05: coverage stays unverified with apparently valid references',()=>{
 const r=reviewRecord({issueKey:'DEMO-1',description:'CI-AB12 TEST-AB12 APPROVAL-AB12'});
 assert.equal(r.verdict,'UNVERIFIED_REFERENCES');assert.equal(r.releaseApproved,false);
});
