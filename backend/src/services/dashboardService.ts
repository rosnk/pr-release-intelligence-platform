import { MOCK_PRS, ALL_BRANCHES } from '../data/mockData';
import { DashboardData, AnalyzedPR } from '../types';
import { analyzeRisk } from './riskDetectionAgent';
import { checkJiraCompliance } from './jiraComplianceAgent';
import { analyzeBranchPropagation } from './branchPropagationAgent';
import { generateReleaseSummary } from './releaseSummaryAgent';
import { categorizePR } from './prAnalysisAgent';

export const getDashboardData = (): DashboardData => {
  const analyzedPRs: AnalyzedPR[] = MOCK_PRS.map(pr => {
    return {
      ...pr,
      risk: analyzeRisk(pr),
      jiraCompliance: checkJiraCompliance(pr),
      missingBranches: analyzeBranchPropagation(pr, ALL_BRANCHES),
      category: categorizePR(pr),
    };
  });

  const summary = generateReleaseSummary(analyzedPRs);

  return {
    prs: analyzedPRs,
    branches: ALL_BRANCHES,
    summary,
  };
};
