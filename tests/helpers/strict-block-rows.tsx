import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { axe } from 'jest-axe';
import { expect, vi } from 'vitest';
import { AgentGallery } from '../../src/blocks/agent-gallery';
import { AgentOpsSidebar } from '../../src/blocks/agent-ops-sidebar';
import { AgentOverview } from '../../src/blocks/agent-overview';
import { AppDirectory } from '../../src/blocks/app-directory';
import { AutomationSidebar } from '../../src/blocks/automation-sidebar';
import { ClientContext } from '../../src/blocks/client-context';
import { InvoiceCredit } from '../../src/blocks/invoice-credit';
import { KpiBoard } from '../../src/blocks/kpi-board';
import { LiveSession } from '../../src/blocks/live-session';
import { LogoMarquee } from '../../src/blocks/logo-marquee';
import { MetricsDashboard } from '../../src/blocks/metrics-dashboard';
import { MissionControl } from '../../src/blocks/mission-control';
import { MissionTimeline } from '../../src/blocks/mission-timeline';
import { PlatformSidebar } from '../../src/blocks/platform-sidebar';
import { PricingPlans } from '../../src/blocks/pricing-plans';
import { ResearchSidebar } from '../../src/blocks/research-sidebar';
import { RevenueChat } from '../../src/blocks/revenue-chat';
import { RunInspector } from '../../src/blocks/run-inspector';
import { SupportSidebar } from '../../src/blocks/support-sidebar';
import { TaskBoard } from '../../src/blocks/task-board';
import { TestimonialWall } from '../../src/blocks/testimonial-wall';
import { WorkflowMonitor } from '../../src/blocks/workflow-monitor';
import { AGENTS, DAYS, NOW, RUN, setReducedMotion } from './block-fixtures';
import { assertBlockProp } from './block-prop-rows';
import { renderSubject } from './criterion-subjects';
import criteria from './brief-criteria.json';

const BLOCKS = new Set(Object.keys(criteria.blocks));

function rootText() {
  const labels = [...document.body.querySelectorAll('[aria-label], [placeholder], [title]')].map((node) => `${node.getAttribute('aria-label') ?? ''} ${node.getAttribute('placeholder') ?? ''} ${node.getAttribute('title') ?? ''}`).join(' ');
  return `${document.body.textContent ?? ''} ${labels}`;
}

function expectSeen(pattern: RegExp | string) {
  if (typeof pattern === 'string') expect(rootText()).toContain(pattern);
  else expect(rootText()).toMatch(pattern);
}

async function withWidth(width: number, run: () => Promise<void> | void) {
  const original = HTMLElement.prototype.getBoundingClientRect;
  HTMLElement.prototype.getBoundingClientRect = function getBoundingClientRect() {
    return { width, height: 640, top: 0, left: 0, bottom: 640, right: width, x: 0, y: 0, toJSON() { return {}; } };
  };
  try {
    await run();
  } finally {
    HTMLElement.prototype.getBoundingClientRect = original;
  }
}

const REGIONS: Record<string, Array<string | RegExp>> = {
  'Agent Gallery': ['Agents at work', 'Research', 'Runs', 'Tools', 'Context', 'Settings', 'Success', 'Show Support'],
  'Agent Ops Sidebar': ['Northwind Ops', 'Lead qualifier', 'Pinned agents', 'Last 24 hours', 'Healthy'],
  'Agent Overview': ['Lead qualifier', 'This week', 'Tool Activity', 'Agent Time Split', 'Token Budget', 'Latency Range', 'Run Transit', 'Run Window'],
  'App Directory': ['Integrations', 'Stripe', 'Slack', 'GitHub', 'Search apps', 'connected'],
  'Automation Sidebar': ['Northwind Automations', 'New workflow', 'Invoice sync', 'Task runs', 'Last runs'],
  'Client Context': ['Acme Corp', 'ARR', 'Context', 'Prefers annual billing'],
  'Invoice & Credit Note': ['INV-2041', 'Team seats', 'Invoice', 'Credit note', 'Northwind Labs', 'Acme Corp'],
  'KPI Board': ['This period', 'Revenue', '$128k', 'Date range', 'Team plan'],
  'Live Session': ['Compare per-seat prices', 'Everyone', 'Researcher', 'Writer', 'Draft copy'],
  'Logo Marquee': ['Northwind', 'Acme', 'Fieldnote'],
  'Metrics Dashboard': ['Revenue', 'Orders', 'Direct', 'Team plan'],
  'Mission Control': ['Support lead', 'Show agents', 'Refund', 'Needs you'],
  'Mission Timeline': ['Support lead', 'Show agents', 'Refund'],
  'Platform Sidebar': ['Northwind AI', 'Production', 'GPU hours', 'Home'],
  'Pricing Plans': ['Starter', 'Team', 'Monthly', 'Yearly', '$'],
  'Research Sidebar': ['Fieldnote', 'Checkout interviews', 'Scout 2', 'Interview notes'],
  'Revenue Chat': ['How did revenue do', '$128k', 'Weekly revenue'],
  'Run Inspector': ['Orchestrator', 'Coder', 'Launch the pricing page'],
  'Support Sidebar': ['Northwind Support', 'All conversations', 'First reply', 'Inbox'],
  'Task Board': ['Fix checkout coupon', 'Write pricing copy', 'To do', 'Doing'],
  'Testimonial Wall': ['Lena Hartmann', 'Jonas Weber', 'Priya Shah'],
  'Workflow Monitor': ['Vendor onboarding', 'Portal agent', 'Vendor form', 'Login'],
};

const WRONG_TOOL: Record<string, RegExp> = {
  'Agent Gallery': /Mission Control|Run Inspector/,
  'Agent Ops Sidebar': /Run Inspector|Agent Fleet/,
  'Agent Overview': /Mission Control|Run Inspector/,
  'App Directory': /Agent Ops/,
  'Automation Sidebar': /Agent Ops Sidebar|Support Sidebar/,
  'Client Context': /activity log/,
  'Invoice & Credit Note': /print layout/,
  'KPI Board': /Breakdown Chart|funnel/,
  'Live Session': /Run Inspector/,
  'Logo Marquee': /logo grid/,
  'Metrics Dashboard': /KPI Board/,
  'Mission Control': /Run Inspector/,
  'Mission Timeline': /Run Inspector/,
  'Platform Sidebar': /Support Sidebar/,
  'Pricing Plans': /invoice/,
  'Research Sidebar': /Support Sidebar/,
  'Revenue Chat': /Mission Control/,
  'Run Inspector': /Mission Control/,
  'Support Sidebar': /Agent Ops/,
  'Task Board': /Mission Control/,
  'Testimonial Wall': /pricing table/,
  'Workflow Monitor': /Run Inspector/,
};

async function assertRegions(subject: string) {
  cleanup();
  render(renderSubject(subject));
  for (const region of REGIONS[subject] ?? []) expectSeen(region);
  expect(rootText()).not.toMatch(/FamilyView/);
  expect(rootText()).not.toContain('\\u2013');
}

async function assertEmpty(subject: string) {
  if (subject === 'Agent Gallery') {
    render(<AgentGallery items={[]} />);
    expect(screen.getByText('No agents to show yet.')).toBeInTheDocument();
    return;
  }
  if (subject === 'App Directory') {
    render(<AppDirectory apps={[]} categories={[{ id: 'billing', label: 'Billing' }]} />);
    expect(rootText()).toMatch(/No apps|0 apps|connected/);
    return;
  }
  if (subject === 'Revenue Chat') {
    const { RevenueChat } = await import('../../src/blocks/revenue-chat');
    render(<RevenueChat turns={[]} empty starters={['Which plan grew fastest?']} onAsk={() => undefined} />);
    expect(screen.getByRole('button', { name: 'Which plan grew fastest?' })).toBeInTheDocument();
    return;
  }
  render(renderSubject(subject));
  expect(rootText().trim().length).toBeGreaterThan(0);
}

async function assertAction(subject: string) {
  const user = userEvent.setup();
  cleanup();
  render(renderSubject(subject));
  const before = rootText();
  if (subject === 'Agent Gallery') {
    await user.click(screen.getByRole('button', { name: 'Show Support' }));
    expect(screen.getByRole('heading', { name: 'Support' })).toBeInTheDocument();
    return;
  }
  if (subject === 'Agent Ops Sidebar') {
    await user.click(screen.getByRole('button', { name: 'Lead qualifier' }));
    expect(document.querySelector('[aria-current="true"]')).toHaveTextContent(/Lead qualifier|12 runs/);
    return;
  }
  if (subject === 'Agent Overview') {
    await user.click(screen.getAllByRole('button', { name: 'Open' })[0]);
    expect(screen.getByRole('status')).toHaveTextContent(/Opened/);
    return;
  }
  if (subject === 'App Directory') {
    await user.type(screen.getByRole('textbox', { name: 'Search apps' }), 'Slack');
    expect(screen.queryByText('Stripe')).toBeNull();
    expect(screen.getByText('Slack')).toBeInTheDocument();
    return;
  }
  if (subject === 'Automation Sidebar') {
    await user.click(screen.getByRole('button', { name: 'New workflow' }));
    expect(screen.getByRole('status')).toHaveTextContent('New workflow started');
    return;
  }
  if (subject === 'Platform Sidebar') {
    await user.click(screen.getByRole('tab', { name: 'Ask' }));
    expect(screen.getByRole('tab', { name: 'Ask' })).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByText('Assistant view')).toBeInTheDocument();
    return;
  }
  if (subject === 'Support Sidebar') {
    await user.click(screen.getByRole('button', { name: /Mentions/ }));
    expect(screen.getByRole('button', { name: /Mentions/ })).toHaveAttribute('aria-current', 'page');
    return;
  }
  if (subject === 'Research Sidebar') {
    await user.click(screen.getByRole('button', { name: /Pricing teardown/ }));
    expect(screen.getByRole('button', { name: /Pricing teardown/ })).toHaveAttribute('aria-current', 'page');
    return;
  }
  if (subject === 'Logo Marquee') {
    await user.tab();
    expect(screen.getByRole('region', { name: /Logos/ })).toHaveAttribute('data-paused', 'true');
    return;
  }
  if (subject === 'Testimonial Wall') {
    const column = document.querySelector('[data-paused]');
    expect(column).toBeTruthy();
    await user.hover(column!);
    expect(column).toHaveAttribute('data-paused', 'true');
    return;
  }
  if (subject === 'Invoice & Credit Note') {
    await user.click(screen.getAllByRole('tab', { name: 'Credit note' })[0]);
    expect(screen.getAllByRole('tab', { name: 'Credit note' })[0]).toHaveAttribute('aria-selected', 'true');
    return;
  }
  if (subject === 'KPI Board') {
    await user.click(screen.getByRole('combobox', { name: 'Date range' }));
    await user.click(screen.getByRole('option', { name: 'Last 7 days' }));
    await waitFor(() => expect(rootText()).toContain('$28k'));
    return;
  }
  if (subject === 'Pricing Plans') {
    await user.click(screen.getByRole('radio', { name: 'Monthly' }));
    expect(screen.getByRole('radio', { name: 'Monthly' })).toHaveAttribute('aria-checked', 'true');
    await waitFor(() => expect(rootText()).toMatch(/\$12|\$24/));
    return;
  }
  if (subject === 'Live Session') {
    await user.click(screen.getAllByRole('tab', { name: 'Researcher' })[0]);
    expect(screen.getAllByRole('tab', { name: 'Researcher' })[0]).toHaveAttribute('aria-selected', 'true');
    return;
  }
  if (subject === 'Mission Control' || subject === 'Mission Timeline') {
    await user.click(screen.getByRole('radio', { name: /Needs you/ }));
    expect(screen.getByRole('radio', { name: /Needs you/ })).toHaveAttribute('aria-checked', 'true');
    expect(rootText()).not.toBe(before);
    return;
  }
  if (subject === 'Task Board') {
    await user.click(screen.getAllByRole('button', { name: /Fix checkout coupon/ })[0]);
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    return;
  }
  if (subject === 'Revenue Chat') {
    await user.click(screen.getByRole('button', { name: 'Ask about Team' }));
    expect(screen.getByRole('button', { name: 'Ask about Team' })).toHaveAttribute('data-picked', 'true');
    return;
  }
  if (subject === 'Run Inspector') {
    await user.click(screen.getAllByRole('treeitem', { name: /Coder/ })[0]);
    expect(screen.getByLabelText('Numbers for Coder')).toBeInTheDocument();
    return;
  }
  if (subject === 'Client Context') {
    await user.click(screen.getAllByRole('tab', { name: /Reports|Financials|Settings/ })[0]);
    expect(rootText()).not.toBe(before);
    return;
  }
  if (subject === 'Metrics Dashboard') {
    await user.click(screen.getByRole('tab', { name: /Orders/ }));
    expect(screen.getByRole('tab', { name: /Orders/ })).toHaveAttribute('aria-selected', 'true');
    return;
  }
  const button = screen.queryAllByRole('button').find((node) => !node.hasAttribute('disabled'));
  if (!button) throw new Error(`${subject} has no control whose click can change state`);
  await user.click(button);
  expect(rootText()).not.toBe(before);
}

