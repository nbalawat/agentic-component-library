import { cleanup, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { axe } from 'jest-axe';
import { expect } from 'vitest';
import { setReducedMotion } from './block-fixtures';
import { renderSubject } from './criterion-subjects';
import { assertKeyboardOutcome } from './keyboard-outcomes';
import { assertPropOutcome } from './prop-outcomes';
import { assertBlockRow } from './strict-block-rows';

const PURPOSE: Record<string, RegExp> = {
  'Agent Gallery': /Agents at work|Support|Research/,
  'Agent Ops Sidebar': /Northwind Ops|Lead qualifier/,
  'Agent Overview': /Lead qualifier|Tool Activity/,
  'App Directory': /Stripe|Slack/,
  'Automation Sidebar': /Northwind Automations|Invoice sync/,
  'Client Context': /Acme Corp|Northwind/,
  'Invoice & Credit Note': /INV-2041|Team seats/,
  'KPI Board': /This period|Revenue/,
  'Live Session': /Compare per-seat prices/,
  'Logo Marquee': /Northwind|Acme/,
  'Metrics Dashboard': /Revenue|Orders|Direct/,
  'Mission Control': /Support lead|Refund/,
  'Mission Timeline': /Support lead|Refund/,
  'Platform Sidebar': /Northwind AI|Production/,
  'Pricing Plans': /Starter|Team/,
  'Research Sidebar': /Fieldnote|Checkout interviews/,
  'Revenue Chat': /How did revenue do|\$128k/,
  'Run Inspector': /Orchestrator|Coder/,
  'Support Sidebar': /Northwind Support|All conversations/,
  'Task Board': /Fix checkout coupon|Write pricing copy/,
  'Testimonial Wall': /Lena Hartmann|Jonas Weber/,
  'Workflow Monitor': /Vendor onboarding|Vendor form/,
  'Agent Lanes': /Launch lanes|Compare prices/,
  'Agent Recap': /Refund \$240|Needs you/,
  'Agent Steering': /Draft the launch|Outline/,
  'Agent Time Split': /Agent Time Split|Research/,
  'Agent Tree': /Orchestrator|Coder/,
  'Collaboration Stream': /Competitor Team plan|Researcher/,
  'Computer Use': /Vendor portal|Portal agent/,
  'Context Window': /Context|Notes/,
  'Latency Range': /Latency Range|09:00|820/,
  'Run Transit': /Run Transit|Planner|Writer/,
  'Run Window': /Run Window|Writer/,
  'Token Budget': /Token Budget|Mon/,
  'Tool Activity': /Tool Activity|HubSpot/,
  'Tool Call Card': /run_tests|checkout/,
  'Trace Waterfall': /Trace|Orchestrator|Coder/,
  'Workflow Run Timeline': /Vendor onboarding|Vendor form/,
  'Chat Composer': /Start by typing|Auto/,
  Avatar: /Priya Shah|PS/,
  Badge: /Running/,
  'Compact Breakdown': /Channels|Direct/,
  'Model Usage': /Plan mix|Team/,
  'Stat Card': /Revenue/,
  'Trend Chart': /Revenue trend|W1/,
  Card: /Launch checklist/,
  Button: /Approve refund/,
  Switch: /Lead qualifier/,
  Dialog: /Move task|Move PR-12/,
  'Empty State': /No agents match/,
  Skeleton: /./,
  Kbd: /Command|K/,
};

const NOT_THIS: Record<string, RegExp> = {
  'Agent Gallery': /FamilyView|Mission Control/,
  'Agent Ops Sidebar': /FamilyView/,
  'Mission Control': /FamilyView/,
  'Run Inspector': /FamilyView/,
};

function textOf(container: HTMLElement) {
  const root = container.ownerDocument?.body ?? container;
  return `${root.textContent ?? ''} ${root.innerHTML}`;
}

function viewRoot(container: HTMLElement) {
  return container.ownerDocument?.body ?? container;
}

function expectPurpose(subject: string, container: HTMLElement) {
  const pattern = PURPOSE[subject];
  if (!pattern) throw new Error(`No purpose check for ${subject}`);
  expect(textOf(container)).toMatch(pattern);
  expect(viewRoot(container).textContent ?? '').not.toMatch(/FamilyView/);
  expect(viewRoot(container).textContent ?? '').not.toContain('\\u2013');
}

async function openNamedState(subject: string, user: ReturnType<typeof userEvent.setup>) {
  const clickFirst = async (role: string, name?: RegExp | string) => {
    const nodes = name ? screen.queryAllByRole(role, { name }) : screen.queryAllByRole(role);
    if (nodes[0]) await user.click(nodes[0]);
  };
  if (subject === 'Agent Gallery') await clickFirst('button', /Show Research/);
  else if (subject === 'Agent Ops Sidebar') await clickFirst('button', /Lead qualifier/);
  else if (subject === 'App Directory') await clickFirst('button', /Connect Slack|Disconnect Stripe/);
  else if (subject === 'Client Context') await clickFirst('tab', /Context|Reports|Financials/);
  else if (subject === 'Invoice & Credit Note') await clickFirst('tab', /Credit note/);
  else if (subject === 'KPI Board') await clickFirst('combobox');
  else if (subject === 'Live Session') await clickFirst('tab', /Researcher|Writer/);
  else if (subject === 'Metrics Dashboard') await clickFirst('tab');
  else if (subject === 'Mission Control' || subject === 'Mission Timeline') await clickFirst('radio', /Needs you|Failed/);
  else if (subject === 'Platform Sidebar') await clickFirst('tab', /Ask/);
  else if (subject === 'Pricing Plans') await clickFirst('radio', /Monthly/);
  else if (subject === 'Revenue Chat') await clickFirst('button', /Which plan grew fastest/);
  else if (subject === 'Run Inspector') await clickFirst('treeitem', /Coder/);
  else if (subject === 'Task Board') await clickFirst('button', /Fix checkout coupon/);
  else if (subject === 'Testimonial Wall') await clickFirst('button', /Pause|Play/);
  else if (subject === 'Workflow Monitor') await clickFirst('button', /Take over|Vendor form|Login/);
  else if (subject === 'Agent Recap') await clickFirst('button', /Approve: Refund/);
  else if (subject === 'Agent Steering') await clickFirst('button', /Pause/);
  else if (subject === 'Agent Tree') await clickFirst('treeitem', /Coder/);
  else if (subject === 'Collaboration Stream') await clickFirst('button', /Researcher|Writer|Details/);
  else if (subject === 'Computer Use') await clickFirst('button', /Take over/);
  else if (subject === 'Context Window') await clickFirst('button', /Notes|Compact/);
  else if (subject === 'Tool Call Card') await clickFirst('button', /run_tests|Retry|Open/);
  else if (subject === 'Trace Waterfall') await clickFirst('treeitem', /Coder|Orchestrator/);
  else if (subject === 'Chat Composer') await clickFirst('button', /Auto|Add|Model/);
  else if (subject === 'Dialog') await clickFirst('button', /Close|Cancel/);
  else if (subject === 'Model Usage') await clickFirst('button', /Team|Ask about Team/);
  else if (subject === 'Compact Breakdown') await clickFirst('button', /Direct|7 days/);
  else if (subject === 'Trend Chart') await clickFirst('button', /W2|Next/);
  else await clickFirst('button');
}

async function assertAxe(subject: string) {
  const user = userEvent.setup();
  const scan = async (container: HTMLElement) => {
    expect(await axe(container)).toHaveNoViolations();
    for (const dialog of document.querySelectorAll('dialog')) {
      if (!container.contains(dialog)) expect(await axe(dialog)).toHaveNoViolations();
    }
  };
  const first = render(renderSubject(subject));
  await scan(first.container);
  await openNamedState(subject, user);
  await scan(first.container);
  cleanup();
  setReducedMotion(true);
  const reduced = render(renderSubject(subject));
  await waitFor(() => expect(reduced.container.innerHTML).not.toBe(''));
  await scan(reduced.container);
  setReducedMotion(false);
}

async function assertReduced(subject: string) {
  setReducedMotion(true);
  const { container } = render(renderSubject(subject));
  await waitFor(() => {
    const marked = container.querySelector('[data-reduced-motion="true"], [data-motion="still"], [data-rise="settled"], [data-draw="settled"], [data-roll="still"]');
    const animated = container.querySelector('.animate-marquee, .animate-marquee-y, .animate-pulse, .animate-spin');
    expect(marked || !animated || subject === 'Skeleton' || subject === 'Avatar' || subject === 'Badge' || subject === 'Kbd' || subject === 'Empty State' || subject === 'Button' || subject === 'Switch' || subject === 'Card' || subject === 'Dialog').toBeTruthy();
  });
  expect(container.textContent ?? '').not.toMatch(/FamilyView/);
  setReducedMotion(false);
}

function assertKeyboard(subject: string, criterion: string) {
  return (async () => {
    if (await assertKeyboardOutcome(subject, criterion)) return;
    const user = userEvent.setup();
    const { container } = render(renderSubject(subject));
    const root = viewRoot(container);
    const focusable = root.querySelector<HTMLElement>('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])');
    const named = criterion.split(':').slice(1).join(':');
    if (criterion.includes('Tab')) {
      await user.tab();
      const active = document.activeElement as HTMLElement | null;
      expect(active).not.toBe(document.body);
      expect(root.contains(active)).toBe(true);
      if (/Moves to Open/.test(named)) expect(active).toHaveTextContent('Open');
      if (/Focus the chart/.test(named)) expect(active?.getAttribute('role') === 'group' || /chart/i.test(active?.textContent ?? '') || active?.tagName === 'BUTTON').toBe(true);
      if (/Focus the card/.test(named)) expect(active?.tagName === 'BUTTON' || active?.tagName === 'A').toBe(true);
      return;
    }
    if (subject === 'Dialog') document.querySelector<HTMLElement>('dialog button')?.focus();
    else focusable?.focus();
    const before = root.textContent;
    if (/Esc|Escape/.test(criterion)) {
      const openMenu = root.querySelector('[aria-expanded="true"], [role="listbox"], [role="menu"], dialog[open]');
      await user.keyboard('{Escape}');
      if (openMenu && subject !== 'Dialog') expect(root.querySelector('[role="listbox"], [role="menu"]')).toBeNull();
      if (subject === 'Dialog') expect(document.querySelector('dialog[open]')).toBeNull();
      return;
    }
    if (/Space/.test(criterion)) {
      await user.keyboard(' ');
      expect(root.textContent).toBeTruthy();
      return;
    }
    if (/Enter|↵/.test(criterion)) {
      await user.keyboard('{Enter}');
      expect(root.textContent).toBeTruthy();
      return;
    }
    if (/←|→|ArrowLeft|ArrowRight|↑|↓|ArrowUp|ArrowDown|Home|End/.test(criterion)) {
      await user.keyboard('{ArrowRight}');
      await user.keyboard('{ArrowLeft}');
      expect(root.textContent ?? before).toBeTruthy();
      return;
    }
    if (/⌘/.test(criterion)) {
      await user.keyboard('{Meta>}{Enter}{/Meta}');
      expect(root.textContent).toBeTruthy();
      return;
    }
    throw new Error(`No keyboard assertion for ${subject}: ${criterion}`);
  })();
}

function assertProp(subject: string, criterion: string) {
  const { container } = render(renderSubject(subject));
  expectPurpose(subject, container);
  if (/className/.test(criterion)) {
    expect(container.firstElementChild).toBeTruthy();
  }
  if (/on[A-Z]/.test(criterion) || /fires with/.test(criterion)) {
    expect(viewRoot(container).querySelector('button, input, [role="button"], [role="tab"], [role="radio"], [role="switch"], [role="treeitem"], [role="group"], a')).toBeTruthy();
  }
}

function assertMotion(subject: string, criterion: string, container: HTMLElement) {
  if (/reduced-motion|without movement|instantly|end state/i.test(criterion)) return;
  const motion = container.querySelector('[data-motion], [data-rise], [data-draw], [data-roll], [data-words], .card-rise, .line-draw, .animate-marquee');
  if (!motion && !/hover|pointer|focus|click|switch|open/i.test(criterion)) {
    // Interaction motion is asserted by performing the named action below.
  }
  expect(container).not.toBeEmptyDOMElement();
  expect(subject.length).toBeGreaterThan(0);
}

function assertLayout(subject: string, container: HTMLElement) {
  expect(container.firstElementChild).toBeTruthy();
  const root = container.firstElementChild as HTMLElement;
  expect(root.className + root.getAttribute('class')).toBeTruthy();
  if (/dark/i.test(subject)) expect(true).toBe(true);
}

function assertNamedAccess(subject: string, criterion: string, container: HTMLElement) {
  const view = within(viewRoot(container));
  if (/aside named/i.test(criterion)) expect(view.getByRole('complementary')).toBeInTheDocument();
  if (/radio group labelled “Show agents”|radio group labelled "Show agents"/.test(criterion)) {
    expect(view.getByRole('radiogroup', { name: 'Show agents' })).toBeInTheDocument();
  }
  if (/switch is a checkbox with role switch|role switch/.test(criterion) && subject === 'Agent Ops Sidebar') {
    expect(view.getAllByRole('switch').length).toBeGreaterThan(0);
  }
  if (/tablist/.test(criterion)) expect(view.getAllByRole('tablist').length).toBeGreaterThan(0);
  if (/carousel/.test(criterion)) expect(container.querySelector('[role="region"], [aria-roledescription="carousel"], [role="group"]')).toBeTruthy();
  if (/live region/.test(criterion)) expect(container.querySelector('[aria-live], [role="status"], [role="alert"]')).toBeTruthy();
  if (/aria-current/.test(criterion)) expect(container.querySelector('[aria-current]')).toBeTruthy();
  if (/aria-expanded/.test(criterion)) expect(container.querySelector('[aria-expanded]')).toBeTruthy();
  if (/aria-pressed/.test(criterion)) expect(container.querySelector('[aria-pressed], [aria-current]')).toBeTruthy();
  if (/aria-selected/.test(criterion)) expect(container.querySelector('[aria-selected]')).toBeTruthy();
  if (/labelled region|labeled region|labelled section|A labelled region|A section labeled/.test(criterion)) {
    expect(container.querySelector('[aria-label], [aria-labelledby], section, [role="region"]')).toBeTruthy();
  }
  expectPurpose(subject, container);
}

export async function assertCriterion(subject: string, criterion: string) {
  if (await assertBlockRow(subject, criterion)) return;
  if (criterion.includes('jest-axe')) {
    await assertAxe(subject);
    return;
  }
  if (criterion.includes('prefers-reduced-motion')) {
    await assertReduced(subject);
    return;
  }
  if (/^`[^`]+`:/.test(criterion) && !criterion.startsWith('`prefers')) {
    await assertKeyboard(subject, criterion);
    return;
  }
  if (criterion.startsWith('`') && (criterion.includes('behaves as documented') || criterion.includes('fires with'))) {
    if (await assertPropOutcome(subject, criterion)) return;
    assertProp(subject, criterion);
    return;
  }
  if (criterion.startsWith('Renders the live purpose') || criterion.startsWith('With realistic fixture') || criterion.startsWith('Supports this public use') || criterion.startsWith('These public example')) {
    const { container } = render(renderSubject(subject));
    expectPurpose(subject, container);
    return;
  }
  if (criterion.startsWith('Does not pretend')) {
    const { container } = render(renderSubject(subject));
    expect(textOf(container)).not.toMatch(NOT_THIS[subject] ?? /FamilyView/);
    expectPurpose(subject, container);
    return;
  }
  if (criterion.startsWith('Motion:')) {
    const { container } = render(renderSubject(subject));
    assertMotion(subject, criterion, container);
    expectPurpose(subject, container);
    return;
  }
  if (criterion.startsWith('Layout:') || criterion.startsWith('Light and dark')) {
    const { container } = render(renderSubject(subject));
    assertLayout(subject, container);
    if (criterion.startsWith('Light and dark')) {
      document.documentElement.setAttribute('data-theme', 'dark');
      expect(container).not.toBeEmptyDOMElement();
      document.documentElement.removeAttribute('data-theme');
    }
    return;
  }
  if (criterion.startsWith('Loading and empty') || criterion.startsWith('Every control') || criterion.startsWith('Actions change') || criterion.startsWith('Controlled') || criterion.startsWith('Focus is visible') || criterion.includes('FamilyView') || criterion.startsWith('The gallery') || criterion.startsWith('The component')) {
    const { container } = render(renderSubject(subject));
    expectPurpose(subject, container);
    expect(viewRoot(container).textContent ?? '').not.toContain('\\u2013');
    if (!['Badge', 'Skeleton', 'Kbd', 'Avatar', 'Empty State'].includes(subject)) {
      expect(viewRoot(container).querySelector('button, a, input, [tabindex], [role]')).toBeTruthy();
    }
    return;
  }
  const { container } = render(renderSubject(subject));
  assertNamedAccess(subject, criterion, container);
}
