import Resolver from '@forge/resolver';
import { reviewCurrentJiraIssue } from './jira-api.mjs';
import { panelIssueKey } from './panel-context.mjs';
const resolver = new Resolver();
resolver.define('reviewEvidence', async ({payload, context}) => {
  const key = panelIssueKey(context, payload);
  return reviewCurrentJiraIssue(key);
});
export const handler = resolver.getDefinitions();
