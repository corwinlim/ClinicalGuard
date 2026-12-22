import { actionIssueKey } from './evidence-core.mjs';
import { reviewCurrentJiraIssue } from './jira-api.mjs';
import { actionFailure } from './action-error.mjs';

export async function reviewIssueAction(payload, context) {
  try { return await reviewCurrentJiraIssue(actionIssueKey(payload, context)); }
  catch (error) { return actionFailure(error); }
}
