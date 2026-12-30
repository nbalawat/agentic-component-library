import { useEffect, useMemo, useState } from 'react';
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
  type ContextClient,
  type DirectoryApp,
  type MissionAgent,
  type RunSpan,
  type Task,
} from '../blocks';

const NOW = Date.now();

const RUN: RunSpan = {
  id: 'lead',
  name: 'Orchestrator',
  kind: 'agent',
  status: 'running',
  start: 0,
  model: 'Opus',
  task: 'Launch the pricing page by Friday',
  cost: 0.12,
  children: [
    { id: 'plan', name: 'Plan the launch', kind: 'llm', status: 'done', start: 200, end: 7100, model: 'Opus', tokensIn: 6200, tokensOut: 900, cost: 0.03 },
    {
      id: 'research',
      name: 'Researcher',
      kind: 'agent',
      status: 'done',
      start: 7400,
      end: 42000,
      model: 'Sonnet',
      task: 'Compare competitor pricing',
      cost: 0.08,
      children: [
        { id: 'search', name: 'Search competitor pages', kind: 'tool', status: 'done', start: 8000, end: 16000, tool: 'search_web', args: { q: 'pricing' }, result: { hits: 5 }, cost: 0.02 },
      ],
    },
    {
      id: 'coder',
      name: 'Coder',
      kind: 'agent',
      status: 'failed',
      start: 18000,
      end: 51000,
      model: 'GPT',
      task: 'Build the page',
      error: '2 of 14 checkout tests fail',
      cost: 0.11,
      tokensIn: 2400,
      tokensOut: 600,
      children: [
        { id: 'tests', name: 'Run checkout tests', kind: 'tool', status: 'failed', start: 22000, end: 39000, tool: 'run_tests', args: { command: 'pnpm test checkout' }, error: '2 of 14 checkout tests fail', cost: 0.04, tokensIn: 900, tokensOut: 120 },
      ],
    },
    {
      id: 'writer',
      name: 'Writer',
      kind: 'agent',
      status: 'waiting',
      start: 20000,
      task: 'Draft the three plans',
      cost: 0.06,
      children: [
        { id: 'copy', name: 'Draft copy', kind: 'llm', status: 'running', start: 24000, model: 'Sonnet', tokensIn: 1800, tokensOut: 400, cost: 0.02 },
      ],
    },
  ],
};

const INITIAL_AGENTS: MissionAgent[] = [
  {
    id: 'launch',
    name: 'Launch lead',
    model: 'Opus',
    status: 'running',
    task: 'Launch the new pricing page by Friday',
    cost: 0.42,
    started: NOW - 26 * 60_000,
    children: [
      { id: 'research', name: 'Researcher', status: 'done', task: 'Compare the pricing of five competitors', cost: 0.18, started: NOW - 25 * 60_000, ended: NOW - 10 * 60_000, tasks: [{ id: 'cmp', title: 'Compare prices', status: 'done', start: NOW - 25 * 60_000, end: NOW - 10 * 60_000 }] },
      { id: 'writer', name: 'Writer', status: 'running', task: 'Write the copy for the three plans', cost: 0.21, started: NOW - 18 * 60_000, tasks: [{ id: 'copy', title: 'Write copy', status: 'running', start: NOW - 18 * 60_000 }] },
      { id: 'release', name: 'Release', status: 'waiting', task: 'Merge the checkout fix', ask: 'All 212 tests are green – merge to main?', cost: 0.34, started: NOW - 14 * 60_000, tasks: [{ id: 'merge', title: 'Merge checkout fix', status: 'waiting', start: NOW - 14 * 60_000, ask: 'Merge to main?' }] },
    ],
  },
  {
    id: 'support',
    name: 'Support lead',
    model: 'Sonnet',
    status: 'running',
    task: 'Answer the open tickets',
    cost: 0.2,
    started: NOW - 29 * 60_000,
    children: [
      { id: 'billing', name: 'Billing', status: 'failed', task: 'Refund $240 to Acme Corp', error: 'The card on file expired', cost: 0.08, started: NOW - 20 * 60_000, ended: NOW - 3 * 60_000, tasks: [{ id: 'refund', title: 'Refund Acme', status: 'failed', start: NOW - 20 * 60_000, end: NOW - 3 * 60_000 }] },
    ],
  },
  { id: 'ops', name: 'Ops', model: 'Flash', status: 'waiting', task: 'Rotate the API keys', ask: 'Rotate the Stripe keys in production now?', cost: 0.05, started: NOW - 11 * 60_000, tasks: [{ id: 'keys', title: 'Rotate keys', status: 'waiting', start: NOW - 11 * 60_000, ask: 'Rotate now?' }] },
];

const BLOCKS = [
  { slug: 'run-inspector', name: 'Run Inspector' },
  { slug: 'mission-control', name: 'Mission Control' },
  { slug: 'mission-timeline', name: 'Mission Timeline' },
  { slug: 'agent-ops-sidebar', name: 'Agent Ops Sidebar' },
  { slug: 'automation-sidebar', name: 'Automation Sidebar' },
  { slug: 'platform-sidebar', name: 'Platform Sidebar' },
  { slug: 'research-sidebar', name: 'Research Sidebar' },
  { slug: 'support-sidebar', name: 'Support Sidebar' },
  { slug: 'agent-overview', name: 'Agent Overview' },
  { slug: 'live-session', name: 'Live Session' },
  { slug: 'workflow-monitor', name: 'Workflow Monitor' },
  { slug: 'agent-gallery', name: 'Agent Gallery' },
  { slug: 'app-directory', name: 'App Directory' },
  { slug: 'client-context', name: 'Client Context' },
  { slug: 'invoice-credit', name: 'Invoice & Credit Note' },
  { slug: 'kpi-board', name: 'KPI Board' },
  { slug: 'metrics-dashboard', name: 'Metrics Dashboard' },
  { slug: 'revenue-chat', name: 'Revenue Chat' },
  { slug: 'pricing-plans', name: 'Pricing Plans' },
  { slug: 'task-board', name: 'Task Board' },
  { slug: 'logo-marquee', name: 'Logo Marquee' },
  { slug: 'testimonial-wall', name: 'Testimonial Wall' },
] as const;

