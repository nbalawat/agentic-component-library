import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { AgentGallery } from '../../src/blocks/agent-gallery';
import { AgentOpsSidebar } from '../../src/blocks/agent-ops-sidebar';
import { AppDirectory, type DirectoryApp } from '../../src/blocks/app-directory';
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
import { TaskBoard, type Task } from '../../src/blocks/task-board';
import { TestimonialWall } from '../../src/blocks/testimonial-wall';
import { WorkflowMonitor } from '../../src/blocks/workflow-monitor';
import { AgentOverview } from '../../src/blocks/agent-overview';
import { AGENTS, BLOCK_CASES, DAYS, RUN } from '../helpers/block-fixtures';
import { useState } from 'react';

describe('all 22 blocks render their labelled regions', () => {
  it('covers the frozen list', () => {
    expect(BLOCK_CASES).toHaveLength(22);
  });

  it.each(BLOCK_CASES)('$name mounts', ({ render: renderBlock }) => {
    const { container } = render(renderBlock());
    expect(container).not.toBeEmptyDOMElement();
  });
});

describe('Run Inspector keyboard and composed flow', () => {
  it('selects an agent with Enter and closes a call with Escape', async () => {
    const user = userEvent.setup();
    const onSelectedChange = vi.fn();
    const onCallChange = vi.fn();
    render(<RunInspector run={RUN} now={12_000} startedAt={0} onSelectedChange={onSelectedChange} onCallChange={onCallChange} />);
    screen.getByRole('button', { name: 'Select Coder' }).focus();
    await user.keyboard('{Enter}');
    expect(onSelectedChange).toHaveBeenCalledWith('coder');
    const call = screen.getByRole('button', { name: /Run checkout tests, .*, failed/ });
    call.focus();
    await user.keyboard('{Enter}');
    expect(onCallChange).toHaveBeenCalledWith('tests');
    await user.keyboard('{Escape}');
    expect(onCallChange).toHaveBeenCalledWith(null);
  });
});

describe('Mission Control and Mission Timeline', () => {
  it('moves the filter with arrows and opens an inbox card with Space', async () => {
    const user = userEvent.setup();
    const onFilterChange = vi.fn();
    const onApprove = vi.fn();
    render(<MissionControl agents={AGENTS} events={[]} since={0} now={NOW()} onFilterChange={onFilterChange} onApprove={onApprove} />);
    screen.getByRole('radio', { name: /All/ }).focus();
    await user.keyboard('{ArrowRight}');
    expect(onFilterChange).toHaveBeenCalledWith('running');
    await user.click(screen.getByRole('radio', { name: /Needs you/ }));
    screen.getByRole('button', { name: 'Open Rotate the API keys' }).focus();
    await user.keyboard(' ');
    await user.click(screen.getByRole('button', { name: 'Approve' }));
    expect(onApprove).toHaveBeenCalledWith(expect.objectContaining({ id: 'ops' }));
  });

  it('filters Mission Timeline and opens a failed inbox card', async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn();
    render(<MissionTimeline agents={AGENTS} events={[]} since={0} now={NOW()} onRetry={onRetry} />);
    screen.getByRole('radio', { name: /All/ }).focus();
    await user.keyboard('{ArrowRight}');
    expect(screen.getByRole('radio', { name: /Running/ })).toHaveAttribute('aria-checked', 'true');
    await user.click(screen.getByRole('radio', { name: /Needs you/ }));
    await user.click(screen.getByRole('button', { name: 'Open Refund $240 to Acme Corp' }));
    await user.click(screen.getByRole('button', { name: 'Retry' }));
    expect(onRetry).toHaveBeenCalledWith(expect.objectContaining({ id: 'billing' }));
  });
});

function NOW() {
  return 1_700_000_000_000;
}

