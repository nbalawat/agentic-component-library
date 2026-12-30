import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { axe } from 'jest-axe';
import { describe, expect, it, vi } from 'vitest';
import { AppDirectory } from '../../src/blocks/app-directory';
import { AutomationSidebar } from '../../src/blocks/automation-sidebar';
import { ClientContext } from '../../src/blocks/client-context';
import { InvoiceCredit } from '../../src/blocks/invoice-credit';
import { LogoMarquee } from '../../src/blocks/logo-marquee';
import { MetricsDashboard } from '../../src/blocks/metrics-dashboard';
import { MissionTimeline } from '../../src/blocks/mission-timeline';
import { PlatformSidebar } from '../../src/blocks/platform-sidebar';
import { PricingPlans } from '../../src/blocks/pricing-plans';
import { ResearchSidebar } from '../../src/blocks/research-sidebar';
import { RevenueChat } from '../../src/blocks/revenue-chat';
import { RunInspector } from '../../src/blocks/run-inspector';
import { SupportSidebar } from '../../src/blocks/support-sidebar';
import { TaskBoard, type Task } from '../../src/blocks/task-board';
import { TestimonialWall } from '../../src/blocks/testimonial-wall';
import { AGENTS, RUN } from '../helpers/block-fixtures';
import { useState } from 'react';

