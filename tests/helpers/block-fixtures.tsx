import { useState, type ReactElement } from 'react';
import {
  AgentGallery,
  AgentOpsSidebar,
  AgentOverview,
  AppDirectory,
  AutomationSidebar,
  ClientContext,
  InvoiceCredit,
  KpiBoard,
  LiveSession,
  LogoMarquee,
  MetricsDashboard,
  MissionControl,
  MissionTimeline,
  PlatformSidebar,
  PricingPlans,
  ResearchSidebar,
  RevenueChat,
  RunInspector,
  SupportSidebar,
  TaskBoard,
  TestimonialWall,
  WorkflowMonitor,
  type ChatTurn,
  type DirectoryApp,
  type MissionAgent,
  type RunSpan,
  type Task,
} from '../../src/blocks';

export const NOW = 1_700_000_000_000;

export const RUN: RunSpan = {
  id: 'lead',
  name: 'Orchestrator',
  kind: 'agent',
  status: 'running',
  start: 0,
  task: 'Launch the pricing page',
  cost: 0.1,
  children: [
    { id: 'plan', name: 'Plan the launch', kind: 'llm', status: 'done', start: 200, end: 4000, cost: 0.03, tokensIn: 100, tokensOut: 20 },
    {
      id: 'coder',
      name: 'Coder',
      kind: 'agent',
      status: 'failed',
      start: 5000,
      end: 12000,
      task: 'Build the page',
      error: 'Tests failed',
      cost: 0.08,
      tokensIn: 2400,
      tokensOut: 600,
      children: [
        { id: 'tests', name: 'Run checkout tests', kind: 'tool', status: 'failed', start: 6000, end: 11000, tool: 'run_tests', error: '2 of 14 checkout tests fail', cost: 0.04, tokensIn: 900, tokensOut: 120 },
      ],
    },
  ],
};

export const AGENTS: MissionAgent[] = [
  {
    id: 'support',
    name: 'Support lead',
    status: 'running',
    task: 'Answer the open tickets',
    started: NOW - 20_000,
    children: [
      { id: 'billing', name: 'Billing', status: 'failed', task: 'Refund $240 to Acme Corp', error: 'The card on file expired', started: NOW - 18_000, ended: NOW - 3_000, tasks: [{ id: 'refund', title: 'Refund Acme', status: 'failed', start: NOW - 18_000, end: NOW - 3_000 }] },
    ],
  },
  { id: 'ops', name: 'Ops', status: 'waiting', task: 'Rotate the API keys', ask: 'Rotate the Stripe keys now?', started: NOW - 11_000, tasks: [{ id: 'keys', title: 'Rotate keys', status: 'waiting', start: NOW - 11_000, ask: 'Rotate now?' }] },
];

export const DAYS = Array.from({ length: 40 }, (_, index) => ({
  date: new Date(NOW - (39 - index) * 86_400_000),
  revenue: 3000 + (index % 7) * 220,
  orders: 40 + (index % 5) * 3,
  refunded: 80 + (index % 4) * 10,
}));

export function setReducedMotion(on: boolean) {
  window.matchMedia = ((query: string) => ({
    matches: on && query.includes('prefers-reduced-motion'),
    media: query,
    onchange: null,
    addListener: () => undefined,
    removeListener: () => undefined,
    addEventListener: () => undefined,
    removeEventListener: () => undefined,
    dispatchEvent: () => false,
  })) as typeof window.matchMedia;
}

function TaskBoardHarness() {
  const [tasks, setTasks] = useState<Task[]>([
    { key: 'PR-12', title: 'Fix checkout coupon', status: 'todo', labels: ['bug'], assignee: 'lee', starred: true },
    { key: 'PR-18', title: 'Write pricing copy', status: 'doing', labels: ['copy'], assignee: 'maya' },
  ]);
  return (
    <TaskBoard
      path={['Launch', 'Sprint 14']}
      tasks={tasks}
      statuses={[{ id: 'todo', label: 'To do' }, { id: 'doing', label: 'Doing' }, { id: 'done', label: 'Done' }]}
      labels={[{ id: 'bug', label: 'Bug' }, { id: 'copy', label: 'Copy' }]}
      people={[{ id: 'lee', name: 'Lee Park' }, { id: 'maya', name: 'Maya Chen' }]}
      onChange={setTasks}
    />
  );
}

