import { expect, test } from '@playwright/test';

const SCREEN_NAMES = [
  'Accounts / Database',
  'Agent / Activity',
  'Agent / Agents',
  'Agent / Coordination',
  'Agent / Decisions',
  'Agent / Executions',
  'Agent / Guardrails',
  'Agent / HQ',
  'Agent / Inbox',
  'Agent / Inbox Board',
  'Agent / Investigation',
  'Agent / Memory',
  'Agent / Model Usage',
  'Agent / Orchestration',
  'Agent / Permissions',
  'Agent / Releases',
  'Agent / Roadmap',
  'Agent / Run Detail',
  'Agent / Schedules',
  'Agent / Skills',
  'Agent / Step Inspector',
  'Agent / Tasks',
  'Agent / Thread',
  'Agent / Tool Calls',
  'Agent / Usage',
  'Agent / Workload',
  'Agent Run / Handoffs',
  'AI Chat / Agent Run',
  'AI Chat / Agents',
  'AI Chat / Double Sidebar',
  'AI Chat / Fix Connection',
  'AI Chat / Overview',
  'AI Chat / Progress',
  'AI Chat / Revenue Analyst',
  'AI Chat / Run',
  'AI Chat / Spend Planner',
  'AI Chat / Start',
  'AI Chat / Workflow Builder',
  'AI Search / Prompt Explorer',
  'AI Search / Regions',
  'Analytics',
  'App Shell Flat',
  'App Shell Floating',
  'App Shell Inset',
  'App Shell Island',
  'CRM',
  'Evals',
  'Folders / Detail',
  'Folders / Overview',
  'Integrations',
  'Kanban Board',
  'Mail / Inbox',
  'Onboarding',
  'Onboarding / Brand',
  'Onboarding / Ready',
  'Onboarding / Tone',
  'Onboarding / Website',
  'Pull Requests / List',
  'Schedule',
  'Settings / Billing',
  'Settings / General',
  'Settings / Models',
  'Settings / Notifications',
  'Settings / Preferences',
  'Settings / Privacy',
  'Settings / Profile',
  'Settings / Security',
  'Settings / Teams',
  'Workflow Builder',
];

async function openScreens(page: import('@playwright/test').Page) {
  await page.goto('/');
  await page.getByRole('button', { name: 'Screens' }).click();
  await expect(page.getByText('69 screens')).toBeVisible();
}

test('opens all 69 screens from the gallery', async ({ page }) => {
  await openScreens(page);
  for (const name of SCREEN_NAMES) {
    await page.locator('aside').getByRole('button', { name, exact: true }).click();
    await expect(page.locator('main > h1')).toHaveText(name);
    await expect(page.locator('[data-screen]')).toBeVisible();
  }
});

test('exercises composed run, chat, settings, onboarding, and orchestration flows', async ({ page }) => {
  await openScreens(page);
  await page.getByRole('button', { name: 'AI Chat / Run', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Board memo' })).toBeVisible();
  await expect(page.getByText('Publish the draft')).toBeVisible();
  await page.getByRole('button', { name: 'Approve' }).click();
  await page.screenshot({ path: 'e2e/screenshots/screens-run-approve.png', fullPage: true });

  await page.getByRole('button', { name: 'AI Chat / Agents', exact: true }).click();
  await page.getByRole('textbox', { name: 'Start by typing...' }).fill('Ship the memo');
  await page.getByRole('textbox', { name: 'Start by typing...' }).press('Enter');
  await expect(page.getByText('Ship the memo')).toBeVisible();

  await page.getByRole('button', { name: 'Settings / General', exact: true }).click();
  await page.getByLabel('Workspace name', { exact: true }).fill('Northwind');
  await page.getByRole('button', { name: 'Save workspace' }).click();
  await expect(page.getByRole('status')).toHaveText('Workspace saved');

  await page.getByRole('button', { name: 'Onboarding', exact: true }).click();
  await page.getByRole('button', { name: 'Continue' }).click();
  await expect(page.getByLabel('Invites')).toBeVisible();

  await page.getByRole('button', { name: 'Agent / Orchestration', exact: true }).click();
  await page.getByRole('treeitem', { name: 'Writer: Needs you' }).click();
  await expect(page.getByRole('heading', { name: 'Writer' })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('heading', { name: 'Writer' })).toHaveCount(0);
  await page.screenshot({ path: 'e2e/screenshots/screens-orchestration.png', fullPage: true });
});

test('keeps the run screen usable at a phone width', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await openScreens(page);
  await page.getByRole('button', { name: 'AI Chat / Run', exact: true }).click();
  await expect(page.locator('[data-screen] h1')).toHaveText('Prepare the Q3 board update');
  await expect(page.locator('[data-screen] h1')).toBeInViewport();
  await expect(page.getByRole('button', { name: 'Approve' })).toBeVisible();
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(overflow).toBeLessThan(24);
  await page.screenshot({ path: 'e2e/screenshots/screens-run-narrow.png', fullPage: true });
});

test('keeps screens readable when motion is reduced', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await openScreens(page);
  await page.getByRole('button', { name: 'Agent / Orchestration', exact: true }).click();
  await expect(page.getByRole('treeitem', { name: 'Orchestrator: Running' })).toBeVisible();
  await page.getByRole('button', { name: 'AI Chat / Agents', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Generate on-brand creative' })).toBeVisible();
  await page.screenshot({ path: 'e2e/screenshots/screens-reduced-motion.png', fullPage: true });
});

test('uses keyboard shortcuts on run, accounts, and activity', async ({ page }) => {
  await openScreens(page);
  await page.getByRole('button', { name: 'AI Chat / Run', exact: true }).click();
  await page.keyboard.press('Control+Enter');
  await expect(page.getByRole('button', { name: 'Approve' })).toHaveCount(0);

  await page.getByRole('button', { name: 'Accounts / Database', exact: true }).click();
  await page.getByLabel('Account rows').focus();
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('Enter');
  await expect(page.getByRole('heading', { name: 'Bluepeak' })).toBeVisible();

  await page.getByRole('button', { name: 'Agent / Activity', exact: true }).click();
  await page.keyboard.press('/');
  await expect(page.getByLabel('Search activity')).toBeFocused();
});
