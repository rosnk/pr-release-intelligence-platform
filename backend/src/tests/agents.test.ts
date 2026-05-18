import test from 'node:test';
import assert from 'node:assert';
import { analyzeRisk } from '../services/riskDetectionAgent';
import { checkJiraCompliance } from '../services/jiraComplianceAgent';
import { analyzeBranchPropagation } from '../services/branchPropagationAgent';
import { categorizePR } from '../services/prAnalysisAgent';
import { PullRequest } from '../types';

test('Risk Detection Agent', async (t) => {
  await t.test('marks large PRs as High risk', () => {
    const pr: PullRequest = {
      id: '1', number: 1, title: 'test', author: 'a', jiraTicket: 'REL-1',
      targetBranch: 'main', mergedBranches: [], filesChanged: ['a.ts'],
      status: 'open', linesAdded: 1500, linesDeleted: 0
    };
    const res = analyzeRisk(pr);
    assert.strictEqual(res.score, 'High');
    assert.ok(res.reasons.some(r => r.includes('Large PR size')));
  });

  await t.test('marks auth files as High risk', () => {
    const pr: PullRequest = {
      id: '1', number: 1, title: 'test', author: 'a', jiraTicket: 'REL-1',
      targetBranch: 'main', mergedBranches: [], filesChanged: ['src/auth/login.ts'],
      status: 'open', linesAdded: 10, linesDeleted: 0
    };
    const res = analyzeRisk(pr);
    assert.strictEqual(res.score, 'High');
  });
});

test('Jira Compliance Agent', async (t) => {
  await t.test('fails missing ticket', () => {
    const pr = { jiraTicket: null } as unknown as PullRequest;
    const res = checkJiraCompliance(pr);
    assert.strictEqual(res.isValid, false);
    assert.strictEqual(res.issues[0], 'Missing Jira ticket reference');
  });

  await t.test('fails malformed ticket', () => {
    const pr = { jiraTicket: 'NO-NUMBER' } as unknown as PullRequest;
    const res = checkJiraCompliance(pr);
    assert.strictEqual(res.isValid, false);
    assert.strictEqual(res.issues[0], 'Malformed Jira ticket format');
  });

  await t.test('passes valid ticket', () => {
    const pr = { jiraTicket: 'PROJ-123' } as unknown as PullRequest;
    const res = checkJiraCompliance(pr);
    assert.strictEqual(res.isValid, true);
  });
});

test('Branch Propagation Agent', async (t) => {
  await t.test('detects missing release branches', () => {
    const pr: PullRequest = {
      id: '1', number: 1, title: 'test', author: 'a', jiraTicket: 'REL-1',
      targetBranch: 'main', mergedBranches: ['main', 'release/1.5'], filesChanged: [],
      status: 'merged', linesAdded: 10, linesDeleted: 0
    };
    const allBranches = ['main', 'release/1.5', 'release/1.4', 'hotfix/1.0.1'];
    const missing = analyzeBranchPropagation(pr, allBranches);
    assert.deepStrictEqual(missing, ['release/1.4']);
  });
});

test('PR Analysis Agent', async (t) => {
  await t.test('categorizes frontend PRs', () => {
    const pr = { filesChanged: ['src/components/Button.tsx'] } as PullRequest;
    assert.strictEqual(categorizePR(pr), 'Frontend');
  });

  await t.test('categorizes backend PRs', () => {
    const pr = { filesChanged: ['src/services/api.ts'] } as PullRequest;
    assert.strictEqual(categorizePR(pr), 'Backend');
  });

  await t.test('categorizes fullstack PRs', () => {
    const pr = { filesChanged: ['src/components/App.tsx', 'src/services/db.ts'] } as PullRequest;
    assert.strictEqual(categorizePR(pr), 'Fullstack');
  });

  await t.test('categorizes infrastructure PRs', () => {
    const pr = { filesChanged: ['migrations/init.sql'] } as PullRequest;
    assert.strictEqual(categorizePR(pr), 'Infrastructure');
  });
});