function AgentOpsHarness() {
  const [current, setCurrent] = useState('agents');
  const [on, setOn] = useState(true);
  return (
    <AgentOpsSidebar
      workspace={{ name: 'Northwind Ops' }}
      search={{ label: 'Find an agent', shortcut: '/', onOpen: () => undefined }}
      nav={[{ id: 'agents', label: 'Agents', agent: true, meta: '2' }]}
      agents={[{ id: 'qualifier', name: 'Lead qualifier', on, busy: true, runs: 12, tools: [{ id: 'slack', name: 'Slack' }] }, { id: 'logger', name: 'Invoice logger', on: false, runs: 4, tools: [{ id: 'sheets', name: 'Sheets' }] }]}
      onToggleAgent={(_id, next) => setOn(next)}
      onSelectAgent={setCurrent}
      onSelect={setCurrent}
      activity={{ hours: [1, 2, 3, 4, 5, 6], retries: [2], status: { label: 'Healthy' } }}
      user={{ name: 'Priya Shah', detail: 'Ops lead' }}
      current={current}
    />
  );
}

function AutomationHarness() {
  const [current, setCurrent] = useState('home');
  const [created, setCreated] = useState(false);
  return (
    <div>
      <AutomationSidebar
        workspace={{ name: 'Northwind Automations', plan: 'Pro' }}
        create={{ label: 'New workflow', onClick: () => setCreated(true) }}
        onSearch={() => undefined}
        nav={[{ id: 'home', label: 'Home' }, { id: 'runs', label: 'Runs', live: true, badge: '1' }]}
        flows={{ label: 'Pinned', items: [{ id: 'invoice-sync', label: 'Invoice sync', apps: [{ id: 'stripe', name: 'Stripe' }], runs: ['ok', 'failed', 'running'] }] }}
        usage={{ label: 'Task runs', used: 8200, limit: 10000, detail: 'Resets Jan 1' }}
        user={{ name: 'Priya Shah' }}
        current={current}
        onSelect={setCurrent}
      />
      {created ? <p role="status">New workflow started</p> : null}
    </div>
  );
}

function PlatformHarness() {
  const [current, setCurrent] = useState('production');
  const [mode, setMode] = useState('home');
  return (
    <PlatformSidebar
      workspace={{ name: 'Northwind AI' }}
      modes={[{ id: 'home', label: 'Home' }, { id: 'ask', label: 'Ask', agent: true }]}
      mode={mode}
      onModeChange={setMode}
      onSearch={() => undefined}
      notifications={{ unread: 3, onOpen: () => undefined }}
      nav={[{ id: 'models', label: 'Models', meta: '12' }]}
      spaces={{ label: 'Environments', items: [{ id: 'production', label: 'Production', status: 'live', meta: 'v1.18' }] }}
      usage={{ label: 'GPU hours', detail: 'Dec', value: 0.62 }}
      user={{ name: 'Priya Shah' }}
      current={current}
      onSelect={setCurrent}
    />
  );
}

function ResearchHarness() {
  const [current, setCurrent] = useState('notes');
  const [deep, setDeep] = useState(true);
  return (
    <ResearchSidebar
      brand={{ name: 'Fieldnote' }}
      primary={{ label: 'Start a brief', shortcut: '⌘N', busy: true }}
      onSearch={() => undefined}
      nav={[{ id: 'sources', label: 'Sources', meta: '126' }]}
      notebook={{ title: 'Checkout interviews', items: [{ id: 'notes', label: 'Interview notes' }] }}
      history={{ label: 'Recent', items: [{ id: 'r1', label: 'Pricing teardown', meta: '2h' }] }}
      model={{ name: 'Scout 2' }}
      deepResearch={deep}
      onDeepResearchChange={setDeep}
      sources={{ count: 126, apps: [{ id: 'drive', name: 'Drive' }] }}
      user={{ name: 'Maya Chen' }}
      current={current}
      onSelect={setCurrent}
    />
  );
}

