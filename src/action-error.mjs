/** Fail-closed error formatter safe for agent outputs. */
export function actionFailure(error) {
  const msg = String(error?.message || error || '');
  const code = ['INVALID_ISSUE_KEY', 'ISSUE_CONTEXT_MISMATCH',
    'ISSUE_NOT_FOUND_OR_KEY_MISMATCH'].includes(msg) ? msg :
    /^JIRA_READ_FAILED_(400|401|403|404|429|500|502|503|504)$/.test(msg) ? msg : 'REVIEW_UNAVAILABLE';
  return { schema: 'evidencekit.error.v0.1', error: code,
    referencesVerified: false, releaseApproved: false };
}