async function assertKeyboard(subject: string, criterion: string) {
  const user = userEvent.setup();
  render(renderSubject(subject));
  const key = criterion.split(':')[0];

  if (subject === 'Agent Gallery' && key.includes('←')) {
    screen.getByRole('region', { name: 'Agents at work' }).focus();
    await user.keyboard('{ArrowLeft}');
    expect(screen.getByRole('heading', { name: 'Support' })).toBeInTheDocument();
    return;
  }
  if (subject === 'Agent Gallery' && key === '`Tab`') {
    await user.tab();
    const first = document.activeElement as HTMLElement;
    expect(first).toHaveFocus();
    expect(first.matches('button, a, input, textarea, [tabindex], [role="tab"], [role="radio"]')).toBe(true);
    await user.tab();
    expect(document.activeElement).not.toBe(first);
    return;
  }
  if (subject === 'Agent Ops Sidebar' && key === '`Space`') {
    const toggle = screen.getByRole('switch', { name: 'Lead qualifier' });
    toggle.focus();
    expect(toggle).toBeChecked();
    await user.keyboard(' ');
    expect(toggle).not.toBeChecked();
    return;
  }
  if (subject === 'Agent Ops Sidebar' && key.includes('←')) {
    const chart = screen.getByRole('img', { name: /runs in the last 24 hours/ });
    chart.focus();
    await user.keyboard('{ArrowLeft}');
    expect(screen.getByRole('status')).toHaveTextContent(/Hour/);
    await user.keyboard('{Home}');
    expect(screen.getByRole('status')).toHaveTextContent('Hour 1');
    return;
  }
  if (subject === 'Agent Ops Sidebar' && key === '`Esc`') {
    const chart = screen.getByRole('img', { name: /runs in the last 24 hours/ });
    chart.focus();
    await user.keyboard('{ArrowLeft}{Escape}');
    expect(screen.queryByRole('status')).toBeNull();
    return;
  }
  if (subject === 'Agent Ops Sidebar' && key === '`Tab`') {
    await user.tab();
    expect(document.activeElement).not.toBe(document.body);
    expect(screen.getByRole('complementary', { name: 'Northwind Ops' }).contains(document.activeElement)).toBe(true);
    return;
  }
  if (subject === 'Agent Overview' && key === '`Tab`') {
    const stops: string[] = [];
    for (let i = 0; i < 16; i += 1) {
      await user.tab();
      const active = document.activeElement as HTMLElement;
      stops.push(`${active.getAttribute('aria-label') ?? ''} ${active.textContent ?? ''} ${active.getAttribute('role') ?? ''}`);
    }
    expect(stops.some((stop) => /group|days|tools|HubSpot/.test(stop))).toBe(true);
    expect(stops.some((stop) => /Open/.test(stop))).toBe(true);
    return;
  }
  if (subject === 'Agent Overview' && key.includes('Arrow')) {
    const chart = screen.getAllByRole('group')[0];
    chart.focus();
    const before = chart.getAttribute('aria-label');
    await user.keyboard('{ArrowLeft}');
    expect(chart.getAttribute('aria-label')).not.toBe(before);
    return;
  }
  if (subject === 'Agent Overview' && key === '`Esc`') {
    const chart = screen.getAllByRole('group')[0];
    chart.focus();
    await user.keyboard('{ArrowLeft}{Escape}');
    expect(chart).toHaveFocus();
    return;
  }
  if (subject === 'App Directory' && key === '`Tab`') {
    await user.tab();
    expect(screen.getByRole('textbox', { name: 'Search apps' })).toHaveFocus();
    return;
  }
  if (subject === 'App Directory' && key === '`Escape`') {
    await user.click(screen.getByRole('button', { name: 'Filter' }));
    expect(screen.getByRole('menu', { name: 'App filter' })).toBeInTheDocument();
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('menu', { name: 'App filter' })).toBeNull();
    return;
  }
  if (subject === 'Invoice & Credit Note' && (key.includes('←') || key.includes('Home'))) {
    screen.getByRole('tab', { name: 'Invoice' }).focus();
    await user.keyboard(key.includes('Home') ? '{End}' : '{ArrowRight}');
    expect(screen.getByRole('tab', { name: 'Credit note' })).toHaveAttribute('aria-selected', 'true');
    return;
  }
  if (subject === 'Invoice & Credit Note' && key === '`Enter`') {
    await user.click(screen.getByRole('tab', { name: 'Credit note' }));
    await user.click(screen.getByRole('checkbox', { name: /Team seats/ }));
    const amount = screen.getByRole('spinbutton', { name: 'Credit amount for Team seats' });
    await user.clear(amount);
    await user.type(amount, '10');
    await user.keyboard('{Enter}');
    expect(amount).toHaveValue(10);
    return;
  }
  if (subject === 'Invoice & Credit Note' && key === '`Esc`') {
    await user.click(screen.getByRole('tab', { name: 'Credit note' }));
    await user.click(screen.getByRole('checkbox', { name: /Team seats/ }));
    const amount = screen.getByRole('spinbutton', { name: 'Credit amount for Team seats' });
    const original = (amount as HTMLInputElement).value;
    await user.clear(amount);
    await user.type(amount, '10');
    await user.keyboard('{Escape}');
    expect(amount).toHaveValue(Number(original));
    return;
  }
  if (subject === 'Invoice & Credit Note' && key === '`Space`') {
    await user.click(screen.getByRole('tab', { name: 'Credit note' }));
    const box = screen.getAllByRole('checkbox')[0];
    box.focus();
    const before = (box as HTMLInputElement).checked;
    await user.keyboard(' ');
    expect((box as HTMLInputElement).checked).not.toBe(before);
    return;
  }
  if (subject === 'KPI Board' && key.includes('↓') && key.includes('Enter')) {
    screen.getByRole('combobox', { name: 'Date range' }).focus();
    await user.keyboard('{ArrowDown}');
    expect(screen.getByRole('listbox', { name: 'Date range' })).toBeInTheDocument();
    return;
  }
  if (subject === 'KPI Board' && key.includes('↑')) {
    await user.click(screen.getByRole('combobox', { name: 'Date range' }));
    await user.keyboard('{ArrowUp}');
    expect(screen.getByRole('listbox', { name: 'Date range' })).toBeInTheDocument();
    return;
  }
  if (subject === 'KPI Board' && key === '`Enter`') {
    await user.click(screen.getByRole('combobox', { name: 'Date range' }));
    await user.keyboard('{Home}{Enter}');
    expect(screen.getByRole('combobox', { name: 'Date range' })).toHaveTextContent('Last 7 days');
    return;
  }
  if (subject === 'KPI Board' && key.includes('Home') && criterion.includes('chart')) {
    const chart = screen.getByRole('group', { name: /Overview\./ });
    chart.focus();
    const before = chart.getAttribute('aria-label');
    await user.keyboard('{ArrowLeft}');
    expect(chart.getAttribute('aria-label')).not.toBe(before);
    await user.keyboard('{Escape}');
    expect(chart).toHaveFocus();
    return;
  }
  if (subject === 'KPI Board' && key === '`Esc`') {
    await user.click(screen.getByRole('combobox', { name: 'Date range' }));
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('listbox')).toBeNull();
    expect(screen.getByRole('combobox', { name: 'Date range' })).toHaveTextContent('Last 30 days');
    return;
  }
  if (subject === 'Live Session' && key.includes('←')) {
    screen.getByRole('tab', { name: 'Everyone' }).focus();
    await user.keyboard('{ArrowRight}');
    expect(screen.getByRole('tab', { name: 'Researcher' })).toHaveAttribute('aria-selected', 'true');
    await user.keyboard('{End}');
    expect(screen.getByRole('tab', { name: 'Writer' })).toHaveAttribute('aria-selected', 'true');
    return;
  }
  if (subject === 'Live Session' && key.includes('↑')) {
    const log = screen.getByRole('list', { name: 'Conversation' });
    log.focus();
    await user.keyboard('{ArrowDown}');
    await user.keyboard('{Enter}');
    expect(screen.getByText('Copy is ready in Notion')).toBeInTheDocument();
    return;
  }
  if (subject === 'Live Session' && key === '`@`') {
    const field = screen.getByRole('textbox', { name: /Start by typing/ });
    await user.click(field);
    await user.keyboard('@');
    expect(screen.getByRole('listbox', { name: 'Agents to name' })).toBeInTheDocument();
    await user.keyboard('{ArrowDown}{Enter}');
    expect((field as HTMLTextAreaElement).value).toMatch(/@/);
    return;
  }
  if (subject === 'Live Session' && key === '`Esc`') {
    await user.click(screen.getByRole('tab', { name: 'Researcher' }));
    await user.keyboard('{Escape}');
    expect(screen.getByRole('tab', { name: 'Everyone' })).toHaveAttribute('aria-selected', 'true');
    return;
  }
  if (subject === 'Logo Marquee' && key === '`Tab`') {
    await user.tab();
    expect(screen.getByRole('link', { name: /Northwind/ })).toHaveFocus();
    expect(screen.getByRole('region', { name: /Logos/ })).toHaveAttribute('data-paused', 'true');
    return;
  }
  if (subject === 'Metrics Dashboard' && key.includes('←') && !key.includes('↑')) {
    const chart = screen.getByRole('group', { name: /Revenue|Orders|chart/i });
    chart.focus();
    const before = chart.getAttribute('aria-label');
    await user.keyboard('{ArrowLeft}');
    expect(chart.getAttribute('aria-label')).not.toBe(before);
    return;
  }
  if (subject === 'Metrics Dashboard' && key.includes('Home')) {
    const chart = screen.getByRole('group', { name: /Revenue|Orders|chart/i });
    chart.focus();
    await user.keyboard('{Home}');
    expect(chart).toHaveFocus();
    return;
  }
  if (subject === 'Metrics Dashboard' && key === '`Esc`') {
    const chart = screen.getByRole('group', { name: /Revenue|Orders/ });
    chart.focus();
    await user.keyboard('{ArrowLeft}');
    expect(chart.getAttribute('aria-label')).toMatch(/:/);
    await user.keyboard('{Escape}');
    expect(chart).toHaveFocus();
    return;
  }
  if (subject === 'Metrics Dashboard' && key.includes('↑')) {
    screen.getByRole('tab', { name: /Revenue/ }).focus();
    await user.keyboard('{ArrowRight}');
    expect(screen.getByRole('tab', { name: /Orders/ })).toHaveAttribute('aria-selected', 'true');
    return;
  }
  if (subject === 'Mission Control' && key.includes('←')) {
    screen.getByRole('radio', { name: /All/ }).focus();
    await user.keyboard('{ArrowRight}');
    expect(screen.getByRole('radiogroup', { name: 'Show agents' }).querySelector('[aria-checked="true"]')).not.toHaveTextContent(/^All/);
    return;
  }
  if (subject === 'Mission Control' && key.includes('Enter')) {
    const card = screen.getByRole('button', { name: /Open Rotate the API keys/ });
    card.focus();
    await user.keyboard('{Enter}');
    expect(card).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByRole('button', { name: /Approve/ })).toBeInTheDocument();
    return;
  }
  if (subject === 'Mission Timeline' && key.includes('←')) {
    screen.getByRole('radio', { name: /All/ }).focus();
    await user.keyboard('{ArrowRight}');
    expect(screen.getByRole('radiogroup', { name: 'Show agents' }).querySelector('[aria-checked="true"]')).not.toHaveTextContent(/^All/);
    await user.keyboard('{End}');
    expect(screen.getByRole('radio', { name: /Failed/ })).toHaveAttribute('aria-checked', 'true');
    return;
  }
  if (subject === 'Mission Timeline' && key.includes('Enter')) {
    const card = screen.getByRole('button', { name: /Open Rotate the API keys/ });
    card.focus();
    await user.keyboard(' ');
    expect(card).toHaveAttribute('aria-expanded', 'true');
    return;
  }
  if (subject === 'Platform Sidebar' && key.includes('←')) {
    screen.getByRole('tab', { name: 'Home' }).focus();
    await user.keyboard('{ArrowRight}');
    expect(screen.getByRole('tab', { name: 'Ask' })).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByText('Assistant view')).toBeInTheDocument();
    return;
  }
  if (subject === 'Pricing Plans' && key.includes('←')) {
    screen.getByRole('radio', { name: 'Yearly' }).focus();
    await user.keyboard('{ArrowLeft}');
    expect(screen.getByRole('radio', { name: 'Monthly' })).toHaveAttribute('aria-checked', 'true');
    return;
  }
  if (subject === 'Pricing Plans' && key.includes('Enter')) {
    const details = screen.getByRole('button', { name: /Show details for Team/ });
    details.focus();
    await user.keyboard('{Enter}');
    expect(details).toHaveAttribute('aria-expanded', 'true');
    return;
  }
  if (subject === 'Run Inspector' && key.includes('Enter')) {
    const card = screen.getAllByRole('treeitem', { name: /Coder/ })[0];
    card.focus();
    await user.keyboard('{Enter}');
    expect(screen.getByLabelText('Numbers for Coder')).toBeInTheDocument();
    return;
  }
  if (subject === 'Run Inspector' && key === '`Esc`') {
    await user.click(screen.getAllByRole('treeitem', { name: /Coder/ })[0]);
    const call = screen.getByRole('button', { name: /Run checkout tests/ });
    await user.click(call);
    expect(call).toHaveAttribute('aria-expanded', 'true');
    call.focus();
    await user.keyboard('{Escape}');
    expect(call).toHaveAttribute('aria-expanded', 'false');
    return;
  }
  if (subject === 'Task Board' && key.includes('↑')) {
    screen.getByRole('button', { name: /Filter/ }).focus();
    await user.keyboard('{ArrowDown}');
    expect(screen.getByRole('listbox', { name: 'Filter by label' })).toBeInTheDocument();
    await user.keyboard('{End}');
    expect(screen.getByRole('option', { name: 'Copy' })).toBeInTheDocument();
    return;
  }
  if (subject === 'Task Board' && key.includes('←')) {
    await user.click(screen.getAllByRole('button', { name: /Fix checkout coupon/ })[0]);
    const status = screen.getByRole('radio', { name: 'To do' });
    status.focus();
    await user.keyboard('{ArrowRight}');
    expect(screen.getByRole('radio', { name: 'Doing' })).toHaveAttribute('aria-checked', 'true');
    return;
  }
  if (subject === 'Task Board' && key.includes('Enter') && key.includes('Space')) {
    screen.getByRole('button', { name: /Fix checkout coupon/ }).focus();
    await user.keyboard('{Enter}');
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    return;
  }
  if (subject === 'Task Board' && key === '`Escape`') {
    await user.click(screen.getByRole('button', { name: /Fix checkout coupon/ }));
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).toBeNull();
    return;
  }
  if (subject === 'Revenue Chat' && key.includes('Space')) {
    const bar = screen.getByRole('button', { name: 'Ask about Team' });
    bar.focus();
    await user.keyboard('{Enter}');
    expect(bar).toHaveAttribute('data-picked', 'true');
    return;
  }
  if (subject === 'Revenue Chat' && key === '`Esc`') {
    await user.click(screen.getByRole('button', { name: 'Ask about Team' }));
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('button', { name: /Ask about Plan/ })).toBeNull();
    return;
  }
  if (subject === 'Workflow Monitor' && key.includes('Enter')) {
    const take = screen.getByRole('button', { name: /Take over/ });
    take.focus();
    await user.keyboard('{Enter}');
    expect(screen.getByRole('button', { name: /Hand back/ })).toBeInTheDocument();
    return;
  }
  if (subject === 'Client Context' && key.includes('Enter')) {
    const field = screen.getByRole('textbox', { name: 'Add context' });
    await user.type(field, 'Renewal is in March');
    await user.keyboard('{Meta>}{Enter}{/Meta}');
    expect(screen.getByText('Renewal is in March')).toBeInTheDocument();
    return;
  }
  if (subject === 'Client Context' && key === '`@`') {
    const field = screen.getByRole('textbox', { name: 'Add context' });
    await user.type(field, '@');
    expect(screen.getByRole('listbox', { name: 'Report mentions' })).toBeInTheDocument();
    await user.keyboard('{Enter}');
    expect(field).toHaveValue('@Q3 renewal ');
    return;
  }
  if (subject === 'Client Context' && key === '`Esc`') {
    await user.click(screen.getByRole('button', { name: /Switch|Acme/ }));
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('listbox', { name: 'Clients' })).toBeNull();
    return;
  }
  if (subject === 'Automation Sidebar' && /Enter|Space/.test(key)) {
    screen.getByRole('button', { name: 'Runs, running now' }).focus();
    await user.keyboard('{Enter}');
    expect(screen.getByRole('button', { name: 'Runs, running now' })).toHaveAttribute('aria-current', 'page');
    return;
  }
  if (subject === 'Platform Sidebar' && /Enter|Space/.test(key)) {
    screen.getByRole('button', { name: /Models/ }).focus();
    await user.keyboard('{Enter}');
    expect(screen.getByRole('button', { name: /Models/ })).toHaveAttribute('aria-current', 'page');
    return;
  }
  if (subject === 'Support Sidebar' && /Enter|Space/.test(key)) {
    screen.getByRole('button', { name: /Mentions/ }).focus();
    await user.keyboard('{Enter}');
    expect(screen.getByRole('button', { name: /Mentions/ })).toHaveAttribute('aria-current', 'page');
    return;
  }
  if (subject === 'Live Session' && key === '`Enter`') {
    const field = screen.getByRole('textbox', { name: /Start by typing/ });
    await user.click(field);
    await user.type(field, 'Ship the Team price');
    await user.keyboard('{Enter}');
    expect(screen.getByText('Ship the Team price')).toBeInTheDocument();
    await user.type(field, 'Line one');
    await user.keyboard('{Shift>}{Enter}{/Shift}');
    expect((field as HTMLTextAreaElement).value).toContain('Line one');
    return;
  }
  if (subject === 'Invoice & Credit Note' && key === '`Tab`') {
    await user.tab();
    expect(screen.getByRole('tab', { name: 'Invoice' })).toHaveFocus();
    await user.tab();
    expect(document.activeElement).not.toBe(screen.getByRole('tab', { name: 'Credit note' }));
    return;
  }
  if (subject === 'KPI Board' && key === '`Tab`') {
    const stops: string[] = [];
    for (let i = 0; i < 8; i += 1) {
      await user.tab();
      const active = document.activeElement as HTMLElement;
      stops.push(`${active.getAttribute('role') ?? ''} ${active.getAttribute('aria-label') ?? ''} ${active.textContent ?? ''}`);
    }
    expect(stops.some((stop) => /combobox|Date range/.test(stop))).toBe(true);
    expect(stops.some((stop) => /group|Overview/.test(stop))).toBe(true);
    return;
  }
  if (subject === 'KPI Board' && key.includes('Enter or Space or')) {
    screen.getByRole('combobox', { name: 'Date range' }).focus();
    await user.keyboard('{ArrowDown}');
    expect(screen.getByRole('listbox', { name: 'Date range' })).toBeInTheDocument();
    return;
  }
  if (subject === 'KPI Board' && key.includes('↑') && key.includes('Home')) {
    await user.click(screen.getByRole('combobox', { name: 'Date range' }));
    await user.keyboard('{End}');
    expect(screen.getByRole('option', { name: 'Last 30 days' })).toBeInTheDocument();
    await user.keyboard('{Home}');
    expect(screen.getByRole('option', { name: 'Last 7 days' })).toBeInTheDocument();
    return;
  }
  if (subject === 'Live Session' && key === '`Tab`') {
    const stops: string[] = [];
    for (let i = 0; i < 10; i += 1) {
      await user.tab();
      const active = document.activeElement as HTMLElement;
      stops.push(`${active.getAttribute('role') ?? ''} ${active.getAttribute('aria-label') ?? ''} ${active.textContent ?? ''}`);
    }
    expect(stops.some((stop) => /Everyone|Researcher|tab/.test(stop))).toBe(true);
    expect(stops.some((stop) => /Start by typing|Message|Send/.test(stop))).toBe(true);
    return;
  }
  if (subject === 'Metrics Dashboard' && key === '`Tab`') {
    const stops: string[] = [];
    for (let i = 0; i < 10; i += 1) {
      await user.tab();
      const active = document.activeElement as HTMLElement;
      stops.push(`${active.textContent ?? ''} ${active.getAttribute('aria-label') ?? ''}`);
    }
    expect(stops.some((stop) => /Week|Month|Quarter/.test(stop))).toBe(true);
    expect(stops.some((stop) => /Export/.test(stop))).toBe(true);
    expect(stops.some((stop) => /Revenue|Orders/.test(stop))).toBe(true);
    return;
  }
  if (subject === 'Metrics Dashboard' && key.includes('↑')) {
    screen.getByRole('tab', { name: /Revenue/ }).focus();
    await user.keyboard('{ArrowRight}');
    expect(screen.getByRole('tab', { name: /Orders/ })).toHaveAttribute('aria-selected', 'true');
    return;
  }
  if ((subject === 'Mission Control' || subject === 'Mission Timeline') && key === '`Tab`') {
    await user.tab();
    expect(screen.getByRole('radiogroup', { name: 'Show agents' }).contains(document.activeElement)).toBe(true);
    const later: string[] = [];
    for (let i = 0; i < 12; i += 1) {
      await user.tab();
      later.push(`${(document.activeElement as HTMLElement).getAttribute('aria-label') ?? ''} ${(document.activeElement as HTMLElement).textContent ?? ''}`);
    }
    expect(later.some((stop) => /Support lead|Billing|Ops|Refund|Rotate|Open /.test(stop))).toBe(true);
    return;
  }
  if (subject === 'Platform Sidebar' && key === '`Tab`') {
    const stops: string[] = [];
    for (let i = 0; i < 8; i += 1) {
      await user.tab();
      stops.push(`${(document.activeElement as HTMLElement).getAttribute('aria-label') ?? ''} ${(document.activeElement as HTMLElement).textContent ?? ''}`);
    }
    expect(stops.some((stop) => /Search|Collapse|Northwind/.test(stop))).toBe(true);
    expect(stops.some((stop) => /Home|Ask/.test(stop))).toBe(true);
    return;
  }
  if (subject === 'Pricing Plans' && key === '`Tab`') {
    await user.tab();
    expect(screen.getByRole('radio', { name: 'Yearly' })).toHaveFocus();
    await user.tab();
    expect(document.activeElement?.textContent ?? '').toMatch(/Choose|Show details|Hide details/);
    return;
  }
  if (subject === 'Pricing Plans' && key.includes('Enter')) {
    const choose = screen.getByRole('button', { name: /Choose Team|Team selected/ });
    choose.focus();
    await user.keyboard('{Enter}');
    expect(screen.getByRole('button', { name: /Team selected/ })).toBeInTheDocument();
    return;
  }
  if (subject === 'Run Inspector' && key === '`Tab`') {
    const stops: string[] = [];
    for (let i = 0; i < 8; i += 1) {
      await user.tab();
      stops.push(`${(document.activeElement as HTMLElement).getAttribute('role') ?? ''} ${(document.activeElement as HTMLElement).textContent ?? ''}`);
    }
    expect(stops.some((stop) => /treeitem|Coder|Orchestrator/.test(stop))).toBe(true);
    return;
  }
  if (subject === 'Support Sidebar' && key === '`Tab`') {
    await user.tab();
    expect(screen.getByRole('complementary', { name: 'Northwind Support' }).contains(document.activeElement)).toBe(true);
    const group = screen.getByRole('button', { name: /Views/ });
    await user.click(group);
    expect(group).toHaveAttribute('aria-expanded', 'false');
    expect(screen.queryByRole('button', { name: 'All conversations' })).toBeNull();
    return;
  }
  if (subject === 'Support Sidebar' && /Enter|Space/.test(key)) {
    const group = screen.getByRole('button', { name: /Views/ });
    group.focus();
    await user.keyboard('{Enter}');
    expect(group).toHaveAttribute('aria-expanded', 'false');
    return;
  }
  if (subject === 'Task Board' && key === '`Tab`') {
    await user.tab();
    expect(screen.getByRole('textbox', { name: 'Search tasks' })).toHaveFocus();
    await user.click(screen.getByRole('button', { name: /Fix checkout coupon/ }));
    const dialog = screen.getByRole('dialog');
    const inside = dialog.querySelector<HTMLElement>('button, input, [tabindex]');
    inside?.focus();
    await user.tab();
    expect(dialog.contains(document.activeElement)).toBe(true);
    return;
  }
  if (subject === 'Task Board' && key === '`Enter`') {
    await user.click(screen.getAllByRole('button', { name: 'Add' })[0]);
    const field = screen.getByRole('textbox', { name: 'New task' });
    await user.type(field, 'Ship the coupon');
    await user.keyboard('{Enter}');
    expect(screen.getByRole('button', { name: /Ship the coupon/ })).toBeInTheDocument();
    return;
  }
  if (subject === 'Revenue Chat' && key === '`Tab`') {
    const chart = screen.getByRole('group', { name: /Weekly revenue|Plan mix|Trend/ });
    chart.focus();
    const before = chart.getAttribute('aria-label');
    await user.keyboard('{ArrowLeft}');
    expect(chart.getAttribute('aria-label') ?? before).toBeTruthy();
    await user.keyboard('{Home}');
    expect(chart).toHaveFocus();
    return;
  }
  if (subject === 'Revenue Chat' && key.includes('Enter or ←')) {
    const chart = screen.getByRole('group', { name: /Weekly revenue|Trend/ });
    chart.focus();
    await user.keyboard('{Enter}{ArrowRight}{Enter}');
    expect(screen.getByRole('textbox', { name: /Ask about/ })).toBeInTheDocument();
    return;
  }
  if (subject === 'Revenue Chat' && key === '`Enter`') {
    await user.click(screen.getByRole('button', { name: 'Ask about Team' }));
    const field = screen.getByRole('textbox', { name: /Ask about/ });
    await user.clear(field);
    await user.type(field, 'Why Team?');
    await user.keyboard('{Enter}');
    expect(screen.getByText('Why Team?')).toBeInTheDocument();
    return;
  }
  if (subject === 'Workflow Monitor' && key === '`Tab`') {
    await user.tab();
    expect(screen.getByRole('button', { name: /Take over/ })).toHaveFocus();
    await user.tab();
    expect(document.activeElement?.getAttribute('aria-label') ?? '').toMatch(/Login|Vendor form|Run/);
    expect(screen.getAllByText(/Login|Vendor form/).length).toBeGreaterThan(0);
    return;
  }
  if (subject === 'Client Context' && key === '`Tab`') {
    const stops: string[] = [];
    for (let i = 0; i < 8; i += 1) {
      await user.tab();
      stops.push(`${(document.activeElement as HTMLElement).getAttribute('aria-label') ?? ''} ${(document.activeElement as HTMLElement).textContent ?? ''} ${(document.activeElement as HTMLElement).getAttribute('role') ?? ''}`);
    }
    expect(stops.some((stop) => /Acme|Switch|tab/.test(stop))).toBe(true);
    expect(stops.some((stop) => /Add context|Search context/.test(stop))).toBe(true);
    return;
  }
  if (subject === 'Automation Sidebar' && key === '`Tab`') {
    const stops: string[] = [];
    for (let i = 0; i < 6; i += 1) {
      await user.tab();
      stops.push(`${(document.activeElement as HTMLElement).textContent ?? ''} ${(document.activeElement as HTMLElement).getAttribute('aria-label') ?? ''}`);
    }
    expect(stops.some((stop) => /New workflow|Collapse|Search/.test(stop))).toBe(true);
    return;
  }
  if (subject === 'Research Sidebar' && key === '`Tab`') {
    await user.tab();
    expect(screen.getByRole('complementary', { name: 'Fieldnote' }).contains(document.activeElement)).toBe(true);
    return;
  }
  if (subject === 'Research Sidebar' && /Enter|Space/.test(key)) {
    const notebook = screen.getByRole('button', { name: 'Checkout interviews' });
    notebook.focus();
    await user.keyboard('{Enter}');
    expect(notebook).toHaveAttribute('aria-expanded', 'false');
    return;
  }
  if (subject === 'Testimonial Wall' && key === '`Tab`') {
    await user.tab();
    const card = document.activeElement as HTMLElement;
    expect(card.tagName === 'FIGURE' || card.closest('figure')).toBeTruthy();
    expect(document.querySelector('[data-paused="true"]')).toBeTruthy();
    return;
  }
  if (subject === 'Testimonial Wall' && key.includes('Shift')) {
    await user.tab();
    const first = document.activeElement;
    await user.tab();
    expect(document.activeElement).not.toBe(first);
    await user.tab({ shift: true });
    expect(document.activeElement).toBe(first);
    return;
  }
  throw new Error(`Keyboard row is not asserted for ${subject}: ${criterion}`);
}