function SupportHarness() {
  const [current, setCurrent] = useState('inbox');
  return (
    <SupportSidebar
      workspace={{ name: 'Northwind Support' }}
      onSearch={() => undefined}
      nav={[{ id: 'inbox', label: 'Inbox', badge: 18 }, { id: 'mentions', label: 'Mentions', dot: true }]}
      groups={[{ id: 'views', label: 'Views', items: [{ id: 'all', label: 'All conversations', agent: { id: 'drafter', busy: true }, children: [{ id: 'open', label: 'Open', meta: 12 }] }] }]}
      sla={{ label: 'First reply', value: '12m', onTime: 42, atRisk: 5, breached: 2 }}
      user={{ name: 'Lee Park' }}
      current={current}
      onSelect={setCurrent}
    />
  );
}

function LiveSessionHarness() {
  const [messages, setMessages] = useState([
    { id: 'm1', from: 'research', to: 'writer', text: 'Competitor Team plan is $24 per seat.', details: 'Linear, Notion, and Figma pricing pages' },
    { id: 'm2', from: 'writer', to: 'research', text: 'Draft the copy for Free, Pro, and Team.', details: 'Copy is ready in Notion' },
  ]);
  const [focus, setFocus] = useState<string | null>(null);
  const [paused, setPaused] = useState(false);
  return (
    <div>
      <LiveSession
        task="Compare per-seat prices"
        agents={[{ id: 'research', name: 'Researcher' }, { id: 'writer', name: 'Writer' }]}
        messages={messages}
        steps={[{ id: 'prices', title: 'Compare per-seat prices', agent: 'research', status: 'done' }, { id: 'copy', title: 'Draft copy', agent: 'writer', status: 'active' }]}
        context={{ parts: [{ name: 'Notes', tokens: 1200 }], limit: 128000, model: 'Sonnet' }}
        live
        focusAgent={focus}
        onFocusAgentChange={setFocus}
        status={paused ? 'paused' : 'running'}
        onSend={(message) => setMessages((current) => [...current, { id: `m${current.length + 1}`, from: 'you', text: message.text, details: 'Sent from the composer' }])}
        onPause={() => setPaused(true)}
        onResume={() => setPaused(false)}
      />
      {focus ? <p role="status">Focused {focus}</p> : null}
    </div>
  );
}

function AppDirectoryHarness() {
  const [apps, setApps] = useState<DirectoryApp[]>([
    { id: 'stripe', name: 'Stripe', vendor: 'Stripe', description: 'Payments', categories: ['billing'], essential: true, connected: true },
    { id: 'slack', name: 'Slack', vendor: 'Slack', description: 'Team messages', categories: ['chat'], essential: true, connected: false },
    { id: 'github', name: 'GitHub', vendor: 'GitHub', description: 'Repos', categories: ['dev'], connected: true },
  ]);
  return (
    <AppDirectory
      apps={apps}
      categories={[{ id: 'billing', label: 'Billing' }, { id: 'chat', label: 'Chat' }, { id: 'dev', label: 'Dev' }]}
      onToggle={(app, connected) => setApps((current) => current.map((item) => (item.id === app.id ? { ...item, connected } : item)))}
    />
  );
}

function RevenueChatHarness() {
  const [turns, setTurns] = useState<ChatTurn[]>([
    { role: 'user', text: 'How did revenue do last month?' },
    { role: 'assistant', text: 'Revenue finished at $128k.', kpis: [{ label: 'Revenue', value: '$128k' }], chart: { kind: 'trend', labels: ['W1', 'W2'], current: [28, 31], previous: [24, 26] }, caption: 'Weekly revenue' },
    { role: 'assistant', text: 'Team grew fastest.', chart: { kind: 'split', groups: [{ name: 'Plans', parts: [{ name: 'Team', value: 62 }, { name: 'Starter', value: 38 }] }] }, caption: 'Plan mix' },
  ]);
  return (
    <RevenueChat
      turns={turns}
      starters={['Which plan grew fastest?']}
      onAsk={(question) => setTurns((current) => [...current, { role: 'user', text: question }, { role: 'assistant', text: `Answer for ${question}` }])}
    />
  );
}

