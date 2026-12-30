import { expect, test, type Page } from '@playwright/test';

const BLOCKS = [
  'Run Inspector',
  'Mission Control',
  'Mission Timeline',
  'Agent Ops Sidebar',
  'Automation Sidebar',
  'Platform Sidebar',
  'Research Sidebar',
  'Support Sidebar',
  'Agent Overview',
  'Live Session',
  'Workflow Monitor',
  'Agent Gallery',
  'App Directory',
  'Client Context',
  'Invoice & Credit Note',
  'KPI Board',
  'Metrics Dashboard',
  'Revenue Chat',
  'Pricing Plans',
  'Task Board',
  'Logo Marquee',
  'Testimonial Wall',
] as const;

async function openBlocks(page: Page) {
  await page.goto('/');
  await page.getByRole('button', { name: 'Blocks', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Blocks' })).toBeVisible();
}

test('gallery opens every block at a wide width', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await openBlocks(page);
  for (const name of BLOCKS) {
    await page.getByRole('button', { name, exact: true }).click();
    await expect(page.getByRole('heading', { name, exact: true })).toBeVisible();
  }
  await page.screenshot({ path: 'e2e/screenshots/blocks-wide.png', fullPage: true });
});

test('gallery stays usable at a narrow width', async ({ page }) => {
  await page.setViewportSize({ width: 420, height: 860 });
  await openBlocks(page);
  await expect(page.getByRole('heading', { name: 'Run Inspector' })).toBeVisible();
  await page.getByRole('button', { name: 'Mission Control', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Mission Control', exact: true })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Mission control', exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Agent Ops Sidebar', exact: true }).click();
  await expect(page.getByRole('complementary', { name: 'Northwind Ops' })).toBeVisible();
  await page.getByRole('button', { name: 'Live Session', exact: true }).click();
  await expect(page.getByRole('region', { name: 'Compare per-seat prices' })).toBeVisible();
  await page.getByRole('button', { name: 'Task Board', exact: true }).click();
  await expect(page.getByRole('region', { name: 'Task board' })).toBeVisible();
  await page.screenshot({ path: 'e2e/screenshots/blocks-narrow.png', fullPage: true });
});

test('keyboard and composed flows work in the gallery', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await openBlocks(page);

  await page.getByRole('button', { name: 'Select Coder' }).click();
  await page.getByRole('button', { name: /Run checkout tests, .*, failed/ }).click();
  await expect(page.getByText('2 of 14 checkout tests fail').first()).toBeVisible();
  await page.keyboard.press('Escape');

  await page.getByRole('button', { name: 'Mission Control', exact: true }).click();
  await page.getByRole('radio', { name: /All/ }).focus();
  await page.keyboard.press('ArrowRight');
  await expect(page.getByRole('radio', { name: /Running/ })).toHaveAttribute('aria-checked', 'true');
  await page.getByRole('radio', { name: /Needs you/ }).click();
  await page.getByRole('button', { name: 'Open Rotate the API keys' }).click();
  await expect(page.getByRole('button', { name: 'Approve', exact: true })).toBeVisible();

  await page.getByRole('button', { name: 'Live Session', exact: true }).click();
  await page.getByRole('tab', { name: 'Everyone' }).focus();
  await page.keyboard.press('ArrowRight');
  await expect(page.getByRole('tab', { name: 'Researcher' })).toHaveAttribute('aria-selected', 'true');
  await page.keyboard.press('Escape');
  await expect(page.getByRole('tab', { name: 'Everyone' })).toHaveAttribute('aria-selected', 'true');

  await page.getByRole('button', { name: 'Workflow Monitor', exact: true }).click();
  await page.getByRole('button', { name: 'Take over' }).click();
  await expect(page.getByText("You're in control").first()).toBeVisible();

  await page.getByRole('button', { name: 'Invoice & Credit Note', exact: true }).click();
  await page.getByRole('tab', { name: 'Invoice' }).focus();
  await page.keyboard.press('ArrowRight');
  await expect(page.getByRole('tab', { name: 'Credit note' })).toHaveAttribute('aria-selected', 'true');
  await page.getByRole('checkbox', { name: 'Team seats' }).check();
  await page.getByRole('button', { name: 'Issue' }).click();

  await page.getByRole('button', { name: 'Task Board', exact: true }).click();
  await page.getByRole('button', { name: /Fix checkout coupon/ }).click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toHaveCount(0);

  await page.getByRole('button', { name: 'App Directory', exact: true }).click();
  await page.getByRole('textbox', { name: 'Search apps' }).fill('Slack');
  await expect(page.getByRole('button', { name: 'Connect Slack' })).toBeVisible();
  await page.getByRole('button', { name: 'Connect Slack' }).click();
  await expect(page.getByRole('button', { name: 'Disconnect Slack' })).toBeVisible();

  await page.getByRole('button', { name: 'Pricing Plans', exact: true }).click();
  await page.getByRole('radio', { name: 'Yearly' }).focus();
  await page.keyboard.press('ArrowLeft');
  await expect(page.getByRole('radio', { name: 'Monthly' })).toHaveAttribute('aria-checked', 'true');

  await page.getByRole('button', { name: 'Agent Gallery', exact: true }).click();
  await page.getByRole('region', { name: 'Agents that run your playbook' }).focus();
  await page.keyboard.press('ArrowRight');
  await expect(page.getByText(/Onboarding coach: Walks a new workspace/)).toBeVisible();
});

test('marquee eases to a stop while hovered', async ({ page }) => {
  await openBlocks(page);
  await page.getByRole('button', { name: 'Logo Marquee', exact: true }).click();
  const region = page.getByRole('region', { name: 'Logos of companies using the product' });
  const track = region.locator('div').first().locator('div').first();
  const box = await region.boundingBox();
  if (!box) throw new Error('Marquee is not on screen');
  await page.mouse.move(box.x + 48, box.y + box.height / 2);
  await page.waitForTimeout(800);
  const stopped = await track.evaluate((node) => new DOMMatrix(getComputedStyle(node).transform).m41);
  await page.waitForTimeout(700);
  const still = await track.evaluate((node) => new DOMMatrix(getComputedStyle(node).transform).m41);
  expect(Math.abs(still - stopped)).toBeLessThan(1);
});

test('reduced motion keeps marquee and wall readable', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await openBlocks(page);
  await page.getByRole('button', { name: 'Logo Marquee', exact: true }).click();
  await expect(page.getByRole('region', { name: 'Logos of companies using the product' })).toHaveAttribute('data-reduced-motion', 'true');
  await expect(page.getByRole('link', { name: /Northwind/ })).toHaveCount(1);
  await page.getByRole('button', { name: 'Testimonial Wall', exact: true }).click();
  await expect(page.getByRole('region', { name: 'What customers say' })).toHaveAttribute('data-reduced-motion', 'true');
  await expect(page.getByText('The run inspector put the failed checkout test on the card that made the call.')).toHaveCount(1);
  await page.screenshot({ path: 'e2e/screenshots/blocks-reduced-motion.png', fullPage: true });
});

test('sidebars fold and pause from the keyboard', async ({ page }) => {
  await openBlocks(page);
  await page.getByRole('button', { name: 'Agent Ops Sidebar', exact: true }).click();
  await page.getByRole('button', { name: /Find an agent/ }).click();
  await page.getByRole('textbox', { name: 'Find an agent' }).fill('invoice');
  await expect(page.getByLabel('Matches').getByRole('button', { name: 'Invoice & Credit Note' })).toBeVisible();
  await page.keyboard.press('Escape');
  await page.getByRole('switch', { name: /Lead qualifier/ }).focus();
  await page.keyboard.press('Space');
  await expect(page.getByRole('switch', { name: 'Lead qualifier' })).toBeVisible();
  await expect(page.getByRole('switch', { name: 'Lead qualifier' })).not.toBeChecked();
  await page.getByRole('button', { name: 'Collapse Northwind Ops' }).click();
  await expect(page.getByRole('button', { name: 'Expand Northwind Ops' })).toBeVisible();

  await page.getByRole('button', { name: 'Support Sidebar', exact: true }).click();
  await page.getByRole('button', { name: 'Views' }).click();
  await expect(page.getByRole('button', { name: 'Views' })).toHaveAttribute('aria-expanded', 'false');
});
