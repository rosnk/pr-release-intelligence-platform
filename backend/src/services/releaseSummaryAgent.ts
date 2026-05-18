import { AnalyzedPR, ReleaseSummary } from '../types';

export const generateReleaseSummary = (prs: AnalyzedPR[]): ReleaseSummary => {
  let missingPropagationCount = 0;
  let highRiskCount = 0;
  let jiraComplianceIssues = 0;

  prs.forEach(pr => {
    if (pr.missingBranches.length > 0) missingPropagationCount++;
    if (pr.risk.score === 'High') highRiskCount++;
    if (!pr.jiraCompliance.isValid) jiraComplianceIssues++;
  });

  let releaseHealth: ReleaseSummary['releaseHealth'] = 'Healthy';

  if (highRiskCount > 5 || missingPropagationCount > 10) {
    releaseHealth = 'Critical';
  } else if (highRiskCount > 0 || missingPropagationCount > 0 || jiraComplianceIssues > 5) {
    releaseHealth = 'At Risk';
  }

  return {
    totalPRs: prs.length,
    missingPropagationCount,
    highRiskCount,
    jiraComplianceIssues,
    releaseHealth,
  };
};
