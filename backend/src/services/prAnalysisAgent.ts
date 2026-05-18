import { PullRequest } from '../types';

export const categorizePR = (pr: PullRequest): string => {
  let hasFrontend = false;
  let hasBackend = false;
  let hasInfra = false;

  for (const file of pr.filesChanged) {
    if (file.includes('src/components') || file.includes('.tsx') || file.includes('.css')) {
      hasFrontend = true;
    }
    if (file.includes('src/services') || file.includes('backend/') || file.includes('api')) {
      hasBackend = true;
    }
    if (file.includes('migrations') || file.includes('docker') || file.includes('config')) {
      hasInfra = true;
    }
  }

  if (hasFrontend && hasBackend) return 'Fullstack';
  if (hasInfra && !hasFrontend && !hasBackend) return 'Infrastructure';
  if (hasFrontend) return 'Frontend';
  if (hasBackend) return 'Backend';
  
  return 'Other';
};