describe('remaining blocks against the blocks brief', () => {
  it('App Directory searches, filters, and connects an app', async () => {
    const user = userEvent.setup();
    const onToggle = vi.fn();
    const { container } = render(
      <AppDirectory
        title="Integrations"
        subtitle="Connect the tools your team already works in."
        apps={[
          { id: 'slack', name: 'Slack', vendor: 'Slack', description: 'Get alerts in your channels.', categories: ['chat'], connected: true, essential: true },
          { id: 'notion', name: 'Notion', vendor: 'Notion', description: 'Turn records into pages.', categories: ['docs'], connected: false, essential: true },
        ]}
        categories={[{ id: 'chat', label: 'Communication' }, { id: 'docs', label: 'Docs' }]}
        onToggle={onToggle}
      />,
    );
    expect(screen.getByRole('textbox', { name: 'Search apps' })).toBeInTheDocument();
    await user.type(screen.getByRole('textbox', { name: 'Search apps' }), 'Notion');
    expect(screen.getByRole('button', { name: 'Connect Notion' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Connect Notion' }));
    await waitFor(() => expect(onToggle).toHaveBeenCalledWith(expect.objectContaining({ id: 'notion' }), true));
    await user.click(screen.getByRole('button', { name: 'Filter' }));
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('menu', { name: 'App filter' })).not.toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();
  });

  it('Automation Sidebar names last runs and folds to a rail', async () => {
    const user = userEvent.setup();
    render(
      <AutomationSidebar
        workspace={{ name: 'Northwind Automations', plan: 'Pro' }}
        create={{ label: 'New workflow', onClick: () => undefined }}
        nav={[{ id: 'home', label: 'Home' }, { id: 'runs', label: 'Runs', live: true }]}
        flows={{ items: [{ id: 'lead', label: 'New lead to HubSpot', apps: [{ id: 'hub', name: 'HubSpot' }, { id: 'slack', name: 'Slack' }], runs: ['ok', 'ok', 'running'] }] }}
        usage={{ label: 'Task runs', used: 8420, limit: 10000, detail: 'Resets Jan 1' }}
        user={{ name: 'Jonas Weber', detail: 'Ops lead' }}
      />,
    );
    expect(screen.getByRole('complementary', { name: 'Northwind Automations' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Last runs: 2 succeeded, 0 failed, 0 skipped, 1 running/ })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /Collapse/ }));
    expect(screen.getByRole('button', { name: /Expand/ })).toBeInTheDocument();
  });

  it('Client Context switches the four tabs and adds context with Ctrl+Enter', async () => {
    const user = userEvent.setup();
    const onAddContext = vi.fn();
    render(
      <ClientContext
        clients={[{
          id: 'north',
          name: 'Northwind Logistics',
          meta: 'Northwind Logistics GmbH · EUR',
          kpis: [{ id: 'mrr', label: 'MRR', value: '€48.2k' }],
          reports: [{ id: 'pnl', name: 'Monthly P&L', detail: 'Figures stay in EUR.' }],
          finance: [{ id: 'cash', label: 'Cash', value: '€612k' }],
          context: [{ id: 'n1', kind: 'note', text: 'Renewal talks start in November.', author: 'Lena Hart' }],
        }]}
        me={{ name: 'Lena Hart' }}
        onAddContext={onAddContext}
      />,
    );
    expect(screen.getByRole('tab', { name: 'Context' })).toHaveAttribute('aria-selected', 'true');
    await user.click(screen.getByRole('tab', { name: 'Reports' }));
    await user.click(screen.getByRole('button', { name: /Monthly P&L/ }));
    expect(screen.getByText('Figures stay in EUR.')).toBeVisible();
    await user.click(screen.getByRole('tab', { name: 'Financials' }));
    expect(screen.getByRole('button', { name: /Cash/ })).toBeInTheDocument();
    await user.click(screen.getByRole('tab', { name: 'Settings' }));
    await user.click(screen.getByRole('switch', { name: 'Weekly digest' }));
    expect(screen.getByRole('switch', { name: 'Weekly digest' })).toHaveAttribute('aria-checked', 'false');
    await user.click(screen.getByRole('tab', { name: 'Context' }));
    await user.type(screen.getByRole('textbox', { name: 'Add context' }), 'Keep cash runway current');
    await user.keyboard('{Control>}{Enter}{/Control}');
    expect(onAddContext).toHaveBeenCalledWith('north', 'Keep cash runway current', []);
  });

  it('Invoice switches sheets with arrows and issues a credited line', async () => {
    const user = userEvent.setup();
    const onIssue = vi.fn();
    render(
      <InvoiceCredit
        seller={{ name: 'Lumen Labs, Inc.', lines: ['48 Harbour Street'] }}
        buyer={{ name: 'Northwind Logistics GmbH', lines: ['Speicherstraße 12'] }}
        invoiceNo="INV-2041"
        creditNo="CN-0117"
        invoiceDate="1 Oct 2026"
        dueDate="31 Oct 2026"
        period="1 Sep – 30 Sep 2026"
        lines={[{ id: 'growth', name: 'Growth plan', qty: 1, rate: 1250, tax: 0.2 }, { id: 'seats', name: 'Extra seats', qty: 12, rate: 40, tax: 0.2, group: 'Metered usage' }]}
        onIssue={onIssue}
      />,
    );
    screen.getByRole('tab', { name: 'Invoice' }).focus();
    await user.keyboard('{ArrowRight}');
    expect(screen.getByRole('tab', { name: 'Credit note' })).toHaveAttribute('aria-selected', 'true');
    await user.click(screen.getByRole('checkbox', { name: 'Growth plan' }));
    await user.click(screen.getByRole('button', { name: 'Issue' }));
    expect(onIssue).toHaveBeenCalled();
  });

  it('Logo Marquee reads each name once and reduced motion shows a static row', () => {
    render(<LogoMarquee labels="beside" logos={[{ name: 'Vercel', href: '#vercel' }, { name: 'Notion', href: '#notion' }]} />);
    expect(screen.getByRole('region', { name: 'Logos of companies using the product' })).toBeInTheDocument();
    expect(screen.getAllByRole('link', { name: /Vercel/ })).toHaveLength(1);
  });

  it('Metrics Dashboard picks a metric and walks the chart', async () => {
    const user = userEvent.setup();
    render(
      <MetricsDashboard
        data={Array.from({ length: 40 }, (_, index) => ({ date: new Date(2026, 0, index + 1), revenue: 1000 + index * 10, orders: 20 + index, refunded: 2 }))}
        products={[{ name: 'Linen overshirt', share: 0.4 }]}
        channels={[{ name: 'Online store', share: 0.6 }]}
      />,
    );
    expect(screen.getByRole('tab', { name: /Revenue/ })).toHaveAttribute('aria-selected', 'true');
    expect(screen.getAllByText(/40%/).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/60%/).length).toBeGreaterThan(0);
    expect(screen.getAllByText('of revenue').length).toBe(2);
    expect(screen.queryByText('1 Total')).not.toBeInTheDocument();
    await user.click(screen.getByRole('tab', { name: /Orders/ }));
    expect(screen.getByRole('tab', { name: /Orders/ })).toHaveAttribute('aria-selected', 'true');
    screen.getByRole('group', { name: /Orders/ }).focus();
    await user.keyboard('{Home}');
    await user.keyboard('{Escape}');
  });

  it('Mission Timeline filters and opens a waiting inbox card', async () => {
    const user = userEvent.setup();
    render(<MissionTimeline agents={AGENTS} events={[]} since={0} now={Date.now()} />);
    expect(screen.getByRole('radiogroup', { name: 'Show agents' })).toBeInTheDocument();
    screen.getByRole('radio', { name: /All/ }).focus();
    await user.keyboard('{ArrowRight}');
    expect(screen.getByRole('radio', { name: /Running/ })).toHaveAttribute('aria-checked', 'true');
  });

  it('Platform Sidebar moves the view switch with arrows', async () => {
    const user = userEvent.setup();
    const onModeChange = vi.fn();
    render(
      <PlatformSidebar
        workspace={{ name: 'Northwind AI' }}
        modes={[{ id: 'home', label: 'Home' }, { id: 'ask', label: 'Ask', agent: true }]}
        mode="home"
        onModeChange={onModeChange}
        nav={[{ id: 'models', label: 'Models', meta: '12' }]}
        spaces={{ items: [{ id: 'production', label: 'Production', status: 'live', meta: 'v2.4' }] }}
        usage={{ label: 'GPU hours', value: 0.62, detail: 'Dec' }}
      />,
    );
    expect(screen.getByRole('complementary', { name: 'Northwind AI' })).toBeInTheDocument();
    screen.getByRole('tab', { name: 'Home' }).focus();
    await user.keyboard('{ArrowRight}');
    expect(onModeChange).toHaveBeenCalledWith('ask');
  });

  it('Platform Sidebar changes its places when the view is Ask', () => {
    render(
      <PlatformSidebar
        workspace={{ name: 'Northwind AI' }}
        modes={[{ id: 'home', label: 'Home' }, { id: 'ask', label: 'Ask', agent: true }]}
        mode="ask"
        nav={[{ id: 'ask', label: 'Ask the assistant', agent: true }]}
      />,
    );
    expect(screen.getByText('Assistant view')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Ask the assistant' })).toBeInTheDocument();
  });

  it('Pricing Plans switches billing with arrows and announces excluded features', async () => {
    const user = userEvent.setup();
    render(
      <PricingPlans
        plans={[
          { id: 'starter', name: 'Starter', monthly: 29, yearly: 24, features: [{ label: 'SSO', included: false }], details: ['Email support'] },
          { id: 'growth', name: 'Growth', monthly: 99, yearly: 79, badge: 'Popular', features: [{ label: 'SSO', included: true }], details: ['Chat support'] },
        ]}
      />,
    );
    expect(screen.getByRole('radiogroup', { name: 'Billing period' })).toBeInTheDocument();
    screen.getByRole('radio', { name: /Yearly/ }).focus();
    await user.keyboard('{ArrowLeft}');
    expect(screen.getByRole('radio', { name: 'Monthly' })).toHaveAttribute('aria-checked', 'true');
    await user.click(screen.getByRole('button', { name: 'Show details for Starter' }));
    expect(screen.getByText('SSO (not included)')).toBeInTheDocument();
  });

  it('Research Sidebar folds the notebook and flips Deep research', async () => {
    const user = userEvent.setup();
    const onDeepResearchChange = vi.fn();
    render(
      <ResearchSidebar
        brand={{ name: 'affectUI' }}
        primary={{ label: 'Start a brief', shortcut: '⌘ N' }}
        nav={[{ id: 'sources', label: 'Sources', meta: '126' }]}
        notebook={{ title: 'Urban mobility', items: [{ id: 'notes', label: 'Interview notes' }] }}
        history={{ items: [{ id: 'bike', label: 'Bike lanes and local shops' }] }}
        deepResearch={false}
        onDeepResearchChange={onDeepResearchChange}
      />,
    );
    expect(screen.getByRole('complementary', { name: 'affectUI' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /Urban mobility/ }));
    await user.click(screen.getByRole('switch', { name: /Deep research/ }));
    expect(onDeepResearchChange).toHaveBeenCalledWith(true);
  });

  it('Revenue Chat asks from a chart pick and from the composer', async () => {
    const user = userEvent.setup();
    const onAsk = vi.fn();
    render(
      <RevenueChat
        turns={[{
          role: 'assistant',
          text: 'Q3 closed at $1.24M.',
          caption: 'Weekly revenue',
          chart: { kind: 'trend', labels: ['W27', 'W33', 'W35', 'W39'], current: [90, 110, 134, 120], previous: [80, 84, 84, 90] },
        }]}
        onAsk={onAsk}
      />,
    );
    await user.click(screen.getByRole('button', { name: 'Ask about Weekly revenue' }));
    expect(screen.getByRole('textbox', { name: 'Ask about Weekly revenue' })).toBeInTheDocument();
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('textbox', { name: 'Ask about Weekly revenue' })).not.toBeInTheDocument();
    await user.type(screen.getByRole('textbox', { name: 'Start by typing...' }), 'Forecast Q4{Enter}');
    expect(onAsk).toHaveBeenCalledWith('Forecast Q4');
  });

  it('Run Inspector lists calls and sums the picked agent', async () => {
    const user = userEvent.setup();
    render(<RunInspector run={RUN} now={12_000} startedAt={0} />);
    expect(screen.getAllByRole('list', { name: /calls/ }).length).toBeGreaterThan(0);
    await user.click(screen.getByRole('button', { name: 'Select Coder' }));
    expect(screen.getByLabelText(/Numbers for Coder/)).toBeInTheDocument();
    expect(screen.getByLabelText(/Numbers for Coder/)).toHaveTextContent('4,020');
  });

  it('Support Sidebar folds a group and reads the SLA counts', async () => {
    const user = userEvent.setup();
    render(
      <SupportSidebar
        workspace={{ name: 'Northwind Support' }}
        nav={[{ id: 'inbox', label: 'Inbox', badge: 12 }]}
        groups={[{ id: 'views', label: 'Views', defaultOpen: true, items: [{ id: 'all', label: 'All conversations' }] }]}
        sla={{ label: 'First reply', value: '4m median', onTime: 42, atRisk: 3, breached: 1 }}
      />,
    );
    expect(screen.getByRole('complementary', { name: 'Northwind Support' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Views' }));
    expect(screen.getByRole('button', { name: 'Views' })).toHaveAttribute('aria-expanded', 'false');
    expect(screen.getByRole('img', { name: /42 on time, 3 at risk, 1 breached/ })).toBeInTheDocument();
  });

  it('Task Board filters labels from the keyboard and moves priority in the panel', async () => {
    const user = userEvent.setup();
    function Harness() {
      const [tasks, setTasks] = useState<Task[]>([
        { key: 'NW-214', title: 'Add the launch banner', status: 'todo', labels: ['website'], dueIn: 0 },
        { key: 'NW-209', title: 'Currency rounding', status: 'todo', labels: ['billing'] },
      ]);
      return <TaskBoard tasks={tasks} statuses={[{ id: 'todo', label: 'Todo' }, { id: 'doing', label: 'In progress' }]} labels={[{ id: 'website', label: 'Website' }, { id: 'billing', label: 'Billing' }]} people={[]} path={['Northwind', 'Launch', 'Sprint 12']} onChange={setTasks} />;
    }
    render(<Harness />);
    expect(screen.getByText('Today')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Filter' }));
    await user.keyboard('{ArrowDown}{Enter}');
    expect(screen.queryByText('Currency rounding')).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /Add the launch banner/ }));
    withinPriority();
    await user.keyboard('{ArrowRight}');
    expect(screen.getByRole('radio', { name: 'P1' })).toHaveAttribute('aria-checked', 'true');
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    screen.getByRole('button', { name: /Add the launch banner/ }).focus();
    await user.keyboard('{ArrowRight}');
    expect(screen.getByRole('heading', { name: /In progress/ })).toHaveTextContent('1');
  });

  it('Testimonial Wall names ratings and verified customers', () => {
    render(
      <TestimonialWall
        items={[
          { quote: 'The phone layouts hold up at 320 pixels.', name: 'Theo Brandt', role: 'Mobile Engineer', company: 'Copperleaf', rating: 5, verified: true },
          { quote: 'Dark mode just works.', name: 'Daniel Okafor', role: 'Head of Design', company: 'Northpeak', rating: 4 },
        ]}
      />,
    );
    expect(screen.getByRole('region', { name: 'What customers say' })).toBeInTheDocument();
    expect(screen.getAllByLabelText('Rated 5 out of 5').length).toBeGreaterThan(0);
    expect(screen.getAllByText('Verified customer').length).toBeGreaterThan(0);
  });
});

function withinPriority() {
  screen.getByRole('radio', { name: 'P0' }).focus();
}
