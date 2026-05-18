import { PullRequest } from '../types';

export const analyzeBranchPropagation = (pr: PullRequest, allBranches: string[]): string[] => {
  if (pr.status !== 'merged') {
    return [];
  }

  const missingBranches: string[] = [];
  const activeReleases = allBranches.filter(b => b.startsWith('release/'));
  
  if (pr.mergedBranches.includes('main')) {
    activeReleases.forEach(branch => {
      if (!pr.mergedBranches.includes(branch)) {
        missingBranches.push(branch);
      }
    });
  }
  
  return missingBranches;
};