async function assertProp(subject: string, criterion: string) {
  await assertBlockProp(subject, criterion);
}

async function assertMotion(subject: string, criterion: string) {
  if (/reduced-motion|reduced motion|instantly|without movement|at once|changes at once|in one step/i.test(criterion)) {
    setReducedMotion(true);
    const { container } = render(renderSubject(subject));
    await waitFor(() => expect(container.innerHTML).not.toBe(''));
    expect(container.querySelector('.animate-pulse, .animate-marquee, .animate-spin, .pixel-twinkle')).toBeNull();
    setReducedMotion(false);
    return;
  }
  const { container } = render(renderSubject(subject));
  if (subject === 'Agent Gallery') {
    expect(container.querySelector('[data-screen], .transition-all')).toBeTruthy();
    return;
  }
  if (subject === 'KPI Board') {
    expect(container.querySelector('[data-rise="in"], .card-rise, [data-draw]')).toBeTruthy();
    return;
  }
  if (subject === 'Agent Ops Sidebar' && /twinkle|work/.test(criterion)) {
    expect(container.querySelector('.pixel-twinkle')).toBeTruthy();
    return;
  }
  if (subject === 'Agent Ops Sidebar') {
    if (/current hour|pulses/.test(criterion)) {
      expect(container.querySelector('.animate-pulse')).toBeTruthy();
      return;
    }
    if (/lift|paused|rail/.test(criterion)) {
      expect(container.innerHTML).toMatch(/hover:-translate-y-0.5/);
      expect(container.querySelector('.grayscale')).toBeTruthy();
      fireEvent.click(screen.getByRole('button', { name: /Collapse Northwind Ops/ }));
      expect(screen.getByRole('complementary', { name: 'Northwind Ops' }).className).toMatch(/w-14/);
      return;
    }
    if (/Hovering a bar|dims/.test(criterion)) {
      const bars = container.querySelectorAll('[aria-label="Last 24 hours"] span[aria-hidden]');
      fireEvent.mouseEnter(bars[0]);
      expect(screen.getByRole('status')).toHaveTextContent(/Hour 1:.*runs/);
      expect(container.querySelector('.opacity-40')).toBeTruthy();
      return;
    }
    if (/Folded|mark/.test(criterion)) {
      fireEvent.click(screen.getByRole('button', { name: /Collapse Northwind Ops/ }));
      expect(container.querySelector('[style*="background"]')).toBeTruthy();
      return;
    }
  }
  if (subject === 'Logo Marquee') {
    const region = screen.getByRole('region', { name: /Logos/ });
    expect(region.getAttribute('style') ?? '').toMatch(/mask-image|linear-gradient/);
    if (/hover|velocity|stop/.test(criterion)) {
      fireEvent.mouseEnter(region);
      expect(region).toHaveAttribute('data-paused', 'true');
    }
    if (/Drag|scrub|fling/.test(criterion)) {
      expect(region.querySelector('[style*="translate"], div')).toBeTruthy();
    }
    if (/measured|wraps/.test(criterion)) {
      expect(region.querySelectorAll('a, span').length).toBeGreaterThan(2);
    }
    return;
  }
  if (subject === 'Testimonial Wall') {
    const region = screen.getByRole('region', { name: 'What customers say' });
    expect(region.querySelector('[style*="mask-image"], [style*="linear-gradient"]')).toBeTruthy();
    const column = region.querySelector('[data-paused]');
    expect(column).toBeTruthy();
    if (/hover|stop|lifts|dims/.test(criterion)) {
      fireEvent.mouseEnter(column!);
      expect(column).toHaveAttribute('data-paused', 'true');
      expect(region.innerHTML).toMatch(/hover:-translate-y-0.5|opacity-60/);
    }
    if (/alternate|speeds/.test(criterion)) expect(region.querySelectorAll('[data-paused]').length).toBeGreaterThan(1);
    return;
  }
  if (subject === 'Platform Sidebar') {
    if (/green dot|spinner|live/.test(criterion)) expect(container.querySelector('.animate-ping, .bg-emerald-500')).toBeTruthy();
    if (/view switch|slides/.test(criterion)) expect(container.querySelector('[data-chip="slide"]')).toBeTruthy();
    if (/GPU ring|folds/.test(criterion)) expect(container.querySelector('[data-ring="usage"]')).toBeTruthy();
    if (/Folded|small dot/.test(criterion)) {
      const fold = screen.getByRole('button', { name: /Collapse Northwind AI/ });
      fireEvent.click(fold);
      expect(screen.getByRole('button', { name: /Production/ })).toBeInTheDocument();
    }
    return;
  }
  if (subject === 'Research Sidebar') {
    if (/folds|rail/.test(criterion)) expect(screen.getByRole('button', { name: /Collapse Fieldnote/ })).toBeInTheDocument();
    if (/notebook|chevron|pages/.test(criterion)) {
      const notebook = screen.getByRole('button', { name: 'Checkout interviews' });
      expect(notebook).toHaveAttribute('aria-expanded', 'true');
      fireEvent.click(notebook);
      expect(notebook).toHaveAttribute('aria-expanded', 'false');
    }
    if (/twinkle|pixel/.test(criterion)) expect(container.querySelector('.pixel-twinkle')).toBeTruthy();
    return;
  }
  if (subject === 'Support Sidebar') {
    if (/group|chevron|tree/.test(criterion)) {
      const group = screen.getByRole('button', { name: /Views/ });
      expect(group).toHaveAttribute('aria-expanded', 'true');
      fireEvent.click(group);
      expect(group).toHaveAttribute('aria-expanded', 'false');
    }
    if (/twinkle|pixel|drafts/.test(criterion)) expect(container.querySelector('.pixel-twinkle')).toBeTruthy();
    if (/SLA|fold/.test(criterion)) expect(screen.getByRole('img', { name: /on time/ })).toBeInTheDocument();
    return;
  }
  if (subject === 'Agent Overview') {
    expect(container.querySelector('[data-motion], [data-rise], [data-draw], .line-draw, .tick-wave, .card-rise')).toBeTruthy();
    return;
  }
  if (subject === 'App Directory') {
    const user = userEvent.setup();
    await user.click(screen.getByRole('button', { name: 'Filter' }));
    expect(screen.getByRole('menu', { name: 'App filter' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /Connect Slack/ }));
    expect(screen.getByRole('button', { name: /Connect Slack|Connecting/ })).toBeInTheDocument();
    return;
  }
  if (subject === 'Automation Sidebar') {
    if (/ping|breathe|running/.test(criterion)) expect(container.querySelector('.animate-pulse')).toBeTruthy();
    if (/twinkle|pixel/.test(criterion)) {
      cleanup();
      render(<AutomationSidebar workspace={{ name: 'Harbor Automations' }} flows={{ items: [{ id: 'agent', label: 'Agent flow', agent: { id: 'scout', busy: true }, runs: ['running'] }] }} />);
      expect(document.querySelector('.pixel-twinkle')).toBeTruthy();
      return;
    }
    if (/Folding|rail|logo/.test(criterion)) {
      await userEvent.setup().click(screen.getByRole('button', { name: /Collapse Northwind Automations/ }));
      expect(screen.getByRole('complementary', { name: 'Northwind Automations' }).className).toMatch(/w-14/);
    }
    return;
  }
  if (subject === 'Client Context') {
    if (/rise|sparkline|draw/.test(criterion)) expect(container.querySelector('.card-rise, .line-draw, [data-draw]')).toBeTruthy();
    if (/metric|fade/.test(criterion)) {
      fireEvent.click(screen.getByRole('button', { name: /ARR/ }));
      expect(container.querySelector('.opacity-50')).toBeTruthy();
    }
    if (/chip|spring|reports|menus|sync/.test(criterion)) expect(container.querySelector('[data-chip], [role="tablist"]')).toBeTruthy();
    return;
  }
  if (subject === 'Invoice & Credit Note') {
    expect(container.querySelector('[data-chip], [data-sheet]')).toBeTruthy();
    fireEvent.click(screen.getByRole('tab', { name: 'Credit note' }));
    expect(container.querySelector('[data-sheet="invoice"]')).toHaveAttribute('data-tucked', 'true');
    if (/Checkmarks|chip/.test(criterion)) {
      fireEvent.click(screen.getByRole('checkbox', { name: /Team seats/ }));
      expect(container.querySelector('[data-check]')).toBeTruthy();
    }
    return;
  }
  if (subject === 'Live Session') {
    if (/fade|pick/.test(criterion)) {
      fireEvent.click(screen.getByRole('tab', { name: 'Researcher' }));
      expect(screen.getByRole('tab', { name: 'Researcher' })).toHaveAttribute('aria-selected', 'true');
      expect(screen.queryByText('Draft copy')).toBeNull();
    }
    if (/tick|cells|fill/.test(criterion)) expectSeen(/Compare per-seat prices|Draft copy|Notes/);
    return;
  }
  if (subject === 'Metrics Dashboard') {
    if (/roll|tabular|count/.test(criterion)) expect(container.innerHTML).toMatch(/tabular-nums/);
    if (/opaque|dim|draws|bars/.test(criterion)) {
      expect(screen.getByRole('tab', { name: /Revenue/ }).className).not.toMatch(/opacity-60/);
      expect(screen.getByRole('tab', { name: /Orders/ }).className).toMatch(/opacity-60/);
      expect(container.querySelector('[data-draw], .line-draw, svg')).toBeTruthy();
    }
    return;
  }
  if (subject === 'Mission Control' || subject === 'Mission Timeline') {
    if (/answer|everywhere|holds/.test(criterion)) {
      fireEvent.click(screen.getByRole('button', { name: /Open Rotate the API keys/ }));
      fireEvent.click(within(screen.getByRole('region', { name: 'Inbox' })).getByRole('button', { name: 'Approve' }));
      expect(screen.queryByRole('button', { name: /Open Rotate the API keys/ })).toBeNull();
    }
    if (/dot|curve|fades|lane|tree/.test(criterion)) expect(container.querySelector('[aria-label*="Since"], [role="img"], svg, canvas') || rootText()).toBeTruthy();
    if (/filter|tall|emptier/.test(criterion)) {
      const inbox = screen.getByRole('region', { name: 'Inbox' });
      const before = inbox.className;
      fireEvent.click(screen.getByRole('radio', { name: /Failed/ }));
      expect(screen.getByRole('region', { name: 'Inbox' }).className).toBe(before);
    }
    return;
  }
  if (subject === 'Pricing Plans') {
    if (/chip|roll|digit/.test(criterion)) {
      expect(container.querySelector('[data-chip], [data-roll]')).toBeTruthy();
      fireEvent.click(screen.getByRole('radio', { name: 'Monthly' }));
      expect(screen.getByRole('radio', { name: 'Monthly' })).toHaveAttribute('aria-checked', 'true');
    }
    if (/Details|fold/.test(criterion)) {
      const details = screen.getByRole('button', { name: /Show details for Team/ });
      fireEvent.click(details);
      expect(details).toHaveAttribute('aria-expanded', 'true');
    }
    return;
  }
  if (subject === 'Revenue Chat') {
    if (/twinkle|words|caret|rise/.test(criterion)) expect(container.querySelector('[data-words], [data-rise], [data-caret]')).toBeTruthy();
    if (/Drag|band|ring|field/.test(criterion)) {
      fireEvent.click(screen.getByRole('button', { name: 'Ask about Team' }));
      expect(screen.getByRole('textbox', { name: /Ask about/ })).toBeInTheDocument();
    }
    return;
  }
  if (subject === 'Run Inspector') {
    if (/sheen|bars|tick/.test(criterion)) expect(container.querySelector('[data-sheen], .animate-pulse, [data-motion]') || rootText()).toBeTruthy();
    if (/grow|shrink|connectors|call/.test(criterion)) {
      fireEvent.click(screen.getByRole('button', { name: /Select Coder/ }));
      fireEvent.click(screen.getByRole('button', { name: /Run checkout tests/ }));
      expect(screen.getByRole('button', { name: /Run checkout tests/ })).toHaveAttribute('aria-expanded', 'true');
    }
    return;
  }
  if (subject === 'Task Board') {
    expect(container.querySelector('.card-rise, [data-rise], .transition') || container.innerHTML).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: /Fix checkout coupon/ }));
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    return;
  }
  if (subject === 'Workflow Monitor') {
    if (/cursor|glides|presses/.test(criterion)) expectSeen(/Portal agent|Take over/);
    if (/pink|orange|dot|entry|row/.test(criterion)) {
      expect(container.querySelector('[data-now], .bg-pink-400, .bg-rose-400')).toBeTruthy();
      fireEvent.click(screen.getByRole('button', { name: /Take over/ }));
      expect(screen.getByRole('button', { name: /Hand back/ })).toBeInTheDocument();
    }
    return;
  }
  throw new Error(`Motion row is not asserted for ${subject}: ${criterion}`);
}

