import { PullRequest, JiraCompliance } from '../types';

export const checkJiraCompliance = (pr: PullRequest): JiraCompliance => {
  const issues: string[] = [];

  if (!pr.jiraTicket) {
    issues.push('Missing Jira ticket reference');
    return { isValid: false, issues };
  }

  const jiraRegex = /^[A-Z]+-\d+$/;
  if (!jiraRegex.test(pr.jiraTicket)) {
    issues.push('Malformed Jira ticket format');
  }

  return {
    isValid: issues.length === 0,
    issues,
  };
};
