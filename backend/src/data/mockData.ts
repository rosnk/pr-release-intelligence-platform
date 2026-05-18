import { PullRequest } from '../types';

export const ALL_BRANCHES = ['main', 'release/1.5', 'release/1.4', 'hotfix/1.0.1'];

const generateMockPRs = (): PullRequest[] => {
  const prs: PullRequest[] = [];
  const authors = ['alice', 'bob', 'charlie', 'dave', 'eve'];

  for (let i = 1; i <= 35; i++) {
    const isMergedToMain = Math.random() > 0.3;
    const isHotfix = Math.random() > 0.8;
    
    let mergedBranches: string[] = [];
    let targetBranch = 'main';

    if (isHotfix) {
      targetBranch = 'hotfix/1.0.1';
      mergedBranches = ['hotfix/1.0.1'];
    } else if (isMergedToMain) {
      mergedBranches = ['main'];
      if (Math.random() > 0.3) mergedBranches.push('release/1.5');
      if (Math.random() > 0.6) mergedBranches.push('release/1.4');
    }

    const hasMissingJira = Math.random() > 0.8;
    const hasMalformedJira = Math.random() > 0.9;
    let jiraTicket = `REL-${1000 + i}`;
    if (hasMissingJira) jiraTicket = null as unknown as string;
    else if (hasMalformedJira) jiraTicket = `NO_PROJECT_${i}`;

    const filesChanged: string[] = ['src/components/Button.tsx', 'src/utils/helpers.ts'];
    if (Math.random() > 0.8) filesChanged.push('src/auth/login.ts'); // Security related
    if (Math.random() > 0.8) filesChanged.push('src/payments/stripe.ts'); // Payment related
    if (Math.random() > 0.9) filesChanged.push('migrations/20231010_init.sql'); // Migration

    const linesAdded = Math.floor(Math.random() * 1000);

    prs.push({
      id: `pr-${i}`,
      number: 800 + i,
      title: `Feature ${i}: ${isHotfix ? 'Hotfix for production' : 'Add new capability'}`,
      author: authors[i % authors.length],
      jiraTicket,
      targetBranch,
      mergedBranches,
      filesChanged,
      status: isMergedToMain || isHotfix ? 'merged' : 'open',
      linesAdded,
      linesDeleted: Math.floor(Math.random() * 200),
    });
  }

  // Add some specific deterministic edge cases
  prs.push({
    id: 'pr-999',
    number: 999,
    title: 'Update payment gateway',
    author: 'eve',
    jiraTicket: 'REL-1999',
    targetBranch: 'main',
    mergedBranches: ['main'],
    filesChanged: ['src/payments/gateway.ts', 'src/auth/permissions.ts'],
    status: 'merged',
    linesAdded: 2500,
    linesDeleted: 50,
  });

  return prs;
};

export const MOCK_PRS = generateMockPRs();