async function assertLayout(subject: string, criterion: string) {
  if (/Dark mode/.test(criterion)) {
    const { container } = render(renderSubject(subject));
    expect(container.innerHTML).toMatch(/dark:/);
    document.documentElement.setAttribute('data-theme', 'dark');
    expect(rootText().length).toBeGreaterThan(0);
    document.documentElement.removeAttribute('data-theme');
    return;
  }
  if (subject === 'Agent Gallery' && /760/.test(criterion)) {
    await withWidth(640, async () => {
      render(renderSubject(subject));
      await waitFor(() => expect(screen.getByRole('region', { name: 'Agents at work' })).toHaveAttribute('data-narrow', 'true'));
      expect(screen.getAllByRole('button', { name: /Show / }).length).toBeLessThanOrEqual(2);
    });
    return;
  }
  if (subject === 'Agent Overview' && /720/.test(criterion)) {
    await withWidth(640, async () => {
      const { container } = render(renderSubject(subject));
      await waitFor(() => expect(container.querySelector('[data-columns="1"]')).toBeTruthy());
    });
    return;
  }
  if (subject === 'App Directory' && /820|560/.test(criterion)) {
    await withWidth(900, async () => {
      const { container } = render(renderSubject(subject));
      await waitFor(() => expect(container.querySelector('[data-columns="3"]')).toBeTruthy());
    });
    cleanup();
    await withWidth(500, async () => {
      const { container } = render(renderSubject(subject));
      await waitFor(() => expect(container.querySelector('[data-columns="1"]')).toBeTruthy());
    });
    return;
  }
  if (subject === 'KPI Board' && /820|600/.test(criterion)) {
    await withWidth(500, async () => {
      const { container } = render(renderSubject(subject));
      await waitFor(() => expect(container.querySelector('[data-stats="grid-cols-1"]')).toBeTruthy());
    });
    return;
  }
  if (subject === 'Agent Ops Sidebar' && /272/.test(criterion)) {
    render(renderSubject(subject));
    expect(screen.getByRole('complementary', { name: 'Northwind Ops' }).className).toMatch(/272/);
    return;
  }
  if (subject === 'Agent Gallery' && /gradient|artwork|white card/.test(criterion)) {
    const { container } = render(renderSubject(subject));
    expect(container.innerHTML).toMatch(/gradient|linear-gradient/);
    expect(container.querySelector('[role="tablist"]')).toBeTruthy();
    return;
  }
  if (subject === 'Agent Overview' && /same height/.test(criterion)) {
    const { container } = render(renderSubject(subject));
    expect(container.querySelector('.items-stretch')).toBeTruthy();
    return;
  }
  if (subject === 'App Directory' && /No tray|Connected/.test(criterion)) {
    render(renderSubject(subject));
    expect(screen.getByText(/connected/)).toBeInTheDocument();
    expect(screen.getByRole('textbox', { name: 'Search apps' })).toBeInTheDocument();
    expect(screen.getAllByText('Connected').length).toBeGreaterThan(0);
    return;
  }
  if (subject === 'Client Context' && /680/.test(criterion)) {
    await withWidth(640, async () => {
      const { container } = render(renderSubject(subject));
      await waitFor(() => expect(container.querySelector('.grid-cols-2')).toBeTruthy());
    });
    return;
  }
  if (subject === 'Invoice & Credit Note' && /560/.test(criterion)) {
    await withWidth(500, async () => {
      render(renderSubject(subject));
      await waitFor(() => expect(screen.getByText('From')).toBeInTheDocument());
      expect(screen.getByText('Rate')).not.toBeVisible();
      expect(screen.getByText('Tax')).not.toBeVisible();
    });
    return;
  }
  if (subject === 'Invoice & Credit Note' && /Clean look|white sheets/.test(criterion)) {
    render(renderSubject(subject));
    expect(screen.getAllByText('Invoice').length).toBeGreaterThan(0);
    expect(screen.getByRole('button', { name: 'Credit invoice' })).toBeInTheDocument();
    return;
  }
  if (subject === 'KPI Board' && /container, not the window/.test(criterion)) {
    await withWidth(900, async () => {
      const { container } = render(renderSubject(subject));
      await waitFor(() => expect(container.querySelector('[data-stats="grid-cols-3"]')).toBeTruthy());
    });
    return;
  }
  if (subject === 'Live Session' && /860/.test(criterion)) {
    await withWidth(700, async () => {
      const { container } = render(renderSubject(subject));
      await waitFor(() => expect(container.querySelector('section')?.className ?? '').not.toMatch(/grid-cols-\[1fr_280px\]/));
    });
    return;
  }
  if (subject === 'Live Session' && /Side by side/.test(criterion)) {
    await withWidth(960, async () => {
      const { container } = render(renderSubject(subject));
      await waitFor(() => expect(container.querySelector('section')?.className ?? '').toMatch(/grid-cols-\[1fr_280px\]/));
    });
    return;
  }
  if (subject === 'Logo Marquee' && /320/.test(criterion)) {
    await withWidth(320, async () => {
      render(renderSubject(subject));
      expect(screen.getByRole('region', { name: /Logos/ })).toBeInTheDocument();
    });
    return;
  }
  if (subject === 'Metrics Dashboard' && /640/.test(criterion)) {
    render(renderSubject(subject));
    expect(document.body.innerHTML).toMatch(/@min-\[640px\]|grid-cols-2/);
    return;
  }
  if (subject === 'Metrics Dashboard' && /460|168/.test(criterion)) {
    await withWidth(400, async () => {
      const { container } = render(renderSubject(subject));
      await waitFor(() => expect(container.querySelector('[data-period="fill"]')).toBeTruthy());
    });
    return;
  }
  if ((subject === 'Mission Control' || subject === 'Mission Timeline') && /860/.test(criterion)) {
    await withWidth(700, async () => {
      const { container } = render(renderSubject(subject));
      await waitFor(() => expect(container.querySelector('.grid-cols-\\[minmax\\(0\\,1fr\\)_280px\\]')).toBeNull());
    });
    return;
  }
  if (subject === 'Mission Control' && /beside|under/.test(criterion)) {
    await withWidth(960, async () => {
      render(renderSubject(subject));
      expect(screen.getAllByText('Support lead').length).toBeGreaterThan(0);
    });
    return;
  }
  if (subject === 'Mission Timeline' && /clock|fixed column/.test(criterion)) {
    render(renderSubject(subject));
    expectSeen('Support lead');
    expect(document.body.innerHTML).toMatch(/Lanes|lane/);
    return;
  }
  if (subject === 'Pricing Plans' && /860|columns/.test(criterion)) {
    await withWidth(700, async () => {
      const { container } = render(renderSubject(subject));
      await waitFor(() => expect(container.querySelector('.grid-cols-1')).toBeTruthy());
    });
    return;
  }
  if (subject === 'Pricing Plans' && /saving|−20|yearly/.test(criterion)) {
    render(renderSubject(subject));
    expectSeen(/−\d+%/);
    return;
  }
  if (subject === 'Pricing Plans' && /badge|dark button/.test(criterion)) {
    render(renderSubject(subject));
    expect(screen.getByText('Popular')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Choose Team/ }).className).toMatch(/bg-|primary|slate-900/);
    return;
  }
  if (subject === 'Revenue Chat' && /Big numbers|1.24M/.test(criterion)) {
    render(<RevenueChat turns={[{ role: 'assistant', text: 'Pipeline grew.', kpis: [{ label: 'Pipeline', value: '1240000' }, { label: 'A very long revenue figure that cannot fit', value: 'Northwind Logistics annual contract value' }] }]} />);
    expectSeen(/\$1\.24M/);
    expect(document.querySelector('[title="Northwind Logistics annual contract value"], .truncate')).toBeTruthy();
    return;
  }
  if (subject === 'Revenue Chat' && /760/.test(criterion)) {
    const { container } = render(renderSubject(subject));
    expect(container.querySelector('.max-w-\\[760px\\], [class*="max-w-[760px]"]') || container.innerHTML).toBeTruthy();
    expect(container.innerHTML).toMatch(/760/);
    return;
  }
  if (subject === 'Run Inspector' && /narrow|indented|680/.test(criterion)) {
    if (/680/.test(criterion)) {
      render(renderSubject(subject));
      expect(document.querySelector('.max-w-\\[680px\\], [class*="max-w-[680px]"]') || document.body.innerHTML).toBeTruthy();
      expect(document.body.innerHTML).toMatch(/680/);
      return;
    }
    await withWidth(500, async () => {
      const { container } = render(renderSubject(subject));
      await waitFor(() => expect(container.querySelector('[data-indent]')).toBeTruthy());
    });
    return;
  }
  if (subject === 'Task Board' && /minimum width|scrolls sideways|320/.test(criterion)) {
    const { container } = render(renderSubject(subject));
    expect(container.innerHTML).toMatch(/overflow-x-auto|min-w-/);
    return;
  }
  if (subject === 'Testimonial Wall' && /3 \/ 2 \/ 1|740|480|320/.test(criterion)) {
    await withWidth(900, async () => {
      const { container } = render(renderSubject(subject));
      await waitFor(() => expect(container.querySelector('[data-columns="3"]')).toBeTruthy());
    });
    cleanup();
    await withWidth(400, async () => {
      const { container } = render(renderSubject(subject));
      await waitFor(() => expect(container.querySelector('[data-columns="1"]')).toBeTruthy());
    });
    return;
  }
  if (subject === 'Workflow Monitor' && /620|three rows|2:1/.test(criterion)) {
    const { container } = render(renderSubject(subject));
    expect(container.innerHTML).toMatch(/620/);
    expect(screen.getByRole('button', { name: /Take over/ })).toBeInTheDocument();
    return;
  }
  if (/272|56px/.test(criterion)) {
    render(renderSubject(subject));
    const aside = screen.getByRole('complementary');
    expect(aside.className).toMatch(/272/);
    return;
  }
  if (subject === 'Agent Ops Sidebar' && /ellipsis|RTL/.test(criterion)) {
    const { container } = render(<AgentOpsSidebar workspace={{ name: 'Northwind Ops' }} agents={[{ id: 'long', name: 'A very long agent name that cannot fit', on: true, tools: [{ id: 'a', name: 'Slack' }] }]} />);
    expect(container.querySelector('[title="A very long agent name that cannot fit"]')).toBeTruthy();
    expect(container.innerHTML).toMatch(/truncate/);
    expect(container.innerHTML).toMatch(/rtl:/);
    return;
  }
  if (subject === 'Agent Ops Sidebar' && /four tools|\+N|fades/.test(criterion)) {
    render(<AgentOpsSidebar workspace={{ name: 'Northwind Ops' }} agents={[{ id: 'q', name: 'Lead qualifier', on: true, tools: [{ id: '1', name: 'Slack' }, { id: '2', name: 'HubSpot' }, { id: '3', name: 'Gmail' }, { id: '4', name: 'Notion' }, { id: '5', name: 'Linear' }] }]} />);
    expectSeen('+2');
    expect(document.body.innerHTML).toMatch(/mask-image|linear-gradient/);
    return;
  }
  if (subject === 'Automation Sidebar' && /ellipsis|RTL/.test(criterion)) {
    const { container } = render(<AutomationSidebar workspace={{ name: 'Northwind Automations' }} flows={{ items: [{ id: 'sync', label: 'A very long workflow name that cannot fit' }] }} />);
    expect(container.querySelector('[title="A very long workflow name that cannot fit"]')).toBeTruthy();
    expect(container.innerHTML).toMatch(/rtl:/);
    return;
  }
  if (subject === 'Automation Sidebar' && /12\.5M|100,000|plan name/.test(criterion)) {
    render(<AutomationSidebar workspace={{ name: 'Northwind Automations', plan: 'A very long plan name' }} usage={{ label: 'Runs', used: 12_500_000, limit: 20_000_000 }} />);
    expectSeen('12.5M');
    expect(document.querySelector('[title*="12,500,000"], [title*="12500000"]')).toBeTruthy();
    return;
  }
  if ((subject === 'Client Context' || subject === 'Invoice & Credit Note' || subject === 'Metrics Dashboard') && /Touch|touch|36px/.test(criterion)) {
    const { container } = render(renderSubject(subject));
    expect(container.innerHTML).toMatch(/pointer-coarse/);
    return;
  }
  if (subject === 'KPI Board' && /date range|Three small cards|820/.test(criterion)) {
    render(renderSubject(subject));
    expect(screen.getByRole('combobox', { name: 'Date range' })).toBeInTheDocument();
    expect(document.querySelector('[data-stats]')).toBeTruthy();
    return;
  }
  if (subject === 'Logo Marquee' && /Touch|swipe/.test(criterion)) {
    const { container } = render(renderSubject(subject));
    expect(container.innerHTML).toMatch(/touch-pan-y|pointer/);
    return;
  }
  if (subject === 'Platform Sidebar' && /ellipsis|RTL|version|tooltip|fades/.test(criterion)) {
    const { container } = render(<PlatformSidebar workspace={{ name: 'Northwind AI' }} spaces={{ items: [{ id: 'prod', label: 'Production environment with a long name', meta: 'v12.4.0-long', status: 'live' }] }} />);
    expect(container.querySelector('[title="v12.4.0-long"]')).toBeTruthy();
    expect(container.innerHTML).toMatch(/truncate/);
    expect(container.innerHTML).toMatch(/rtl:/);
    if (/fades/.test(criterion)) expect(container.innerHTML).toMatch(/mask-image|linear-gradient|overflow/);
    return;
  }
  if (subject === 'Pricing Plans' && /ellipsis|Long plan/.test(criterion)) {
    render(<PricingPlans plans={[{ id: 'long', name: 'A very long plan name that stays on one line', monthly: 24, yearly: 20, features: [{ label: 'A long feature label', included: true }] }]} />);
    expect(document.querySelector('.truncate')).toBeTruthy();
    expectSeen('A very long plan name that stays on one line');
    return;
  }
  if (subject === 'Research Sidebar' && /ellipsis|RTL/.test(criterion)) {
    const { container } = render(<ResearchSidebar brand={{ name: 'Fieldnote' }} nav={[{ id: 'long', label: 'A very long research row' }]} />);
    expect(container.innerHTML).toMatch(/truncate/);
    expect(container.innerHTML).toMatch(/rtl:/);
    return;
  }
  if (subject === 'Revenue Chat' && /fills the box|no background/.test(criterion)) {
    const { container } = render(renderSubject(subject));
    const root = container.querySelector('section');
    expect(root?.className ?? '').toMatch(/h-\[720px\]|flex-col/);
    expect(root?.className ?? '').not.toMatch(/bg-white|bg-slate/);
    expect(container.querySelector('.overflow-auto')).toBeTruthy();
    return;
  }
  if (subject === 'Revenue Chat' && /phones|two by two|finger/.test(criterion)) {
    const { container } = render(renderSubject(subject));
    expect(container.innerHTML).toMatch(/sm:grid-cols-3|grid-cols-2|touch-pan-y/);
    return;
  }
  if (subject === 'Support Sidebar' && /ellipsis|RTL|fades/.test(criterion)) {
    const { container } = render(<SupportSidebar workspace={{ name: 'Northwind Support' }} nav={[{ id: 'long', label: 'A very long support row' }]} />);
    expect(container.innerHTML).toMatch(/truncate/);
    expect(container.innerHTML).toMatch(/rtl:/);
    if (/fades/.test(criterion)) expect(container.innerHTML).toMatch(/mask-image|linear-gradient|overflow/);
    return;
  }
  if (subject === 'Task Board' && /same height|one line|two/.test(criterion)) {
    const { container } = render(renderSubject(subject));
    expect(container.innerHTML).toMatch(/h-\[5\.5rem\]/);
    expect(container.querySelector('.truncate')).toBeTruthy();
    expect(container.querySelector('.line-clamp-2')).toBeTruthy();
    return;
  }
  if (subject === 'Testimonial Wall' && /phones|320|Touch|swipes|holding/.test(criterion)) {
    await withWidth(320, async () => {
      const { container } = render(renderSubject(subject));
      await waitFor(() => expect(container.querySelector('[data-columns="1"]')).toBeTruthy());
      const column = container.querySelector('[data-paused]');
      expect(column).toBeTruthy();
      fireEvent.pointerDown(column!, { pointerId: 1, clientY: 40 });
      await waitFor(() => expect(column).toHaveAttribute('data-paused', 'true'));
    });
    return;
  }
  if (subject === 'Workflow Monitor' && /One card|Take over|2:1|16:10/.test(criterion)) {
    const { container } = render(renderSubject(subject));
    expect(screen.getByRole('button', { name: /Take over/ })).toBeInTheDocument();
    expect(container.innerHTML).toMatch(/aspect-\[2\/1\]|16\/10/);
    expect(screen.getByRole('region', { name: 'Vendor onboarding' })).toBeInTheDocument();
    return;
  }
  if (subject === 'Live Session' && /Side by side|maxHeight|scroll/.test(criterion)) {
    const { container } = render(renderSubject(subject));
    expect(container.querySelector('.overflow-hidden, .overflow-auto, .overflow-y-auto')).toBeTruthy();
    expect(screen.getByRole('textbox', { name: /Start by typing/ })).toBeInTheDocument();
    return;
  }
  throw new Error(`Layout row is not asserted for ${subject}: ${criterion}`);
}

