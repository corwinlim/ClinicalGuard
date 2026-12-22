import { reviewRecord, validIssueKey } from './evidence-core.mjs';
export async function reviewJiraIssue(issueKey, fetchIssue) {
  if (!validIssueKey(issueKey)) throw new Error('INVALID_ISSUE_KEY');
  const issue = await fetchIssue(issueKey);
  if (!issue || issue.key !== issueKey) throw new Error('ISSUE_NOT_FOUND_OR_KEY_MISMATCH');
  const adf = issue.fields?.description;
  const textParts = [];
  let nodesVisited = 0;
  const MAX_NODES = 5000;
  const MAX_TEXT_CHARS = 20000;
  let chars = 0;
  let truncated = false;
  function visit(v, depth = 0) {
    if (depth > 30 || nodesVisited >= MAX_NODES || chars >= MAX_TEXT_CHARS) { truncated = true; return; }
    nodesVisited++;
    if (!v || typeof v !== 'object' || Array.isArray(v)) { truncated = true; return; }
    if (typeof v.type !== 'string') { truncated = true; return; }
    if (v.type === 'text' && typeof v.text === 'string') {
      const piece = v.text.slice(0, MAX_TEXT_CHARS - chars);
      textParts.push(piece); chars += piece.length;
      if (piece.length !== v.text.length) truncated = true;
    }
    if ('content' in v && !Array.isArray(v.content)) truncated = true;
    if (Array.isArray(v.content)) v.content.forEach(x => visit(x, depth + 1));
  }
  if (typeof adf === 'string') { textParts.push(adf.slice(0, MAX_TEXT_CHARS)); truncated = adf.length > MAX_TEXT_CHARS; }
  else if (adf == null) { /* An empty Jira description is complete. */ }
  else if (typeof adf === 'object') visit(adf);
  else truncated = true;
  // Preserve node boundaries so adjacent ADF text nodes cannot invent an evidence ID.
  const result = reviewRecord({ issueKey, description: textParts.join('\n') });
  return { ...result, sourceTruncated: truncated, sourceComplete: !truncated, scannedCharacters: chars || Math.min(typeof adf === 'string' ? adf.length : 0, MAX_TEXT_CHARS), caution: truncated ? 'Source content was truncated: evidence coverage is incomplete. Referenced IDs were not independently verified; release is not approved.' : result.caution };
}
