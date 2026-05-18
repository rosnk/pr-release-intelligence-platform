export interface PullRequest {
  id: string;
  number: number;
  title: string;
  author: string;
  jiraTicket: string | null;
  targetBranch: string;
  mergedBranches: string[];
  filesChanged: string[];
  status: 'open' | 'merged' | 'closed';
  linesAdded: number;
  linesDeleted: number;
}

export interface RiskAnalysis {
  score: 'Low' | 'Medium' | 'High';
  reasons: string[];
}

export interface JiraCompliance {
  isValid: boolean;
  issues: string[];
}

export interface AnalyzedPR extends PullRequest {
  risk: RiskAnalysis;
  jiraCompliance: JiraCompliance;
  missingBranches: string[];
  category: string;
}

export interface ReleaseSummary {
  totalPRs: number;
  missingPropagationCount: number;
  highRiskCount: number;
  jiraComplianceIssues: number;
  releaseHealth: 'Healthy' | 'At Risk' | 'Critical';
}

export interface DashboardData {
  prs: AnalyzedPR[];
  branches: string[];
  summary: ReleaseSummary;
}