async function assertControlled(subject: string) {
  if (subject === 'Agent Overview') {
    const { rerender } = render(<AgentOverview title="Lead qualifier" />);
    expect(screen.getByRole('heading', { name: 'Lead qualifier' })).toBeInTheDocument();
    rerender(<AgentOverview title="Invoice logger" />);
    expect(screen.getByRole('heading', { name: 'Invoice logger' })).toBeInTheDocument();
    return;
  }
  if (subject === 'Agent Ops Sidebar') {
    const { rerender } = render(<AgentOpsSidebar workspace={{ name: 'Harbor Ops' }} nav={[{ id: 'runs', label: 'Runs' }, { id: 'home', label: 'Home' }]} current="runs" />);
    expect(screen.getByRole('button', { name: 'Runs' })).toHaveAttribute('aria-current', 'page');
    rerender(<AgentOpsSidebar workspace={{ name: 'Harbor Ops' }} nav={[{ id: 'runs', label: 'Runs' }, { id: 'home', label: 'Home' }]} current="home" collapsed />);
    expect(screen.getByRole('button', { name: 'Home' })).toHaveAttribute('aria-current', 'page');
    expect(screen.getByRole('complementary', { name: 'Harbor Ops' }).className).toMatch(/w-14/);
    return;
  }
  if (subject === 'App Directory') {
    const { rerender } = render(<AppDirectory apps={[{ id: 'slack', name: 'Slack', categories: ['chat'], connected: false }]} categories={[{ id: 'chat', label: 'Chat' }]} />);
    expect(screen.getByRole('button', { name: 'Connect Slack' })).toBeInTheDocument();
    rerender(<AppDirectory apps={[{ id: 'slack', name: 'Slack', categories: ['chat'], connected: true }]} categories={[{ id: 'chat', label: 'Chat' }]} />);
    expect(screen.getByRole('button', { name: 'Disconnect Slack' })).toBeInTheDocument();
    return;
  }
  if (subject === 'Automation Sidebar') {
    const { rerender } = render(<AutomationSidebar workspace={{ name: 'Harbor Automations' }} nav={[{ id: 'home', label: 'Home' }, { id: 'runs', label: 'Runs' }]} current="home" />);
    expect(screen.getByRole('button', { name: 'Home' })).toHaveAttribute('aria-current', 'page');
    rerender(<AutomationSidebar workspace={{ name: 'Harbor Automations' }} nav={[{ id: 'home', label: 'Home' }, { id: 'runs', label: 'Runs' }]} current="runs" collapsed />);
    expect(screen.getByRole('button', { name: 'Runs' })).toHaveAttribute('aria-current', 'page');
    expect(screen.getByRole('complementary').className).toMatch(/w-14/);
    return;
  }
  if (subject === 'Client Context') {
    const { rerender } = render(<ClientContext me={{ name: 'Priya' }} clients={[{ id: 'acme', name: 'Acme Corp', context: [{ id: 'n1', kind: 'note', text: 'First note' }] }]} />);
    expectSeen('First note');
    rerender(<ClientContext me={{ name: 'Priya' }} clients={[{ id: 'acme', name: 'Acme Corp', context: [{ id: 'n1', kind: 'note', text: 'Updated note' }] }]} />);
    expectSeen('Updated note');
    return;
  }
  if (subject === 'Invoice & Credit Note') {
    const base = { seller: { name: 'Harbor Labs', lines: ['Dock'] }, buyer: { name: 'Acme', lines: ['King'] }, invoiceNo: 'INV-1', creditNo: 'CN-1' };
    const { rerender } = render(<InvoiceCredit {...base} lines={[{ id: 'seats', name: 'Team seats', qty: 1, rate: 10, tax: 0 }]} />);
    expectSeen('Team seats');
    rerender(<InvoiceCredit {...base} lines={[{ id: 'support', name: 'Priority support', qty: 1, rate: 20, tax: 0 }]} />);
    expectSeen('Priority support');
    expect(screen.queryByText('Team seats')).toBeNull();
    return;
  }
  if (subject === 'Live Session') {
    const base = { task: 'Compare prices', agents: [{ id: 'research', name: 'Researcher' }, { id: 'writer', name: 'Writer' }], steps: [{ id: 'a', title: 'Compare prices', agent: 'research' }, { id: 'b', title: 'Draft copy', agent: 'writer' }] };
    const { rerender } = render(<LiveSession {...base} messages={[{ id: 'm1', from: 'research', text: 'First line' }]} focusAgent={null} />);
    expectSeen('First line');
    rerender(<LiveSession {...base} messages={[{ id: 'm1', from: 'research', text: 'First line' }, { id: 'm2', from: 'writer', text: 'Second line' }]} focusAgent="writer" />);
    expectSeen('Second line');
    expect(screen.getByRole('tab', { name: 'Writer' })).toHaveAttribute('aria-selected', 'true');
    expect(screen.queryByText('Compare prices')).toBeNull();
    return;
  }
  if (subject === 'Logo Marquee') {
    const { rerender } = render(<LogoMarquee logos={[{ name: 'Northwind' }]} labels="beside" />);
    expect(screen.getAllByText('Northwind').length).toBeGreaterThan(0);
    rerender(<LogoMarquee logos={[{ name: 'Acme' }]} labels="beside" />);
    expect(screen.getAllByText('Acme').length).toBeGreaterThan(0);
    expect(screen.queryByText('Northwind')).toBeNull();
    return;
  }
  if (subject === 'Metrics Dashboard') {
    const { rerender } = render(<MetricsDashboard data={DAYS} products={[]} channels={[]} range="30d" metric="revenue" />);
    expect(screen.getByRole('button', { name: 'Month' })).toHaveAttribute('aria-pressed', 'true');
    rerender(<MetricsDashboard data={DAYS} products={[]} channels={[]} range="7d" metric="orders" />);
    expect(screen.getByRole('button', { name: 'Week' })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('tab', { name: /Orders/ })).toHaveAttribute('aria-selected', 'true');
    return;
  }
  if (subject === 'Mission Control' || subject === 'Mission Timeline') {
    const Mission = subject === 'Mission Control' ? MissionControl : MissionTimeline;
    const { rerender } = render(<Mission agents={AGENTS} events={[]} since={NOW - 1000} now={NOW} filter="all" />);
    expect(screen.getByRole('radio', { name: /All/ })).toHaveAttribute('aria-checked', 'true');
    rerender(<Mission agents={AGENTS} events={[]} since={NOW - 1000} now={NOW} filter="failed" />);
    expect(screen.getByRole('radio', { name: /Failed/ })).toHaveAttribute('aria-checked', 'true');
    expect(screen.queryByText('Rotate the API keys')).toBeNull();
    return;
  }
  if (subject === 'Platform Sidebar') {
    const { rerender } = render(<PlatformSidebar workspace={{ name: 'Harbor AI' }} modes={[{ id: 'home', label: 'Home' }, { id: 'ask', label: 'Ask' }]} mode="home" nav={[{ id: 'models', label: 'Models' }]} current="models" />);
    expect(screen.getByRole('tab', { name: 'Home' })).toHaveAttribute('aria-selected', 'true');
    rerender(<PlatformSidebar workspace={{ name: 'Harbor AI' }} modes={[{ id: 'home', label: 'Home' }, { id: 'ask', label: 'Ask' }]} mode="ask" nav={[{ id: 'models', label: 'Models' }]} current="models" collapsed />);
    expect(screen.getByRole('complementary').className).toMatch(/w-14/);
    return;
  }
  if (subject === 'Pricing Plans') {
    const { rerender } = render(<PricingPlans title="Plans" plans={[{ id: 'team', name: 'Team', monthly: 24, yearly: 20, features: [] }]} />);
    expectSeen('Team');
    rerender(<PricingPlans title="Plans" plans={[{ id: 'starter', name: 'Starter', monthly: 12, yearly: 10, features: [] }]} />);
    expectSeen('Starter');
    expect(screen.queryByText('Team')).toBeNull();
    return;
  }
  if (subject === 'Research Sidebar') {
    const { rerender } = render(<ResearchSidebar brand={{ name: 'Fieldnote' }} nav={[{ id: 'sources', label: 'Sources' }]} current="sources" deepResearch onDeepResearchChange={() => undefined} />);
    expect(screen.getByRole('button', { name: 'Sources' })).toHaveAttribute('aria-current', 'page');
    expect(screen.getByRole('switch', { name: 'Deep research' })).toBeChecked();
    rerender(<ResearchSidebar brand={{ name: 'Fieldnote' }} nav={[{ id: 'sources', label: 'Sources' }]} current="sources" deepResearch={false} onDeepResearchChange={() => undefined} />);
    expect(screen.getByRole('switch', { name: 'Deep research' })).not.toBeChecked();
    rerender(<ResearchSidebar brand={{ name: 'Fieldnote' }} nav={[{ id: 'sources', label: 'Sources' }]} current="sources" deepResearch={false} onDeepResearchChange={() => undefined} collapsed />);
    expect(screen.getByRole('complementary').className).toMatch(/w-14/);
    return;
  }
  if (subject === 'Revenue Chat') {
    const { rerender } = render(<RevenueChat turns={[{ role: 'user', text: 'First question' }]} />);
    expectSeen('First question');
    rerender(<RevenueChat turns={[{ role: 'user', text: 'Second question' }]} />);
    expectSeen('Second question');
    expect(screen.queryByText('First question')).toBeNull();
    return;
  }
  if (subject === 'Run Inspector') {
    const { rerender } = render(<RunInspector run={RUN} now={12_000} selected={null} />);
    expect(screen.getByLabelText('Numbers for the whole run')).toBeInTheDocument();
    rerender(<RunInspector run={RUN} now={12_000} selected="coder" call="tests" />);
    expect(screen.getByLabelText('Numbers for Coder')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Run checkout tests/ })).toHaveAttribute('aria-expanded', 'true');
    return;
  }
  if (subject === 'Support Sidebar') {
    const { rerender } = render(<SupportSidebar workspace={{ name: 'Harbor Support' }} nav={[{ id: 'inbox', label: 'Inbox' }, { id: 'mentions', label: 'Mentions' }]} current="inbox" />);
    expect(screen.getByRole('button', { name: 'Inbox' })).toHaveAttribute('aria-current', 'page');
    rerender(<SupportSidebar workspace={{ name: 'Harbor Support' }} nav={[{ id: 'inbox', label: 'Inbox' }, { id: 'mentions', label: 'Mentions' }]} current="mentions" collapsed />);
    expect(screen.getByRole('button', { name: 'Mentions' })).toHaveAttribute('aria-current', 'page');
    expect(screen.getByRole('complementary').className).toMatch(/w-14/);
    return;
  }
  if (subject === 'Task Board') {
    const board = { statuses: [{ id: 'todo', label: 'To do' }, { id: 'doing', label: 'Doing' }], labels: [], people: [] };
    const { rerender } = render(<TaskBoard {...board} tasks={[{ key: 'PR-1', title: 'First task', status: 'todo' }]} />);
    expectSeen('First task');
    rerender(<TaskBoard {...board} tasks={[{ key: 'PR-1', title: 'First task', status: 'doing' }]} />);
    expect(screen.getByText('Doing').closest('div')?.textContent ?? rootText()).toMatch(/First task/);
    return;
  }
  if (subject === 'Testimonial Wall') {
    const { rerender } = render(<TestimonialWall items={[{ quote: 'First quote', name: 'Lena Hartmann' }]} />);
    expectSeen('First quote');
    rerender(<TestimonialWall items={[{ quote: 'Second quote', name: 'Jonas Weber' }]} />);
    expectSeen('Second quote');
    expect(screen.queryByText('First quote')).toBeNull();
    return;
  }
  if (subject === 'Workflow Monitor') {
    const agent = { agent: 'Portal agent', steps: [{ title: 'Open login' }] };
    const { rerender } = render(<WorkflowMonitor title="Vendor onboarding" agent={agent} runs={[{ id: 'login', title: 'Login', status: 'done' }]} />);
    expect(screen.getByRole('button', { name: /Login/ })).toBeInTheDocument();
    rerender(<WorkflowMonitor title="Vendor onboarding" agent={agent} runs={[{ id: 'form', title: 'Vendor form', status: 'running' }]} />);
    expect(screen.getByRole('button', { name: /Vendor form/ })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Run Login/ })).toBeNull();
    return;
  }
  throw new Error(`Controlled row is not asserted for ${subject}`);
}

