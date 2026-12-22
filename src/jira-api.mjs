import api, { route } from '@forge/api';
import { reviewJiraIssue } from './jira-review.mjs';
export async function reviewCurrentJiraIssue(issueKey) {
  return reviewJiraIssue(issueKey, async key => {
    // asUser prevents using elevated app privileges to retrieve unauthorized issues.
    const response = await api.asUser().requestJira(route`/rest/api/3/issue/${key}?fields=description`);
    if (!response.ok) throw new Error(`JIRA_READ_FAILED_${response.status}`);
    return response.json();
  });
}