describe('sidebars', () => {
  it('pauses an agent with Space, walks hours, and folds Agent Ops', async () => {
    const user = userEvent.setup();
    const onToggleAgent = vi.fn();
    render(
      <AgentOpsSidebar
        workspace={{ name: 'Northwind Ops' }}
        nav={[{ id: 'agents', label: 'Agents' }]}
        agents={[{ id: 'qualifier', name: 'Lead qualifier', on: true, runs: 12 }]}
        onToggleAgent={onToggleAgent}
        activity={{ hours: [1, 2, 3, 4], retries: [2] }}
        current="agents"
      />,
    );
    screen.getByRole('switch', { name: /Lead qualifier/ }).focus();
    await user.keyboard(' ');
    expect(onToggleAgent).toHaveBeenCalledWith('qualifier', false);
    screen.getByRole('img', { name: /runs in the last 24 hours/ }).focus();
    await user.keyboard('{ArrowLeft}');
    expect(screen.getByText(/Hour 3:/)).toBeInTheDocument();
    await user.keyboard('{Escape}');
    expect(screen.queryByText(/Hour 3:/)).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Collapse Northwind Ops' }));
    expect(screen.getByRole('button', { name: 'Expand Northwind Ops' })).toBeInTheDocument();
  });

  it('selects an Automation Sidebar row and folds the rail', async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();
    render(
      <AutomationSidebar
        workspace={{ name: 'Northwind Automations' }}
        nav={[{ id: 'home', label: 'Home' }, { id: 'runs', label: 'Runs', live: true }]}
        flows={{ items: [{ id: 'invoice-sync', label: 'Invoice sync', runs: ['ok', 'failed'] }] }}
        current="home"
        onSelect={onSelect}
      />,
    );
    await user.click(screen.getByRole('button', { name: 'Runs, running now' }));
    expect(onSelect).toHaveBeenCalledWith('runs');
    await user.click(screen.getByRole('button', { name: /Invoice sync/ }));
    expect(onSelect).toHaveBeenCalledWith('invoice-sync');
    await user.click(screen.getByRole('button', { name: 'Collapse Northwind Automations' }));
    expect(screen.getByRole('complementary', { name: 'Northwind Automations' })).toHaveClass('w-14');
  });

  it('switches Platform Sidebar views with arrows', async () => {
    const user = userEvent.setup();
    const onModeChange = vi.fn();
    render(
      <PlatformSidebar
        workspace={{ name: 'Northwind AI' }}
        modes={[{ id: 'home', label: 'Home' }, { id: 'ask', label: 'Ask' }]}
        mode="home"
        onModeChange={onModeChange}
        nav={[{ id: 'models', label: 'Models' }]}
        spaces={{ items: [{ id: 'production', label: 'Production', status: 'live' }] }}
        current="models"
      />,
    );
    screen.getByRole('tab', { name: /Home/ }).focus();
    await user.keyboard('{ArrowRight}');
    expect(onModeChange).toHaveBeenCalledWith('ask');
    expect(screen.getByRole('button', { name: /Production, live/ })).toBeInTheDocument();
  });

  it('folds the Research notebook and toggles deep research', async () => {
    const user = userEvent.setup();
    const onDeepResearchChange = vi.fn();
    const onSelect = vi.fn();
    render(
      <ResearchSidebar
        brand={{ name: 'Fieldnote' }}
        notebook={{ title: 'Checkout interviews', items: [{ id: 'notes', label: 'Interview notes' }] }}
        deepResearch
        onDeepResearchChange={onDeepResearchChange}
        current="notes"
        onSelect={onSelect}
      />,
    );
    await user.click(screen.getByRole('button', { name: 'Checkout interviews' }));
    expect(screen.getByRole('button', { name: 'Checkout interviews' })).toHaveAttribute('aria-expanded', 'false');
    await user.click(screen.getByRole('switch', { name: 'Deep research' }));
    expect(onDeepResearchChange).toHaveBeenCalledWith(false);
  });

  it('folds a Support group and skips it when shut', async () => {
    const user = userEvent.setup();
    render(
      <SupportSidebar
        workspace={{ name: 'Northwind Support' }}
        nav={[{ id: 'inbox', label: 'Inbox' }]}
        groups={[{ id: 'views', label: 'Views', items: [{ id: 'all', label: 'All conversations' }] }]}
        sla={{ label: 'First reply', onTime: 42, atRisk: 5, breached: 2 }}
        current="inbox"
      />,
    );
    expect(screen.getByRole('img', { name: /42 on time, 5 at risk, 2 breached/ })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Views' }));
    expect(screen.getByRole('button', { name: 'Views' })).toHaveAttribute('aria-expanded', 'false');
    expect(screen.queryByRole('button', { name: 'All conversations' })).not.toBeInTheDocument();
  });
});