export const BLOCK_CASES: { name: string; render: () => ReactElement }[] = [
  { name: 'Run Inspector', render: () => <RunInspector run={RUN} now={12_000} startedAt={0} /> },
  { name: 'Mission Control', render: () => <MissionControl agents={AGENTS} events={[{ id: 'e1', agent: 'billing', at: NOW - 3_000, kind: 'failed', title: 'Refund to Acme Corp' }]} since={NOW - 45_000} now={NOW} /> },
  { name: 'Mission Timeline', render: () => <MissionTimeline agents={AGENTS} events={[{ id: 'e1', agent: 'billing', at: NOW - 3_000, kind: 'failed', title: 'Refund to Acme Corp' }]} since={NOW - 45_000} now={NOW} /> },
  { name: 'Agent Ops Sidebar', render: () => <AgentOpsHarness /> },
  { name: 'Automation Sidebar', render: () => <AutomationHarness /> },
  { name: 'Platform Sidebar', render: () => <PlatformHarness /> },
  { name: 'Research Sidebar', render: () => <ResearchHarness /> },
  { name: 'Support Sidebar', render: () => <SupportHarness /> },
  {
    name: 'Agent Overview',
    render: () => (
      <AgentOverview
        title="Lead qualifier"
        subtitle="This week"
        activity={{ title: 'Tool Activity', tools: [{ name: 'HubSpot' }], onAction: () => undefined }}
        timeSplit={{ title: 'Agent Time Split', slices: [{ name: 'Research', value: 40 }], onAction: () => undefined }}
        budget={{ title: 'Token Budget', limit: 200000, runs: [{ name: 'Mon', value: 12000 }], onAction: () => undefined }}
        latency={{ title: 'Latency Range', points: [{ name: '09:00', value: 820 }, { name: '10:00', value: 640 }], onAction: () => undefined }}
        transit={{ title: 'Run Transit', status: 'running', progress: 0.4, onAction: () => undefined }}
        window={{ title: 'Run Window', start: 9, now: 14, onAction: () => undefined }}
      />
    ),
  },
  { name: 'Live Session', render: () => <LiveSessionHarness /> },
  {
    name: 'Workflow Monitor',
    render: () => (
      <WorkflowMonitor
        title="Vendor onboarding"
        agent={{ agent: 'Portal agent', url: 'https://vendors.example/login', steps: [{ title: 'Open login' }, { title: 'Submit form' }], current: 1, status: 'running', control: 'agent' }}
        runs={[{ id: 'login', title: 'Login', status: 'done' }, { id: 'form', title: 'Vendor form', status: 'running' }]}
        from={NOW - 60_000}
        to={NOW}
        now={NOW}
      />
    ),
  },
  {
    name: 'Agent Gallery',
    render: () => (
      <AgentGallery
        title="Agents at work"
        items={[
          { id: 'support', name: 'Support', description: 'Answers tickets', colors: ['#1d4ed8', '#93c5fd'], trigger: 'New ticket', owner: 'Lena Hart', steps: ['Read', 'Draft'], skills: ['Slack'], guardrail: 'Ask before refunds', stats: { runs: 41, success: '97%', saved: '6.1h', escalated: 7 } },
          { id: 'research', name: 'Research', description: 'Collects sources', colors: ['#0f766e', '#99f6e4'], trigger: 'New brief', owner: 'Jonas Weber', steps: ['Search', 'Cite'], skills: ['Drive'], guardrail: 'Cite every claim', stats: { runs: 18, success: '94%', saved: '3.2h', escalated: 2 } },
          { id: 'ops', name: 'Ops', description: 'Runs workflows', colors: ['#9a3412', '#fdba74'] },
        ]}
      />
    ),
  },
  { name: 'App Directory', render: () => <AppDirectoryHarness /> },
  {
    name: 'Client Context',
    render: () => (
      <ClientContext
        clients={[
          { id: 'acme', name: 'Acme Corp', kpis: [{ id: 'arr', label: 'ARR', value: '$240k' }, { id: 'seats', label: 'Seats', value: '48' }], reports: [{ id: 'q3', name: 'Q3 renewal', detail: 'Renewal packet for Acme.' }], context: [{ id: 'n1', kind: 'note', text: 'Prefers annual billing.', author: 'Priya' }] },
          { id: 'north', name: 'Northwind', kpis: [{ id: 'arr', label: 'ARR', value: '$88k' }], reports: [{ id: 'sandbox', name: 'Sandbox request' }], context: [{ id: 'n3', kind: 'note', text: 'Asked for a sandbox.', author: 'Lee' }] },
        ]}
        me={{ name: 'Priya Shah' }}
        onAddContext={() => undefined}
      />
    ),
  },
  {
    name: 'Invoice & Credit Note',
    render: () => (
      <InvoiceCredit
        seller={{ name: 'Northwind Labs', lines: ['18 Market Street'] }}
        buyer={{ name: 'Acme Corp', lines: ['90 King Street'] }}
        invoiceNo="INV-2041"
        creditNo="CN-2041"
        lines={[{ id: 'seats', name: 'Team seats', qty: 12, rate: 24, tax: 0.08 }, { id: 'support', name: 'Priority support', qty: 1, rate: 200, tax: 0.08 }]}
      />
    ),
  },
  {
    name: 'KPI Board',
    render: () => (
      <KpiBoard
        title="This period"
        ranges={[{ id: '7d', label: 'Last 7 days' }, { id: '30d', label: 'Last 30 days' }]}
        defaultRange="30d"
        data={{
          '7d': { stats: [{ id: 'rev', label: 'Revenue', value: '$28k', change: 0.08 }], overview: { labels: ['Mon', 'Tue', 'Wed'], current: [3, 4, 5], previous: [2, 3, 3] }, focus: { label: 'Team plan', value: '128 seats', series: [12, 14, 16] } },
          '30d': { stats: [{ id: 'rev', label: 'Revenue', value: '$128k', change: 0.12 }], overview: { labels: ['W1', 'W2', 'W3'], current: [28, 31, 30], previous: [24, 26, 25] }, focus: { label: 'Team plan', value: '512 seats', series: [110, 120, 128] } },
        }}
      />
    ),
  },
  { name: 'Metrics Dashboard', render: () => <MetricsDashboard data={DAYS} products={[{ name: 'Team plan', share: 0.46 }]} channels={[{ name: 'Direct', share: 0.4 }]} /> },
  { name: 'Revenue Chat', render: () => <RevenueChatHarness /> },
  {
    name: 'Pricing Plans',
    render: () => (
      <PricingPlans
        plans={[
          { id: 'starter', name: 'Starter', monthly: 12, yearly: 10, features: [{ label: '3 agents', included: true }, { label: 'SSO', included: false }], details: ['Email support'] },
          { id: 'team', name: 'Team', monthly: 24, yearly: 20, badge: 'Popular', features: [{ label: '20 agents', included: true }], details: ['Shared inbox'] },
        ]}
      />
    ),
  },
  { name: 'Task Board', render: () => <TaskBoardHarness /> },
  { name: 'Logo Marquee', render: () => <LogoMarquee labels="beside" logos={[{ name: 'Northwind', href: '#northwind' }, { name: 'Acme', href: '#acme' }, { name: 'Fieldnote', href: '#fieldnote' }]} /> },
  {
    name: 'Testimonial Wall',
    render: () => (
      <TestimonialWall
        items={[
          { quote: 'The run inspector put the failed checkout test on the card.', name: 'Lena Hartmann', role: 'Design Lead', company: 'Fieldnote', rating: 5, verified: true },
          { quote: 'Mission control is the morning check-in.', name: 'Jonas Weber', role: 'Staff Engineer', company: 'Ledgerline', rating: 5 },
          { quote: 'The ops sidebar lets us pause a noisy agent.', name: 'Priya Shah', role: 'Ops lead', company: 'Northwind', rating: 4 },
        ]}
      />
    ),
  },
];
