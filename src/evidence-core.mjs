/** Deterministic conservative reviewer. No AI model and no claim of independent verification. */
const KEY_RE = /^[A-Z][A-Z0-9_]{1,15}-[1-9][0-9]{0,8}$/;
const EVIDENCE_RE = /\b(?:TEST|CI|PR|DOC|APPROVAL)-[A-Z0-9]{2,24}\b/g;
const TYPES = ['TEST', 'CI', 'PR', 'DOC', 'APPROVAL'];
export function validIssueKey(key) { return typeof key === 'string' && KEY_RE.test(key); }
export function reviewRecord(record) {
  if (!record || !validIssueKey(record.issueKey)) throw new Error('INVALID_ISSUE_KEY');
  const description = typeof record.description === 'string' ? record.description.slice(0, 20000) : '';
  const matches = [...new Set(description.match(EVIDENCE_RE) || [])].sort();
  const coverage = Object.fromEntries(TYPES.map(t => [t, matches.filter(id => id.startsWith(t + '-'))]));
  const missing = ['TEST', 'CI', 'APPROVAL'].filter(t => coverage[t].length === 0);
  // Text references are unverified. A real verifier must validate identifiers against trusted APIs.
  const verdict = 'UNVERIFIED_REFERENCES';
  return {
    schema: 'evidencekit.review.v0.1', issueKey: record.issueKey,
    source: 'jira-issue-description', verdict, evidenceIds: matches,
    coverage, missingTypes: missing, referencesVerified: false,
    releaseApproved: false, execution: 'deterministic-text-extraction',
    caution: 'Identifiers are mentioned in Jira text only; no linked records, CI results, or approvers have been independently verified.'
  };
}
/** Forge Rovo actions may receive direct arguments or a {payload, context} envelope.
 * Reject any conflicting source instead of silently trusting one. */
export function actionInput(event) {
  const body = event?.payload;
  const context = event?.context;
  const embeddedContext = body?.context;
  const candidates = [event?.issueKey, body?.issueKey,
    context?.jira?.issueKey, context?.issueKey,
    context?.extension?.issue?.key, context?.extension?.issueKey,
    embeddedContext?.issueKey, embeddedContext?.jira?.issueKey,
    embeddedContext?.extension?.issue?.key, embeddedContext?.extension?.issueKey]
    .filter(value => value !== undefined && value !== null);
  if (!candidates.length) throw new Error('INVALID_ISSUE_KEY');
  if (candidates.some(value => !validIssueKey(value))) throw new Error('INVALID_ISSUE_KEY');
  if (new Set(candidates).size !== 1) throw new Error('ISSUE_CONTEXT_MISMATCH');
  return candidates[0];
}

/** Official Forge Action entry point passes (payload, context) as separate arguments.
 * Earlier builds also accepted a single {payload, context} envelope for local tests.
 * Inspect both provided containers; never replace a conflicting key silently.
 */
export function actionIssueKey(payload, context) {
  if (context === undefined) return actionInput(payload);
  // Preserve top-level candidate when a legacy envelope is also supplied.
  const envelope = payload && typeof payload === 'object' && 'payload' in payload
    ? { ...payload, context: mergeContextForAction(payload.context, context) }
    : { payload, context };
  return actionInput(envelope);
}
function mergeContextForAction(nested, external) {
  // If two non-identical context objects are provided, conservatively check both.
  if (!nested) return external;
  const inner = actionInput({ context: nested, payload: { issueKey: nested?.issueKey ?? nested?.jira?.issueKey ?? nested?.extension?.issue?.key } });
  const outer = actionInput({ context: external, payload: { issueKey: external?.issueKey ?? external?.jira?.issueKey ?? external?.extension?.issue?.key } });
  if (inner !== outer) throw new Error('ISSUE_CONTEXT_MISMATCH');
  return external;
}