describe('composed product flows', () => {
  it('renders Agent Overview cards in a labelled section', () => {
    render(<AgentOverview title="Lead qualifier" activity={{ title: 'Tool Activity', tools: [{ name: 'HubSpot' }] }} budget={{ title: 'Token Budget', limit: 1000, runs: [{ name: 'Mon', value: 10 }] }} />);
    expect(screen.getByRole('region', { name: 'Lead qualifier' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Tool Activity' })).toBeInTheDocument();
  });

  it('focuses a Live Session agent with arrows, Escape, and send', async () => {
    const user = userEvent.setup();
    const onSend = vi.fn();
    const onPause = vi.fn();
    render(
      <LiveSession
        task="Compare per-seat prices"
        agents={[{ id: 'research', name: 'Researcher' }, { id: 'writer', name: 'Writer' }]}
        messages={[
          { id: 'm1', from: 'research', to: 'writer', text: 'Competitor Team plan is $24 per seat.' },
          { id: 'm2', from: 'writer', to: 'you', text: 'Draft copy is ready.' },
        ]}
        steps={[{ id: 'prices', title: 'Compare prices', agent: 'research', status: 'done' }]}
        onSend={onSend}
        onPause={onPause}
      />,
    );
    screen.getByRole('tab', { name: 'Everyone' }).focus();
    await user.keyboard('{ArrowRight}');
    expect(screen.getByRole('tab', { name: 'Researcher' })).toHaveAttribute('aria-selected', 'true');
    expect(within(screen.getByRole('list', { name: 'Conversation' })).queryByText('Draft copy is ready.')).not.toBeInTheDocument();
    await user.keyboard('{Escape}');
    expect(screen.getByRole('tab', { name: 'Everyone' })).toHaveAttribute('aria-selected', 'true');
    await user.type(screen.getByRole('textbox', { name: 'Start by typing...' }), 'Ship the Team plan');
    await user.keyboard('{Enter}');
    expect(onSend).toHaveBeenCalledWith({ text: 'Ship the Team plan', to: 'everyone' });
    await user.click(screen.getByRole('button', { name: 'Pause' }));
    expect(onPause).toHaveBeenCalled();
  });

  it('takes over a workflow and opens a run', async () => {
    const user = userEvent.setup();
    const onOpen = vi.fn();
    const onTakeOver = vi.fn();
    const onHandBack = vi.fn();
    render(
      <WorkflowMonitor
        title="Vendor onboarding"
        agent={{ steps: [{ title: 'Open login' }], status: 'running', control: 'agent' }}
        runs={[{ id: 'form', title: 'Vendor form', status: 'running' }]}
        onOpen={onOpen}
        onTakeOver={onTakeOver}
        onHandBack={onHandBack}
      />,
    );
    await user.click(screen.getByRole('button', { name: 'Take over' }));
    expect(onTakeOver).toHaveBeenCalled();
    expect(screen.getAllByText("You're in control").length).toBeGreaterThan(0);
    await user.click(screen.getByRole('button', { name: 'Hand back' }));
    expect(onHandBack).toHaveBeenCalled();
    await user.click(screen.getByRole('button', { name: /Vendor form/ }));
    expect(onOpen).toHaveBeenCalledWith('form');
    expect(screen.getByRole('region', { name: 'Agent browser' })).toHaveTextContent('Vendor form');
  });

  it('moves Agent Gallery panels with arrows and Next', async () => {
    const user = userEvent.setup();
    render(
      <AgentGallery
        title="Agents at work"
        defaultIndex={0}
        items={[
          { id: 'support', name: 'Support', description: 'Answers tickets', colors: ['#1d4ed8', '#93c5fd'] },
          { id: 'research', name: 'Research', description: 'Collects sources', colors: ['#0f766e', '#99f6e4'] },
        ]}
      />,
    );
    screen.getByRole('region', { name: 'Agents at work' }).focus();
    await user.keyboard('{ArrowRight}');
    expect(screen.getByText(/Research: Collects sources/)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Previous panel' }));
    expect(screen.getByText(/Support: Answers tickets/)).toBeInTheDocument();
    await user.click(screen.getByRole('tab', { name: 'Runs' }));
    expect(screen.getByRole('tab', { name: 'Runs' })).toHaveAttribute('aria-selected', 'true');
  });

  it('searches, filters, and connects an app', async () => {
    const user = userEvent.setup();
    function Harness() {
      const [apps, setApps] = useState<DirectoryApp[]>([
        { id: 'stripe', name: 'Stripe', description: 'Payments', categories: ['billing'], connected: true },
        { id: 'slack', name: 'Slack', description: 'Messages', categories: ['chat'], connected: false },
      ]);
      return <AppDirectory apps={apps} categories={[{ id: 'billing', label: 'Billing' }, { id: 'chat', label: 'Chat' }]} onToggle={(app, connected) => setApps((current) => current.map((item) => (item.id === app.id ? { ...item, connected } : item)))} />;
    }
    render(<Harness />);
    await user.type(screen.getByRole('textbox', { name: 'Search apps' }), 'sla');
    expect(screen.getByText(/1 apps/)).toBeInTheDocument();
    await user.clear(screen.getByRole('textbox', { name: 'Search apps' }));
    await user.click(screen.getByRole('button', { name: 'Filter' }));
    await user.click(screen.getByRole('radio', { name: 'Connected' }));
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('menu')).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Filter' }));
    await user.click(screen.getByRole('radio', { name: 'All apps' }));
    await user.keyboard('{Escape}');
    await user.click(screen.getByRole('button', { name: 'Chat' }));
    await user.click(screen.getByRole('button', { name: 'Connect Slack' }));
    await waitFor(() => expect(screen.getByRole('button', { name: 'Disconnect Slack' })).toBeInTheDocument());
  });

  it('switches clients, adds context with Ctrl+Enter, and closes the switcher with Escape', async () => {
    const user = userEvent.setup();
    const onAddContext = vi.fn();
    render(
      <ClientContext
        clients={[
          { id: 'acme', name: 'Acme Corp', kpis: [{ id: 'arr', label: 'ARR', value: '$240k' }], context: [{ id: 'n1', kind: 'note', text: 'Prefers annual billing.' }] },
          { id: 'north', name: 'Northwind', kpis: [{ id: 'arr', label: 'ARR', value: '$88k' }], context: [] },
        ]}
        me={{ name: 'Priya Shah' }}
        onAddContext={onAddContext}
      />,
    );
    await user.click(screen.getByRole('button', { name: 'Acme Corp' }));
    await user.click(screen.getByRole('option', { name: 'Northwind' }));
    expect(screen.getByRole('button', { name: 'Northwind' })).toBeInTheDocument();
    expect(screen.getByText('ARR')).toBeInTheDocument();
    expect(screen.getByText('$88k')).toBeInTheDocument();
    screen.getByRole('tab', { name: 'Context' }).focus();
    await user.keyboard('{ArrowRight}');
    expect(screen.getByRole('tab', { name: 'Reports' })).toHaveAttribute('aria-selected', 'true');
    await user.keyboard('{ArrowLeft}');
    expect(screen.getByRole('tab', { name: 'Context' })).toHaveAttribute('aria-selected', 'true');
    await user.type(screen.getByRole('textbox', { name: 'Add context' }), 'Needs SSO');
    await user.keyboard('{Control>}{Enter}{/Control}');
    expect(onAddContext).toHaveBeenCalledWith('north', 'Needs SSO', []);
    await user.click(screen.getByRole('button', { name: 'Northwind' }));
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('listbox', { name: 'Clients' })).not.toBeInTheDocument();
  });

  it('opens a client KPI, filters context, and mentions a report', async () => {
    const user = userEvent.setup();
    render(
      <ClientContext
        clients={[{
          id: 'acme',
          name: 'Acme Corp',
          kpis: [{ id: 'arr', label: 'ARR', value: '$240k', series: [1, 2, 3] }],
          reports: [{ id: 'q4', name: 'Q4 review', detail: 'Renewal is on track.' }],
          context: [{ id: 'n1', kind: 'note', text: 'Prefers annual billing.' }, { id: 'n2', kind: 'files', text: 'Order form', files: [{ name: 'order.pdf', type: 'pdf' }] }],
        }]}
        me={{ name: 'Priya Shah' }}
      />,
    );
    await user.click(screen.getByRole('button', { name: /ARR/ }));
    expect(screen.getByRole('button', { name: /ARR/ })).toHaveAttribute('aria-pressed', 'true');
    await user.click(screen.getByRole('tab', { name: 'Reports' }));
    await user.click(screen.getByRole('button', { name: /Q4 review/ }));
    expect(screen.getByText('Renewal is on track.')).toBeVisible();
    await user.click(screen.getByRole('tab', { name: 'Context' }));
    await user.click(screen.getByRole('button', { name: 'Filter' }));
    await user.click(screen.getByRole('option', { name: 'files' }));
    expect(screen.getByText('Order form')).toBeInTheDocument();
    expect(screen.queryByText('Prefers annual billing.')).not.toBeInTheDocument();
    await user.type(screen.getByRole('textbox', { name: 'Add context' }), '@');
    expect(screen.getByRole('listbox', { name: 'Report mentions' })).toBeInTheDocument();
    await user.keyboard('{Enter}');
    expect(screen.getByRole('textbox', { name: 'Add context' })).toHaveValue('@Q4 review ');
  });

  it('credits a line, clamps the amount, and issues the note', async () => {
    const user = userEvent.setup();
    const onIssue = vi.fn();
    render(
      <InvoiceCredit
        seller={{ name: 'Northwind Labs', lines: [] }}
        buyer={{ name: 'Acme Corp', lines: [] }}
        invoiceNo="INV-2041"
        creditNo="CN-2041"
        lines={[{ id: 'seats', name: 'Team seats', qty: 2, rate: 10, tax: 0 }]}
        onIssue={onIssue}
      />,
    );
    screen.getByRole('tab', { name: 'Invoice' }).focus();
    await user.keyboard('{ArrowRight}');
    expect(screen.getByRole('tab', { name: 'Credit note' })).toHaveAttribute('aria-selected', 'true');
    await user.click(screen.getByRole('checkbox', { name: 'Team seats' }));
    const amount = screen.getByRole('spinbutton', { name: 'Credit amount for Team seats' });
    await user.clear(amount);
    await user.type(amount, '99');
    expect(amount).toHaveValue(20);
    await user.click(screen.getByRole('button', { name: 'Issue' }));
    expect(onIssue).toHaveBeenCalledWith({ seats: 20 }, 20);
  });

  it('keeps Issue disabled until a credit line is picked', async () => {
    const user = userEvent.setup();
    render(
      <InvoiceCredit
        seller={{ name: 'Northwind Labs', lines: [] }}
        buyer={{ name: 'Acme Corp', lines: [] }}
        invoiceNo="INV-2041"
        creditNo="CN-2041"
        lines={[{ id: 'seats', name: 'Team seats', qty: 2, rate: 10, tax: 0 }]}
      />,
    );
    await user.click(screen.getByRole('tab', { name: 'Credit note' }));
    expect(screen.getByRole('button', { name: 'Issue' })).toBeDisabled();
    expect(screen.getByRole('spinbutton', { name: 'Credit amount for Team seats' })).toBeDisabled();
  });

  it('keeps invoice group labels with their lines', () => {
    render(
      <InvoiceCredit
        seller={{ name: 'Northwind Labs', lines: [] }}
        buyer={{ name: 'Acme Corp', lines: [] }}
        invoiceNo="INV-2041"
        creditNo="CN-2041"
        lines={[
          { id: 'seats', name: 'Team seats', qty: 2, rate: 10, tax: 0 },
          { id: 'usage', name: 'API calls', qty: 1, rate: 4, tax: 0, group: 'Metered usage' },
        ]}
      />,
    );
    const rows = screen.getAllByRole('row').map((row) => row.textContent ?? '');
    expect(rows.findIndex((row) => row.includes('Team seats'))).toBeLessThan(rows.findIndex((row) => row.includes('Metered usage')));
    expect(rows.findIndex((row) => row.includes('Metered usage'))).toBeLessThan(rows.findIndex((row) => row.includes('API calls')));
  });

  it('changes KPI range and Metrics metric with keyboard', async () => {
    const user = userEvent.setup();
    render(
      <KpiBoard
        title="This period"
        ranges={[{ id: '7d', label: 'Last 7 days' }, { id: '30d', label: 'Last 30 days' }]}
        defaultRange="30d"
        data={{
          '7d': { stats: [{ id: 'rev', label: 'Revenue', value: '$28k' }], overview: { labels: ['Mon'], current: [3], previous: [2] }, focus: { label: 'Team plan', value: '128 seats' } },
          '30d': { stats: [{ id: 'rev', label: 'Revenue', value: '$128k' }], overview: { labels: ['W1'], current: [28], previous: [24] }, focus: { label: 'Team plan', value: '512 seats' } },
        }}
      />,
    );
    await user.click(screen.getByRole('combobox', { name: 'Date range' }));
    await user.click(screen.getByRole('option', { name: 'Last 7 days' }));
    expect(screen.getByRole('combobox', { name: 'Date range' })).toHaveTextContent('Last 7 days');
    expect(screen.getAllByRole('heading', { name: 'Team plan' }).length).toBeGreaterThan(0);
    await waitFor(() => expect(screen.getByText('$28k')).toBeInTheDocument(), { timeout: 3000 });
    expect(screen.queryByText(/Point \d+: Series/)).not.toBeInTheDocument();

    render(<MetricsDashboard data={DAYS} products={[{ name: 'Team plan', share: 0.4 }]} channels={[{ name: 'Direct', share: 0.5 }]} />);
    screen.getByRole('tab', { name: /Revenue/ }).focus();
    await user.keyboard('{ArrowRight}');
    expect(screen.getByRole('tab', { name: /Orders/ })).toHaveAttribute('aria-selected', 'true');
    await user.click(screen.getByRole('button', { name: 'Bars' }));
    expect(screen.getByRole('button', { name: 'Bars' })).toHaveAttribute('aria-pressed', 'true');
  });

  it('asks Revenue Chat from a starter and the composer', async () => {
    const user = userEvent.setup();
    const onAsk = vi.fn();
    render(<RevenueChat turns={[]} empty starters={['Which plan grew fastest?']} onAsk={onAsk} />);
    await user.click(screen.getByRole('button', { name: 'Which plan grew fastest?' }));
    expect(onAsk).toHaveBeenCalledWith('Which plan grew fastest?');
    await user.type(screen.getByRole('textbox', { name: 'Start by typing...' }), 'How did refunds look?');
    await user.keyboard('{Enter}');
    expect(onAsk).toHaveBeenCalledWith('How did refunds look?');
  });

  it('asks Revenue Chat about a picked stretch of a chart', async () => {
    const user = userEvent.setup();
    const onAsk = vi.fn();
    render(
      <RevenueChat
        turns={[{
          role: 'assistant',
          text: 'Revenue finished up.',
          chart: { kind: 'trend', labels: ['W1', 'W2', 'W3', 'W4'], current: [28, 31, 34, 35], previous: [24, 26, 29, 30] },
          caption: 'Weekly revenue',
        }]}
        onAsk={onAsk}
      />,
    );
    await user.click(screen.getByRole('button', { name: 'Ask about Weekly revenue' }));
    await user.click(screen.getByRole('button', { name: 'Ask' }));
    expect(onAsk).toHaveBeenCalledWith(expect.stringContaining('What happened'), expect.objectContaining({ chart: 'Weekly revenue', from: 0, to: 3 }));
  });

  it('switches Pricing billing with arrows and opens details', async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();
    render(
      <PricingPlans
        defaultBilling="yearly"
        plans={[{ id: 'team', name: 'Team', monthly: 24, yearly: 20, features: [{ label: 'SSO', included: true }], details: ['Shared inbox'], onSelect }]}
      />,
    );
    screen.getByRole('radio', { name: 'Yearly' }).focus();
    await user.keyboard('{ArrowLeft}');
    expect(screen.getByRole('radio', { name: 'Monthly' })).toHaveAttribute('aria-checked', 'true');
    expect(screen.getByText('$24')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Show details for Team' }));
    expect(screen.getByText('Shared inbox')).toBeVisible();
    await user.click(screen.getByRole('button', { name: 'Choose Team' }));
    expect(onSelect).toHaveBeenCalled();
  });

  it('opens a task, moves status with arrows, adds a task, and cancels with Escape', async () => {
    const user = userEvent.setup();
    function Harness() {
      const [tasks, setTasks] = useState<Task[]>([{ key: 'PR-12', title: 'Fix checkout coupon', status: 'todo', labels: ['bug'] }]);
      return <TaskBoard tasks={tasks} statuses={[{ id: 'todo', label: 'To do' }, { id: 'doing', label: 'Doing' }]} labels={[{ id: 'bug', label: 'Bug' }]} people={[]} onChange={setTasks} />;
    }
    render(<Harness />);
    await user.type(screen.getByRole('textbox', { name: 'Search tasks' }), 'checkout');
    await user.click(screen.getByRole('button', { name: /Fix checkout coupon/ }));
    const dialog = screen.getByRole('dialog');
    within(dialog).getByRole('radio', { name: 'To do' }).focus();
    await user.keyboard('{ArrowRight}');
    expect(within(dialog).getByRole('radio', { name: 'Doing' })).toHaveAttribute('aria-checked', 'true');
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    await user.click(screen.getAllByRole('button', { name: 'Add' })[0]);
    await user.type(screen.getByRole('textbox', { name: 'New task' }), 'Ship checklist');
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('textbox', { name: 'New task' })).not.toBeInTheDocument();
  });

  it('exposes linked logos once and quotes as figures', () => {
    render(<LogoMarquee labels="beside" logos={[{ name: 'Northwind', href: '#northwind' }, { name: 'Acme', href: '#acme' }]} />);
    expect(screen.getAllByRole('link', { name: /Northwind/ })).toHaveLength(1);
    render(
      <TestimonialWall
        items={[
          { quote: 'The run inspector helped.', name: 'Lena Hartmann', rating: 5, verified: true },
          { quote: 'Mission control is the morning check-in.', name: 'Jonas Weber', rating: 4 },
        ]}
      />,
    );
    expect(screen.getByRole('region', { name: 'What customers say' })).toBeInTheDocument();
    expect(screen.getAllByLabelText('Rated 5 out of 5').length).toBeGreaterThan(0);
    expect(screen.getAllByText('Verified customer').length).toBeGreaterThan(0);
  });
});
