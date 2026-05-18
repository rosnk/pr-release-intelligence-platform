import { test, expect } from '@playwright/test';

test('dashboard loads and displays key sections', async ({ page }) => {
  // Wait for network idle or just the data to be fetched since we don't have authentication
  await page.goto('/');

  // Verify Header
  await expect(page.locator('h1').filter({ hasText: 'Release Intelligence Platform' })).toBeVisible();

  // Verify Release Health Summary Card
  await expect(page.locator('text=Release Health').first()).toBeVisible();
  
  // Verify Critical Indicators Card
  await expect(page.locator('text=Critical Indicators').first()).toBeVisible();

  // Verify Branch Propagation Matrix Table exists
  await expect(page.locator('text=Pull Request Overview').first()).toBeVisible();
  
  // Verify Table headers contain branch names
  const table = page.locator('table');
  await expect(table).toBeVisible();
  await expect(table.locator('th', { hasText: 'Missing Branches' })).toBeVisible();
  
  // Verify Panels
  await expect(page.locator('text=Risk Assessment').first()).toBeVisible();
  await expect(page.locator('text=Compliance Issues').first()).toBeVisible();
});

test('dashboard filters work correctly', async ({ page }) => {
  await page.goto('/');

  // Make sure table is visible
  await expect(page.locator('table')).toBeVisible();

  // Test category filter
  const categorySelect = page.locator('select').nth(3); // 4th select (Branch, Status, Risk, Category)
  await categorySelect.selectOption('Frontend');

  // Verify only frontend PRs are shown. Wait for the list to update.
  // Assuming Frontend PRs have "Frontend" badge
  const frontendBadges = await page.locator('.badge-outline', { hasText: 'Frontend' }).count();
  const allOutlineBadges = await page.locator('.badge-outline').count();
  
  // All visible category badges should be 'Frontend'
  expect(frontendBadges).toBeGreaterThan(0);
  expect(frontendBadges).toBe(allOutlineBadges);

  // Test status filter
  const statusSelect = page.locator('select').nth(1); // 2nd select (Status)
  await statusSelect.selectOption('closed');

  // Since MOCK_PRS generates 'open' or 'merged', 'closed' will likely have 0 results
  await expect(page.locator('text=No pull requests match the selected filters.')).toBeVisible();
});

test('release branch filter keeps one table and prioritizes missing PRs', async ({ page }) => {
  await page.goto('/');

  await page.locator('select').first().selectOption('release/1.5');

  await expect(page.getByText('Pull Request Overview', { exact: true })).toBeVisible();
  await expect(page.getByText('PRs Missing from release/1.5', { exact: true })).toHaveCount(0);
  await expect(page.locator('.table-container table')).toHaveCount(1);

  const missingBranchCells = await page
    .locator('table')
    .first()
    .locator('tbody tr td:nth-child(6)')
    .allTextContents();
  const isMissingSelectedRelease = missingBranchCells.map((cell) => cell.includes('release/1.5'));
  const firstNonMissingIndex = isMissingSelectedRelease.findIndex((isMissing) => !isMissing);

  if (firstNonMissingIndex !== -1) {
    expect(isMissingSelectedRelease.slice(firstNonMissingIndex + 1)).not.toContain(true);
  }
});
