import { validIssueKey } from './evidence-core.mjs';
/** Only accept context supplied by Forge, never a caller-selected issue without context. */
export function panelIssueKey(context, payload = {}) {
  const candidates = [
    context?.extension?.issue?.key,
    context?.extension?.issueKey,
    context?.jira?.issueKey,
    context?.issueKey
  ].filter(x => x !== undefined && x !== null);
  if (!candidates.length || candidates.some(x => !validIssueKey(x))) throw new Error('ISSUE_CONTEXT_UNAVAILABLE');
  if (new Set(candidates).size !== 1) throw new Error('ISSUE_CONTEXT_MISMATCH');
  const selected = candidates[0];
  if (payload?.issueKey !== undefined && payload?.issueKey !== selected) throw new Error('ISSUE_CONTEXT_MISMATCH');
  return selected;
}