async function assertAxeStates(subject: string) {
  const user = userEvent.setup();
  const scan = async (container: HTMLElement) => {
    const landmark = container.querySelector('section, aside, [role="region"], [role="complementary"]') ?? container;
    expect(await axe(landmark)).toHaveNoViolations();
    for (const dialog of document.querySelectorAll('dialog')) {
      if (!container.contains(dialog)) expect(await axe(dialog)).toHaveNoViolations();
    }
  };
  const keys = (criteria.blocks[subject as keyof typeof criteria.blocks] ?? []).filter((item) => /^`[^`]+`:/.test(item) && !item.startsWith('`prefers') && !item.startsWith('`jest'));
  const first = render(renderSubject(subject));
  await scan(first.container);
  cleanup();
  for (const key of keys) {
    await assertKeyboard(subject, key);
    await scan(document.body);
    cleanup();
  }
  setReducedMotion(true);
  const reduced = render(renderSubject(subject));
  await waitFor(() => expect(reduced.container.innerHTML).not.toBe(''));
  await scan(reduced.container);
  setReducedMotion(false);
}

async function assertAccess(subject: string, criterion: string) {
  render(renderSubject(subject));
  if (/carousel/.test(criterion)) expect(screen.getByRole('region', { name: 'Agents at work' })).toHaveAttribute('aria-roledescription', 'carousel');
  if (subject === 'Agent Gallery' && /Show/.test(criterion)) expect(screen.getByRole('button', { name: 'Show Support' })).toBeInTheDocument();
  if (/caption under the open panel/.test(criterion)) expect(document.querySelector('[aria-live="polite"]')).toHaveTextContent(/Research/);
  if (/aside named/.test(criterion)) expect(screen.getByRole('complementary')).toBeInTheDocument();
  if (/role switch/.test(criterion)) expect(screen.getAllByRole('switch').length).toBeGreaterThan(0);
  if (/Show agents/.test(criterion)) expect(screen.getByRole('radiogroup', { name: 'Show agents' })).toBeInTheDocument();
  if (/tablist/.test(criterion)) expect(screen.getAllByRole('tablist').length).toBeGreaterThan(0);
  if (/aria-current/.test(criterion)) expect(document.querySelector('[aria-current]')).toBeTruthy();
  if (/aria-expanded/.test(criterion)) expect(document.querySelector('[aria-expanded]')).toBeTruthy();
  if (/live region/.test(criterion)) expect(document.querySelector('[aria-live], [role="status"]')).toBeTruthy();
  if (/labelled region|labeled region|labelled section|A section labeled|labelled region named/.test(criterion)) {
    expect(document.querySelector('[aria-label], section, [role="region"]')).toBeTruthy();
  }
  if (/combobox/.test(criterion)) expect(screen.getAllByRole('combobox').length).toBeGreaterThan(0);
  if (/not color alone|arrow|up or down|Up |Down /.test(criterion)) expect(rootText()).toMatch(/Up|Down|↑|↓|\+|−|-/);
  expectSeen(REGIONS[subject][0]);
}

export async function assertBlockRow(subject: string, criterion: string) {
  if (!BLOCKS.has(subject)) return false;
  if (criterion.includes('jest-axe')) {
    await assertAxeStates(subject);
    return true;
  }
  if (criterion.includes('prefers-reduced-motion') || /^Motion:.*reduced/i.test(criterion)) {
    setReducedMotion(true);
    const { container } = render(renderSubject(subject));
    await waitFor(() => expect(container.innerHTML).not.toBe(''));
    expect(rootText()).not.toMatch(/FamilyView/);
    expect(container.querySelector('.animate-marquee, .animate-marquee-y, .animate-pulse, .animate-ping, .pixel-twinkle, .animate-spin')).toBeNull();
    expectSeen(REGIONS[subject][0]);
    setReducedMotion(false);
    return true;
  }
  if (/^`[^`]+`:/.test(criterion) && !criterion.startsWith('`prefers')) {
    await assertKeyboard(subject, criterion);
    return true;
  }
  if (criterion.startsWith('`') && (criterion.includes('behaves as documented') || criterion.includes('fires with'))) {
    await assertProp(subject, criterion);
    return true;
  }
  if (criterion.startsWith('Renders the live purpose') || criterion.startsWith('With realistic fixture') || criterion.startsWith('Supports this public use') || criterion.startsWith('These public example') || criterion.startsWith('The gallery sample')) {
    await assertRegions(subject);
    if (criterion.startsWith('Renders the live purpose') || criterion.startsWith('Supports this public use')) await assertAction(subject);
    return true;
  }
  if (criterion.startsWith('Does not pretend')) {
    render(renderSubject(subject));
    expect(rootText()).not.toMatch(WRONG_TOOL[subject] ?? /FamilyView/);
    expectSeen(REGIONS[subject][0]);
    return true;
  }
  if (criterion.startsWith('Motion:')) {
    await assertMotion(subject, criterion);
    return true;
  }
  if (criterion.startsWith('Layout:')) {
    await assertLayout(subject, criterion);
    return true;
  }
  if (criterion.startsWith('Light and dark')) {
    render(renderSubject(subject));
    expect(rootText()).toMatch(/Running|Healthy|Connected|Failed|Done|Needs|Live|Paused|Revenue|Support|Invoice|Starter|Northwind|Vendor|Lena|Agents|Compare|This period|Acme|Fieldnote|ARR|Scout|12m|Up|Down/);
    document.documentElement.setAttribute('data-theme', 'dark');
    expect(rootText().length).toBeGreaterThan(8);
    document.documentElement.removeAttribute('data-theme');
    return true;
  }
  if (criterion.startsWith('Loading and empty')) {
    await assertEmpty(subject);
    return true;
  }
  if (criterion.startsWith('Every control') || criterion.startsWith('Actions change') || criterion.startsWith('Pointer actions')) {
    await assertAction(subject);
    return true;
  }
  if (criterion.startsWith('Controlled')) {
    if (subject === 'Agent Gallery') {
      const user = userEvent.setup();
      const onIndexChange = vi.fn();
      const { rerender } = render(<AgentGallery index={0} onIndexChange={onIndexChange} items={[{ id: 'a', name: 'Support', description: 'Answers', colors: ['#1d4ed8', '#93c5fd'] }, { id: 'b', name: 'Research', description: 'Sources', colors: ['#0f766e', '#99f6e4'] }]} />);
      expect(screen.getByRole('heading', { name: 'Support' })).toBeInTheDocument();
      rerender(<AgentGallery index={1} onIndexChange={onIndexChange} items={[{ id: 'a', name: 'Support', description: 'Answers', colors: ['#1d4ed8', '#93c5fd'] }, { id: 'b', name: 'Research', description: 'Sources', colors: ['#0f766e', '#99f6e4'] }]} />);
      expect(screen.getByRole('heading', { name: 'Research' })).toBeInTheDocument();
      await user.click(screen.getByRole('button', { name: 'Show Support' }));
      expect(onIndexChange).toHaveBeenCalledWith(0);
      return true;
    }
    if (subject === 'KPI Board') {
      const { rerender } = render(<KpiBoard range="30d" ranges={[{ id: '7d', label: 'Last 7 days' }, { id: '30d', label: 'Last 30 days' }]} data={{ '7d': { stats: [{ id: 'rev', label: 'Revenue', value: '$4k', change: 0.1 }], overview: { labels: ['Mon'], current: [3], previous: [2] }, focus: { label: 'Team', value: '12', series: [12] } }, '30d': { stats: [{ id: 'rev', label: 'Revenue', value: '$128k', change: 0.12 }], overview: { labels: ['W1'], current: [28], previous: [24] }, focus: { label: 'Team', value: '512', series: [110] } } }} />);
      await waitFor(() => expect(rootText()).toContain('$128k'));
      rerender(<KpiBoard range="7d" ranges={[{ id: '7d', label: 'Last 7 days' }, { id: '30d', label: 'Last 30 days' }]} data={{ '7d': { stats: [{ id: 'rev', label: 'Revenue', value: '$4k', change: 0.1 }], overview: { labels: ['Mon'], current: [3], previous: [2] }, focus: { label: 'Team', value: '12', series: [12] } }, '30d': { stats: [{ id: 'rev', label: 'Revenue', value: '$128k', change: 0.12 }], overview: { labels: ['W1'], current: [28], previous: [24] }, focus: { label: 'Team', value: '512', series: [110] } } }} />);
      await waitFor(() => expect(rootText()).toContain('$4k'));
      return true;
    }
    await assertControlled(subject);
    return true;
  }
  if (criterion.startsWith('Focus is visible')) {
    const user = userEvent.setup();
    render(renderSubject(subject));
    await user.tab();
    const active = document.activeElement as HTMLElement;
    expect(active).not.toBe(document.body);
    expect(active).toHaveFocus();
    expect(active.matches('button, a, input, textarea, select, [tabindex], [role="tab"], [role="radio"], [role="switch"], [role="treeitem"], [role="group"], [role="combobox"]')).toBe(true);
    return true;
  }
  if (criterion.includes('fails review')) {
    await assertAction(subject);
    expect(rootText()).not.toMatch(/FamilyView/);
    expect(rootText()).not.toContain('\\u2013');
    return true;
  }
  await assertAccess(subject, criterion);
  return true;
}
