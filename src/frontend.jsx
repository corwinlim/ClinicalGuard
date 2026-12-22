import React, { useEffect, useState } from 'react';
import ForgeReconciler, { Text, Box, Stack, Heading, Button, Lozenge } from '@forge/react';
import { invoke, view } from '@forge/bridge';
function App() {
  const [issueKey, setIssueKey] = useState(null);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  useEffect(() => { view.getContext().then(c => setIssueKey(c?.extension?.issue?.key || null)).catch(() => setError('Context unavailable')); }, []);
  const review = async () => {
    setLoading(true); setError('');
    const timeout = new Promise((_, reject) => setTimeout(() => reject(new Error('REVIEW_TIMEOUT')), 10000));
    try { setResult(await Promise.race([invoke('reviewEvidence', { issueKey }), timeout])); }
    catch (_) { setResult(null); setError('REVIEW_UNAVAILABLE: check access to this Jira issue and retry.'); }
    finally { setLoading(false); }
  };
  return <Stack space="space.200">
    <Heading size="medium">EvidenceKit — Read-only evidence review</Heading>
    <Text>Issue: {issueKey || 'Unavailable'}</Text>
    <Text>Build 14 extracts mentioned identifiers only. No CI verification or release approval.</Text>
    <Button onClick={review} isDisabled={!issueKey || loading}>{loading ? 'Reviewing…' : 'Review references'}</Button>
    {error ? <Text>{error}</Text> : null}
    {result && result.schema === 'evidencekit.review.v0.1' ? <Box>
      <Lozenge appearance="warning">Unverified</Lozenge>
      <Text>Mentioned IDs: {result.evidenceIds.join(', ') || 'None'}</Text>
      <Text>Missing reference categories: {result.missingTypes.join(', ') || 'None'}</Text>
      <Text>Source fully scanned: {result.sourceComplete ? 'YES' : 'NO / incomplete'}</Text>
      <Text>References independently verified: NO</Text>
      <Text>Release approved: NO</Text>
      <Text>{result.caution}</Text>
    </Box> : null}
  </Stack>;
}
ForgeReconciler.render(<React.StrictMode><App/></React.StrictMode>);
