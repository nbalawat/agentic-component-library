import { expect, test } from '@playwright/test';

test('agent tree gallery renders at wide and narrow widths', async ({ page }) => {
  await page.setViewportSize({ width: 1100, height: 800 });
  await page.goto('/');
  await expect(page.getByRole('tree', { name: 'Agents' })).toBeVisible();
  await page.screenshot({ path: 'e2e/screenshots/agent-tree-wide.png', fullPage: true });
  await page.getByRole('button', { name: 'Dark theme' }).click();
  await page.screenshot({ path: 'e2e/screenshots/agent-tree-dark.png', fullPage: true });
  await page.getByRole('button', { name: 'Light theme' }).click();
  await page.getByRole('button', { name: 'Fold the sub-agents of Orchestrator' }).click();
  await expect(page.getByRole('button', { name: /Show \d+ sub-agents of Orchestrator/ })).toBeVisible();
  await page.screenshot({ path: 'e2e/screenshots/agent-tree-folded.png', fullPage: true });
  await page.getByRole('button', { name: /Show \d+ sub-agents of Orchestrator/ }).click();
  await page.getByRole('button', { name: 'Needs you' }).click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.screenshot({ path: 'e2e/screenshots/agent-tree-dialog.png', fullPage: true });
  await page.keyboard.press('Escape');
  await page.setViewportSize({ width: 420, height: 800 });
  await expect(page.getByRole('treeitem', { name: 'Orchestrator: Running' })).toBeVisible();
  await page.screenshot({ path: 'e2e/screenshots/agent-tree-narrow.png', fullPage: true });
});

test('reduced motion still shows the agent tree', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await expect(page.getByRole('treeitem', { name: 'Orchestrator: Running' })).toBeVisible();
  await page.screenshot({ path: 'e2e/screenshots/agent-tree-reduced-motion.png', fullPage: true });
});

test('composition demos open from the gallery nav', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Run demo' }).click();
  await expect(page.getByRole('heading', { name: 'Multi-agent run' })).toBeVisible();
  await page.getByRole('button', { name: 'Chat demo' }).click();
  await expect(page.getByRole('heading', { name: 'Chat thread' })).toBeVisible();
  await page.getByRole('button', { name: 'Control room' }).click();
  await expect(page.getByRole('heading', { name: 'Control room' })).toBeVisible();
});

test('gallery can open another catalog component', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Chat Composer', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Chat Composer' })).toBeVisible();
  await page.getByLabel('Search components').fill('Data Table');
  await page.getByRole('button', { name: 'Data Table', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Data Table' })).toBeVisible();
});