function mapAgents(agents: MissionAgent[], id: string, patch: Partial<MissionAgent>): MissionAgent[] {
  return agents.map((agent) => ({
    ...agent,
    ...(agent.id === id ? patch : {}),
    children: agent.children ? mapAgents(agent.children, id, patch) : agent.children,
  }));
}

export function BlocksGallery() {
  const [slug, setSlug] = useState<(typeof BLOCKS)[number]['slug']>('run-inspector');
  const [dark, setDark] = useState(false);
  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark);
    document.documentElement.dataset.theme = dark ? 'dark' : 'default';
    return () => {
      document.documentElement.classList.remove('dark');
      document.documentElement.dataset.theme = 'default';
    };
  }, [dark]);
  const [notice, setNotice] = useState('Pick a block and use it. Actions update this page.');
  const [searchOpen, setSearchOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [agents, setAgents] = useState(INITIAL_AGENTS);
  const [opsOn, setOpsOn] = useState<Record<string, boolean>>({ qualifier: true, invoices: false });
  const [opsCurrent, setOpsCurrent] = useState('agents');
  const [autoCurrent, setAutoCurrent] = useState('home');
  const [flows, setFlows] = useState([
    { id: 'invoice-sync', label: 'Invoice sync', apps: [{ id: 'stripe', name: 'Stripe' }, { id: 'sheets', name: 'Sheets' }], runs: ['ok', 'ok', 'failed', 'ok', 'running'] as Array<'ok' | 'failed' | 'skipped' | 'running'> },
    { id: 'lead-route', label: 'Lead router', agent: { id: 'qualifier', busy: true }, runs: ['ok', 'ok', 'ok', 'skipped'] as Array<'ok' | 'failed' | 'skipped' | 'running'> },
  ]);
  const [platformCurrent, setPlatformCurrent] = useState('production');
  const [platformMode, setPlatformMode] = useState('home');
  const [unread, setUnread] = useState(3);
  const [researchCurrent, setResearchCurrent] = useState('notes');
  const [deep, setDeep] = useState(true);
  const [supportCurrent, setSupportCurrent] = useState('inbox');
  const [sessionMessages, setSessionMessages] = useState([
    { id: 'm1', from: 'you', to: 'research', text: 'Compare per-seat prices and keep a free tier.' },
    { id: 'm2', from: 'research', to: 'writer', text: 'Competitor Team plan is $24 per seat.' },
    { id: 'm3', from: 'writer', to: 'you', text: 'Draft copy is ready for the three plans.' },
  ]);
  const [sessionStatus, setSessionStatus] = useState<'running' | 'paused' | 'done'>('running');
  const [apps, setApps] = useState<DirectoryApp[]>([
    { id: 'stripe', name: 'Stripe', vendor: 'Stripe', description: 'Payments and invoices', categories: ['billing'], essential: true, connected: true },
    { id: 'slack', name: 'Slack', vendor: 'Slack', description: 'Team messages', categories: ['chat'], essential: true, connected: false },
    { id: 'github', name: 'GitHub', vendor: 'GitHub', description: 'Repos and pull requests', categories: ['dev'], connected: true },
    { id: 'hubspot', name: 'HubSpot', vendor: 'HubSpot', description: 'CRM tickets', categories: ['support'], connected: false },
    { id: 'notion', name: 'Notion', vendor: 'Notion', description: 'Pages and project docs', categories: ['dev'], connected: false },
    { id: 'linear', name: 'Linear', vendor: 'Linear', description: 'Issues from customer feedback', categories: ['dev'], connected: false },
  ]);
  const [clients, setClients] = useState<ContextClient[]>([
    {
      id: 'acme',
      name: 'Acme Corp',
      meta: 'Retail · Seattle',
      mark: 'AC',
      kpis: [
        { id: 'arr', label: 'ARR', value: '$240k', series: [180, 190, 210, 220, 240] },
        { id: 'nps', label: 'NPS', value: '46', series: [38, 41, 44, 45, 46] },
        { id: 'open', label: 'Open tickets', value: '3', series: [8, 6, 5, 4, 3] },
      ],
      finance: [{ id: 'mrr', label: 'MRR', value: '$20k' }, { id: 'overdue', label: 'Overdue', value: '$0' }],
      reports: [{ id: 'q4', name: 'Q4 review', detail: 'Renewal is on track if annual billing stays in place.' }],
      context: [
        { id: 'n1', kind: 'note', text: 'Prefers annual billing. See @Q4 review.', author: 'Priya', at: 'today' },
        { id: 'n2', kind: 'report', text: 'Q4 review attached', author: 'Priya', at: 'yesterday' },
        { id: 'n4', kind: 'files', text: 'Signed order form', author: 'Lee', files: [{ name: 'acme-order.pdf', type: 'pdf' }] },
        { id: 'n5', kind: 'integration', text: 'Billing synced', app: 'Stripe', connected: true },
      ],
    },
    {
      id: 'north',
      name: 'Northwind',
      meta: 'Internal',
      mark: 'NW',
      kpis: [{ id: 'arr', label: 'ARR', value: '$88k', series: [70, 74, 80, 84, 88] }],
      reports: [{ id: 'sandbox', name: 'Sandbox notes', detail: 'They asked for a sandbox before the Team plan.' }],
      context: [{ id: 'n3', kind: 'note', text: 'Asked for a sandbox environment.', author: 'Lee', at: '2d ago' }],
    },
  ]);
  const [tasks, setTasks] = useState<Task[]>([
    { key: 'PR-12', title: 'Fix checkout coupon', status: 'todo', labels: ['bug'], assignee: 'lee', starred: true },
    { key: 'PR-18', title: 'Write pricing copy', status: 'doing', labels: ['copy'], assignee: 'maya' },
    { key: 'PR-21', title: 'Ship launch checklist', status: 'done', labels: ['launch'], assignee: 'lee' },
    { key: 'PR-24', title: 'Review seat picker', status: 'doing', labels: ['launch'], assignee: 'maya' },
  ]);
  const [turns, setTurns] = useState<ChatTurn[]>([
    { role: 'user', text: 'How did revenue do last month?' },
    {
      role: 'assistant',
      text: 'Revenue finished at $128k, up 12% on last year.',
      kpis: [{ label: 'Revenue', value: '$128k', change: '+12%' }, { label: 'Orders', value: '1,842' }, { label: 'AOV', value: '$69' }],
      chart: { kind: 'trend', labels: ['W1', 'W2', 'W3', 'W4'], current: [28, 31, 34, 35], previous: [24, 26, 29, 30] },
      caption: 'Weekly revenue',
    },
  ]);
  const [issued, setIssued] = useState<string | null>(null);

  const days = useMemo(
    () => Array.from({ length: 180 }, (_, index) => ({
      date: new Date(NOW - (179 - index) * 86_400_000),
      revenue: 4200 + Math.round(1800 * Math.sin(index / 11) + index * 18),
      orders: 48 + Math.round(18 * Math.sin(index / 9) + index * 0.2),
      refunded: 40 + Math.round(12 * Math.sin(index / 13)),
    })),
    [],
  );

  const resolve = (id: string, status: MissionAgent['status'], message: string) => {
    setAgents((current) => mapAgents(current, id, { status, ended: Date.now() }));
    setNotice(message);
  };

  return (
    <div className={dark ? 'dark min-h-screen bg-slate-950 text-slate-100' : 'min-h-screen bg-slate-50 text-slate-900'} data-theme={dark ? 'dark' : 'default'}>
      <div className="mx-auto grid max-w-7xl gap-4 overflow-x-hidden p-4 lg:grid-cols-[240px_1fr]">
        <aside className="min-w-0 rounded-xl border bg-white p-3 dark:border-slate-700 dark:bg-slate-900">
          <h1 className="mb-2 text-sm font-semibold">Blocks</h1>
          <button type="button" className="mb-2 text-sm text-accent" onClick={() => setDark((value) => !value)}>{dark ? 'Light theme' : 'Dark theme'}</button>
          <div className="flex max-w-full gap-1 overflow-x-auto pb-1 lg:block lg:space-y-1 lg:overflow-visible">
            {BLOCKS.map((block) => (
              <button
                key={block.slug}
                type="button"
                className={`shrink-0 rounded px-2 py-1 text-left text-sm lg:block lg:w-full ${block.slug === slug ? 'bg-blue-50 text-blue-700 dark:bg-slate-800 dark:text-blue-200' : 'dark:text-slate-200'}`}
                onClick={() => { setSlug(block.slug); setSearchOpen(false); setNotice('Pick a block and use it. Actions update this page.'); }}
              >
                {block.name}
              </button>
            ))}
          </div>
        </aside>
        <main className="min-w-0 space-y-4">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="text-xl font-semibold">{BLOCKS.find((block) => block.slug === slug)?.name}</h2>
            <p className="text-sm text-slate-500" aria-live="polite">{notice}</p>
          </div>
          {searchOpen ? (
            <form
              className="rounded-xl border bg-white p-3"
              role="search"
              aria-label="Find an agent"
              onKeyDown={(event) => { if (event.key === 'Escape') setSearchOpen(false); }}
              onSubmit={(event) => {
                event.preventDefault();
                const match = [...agents.map((agent) => ({ id: agent.id, label: agent.name, kind: 'agent' as const })), { id: 'qualifier', label: 'Lead qualifier', kind: 'agent' as const }, { id: 'invoices', label: 'Invoice logger', kind: 'agent' as const }, ...BLOCKS.map((block) => ({ id: block.slug, label: block.name, kind: 'block' as const }))].find((item) => item.label.toLowerCase().includes(search.trim().toLowerCase()));
                if (match?.kind === 'block') setSlug(match.id as (typeof BLOCKS)[number]['slug']);
                if (match?.kind === 'agent' && (match.id === 'qualifier' || match.id === 'invoices')) setSlug('agent-ops-sidebar');
                setNotice(match ? `Opened ${match.label}` : search.trim() ? `No match for “${search.trim()}”` : 'Type an agent or block to open');
                setSearchOpen(false);
              }}
            >
              <label className="block text-sm">
                Find an agent
                <input autoFocus aria-label="Find an agent" placeholder="Search agents and blocks" className="mt-1 h-9 w-full rounded-md border px-3" value={search} onChange={(event) => setSearch(event.target.value)} />
              </label>
              <ul className="mt-2 space-y-1" aria-label="Matches">
                {[...agents.map((agent) => agent.name), 'Lead qualifier', 'Invoice logger', ...BLOCKS.map((block) => block.name)].filter((label, index, all) => all.indexOf(label) === index && (!search.trim() || label.toLowerCase().includes(search.trim().toLowerCase()))).slice(0, 8).map((label) => (
                  <li key={label}><button type="button" className="w-full rounded px-2 py-1 text-left text-sm hover:bg-slate-50" onClick={() => { setSearch(label); }}>{label}</button></li>
                ))}
              </ul>
              <div className="mt-2 flex gap-2">
                <button type="submit" className="rounded-md bg-slate-900 px-3 py-1 text-sm text-white">Open</button>
                <button type="button" className="rounded-md border px-3 py-1 text-sm" onClick={() => setSearchOpen(false)}>Cancel</button>
              </div>
            </form>
          ) : null}
          {slug === 'run-inspector' ? <RunInspector run={RUN} now={51_000} startedAt={0} /> : null}
          {slug === 'mission-control' ? (
            <MissionControl
              agents={agents}
              since={NOW - 45 * 60_000}
              now={NOW}
              events={[
                { id: 'e1', agent: 'research', at: NOW - 10 * 60_000, kind: 'done', title: 'Competitor comparison finished' },
                { id: 'e2', agent: 'release', at: NOW - 8 * 60_000, kind: 'needs', title: 'Merge the checkout fix' },
                { id: 'e3', agent: 'billing', at: NOW - 3 * 60_000, kind: 'failed', title: 'Refund to Acme Corp' },
              ]}
              onApprove={(agent) => resolve(agent.id, 'done', `Approved ${agent.task}`)}
              onReject={(agent) => resolve(agent.id, 'stopped', `Rejected ${agent.task}`)}
              onRetry={(agent) => resolve(agent.id, 'running', `Retrying ${agent.task}`)}
              onDismiss={(agent) => resolve(agent.id, 'done', `Dismissed ${agent.task}`)}
              onSelect={(agent) => setNotice(`Opened ${agent.name}: ${agent.task}`)}
            />
          ) : null}
          {slug === 'mission-timeline' ? (
            <MissionTimeline
              agents={agents}
              since={NOW - 45 * 60_000}
              now={NOW}
              events={[
                { id: 'e1', agent: 'research', at: NOW - 10 * 60_000, kind: 'done', title: 'Competitor comparison finished' },
                { id: 'e2', agent: 'release', at: NOW - 8 * 60_000, kind: 'needs', title: 'Merge the checkout fix' },
                { id: 'e3', agent: 'billing', at: NOW - 3 * 60_000, kind: 'failed', title: 'Refund to Acme Corp' },
              ]}
              onApprove={(agent) => resolve(agent.id, 'done', `Approved ${agent.task}`)}
              onReject={(agent) => resolve(agent.id, 'stopped', `Rejected ${agent.task}`)}
              onRetry={(agent) => resolve(agent.id, 'running', `Retrying ${agent.task}`)}
            />
          ) : null}
          {slug === 'agent-ops-sidebar' ? (
            <AgentOpsSidebar
              workspace={{ name: 'Northwind Ops', onSwitch: () => setNotice('Workspace switcher opened') }}
              search={{ label: 'Find an agent', shortcut: '/', onOpen: () => setSearchOpen(true) }}
              nav={[
                { id: 'agents', label: 'Agents', agent: true, meta: '8' },
                { id: 'runs', label: 'Runs' },
                { id: 'approvals', label: 'Approvals', badge: '2' },
              ]}
              agents={[
                { id: 'qualifier', name: 'Lead qualifier', on: opsOn.qualifier, busy: true, color: '#2563eb', runs: 214, tools: [{ id: 'hubspot', name: 'HubSpot' }, { id: 'slack', name: 'Slack' }] },
                { id: 'invoices', name: 'Invoice logger', on: opsOn.invoices, color: '#0f766e', runs: 48, tools: [{ id: 'stripe', name: 'Stripe' }] },
              ]}
              onToggleAgent={(id, on) => { setOpsOn((current) => ({ ...current, [id]: on })); setNotice(`${id} ${on ? 'running' : 'paused'}`); }}
              onSelectAgent={(id) => { setOpsCurrent(id); setNotice(`Opened ${id}`); }}
              activity={{ hours: [4, 6, 3, 8, 12, 9, 7, 11, 14, 10, 8, 6, 9, 13, 15, 12, 8, 5, 7, 9, 11, 10, 6, 4], retries: [14], status: { label: 'Healthy' } }}
              user={{ name: 'Priya Shah', detail: 'Ops lead', onSettings: () => setNotice('Ops settings opened') }}
              current={opsCurrent}
              onSelect={setOpsCurrent}
            />
          ) : null}
          {slug === 'automation-sidebar' ? (
            <AutomationSidebar
              workspace={{ name: 'Northwind Automations', plan: 'Pro', onSwitch: () => setNotice('Automation workspace switcher opened') }}
              create={{ label: 'New workflow', onClick: () => { setFlows((current) => [...current, { id: `flow-${current.length + 1}`, label: 'Untitled workflow', apps: [{ id: 'slack', name: 'Slack' }], runs: ['running'] }]); setNotice('Created a workflow'); } }}
              onSearch={() => setSearchOpen(true)}
              nav={[{ id: 'home', label: 'Home' }, { id: 'runs', label: 'Runs', live: true, badge: '1' }]}
              flows={{ label: 'Pinned', items: flows, onAdd: () => setNotice('Pin a workflow from the list') }}
              usage={{ label: 'Task runs', used: 8200, limit: 10000, detail: 'Resets Jan 1', action: { label: 'Raise limit', onClick: () => setNotice('Limit request sent') } }}
              user={{ name: 'Priya Shah', detail: 'Ops lead', onSettings: () => setNotice('Automation settings opened') }}
              current={autoCurrent}
              onSelect={setAutoCurrent}
            />
          ) : null}
          {slug === 'platform-sidebar' ? (
            <PlatformSidebar
              workspace={{ name: 'Northwind AI', onSwitch: () => setNotice('Platform switcher opened') }}
              modes={[{ id: 'home', label: 'Home' }, { id: 'ask', label: 'Ask', agent: true }]}
              mode={platformMode}
              onModeChange={(id) => { setPlatformMode(id); setNotice(id === 'ask' ? 'Assistant view' : 'App view'); }}
              onSearch={() => setSearchOpen(true)}
              notifications={{ unread, onOpen: () => { setUnread(0); setNotice('Notifications cleared'); } }}
              nav={platformMode === 'ask'
                ? [{ id: 'ask', label: 'Ask the assistant', agent: true }, { id: 'history', label: 'Recent questions', meta: '6' }]
                : [{ id: 'models', label: 'Models', meta: '12' }, { id: 'agents', label: 'Agents', agent: true, meta: '4' }]}
              spaces={{
                label: 'Environments',
                items: [
                  { id: 'production', label: 'Production', status: 'live', meta: 'v1.18' },
                  { id: 'staging', label: 'Staging', status: 'deploying', meta: 'v1.19-rc' },
                ],
                onAdd: () => setNotice('New environment draft opened'),
              }}
              usage={{ label: 'GPU hours', detail: 'Dec', value: 0.62, onClick: () => setNotice('GPU hours detail opened') }}
              links={[{ id: 'docs', label: 'Documentation', onClick: () => setNotice('Documentation opened') }]}
              user={{ name: 'Priya Shah', detail: 'Platform', onMenu: () => setNotice('Platform account menu opened') }}
              current={platformCurrent}
              onSelect={setPlatformCurrent}
            />
          ) : null}
          {slug === 'research-sidebar' ? (
            <ResearchSidebar
              brand={{ name: 'Fieldnote' }}
              primary={{ label: 'Start a brief', shortcut: '⌘N', onClick: () => setNotice('New brief started') }}
              onSearch={() => setSearchOpen(true)}
              nav={[{ id: 'sources', label: 'Sources', meta: '126' }, { id: 'projects', label: 'Projects' }]}
              notebook={{ title: 'Checkout interviews', items: [{ id: 'notes', label: 'Interview notes', meta: '12' }, { id: 'ask', label: 'Ask this project', agent: true }] }}
              history={{ label: 'Recent', items: [{ id: 'r1', label: 'Pricing teardown', meta: '2h' }], onShowAll: () => setNotice('All recent research') }}
              model={{ name: 'Scout 2', onClick: () => setNotice('Model picker opened') }}
              deepResearch={deep}
              onDeepResearchChange={(on) => { setDeep(on); setNotice(on ? 'Deep research on' : 'Deep research off'); }}
              sources={{ count: 126, apps: [{ id: 'drive', name: 'Drive' }], onClick: () => setNotice('Sources opened') }}
              user={{ name: 'Maya Chen', detail: 'Research', onClick: () => setNotice('Research profile opened') }}
              current={researchCurrent}
              onSelect={setResearchCurrent}
            />
          ) : null}
          {slug === 'support-sidebar' ? (
            <SupportSidebar
              workspace={{ name: 'Northwind Support' }}
              onSearch={() => setSearchOpen(true)}
              nav={[
                { id: 'inbox', label: 'Inbox', badge: 18 },
                { id: 'mentions', label: 'Mentions', dot: true },
                { id: 'drafts', label: 'Agent drafts', agent: { id: 'desk', busy: true }, meta: 4 },
              ]}
              groups={[
                { id: 'views', label: 'Views', items: [{ id: 'all', label: 'All conversations', children: [{ id: 'open', label: 'Open', meta: 12 }, { id: 'snoozed', label: 'Snoozed', meta: 3 }] }] },
                { id: 'team', label: 'Team', items: [{ id: 'lee', label: 'Lee', person: { presence: 'online' } }, { id: 'maya', label: 'Maya', person: { presence: 'away' } }, { id: 'priya', label: 'Priya', person: { presence: 'online' } }] },
              ]}
              sla={{ label: 'First reply', value: '12m', onTime: 42, atRisk: 5, breached: 2, onClick: () => setNotice('SLA detail opened') }}
              user={{ name: 'Lee Park', detail: 'Support', onSettings: () => setNotice('Support settings opened') }}
              current={supportCurrent}
              onSelect={setSupportCurrent}
            />
          ) : null}
          {slug === 'agent-overview' ? (
            <AgentOverview
              title="Lead qualifier"
              subtitle="This week"
              activity={{ title: 'Tool calls', tools: [{ id: 'hubspot', name: 'HubSpot', calls: 820 }, { id: 'slack', name: 'Slack', calls: 410 }, { id: 'search', name: 'search_web', calls: 260 }, { id: 'mail', name: 'Gmail', calls: 180 }, { id: 'sheet', name: 'Sheets', calls: 136 }], days: Array.from({ length: 14 }, (_, index) => ({ label: String(13 + index), counts: { hubspot: 20 + index, slack: 10, search: 8, mail: 6, sheet: 4 } })), onAction: () => setNotice('Opened tool calls') }}
              timeSplit={{ title: 'Time this week', slices: [{ name: 'Working', value: 24 }, { name: 'Tool calls', value: 6 }, { name: 'Waiting on you', value: 10 }, { name: 'Idle', value: 4 }], onAction: () => setNotice('Opened time split') }}
              budget={{ title: 'Tokens per run', limit: 250000, models: [{ id: 'opus', name: 'Opus 5.5' }, { id: 'gpt', name: 'GPT-5' }], runs: [{ name: 'Mon', value: 120000, model: 'opus' }, { name: 'Tue', value: 180000, model: 'gpt' }, { name: 'Wed', value: 90000, model: 'opus' }, { name: 'Thu', value: 270000, model: 'gpt' }, { name: 'Fri', value: 150000, model: 'opus' }], onAction: () => setNotice('Opened token budget') }}
              latency={{ title: 'Response time', target: 900, points: [{ name: '09:00', value: 820, p50: 820, p95: 1100 }, { name: '11:00', value: 640, p50: 640, p95: 880 }, { name: '13:00', value: 910, p50: 910, p95: 1240 }, { name: '15:00', value: 700, p50: 700, p95: 860 }], onAction: () => setNotice('Opened response time') }}
              transit={{ title: 'Customer migration', status: 'running', progress: 0.4, from: { code: 'Postgres', label: 'prod-eu-1' }, to: { code: 'Supabase', label: 'eu-central-1' }, eta: 498000, onAction: () => setNotice('Opened migration') }}
              window={{ title: 'Next run', start: 9, now: 14, label: 'Reindex search · 1h 00m', onAction: () => setNotice('Opened run window'), onChange: (start, end) => setNotice(`Run window ${start}–${end}`) }}
            />
          ) : null}
          {slug === 'live-session' ? (
            <LiveSession
              task="Compare per-seat prices"
              agents={[{ id: 'research', name: 'Researcher' }, { id: 'writer', name: 'Writer' }]}
              messages={sessionMessages}
              steps={[
                { id: 'prices', title: 'Compare per-seat prices', agent: 'research', status: 'done', duration: 84_000 },
                { id: 'copy', title: 'Draft the copy for the three plans', agent: 'writer', status: sessionStatus === 'paused' ? 'pending' : 'active' },
                { id: 'price', title: 'Pick the Team price', agent: 'you', status: 'pending' },
              ]}
              context={{ parts: [{ name: 'System prompt', tokens: 4200 }, { name: 'Tools', tokens: 12800 }, { name: 'Files', tokens: 12800 }, { name: 'Conversation', tokens: 18000 }, { name: 'Memory', tokens: 3900 }], limit: 200000, model: 'Opus' }}
              live={sessionStatus === 'running'}
              status={sessionStatus}
              onSend={(message) => { setSessionMessages((current) => [...current, { id: `m-${current.length + 1}`, from: 'you', to: message.to, text: message.text }]); setNotice('Message sent to the team'); }}
              onPause={() => { setSessionStatus('paused'); setNotice('Session paused'); }}
              onResume={() => { setSessionStatus('running'); setNotice('Session resumed'); }}
            />
          ) : null}
          {slug === 'workflow-monitor' ? (
            <WorkflowMonitor
              title="Vendor onboarding"
              agent={{ agent: 'Portal agent', model: 'Sonnet', url: 'https://vendors.example/login', steps: [{ title: 'Open login' }, { title: 'Submit form' }, { title: 'Confirm vendor' }], current: 1, status: 'running', control: 'agent' }}
              runs={[
                { id: 'login', title: 'Login', status: 'done', start: NOW - 50_000, end: NOW - 30_000, phases: [{ kind: 'click', start: NOW - 46_000, end: NOW - 46_000, label: 'Sign in' }, { kind: 'entry', start: NOW - 42_000, end: NOW - 36_000, label: 'Email' }] },
                { id: 'form', title: 'Vendor form', status: 'running', start: NOW - 30_000, phases: [{ kind: 'click', start: NOW - 22_000, end: NOW - 22_000, label: 'Company' }, { kind: 'entry', start: NOW - 18_000, end: NOW - 8_000, label: 'Notes' }] },
              ]}
              from={NOW - 60_000}
              to={NOW}
              now={NOW}
              onOpen={(id) => setNotice(id === 'form' ? 'Opened the vendor form' : `Opened ${id}`)}
              onTakeOver={() => setNotice('You have the screen')}
              onHandBack={() => setNotice('Screen handed back to the agent')}
            />
          ) : null}
          {slug === 'agent-gallery' ? (
            <AgentGallery
              title="Agents that run your playbook"
              subtitle="Give each agent its steps, tools and limits – then let it work inside the tools your team already uses."
              items={[
                { id: 'support', name: 'Support triage', description: 'Reads a ticket, sets priority, and drafts the reply.', colors: ['#1d4ed8', '#93c5fd'], trigger: 'Ticket created', owner: 'Lena Hart', initials: 'LH', stats: { runs: 41, success: '97%', saved: '6.1h', escalated: 7 }, steps: ['Read the ticket and detect the product area', 'Set priority from plan and sentiment', 'Assign the team and post a summary'], skills: ['Inbox', 'Refunds'], guardrail: 'Cannot close tickets', context: [{ author: 'Jonas Weber', text: 'Read the ticket and detect the product area.', when: 'today' }, { author: 'Mara Lindqvist', text: 'Weekly summary generated.', when: '1d ago' }] },
                { id: 'research', name: 'Lead enrichment', description: 'Looks up the company and scores the lead.', colors: ['#0f766e', '#99f6e4'], trigger: 'Lead added', owner: 'Lena Hart', initials: 'LH', stats: { runs: 64, success: '98%', saved: '6.4h', escalated: 3 }, steps: ['Look up the company by email domain', 'Add size, industry and location', 'Score the lead and notify the owner above 80'], skills: ['Search', 'CRM'], guardrail: 'Cannot change lead owner', context: [{ author: 'Jonas Weber', text: 'Look up the company by email domain.', when: 'today' }] },
                { id: 'ops', name: 'Meeting recap', description: 'Writes decisions, owners, and follow-up tasks.', colors: ['#9a3412', '#fdba74'], trigger: 'Call ended', owner: 'Lena Hart', initials: 'LH', stats: { runs: 163, success: '95%', saved: '8.3h', escalated: 1 }, steps: ['Pull the transcript', 'Write a short recap', 'Create follow-up tasks'], skills: ['Notes', 'Tasks'], guardrail: 'Cannot email external guests', context: [{ author: 'Mara Lindqvist', text: 'Write a short recap with decisions and owners.', when: '2d ago' }] },
                { id: 'churn', name: 'Churn watch', description: 'Spots accounts that go quiet and suggests a save play.', colors: ['#6d28d9', '#ddd6fe'], trigger: 'Usage drops 30%', owner: 'Lena Hart', initials: 'LH', stats: { runs: 183, success: '97%', saved: '3.3h', escalated: 7 }, steps: ['Compare weekly usage', 'Check open tickets and NPS', 'Draft a check-in'], skills: ['Usage', 'NPS'], guardrail: 'Cannot offer discounts' },
                { id: 'onboard', name: 'Onboarding coach', description: 'Walks a new workspace through setup.', colors: ['#0f766e', '#ccfbf1'], trigger: 'Workspace created', owner: 'Lena Hart', initials: 'LH', stats: { runs: 28, success: '99%', saved: '4.2h', escalated: 0 }, steps: ['Invite the team', 'Connect Slack', 'Publish the first playbook'], skills: ['Slack', 'Docs'], guardrail: 'Cannot invite external guests' },
                { id: 'content', name: 'Content review', description: 'Checks drafts against the brand voice.', colors: ['#9a3412', '#fed7aa'], trigger: 'Draft submitted', owner: 'Lena Hart', initials: 'LH', stats: { runs: 72, success: '94%', saved: '5.0h', escalated: 2 }, steps: ['Read the draft', 'Flag claims without a source', 'Return a short review'], skills: ['Docs', 'Search'], guardrail: 'Cannot publish' },
                { id: 'release', name: 'Release notes', description: 'Turns merged pull requests into notes.', colors: ['#1e3a8a', '#bfdbfe'], trigger: 'Release tagged', owner: 'Lena Hart', initials: 'LH', stats: { runs: 19, success: '100%', saved: '2.4h', escalated: 0 }, steps: ['Collect merged pull requests', 'Group them by area', 'Draft the notes'], skills: ['GitHub', 'Docs'], guardrail: 'Cannot ship a release' },
              ]}
            />
          ) : null}
          {slug === 'app-directory' ? (
            <AppDirectory
              apps={apps}
              categories={[{ id: 'billing', label: 'Billing' }, { id: 'chat', label: 'Chat' }, { id: 'dev', label: 'Dev' }, { id: 'support', label: 'Support' }]}
              subtitle="Connect the tools this workspace uses"
              onToggle={(app, connected) => { setApps((current) => current.map((item) => (item.id === app.id ? { ...item, connected } : item))); setNotice(`${connected ? 'Connected' : 'Disconnected'} ${app.name}`); }}
            />
          ) : null}
          {slug === 'client-context' ? (
            <ClientContext
              clients={clients}
              me={{ name: 'Priya Shah' }}
              onAddContext={(clientId, text) => { setClients((current) => current.map((client) => client.id === clientId ? { ...client, context: [{ id: `n-${Date.now()}`, kind: 'note', text, author: 'Priya Shah' }, ...client.context] } : client)); setNotice('Context added'); }}
              onCreateClient={(name) => { setClients((current) => [...current, { id: `c-${current.length + 1}`, name, context: [] }]); setNotice(`Created ${name}`); }}
            />
          ) : null}
          {slug === 'invoice-credit' ? (
            <>
              <InvoiceCredit
                seller={{ name: 'Northwind Labs', lines: ['18 Market Street', 'San Francisco'] }}
                buyer={{ name: 'Acme Corp', lines: ['90 King Street', 'Seattle'] }}
                invoiceNo="INV-2041"
                creditNo="CN-2041"
                invoiceDate="Dec 1, 2026"
                dueDate="Dec 31, 2026"
                period="November 2026"
                lines={[
                  { id: 'seats', name: 'Team seats', qty: 12, rate: 24, tax: 0.08 },
                  { id: 'support', name: 'Priority support', qty: 1, rate: 200, tax: 0.08 },
                  { id: 'usage', name: 'API calls (per 1k)', qty: 1840, rate: 0.42, tax: 0.08, group: 'Metered usage' },
                  { id: 'credit', name: 'Launch discount', qty: 1, rate: -50, tax: 0 },
                ]}
                currency="USD"
                onIssue={(_credits, total) => { setIssued(`Issued credit for ${total.toFixed(2)}`); setNotice('Credit note issued'); }}
              />
              {issued ? <p className="text-sm text-emerald-700">{issued}</p> : null}
            </>
          ) : null}
          {slug === 'kpi-board' ? (
            <KpiBoard
              title="Dashboard"
              ranges={[{ id: '7d', label: 'Last 7 days' }, { id: '30d', label: 'Last 30 days' }]}
              defaultRange="30d"
              segments={[{ id: 'all', label: 'All items' }, { id: 'team', label: 'Team' }]}
              data={{
                '7d': {
                  stats: [{ id: 'rev', label: 'Total revenue', value: '$4,280', change: 0.08, series: [480, 520, 610, 590, 700, 680, 700] }, { id: 'mail', label: 'Emails sent', value: '4,120', change: 0.04, series: [420, 510, 560, 600, 640, 680, 710] }, { id: 'ref', label: 'Refunds', value: '18', change: 0.12, lowerIsBetter: true, series: [1, 4, 2, 8, 3, 6, 2] }],
                  overview: { labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'], current: [3, 4, 3, 5, 6, 4, 3], previous: [3, 3, 4, 4, 5, 3, 3], segments: { team: { current: [2, 2, 2, 3, 3, 2, 2], previous: [1, 2, 2, 2, 2, 2, 2] } } },
                  focus: { label: 'Team plan', value: '128 seats', series: [12, 14, 15, 16, 18, 18, 19] },
                },
                '30d': {
                  stats: [{ id: 'rev', label: 'Total revenue', value: '$18,272', change: 0.205, series: [28, 31, 34, 35] }, { id: 'mail', label: 'Emails sent', value: '163,630', change: 0.181, series: [420, 450, 470, 502] }, { id: 'ref', label: 'Refunds', value: '280', change: 0.352, lowerIsBetter: true, series: [4, 5, 6, 6] }],
                  overview: { labels: ['W1', 'W2', 'W3', 'W4'], current: [28, 31, 34, 35], previous: [24, 26, 29, 30], segments: { team: { current: [12, 13, 15, 16], previous: [10, 11, 12, 13] } } },
                  focus: { label: 'Team plan', value: '512 seats', series: [110, 120, 126, 128] },
                },
              }}
              setup={{ label: 'Set up', onClick: () => setNotice('Team plan setup opened') }}
              action={{ label: 'Open plan', onClick: () => setNotice('Team plan opened') }}
            />
          ) : null}
          {slug === 'metrics-dashboard' ? (
            <MetricsDashboard
              data={days}
              products={[{ name: 'Team plan', share: 0.46 }, { name: 'Pro plan', share: 0.31 }, { name: 'Starter', share: 0.23 }]}
              channels={[{ name: 'Direct', share: 0.4 }, { name: 'Partners', share: 0.35 }, { name: 'Search', share: 0.25 }]}
              onExport={(range, metric) => setNotice(`Exported ${metric} for ${range}`)}
            />
          ) : null}
          {slug === 'revenue-chat' ? (
            <RevenueChat
              turns={turns}
              starters={['How did revenue do last month?', 'Which plan grew fastest?']}
              onAsk={(question, focus) => {
                const asked = question.toLowerCase();
                const plan = asked.includes('plan') || asked.includes('seat');
                const region = asked.includes('region') || asked.includes('europe');
                const forecast = asked.includes('forecast') || asked.includes('q4');
                const churn = asked.includes('churn');
                setTurns((current) => [...current, { role: 'user', text: question, quote: focus?.label }, {
                  role: 'assistant',
                  text: focus
                    ? `${focus.label} ran from ${focus.detail}.`
                    : plan
                      ? 'Team grew fastest, from 110 to 128 seats this month.'
                      : region
                        ? 'Europe still brings in half of revenue, and North America grew fastest.'
                        : forecast
                          ? 'Q4 is on track for $412k if weekly revenue holds near $35k.'
                          : churn
                            ? 'Churn settled at 2.1%, down 0.6 points from last quarter.'
                            : 'Revenue finished at $128k, up 12% on last year, with the jump in the last two weeks.',
                  kpis: plan
                    ? [{ label: 'Team seats', value: '128', change: '+16%' }, { label: 'Pro seats', value: '86', change: '+4%' }]
                    : churn
                      ? [{ label: 'Churn', value: '2.1%', change: '−0.6%' }, { label: 'Revenue', value: '$128k', change: '+12%' }]
                      : [{ label: 'Revenue', value: '$128k', change: '+12%' }, { label: 'Orders', value: '1,842' }, { label: 'AOV', value: '$69' }],
                  chart: plan || region
                    ? { kind: 'split', groups: [{ name: region ? 'Regions' : 'Plans', parts: region ? [{ name: 'Europe', value: 613 }, { name: 'North America', value: 421 }, { name: 'Asia-Pacific', value: 161 }] : [{ name: 'Team', value: 46 }, { name: 'Pro', value: 31 }, { name: 'Starter', value: 23 }] }] }
                    : forecast
                      ? { kind: 'forecast', labels: ['W1', 'W2', 'W3', 'W4', 'W5'], current: [28, 31, 34, 35, 36], previous: [24, 26, 29, 30, 32] }
                      : { kind: 'trend', labels: ['W1', 'W2', 'W3', 'W4'], current: [28, 31, 34, 35], previous: [24, 26, 29, 30] },
                  caption: plan ? 'Plan mix' : region ? 'Region split' : forecast ? 'Q4 forecast' : 'Weekly revenue',
                }]);
              }}
            />
          ) : null}
          {slug === 'pricing-plans' ? (
            <PricingPlans
              subtitle="Switch billing to compare yearly savings"
              plans={[
                { id: 'starter', name: 'Starter', monthly: 12, yearly: 10, features: [{ label: '3 agents', included: true }, { label: 'SSO', included: false }], details: ['Email support'], onSelect: () => setNotice('Starter selected') },
                { id: 'team', name: 'Team', monthly: 24, yearly: 20, badge: 'Popular', features: [{ label: '20 agents', included: true }, { label: 'SSO', included: true }], details: ['Shared inbox'], onSelect: () => setNotice('Team selected') },
                { id: 'enterprise', name: 'Enterprise', features: [{ label: 'Unlimited agents', included: true }, { label: 'SSO', included: true }], details: ['Dedicated support'], onSelect: () => setNotice('Enterprise selected') },
              ]}
            />
          ) : null}
          {slug === 'task-board' ? (
            <TaskBoard
              path={['Launch', 'Sprint 14']}
              tasks={tasks}
              statuses={[{ id: 'todo', label: 'To do' }, { id: 'doing', label: 'Doing' }, { id: 'done', label: 'Done' }]}
              labels={[{ id: 'bug', label: 'Bug' }, { id: 'copy', label: 'Copy' }, { id: 'launch', label: 'Launch' }]}
              people={[{ id: 'lee', name: 'Lee Park' }, { id: 'maya', name: 'Maya Chen' }]}
              onChange={(next) => { setTasks(next); setNotice('Board updated'); }}
            />
          ) : null}
          {slug === 'logo-marquee' ? (
            <div className="space-y-3 rounded-xl border bg-white p-6">
              <p className="text-center text-[10px] font-medium uppercase tracking-[0.5px] text-slate-500">Trusted by teams at</p>
              <LogoMarquee
                rows={2}
                labels="beside"
                logos={[
                  { name: 'Northwind', href: '#northwind', color: '#1d4ed8' },
                  { name: 'Acme', href: '#acme', color: '#0f766e' },
                  { name: 'Fieldnote', href: '#fieldnote', color: '#9a3412' },
                  { name: 'Ledgerline', href: '#ledgerline', color: '#6d28d9' },
                  { name: 'Harbor', href: '#harbor', color: '#0369a1' },
                  { name: 'Pine', href: '#pine', color: '#3f6212' },
                  { name: 'Copperleaf', href: '#copperleaf', color: '#b45309' },
                  { name: 'Quillstack', href: '#quillstack', color: '#be185d' },
                ]}
              />
            </div>
          ) : null}
          {slug === 'testimonial-wall' ? (
            <div className="space-y-4">
              <h3 className="text-center text-2xl font-medium">Loved by product teams</h3>
              <TestimonialWall
                items={[
                  { quote: 'The run inspector put the failed checkout test on the card that made the call.', name: 'Lena Hartmann', role: 'Design Lead', company: 'Fieldnote', rating: 5, verified: true },
                  { quote: 'Mission control is the morning check-in: what finished, what failed, what needs me.', name: 'Jonas Weber', role: 'Staff Engineer', company: 'Ledgerline', rating: 5 },
                  { quote: 'The ops sidebar lets us pause a noisy agent without opening its run.', name: 'Priya Shah', role: 'Ops lead', company: 'Northwind', rating: 4 },
                  { quote: 'We review a live session with the plan and the conversation on one screen.', name: 'Lee Park', role: 'Support', company: 'Northwind', verified: true },
                  { quote: 'KPI Board is the top of the Monday dashboard. Range changes move every card together.', name: 'Maya Chen', role: 'Research', company: 'Fieldnote', rating: 5 },
                  { quote: 'Invoice and credit note sit like paper. I can credit one line without leaving the page.', name: 'Camille Roux', role: 'Finance', company: 'Harbor', rating: 4, verified: true },
                ]}
              />
            </div>
          ) : null}
        </main>
      </div>
    </div>
  );
}
