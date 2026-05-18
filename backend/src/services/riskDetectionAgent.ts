import { PullRequest, RiskAnalysis } from '../types';

export const analyzeRisk = (pr: PullRequest): RiskAnalysis => {
  const reasons: string[] = [];
  let score: RiskAnalysis['score'] = 'Low';

  if (pr.linesAdded > 1000) {
    reasons.push('Large PR size (>1000 lines added)');
    score = 'High';
  } else if (pr.linesAdded > 500) {
    reasons.push('Moderate PR size (>500 lines added)');
    if (score === 'Low') score = 'Medium';
  }

  const hasAuthFiles = pr.filesChanged.some(f => f.includes('auth') || f.includes('security'));
  if (hasAuthFiles) {
    reasons.push('Touches auth/security related files');
    score = 'High';
  }

  const hasPaymentFiles = pr.filesChanged.some(f => f.includes('payment') || f.includes('stripe'));
  if (hasPaymentFiles) {
    reasons.push('Touches salesforce related module');
    score = 'High';
  }

  const hasMigrations = pr.filesChanged.some(f => f.includes('migration'));
  if (hasMigrations) {
    reasons.push('Includes database migrations');
    if (score !== 'High') score = 'Medium';
  }

  if (pr.targetBranch !== 'main' && pr.status === 'merged' && !pr.mergedBranches.includes('main')) {
      reasons.push('Direct commit to a release/hotfix branch without main');
      score = 'High';
  }

  return { score, reasons };
};
