import { cleanup, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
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
import { AGENTS, DAYS, NOW, RUN } from './block-fixtures';

function seen() {
  const labels = [...document.body.querySelectorAll('[aria-label], [placeholder], [title]')].map((node) => `${node.getAttribute('aria-label') ?? ''} ${node.getAttribute('placeholder') ?? ''} ${node.getAttribute('title') ?? ''}`).join(' ');
  return `${document.body.textContent ?? ''} ${labels}`;
}

function expectSeen(value: string | RegExp) {
  if (typeof value === 'string') expect(seen()).toContain(value);
  else expect(seen()).toMatch(value);
}

function rootClass(className: string) {
  expect(document.body.querySelector(`.${className}`)).toBeTruthy();
}

const galleryItems = [
  { id: 'support', name: 'Support desk', description: 'Answers tickets', colors: ['#1d4ed8', '#93c5fd'] as [string, string], trigger: 'Ticket created', steps: ['Read'], skills: ['Slack'], guardrail: 'Ask first' },
  { id: 'research', name: 'Field research', description: 'Collects sources', colors: ['#0f766e', '#99f6e4'] as [string, string] },
];

const kpiData = {
  '7d': { stats: [{ id: 'rev', label: 'Net revenue', value: '$4k', change: 0.1 }], overview: { labels: ['Mon'], current: [3], previous: [2], segments: { team: { current: [9], previous: [8] }, pro: { current: [1], previous: [1] } } }, focus: { label: 'Team plan', value: '12 seats', series: [12] } },
  '30d': { stats: [{ id: 'rev', label: 'Net revenue', value: '$128k', change: 0.12 }], overview: { labels: ['W1'], current: [28], previous: [24], segments: { team: { current: [18], previous: [16] }, pro: { current: [4], previous: [3] } } }, focus: { label: 'Team plan', value: '512 seats', series: [110] } },
};

const invoiceBase = {
  seller: { name: 'Harbor Labs', lines: ['18 Dock Street'] },
  buyer: { name: 'Northwind GmbH', lines: ['90 King Street'] },
  invoiceNo: 'INV-9001',
  creditNo: 'CN-9001',
  lines: [{ id: 'seats', name: 'Team seats', qty: 2, rate: 40, tax: 0.1 }],
};

export async function assertBlockProp(subject: string, criterion: string) {
  const prop = criterion.match(/^`([^`]+)`/)?.[1] ?? '';
  const user = userEvent.setup();
  cleanup();

  if (prop === 'className') {
    if (subject === 'Agent Gallery') {
      render(<AgentGallery className="criterion-root" items={galleryItems} />);
    } else if (subject === 'Agent Overview') {
      render(<AgentOverview className="criterion-root" title="Lead qualifier" />);
    } else if (subject === 'App Directory') {
      render(<AppDirectory className="criterion-root" apps={[{ id: 'slack', name: 'Slack', categories: ['chat'] }]} categories={[{ id: 'chat', label: 'Chat' }]} />);
    } else if (subject === 'Client Context') {
      render(<ClientContext className="criterion-root" me={{ name: 'Priya Shah' }} clients={[{ id: 'acme', name: 'Acme Corp', context: [] }]} />);
    } else if (subject === 'Invoice & Credit Note') {
      render(<InvoiceCredit className="criterion-root" {...invoiceBase} />);
    } else if (subject === 'KPI Board') {
      render(<KpiBoard className="criterion-root" ranges={[{ id: '30d', label: 'Last 30 days' }]} data={kpiData} />);
    } else if (subject === 'Live Session') {
      render(<LiveSession className="criterion-root" task="Compare prices" agents={[{ id: 'research', name: 'Researcher' }]} messages={[]} steps={[]} />);
    } else if (subject === 'Logo Marquee') {
      render(<LogoMarquee className="criterion-root" logos={[{ name: 'Northwind' }]} />);
    } else if (subject === 'Metrics Dashboard') {
      render(<MetricsDashboard className="criterion-root" data={DAYS} products={[{ name: 'Team plan', share: 0.4 }]} channels={[{ name: 'Direct', share: 0.3 }]} />);
    } else if (subject === 'Mission Control') {
      render(<MissionControl className="criterion-root" agents={AGENTS} events={[]} since={NOW - 1000} now={NOW} />);
    } else if (subject === 'Mission Timeline') {
      render(<MissionTimeline className="criterion-root" agents={AGENTS} events={[]} since={NOW - 1000} now={NOW} />);
    } else if (subject === 'Pricing Plans') {
      render(<PricingPlans className="criterion-root" plans={[{ id: 'team', name: 'Team', monthly: 24, yearly: 20, features: [{ label: 'SSO', included: true }] }]} />);
    } else if (subject === 'Revenue Chat') {
      render(<RevenueChat className="criterion-root" turns={[{ role: 'user', text: 'How did revenue do?' }]} />);
    } else if (subject === 'Run Inspector') {
      render(<RunInspector className="criterion-root" run={RUN} now={12_000} />);
    } else if (subject === 'Task Board') {
      render(<TaskBoard className="criterion-root" tasks={[{ key: 'PR-1', title: 'Ship the coupon fix', status: 'todo' }]} statuses={[{ id: 'todo', label: 'To do' }]} labels={[]} people={[]} />);
    } else if (subject === 'Testimonial Wall') {
      render(<TestimonialWall className="criterion-root" items={[{ quote: 'The wall holds up.', name: 'Lena Hartmann' }]} />);
    } else if (subject === 'Workflow Monitor') {
      render(<WorkflowMonitor className="criterion-root" title="Vendor onboarding" agent={{ agent: 'Portal agent', steps: [{ title: 'Open login' }] }} runs={[{ id: 'login', title: 'Login', status: 'done' }]} />);
    } else if (subject === 'Agent Ops Sidebar') {
      render(<AgentOpsSidebar className="criterion-root" workspace={{ name: 'Northwind Ops' }} />);
    } else if (subject === 'Automation Sidebar') {
      render(<AutomationSidebar className="criterion-root" workspace={{ name: 'Northwind Automations' }} />);
    } else if (subject === 'Platform Sidebar') {
      render(<PlatformSidebar className="criterion-root" workspace={{ name: 'Northwind AI' }} />);
    } else if (subject === 'Research Sidebar') {
      render(<ResearchSidebar className="criterion-root" brand={{ name: 'Fieldnote' }} />);
    } else if (subject === 'Support Sidebar') {
      render(<SupportSidebar className="criterion-root" workspace={{ name: 'Northwind Support' }} />);
    } else {
      throw new Error(`className is not asserted for ${subject}`);
    }
    rootClass('criterion-root');
    return;
  }

  if (subject === 'Agent Gallery') {
    if (prop === 'title') {
      render(<AgentGallery title="Fleet gallery" items={galleryItems} />);
      expect(screen.getByRole('heading', { name: 'Fleet gallery' })).toBeInTheDocument();
      return;
    }
    if (prop === 'subtitle') {
      render(<AgentGallery subtitle="Pick a panel" items={galleryItems} />);
      expect(screen.getByText('Pick a panel')).toBeInTheDocument();
      return;
    }
    if (prop === 'items') {
      render(<AgentGallery items={galleryItems} defaultIndex={0} />);
      expect(screen.getByRole('heading', { name: 'Support desk' })).toBeInTheDocument();
      expect(screen.getByText('Answers tickets')).toBeInTheDocument();
      expect(screen.getByText(/Ticket created/)).toBeInTheDocument();
      return;
    }
    if (prop === 'defaultIndex') {
      render(<AgentGallery defaultIndex={1} items={galleryItems} />);
      expect(screen.getByRole('heading', { name: 'Field research' })).toBeInTheDocument();
      return;
    }
  }

  if (subject === 'Agent Overview') {
    if (prop === 'title') {
      render(<AgentOverview title="Lead qualifier" />);
      expect(screen.getByRole('heading', { name: 'Lead qualifier' })).toBeInTheDocument();
      cleanup();
      render(<AgentOverview />);
      expect(screen.queryByRole('heading')).toBeNull();
      expect(screen.getByRole('region', { name: 'Agent overview' })).toBeInTheDocument();
      return;
    }
    if (prop === 'subtitle') {
      render(<AgentOverview title="Lead qualifier" subtitle="This week" />);
      expect(screen.getByText('This week')).toBeInTheDocument();
      return;
    }
    if (prop === 'activity') {
      render(<AgentOverview activity={{ title: 'Tool Activity', tools: [{ name: 'HubSpot', calls: 4 }], days: [{ name: 'Mon', calls: 4 }] }} />);
      expect(screen.getByRole('region', { name: 'Tool Activity' })).toBeInTheDocument();
      expectSeen('HubSpot');
      return;
    }
    if (prop === 'timeSplit') {
      render(<AgentOverview timeSplit={{ title: 'Agent Time Split', slices: [{ name: 'Research', value: 40 }] }} />);
      expect(screen.getByRole('region', { name: 'Agent Time Split' })).toBeInTheDocument();
      expectSeen('Research');
      return;
    }
    if (prop === 'budget') {
      render(<AgentOverview budget={{ title: 'Token Budget', limit: 200000, runs: [{ name: 'Mon', value: 12000 }] }} />);
      expect(screen.getByRole('region', { name: 'Token Budget' })).toBeInTheDocument();
      expectSeen('Mon');
      return;
    }
    if (prop === 'latency') {
      render(<AgentOverview latency={{ title: 'Latency Range', points: [{ name: '09:00', value: 820 }] }} />);
      expect(screen.getByRole('region', { name: 'Latency Range' })).toBeInTheDocument();
      expectSeen('09:00');
      return;
    }
    if (prop === 'transit') {
      render(<AgentOverview transit={{ title: 'Run Transit', status: 'running', progress: 0.4, from: 'Planner', to: 'Writer' }} />);
      expect(screen.getByRole('region', { name: 'Run Transit' })).toBeInTheDocument();
      expectSeen('Writer');
      return;
    }
    if (prop === 'window') {
      render(<AgentOverview window={{ title: 'Run Window', start: 9, end: 17, now: 14, agent: 'Writer' }} />);
      expect(screen.getByRole('region', { name: 'Run Window' })).toBeInTheDocument();
      expectSeen('Writer');
      return;
    }
  }

  if (subject === 'App Directory') {
    if (prop === 'apps') {
      render(<AppDirectory apps={[{ id: 'notion', name: 'Notion', vendor: 'Notion', description: 'Docs', categories: ['docs'], essential: true, connected: false }]} categories={[{ id: 'docs', label: 'Docs' }]} />);
      expect(screen.getByText('Notion')).toBeInTheDocument();
      expect(screen.getAllByText('Docs').length).toBeGreaterThan(0);
      expect(screen.getByRole('button', { name: /Connect Notion/ })).toBeInTheDocument();
      return;
    }
    if (prop === 'categories') {
      render(<AppDirectory apps={[{ id: 'notion', name: 'Notion', categories: ['docs'] }]} categories={[{ id: 'docs', label: 'Docs' }]} />);
      expect(screen.getByRole('button', { name: 'Docs' })).toBeInTheDocument();
      expect(screen.getByRole('button', { name: 'Essentials' })).toBeInTheDocument();
      expect(screen.getByRole('button', { name: 'All apps' })).toBeInTheDocument();
      return;
    }
    if (prop === 'title') {
      render(<AppDirectory title="App catalog" apps={[]} categories={[]} />);
      expect(screen.getByRole('heading', { name: 'App catalog' })).toBeInTheDocument();
      return;
    }
    if (prop === 'subtitle') {
      render(<AppDirectory subtitle="Connect the tools you already use" apps={[]} categories={[]} />);
      expect(screen.getByText('Connect the tools you already use')).toBeInTheDocument();
      return;
    }
    if (prop === 'onToggle') {
      const onToggle = vi.fn();
      render(<AppDirectory apps={[{ id: 'slack', name: 'Slack', categories: ['chat'], connected: false }]} categories={[{ id: 'chat', label: 'Chat' }]} onToggle={onToggle} />);
      await user.click(screen.getByRole('button', { name: /Connect Slack/ }));
      await waitFor(() => expect(onToggle).toHaveBeenCalled());
      expect(onToggle.mock.calls[0][0].id).toBe('slack');
      expect(onToggle.mock.calls[0][1]).toBe(true);
      return;
    }
  }

  if (subject === 'Agent Ops Sidebar') {
    if (prop === 'workspace') {
      const onSwitch = vi.fn();
      render(<AgentOpsSidebar workspace={{ name: 'Harbor Ops', onSwitch }} />);
      expect(screen.getByRole('complementary', { name: 'Harbor Ops' })).toBeInTheDocument();
      await user.click(screen.getByRole('button', { name: 'Harbor Ops' }));
      expect(onSwitch).toHaveBeenCalled();
      return;
    }
    if (prop === 'search') {
      const onOpen = vi.fn();
      render(<AgentOpsSidebar workspace={{ name: 'Harbor Ops' }} search={{ label: 'Find a worker', shortcut: '/', onOpen }} />);
      expect(screen.getByText('Find a worker')).toBeInTheDocument();
      expect(screen.getAllByText('/').length).toBeGreaterThan(0);
      await user.click(screen.getByRole('button', { name: /Find a worker/ }));
      expect(onOpen).toHaveBeenCalled();
      return;
    }
    if (prop === 'nav') {
      render(<AgentOpsSidebar workspace={{ name: 'Harbor Ops' }} nav={[{ id: 'runs', label: 'Runs', meta: '8' }, { id: 'approvals', label: 'Approvals', badge: '2' }]} />);
      expect(screen.getByRole('button', { name: 'Runs' })).toBeInTheDocument();
      expectSeen('8');
      expectSeen('2');
      return;
    }
    if (prop === 'agents') {
      render(<AgentOpsSidebar workspace={{ name: 'Harbor Ops' }} agents={[{ id: 'q', name: 'Lead qualifier', on: true, busy: true, runs: 216, tools: [{ id: 'slack', name: 'Slack' }, { id: 'hub', name: 'HubSpot' }] }]} onToggleAgent={() => undefined} />);
      expect(screen.getByRole('button', { name: 'Lead qualifier' })).toBeInTheDocument();
      expectSeen('216');
      expectSeen('Works through Slack, HubSpot');
      expect(screen.getByRole('switch', { name: 'Lead qualifier' })).toBeChecked();
      return;
    }
    if (prop === 'onToggleAgent') {
      const onToggleAgent = vi.fn();
      render(<AgentOpsSidebar workspace={{ name: 'Harbor Ops' }} agents={[{ id: 'q', name: 'Lead qualifier', on: true }]} onToggleAgent={onToggleAgent} />);
      await user.click(screen.getByRole('switch', { name: 'Lead qualifier' }));
      expect(onToggleAgent).toHaveBeenCalledWith('q', false);
      return;
    }
    if (prop === 'onSelectAgent / onFilterAgents') {
      const onSelectAgent = vi.fn();
      const onFilterAgents = vi.fn();
      render(<AgentOpsSidebar workspace={{ name: 'Harbor Ops' }} agents={[{ id: 'q', name: 'Lead qualifier', on: true }]} onSelectAgent={onSelectAgent} onFilterAgents={onFilterAgents} />);
      await user.click(screen.getByRole('button', { name: 'Lead qualifier' }));
      expect(onSelectAgent).toHaveBeenCalledWith('q');
      await user.click(screen.getByRole('button', { name: 'Filter' }));
      expect(onFilterAgents).toHaveBeenCalled();
      return;
    }
    if (prop === 'activity') {
      render(<AgentOpsSidebar workspace={{ name: 'Harbor Ops' }} activity={{ hours: [1, 4, 2], retries: [1], status: { label: 'Healthy' } }} />);
      expect(screen.getByRole('img', { name: /7 runs in the last 24 hours, retries in 1 hour/ })).toBeInTheDocument();
      expectSeen('Healthy');
      return;
    }
    if (prop === 'user') {
      const onSettings = vi.fn();
      render(<AgentOpsSidebar workspace={{ name: 'Harbor Ops' }} user={{ name: 'Mara Quinn', detail: 'Ops lead', onSettings }} />);
      expectSeen('Mara Quinn');
      expectSeen('Ops lead');
      await user.click(screen.getByRole('button', { name: 'Settings' }));
      expect(onSettings).toHaveBeenCalled();
      return;
    }
    if (prop === 'current / onSelect') {
      const onSelect = vi.fn();
      render(<AgentOpsSidebar workspace={{ name: 'Harbor Ops' }} nav={[{ id: 'runs', label: 'Runs' }]} current="runs" onSelect={onSelect} />);
      expect(screen.getByRole('button', { name: 'Runs' })).toHaveAttribute('aria-current', 'page');
      await user.click(screen.getByRole('button', { name: 'Runs' }));
      expect(onSelect).toHaveBeenCalledWith('runs');
      return;
    }
    if (prop === 'collapsed / defaultCollapsed / onCollapsedChange') {
      const onCollapsedChange = vi.fn();
      render(<AgentOpsSidebar workspace={{ name: 'Harbor Ops' }} defaultCollapsed onCollapsedChange={onCollapsedChange} agents={[{ id: 'q', name: 'Lead qualifier', on: true }]} />);
      expect(screen.getByRole('complementary', { name: 'Harbor Ops' }).className).toMatch(/w-14/);
      await user.click(screen.getByRole('button', { name: /Expand Harbor Ops|Collapse Harbor Ops/ }));
      expect(onCollapsedChange).toHaveBeenCalled();
      return;
    }
    if (prop === 'labels') {
      render(<AgentOpsSidebar workspace={{ name: 'Harbor Ops' }} agents={[{ id: 'q', name: 'Lead qualifier', on: true }]} activity={{ hours: [1], status: { label: 'Healthy' } }} labels={{ pinned: 'Pinned workers', activity: 'Last day' }} />);
      expectSeen('Pinned workers');
      expectSeen('Last day');
      return;
    }
  }

  if (subject === 'Automation Sidebar') {
    if (prop === 'workspace') {
      render(<AutomationSidebar workspace={{ name: 'Harbor Automations', plan: 'Pro' }} />);
      expect(screen.getByRole('complementary', { name: 'Harbor Automations' })).toBeInTheDocument();
      expectSeen('Pro');
      return;
    }
    if (prop === 'create') {
      const onClick = vi.fn();
      render(<AutomationSidebar workspace={{ name: 'Harbor Automations' }} create={{ label: 'New workflow', onClick }} />);
      await user.click(screen.getByRole('button', { name: 'New workflow' }));
      expect(onClick).toHaveBeenCalled();
      return;
    }
    if (prop === 'onSearch') {
      const onSearch = vi.fn();
      render(<AutomationSidebar workspace={{ name: 'Harbor Automations' }} onSearch={onSearch} />);
      await user.click(screen.getByRole('button', { name: 'Search' }));
      expect(onSearch).toHaveBeenCalled();
      return;
    }
    if (prop === 'nav') {
      render(<AutomationSidebar workspace={{ name: 'Harbor Automations' }} nav={[{ id: 'runs', label: 'Runs', live: true, badge: '2' }]} />);
      expect(screen.getByRole('button', { name: 'Runs, running now' })).toBeInTheDocument();
      expectSeen('2');
      return;
    }
    if (prop === 'flows') {
      render(<AutomationSidebar workspace={{ name: 'Harbor Automations' }} flows={{ label: 'Pinned', items: [{ id: 'sync', label: 'Invoice sync', apps: [{ id: 'stripe', name: 'Stripe' }, { id: 'slack', name: 'Slack' }], runs: ['ok', 'failed', 'running'] }] }} />);
      expect(screen.getByRole('button', { name: /Invoice sync. Last runs: 1 succeeded, 1 failed, 0 skipped, 1 running/ })).toBeInTheDocument();
      return;
    }
    if (prop === 'usage') {
      render(<AutomationSidebar workspace={{ name: 'Harbor Automations' }} usage={{ label: 'Task runs', used: 12500000, limit: 20000000, detail: 'Resets Jan 1' }} />);
      expectSeen(/12\.5M/);
      expectSeen('Resets Jan 1');
      return;
    }
    if (prop === 'user') {
      render(<AutomationSidebar workspace={{ name: 'Harbor Automations' }} user={{ name: 'Jonas Weber', detail: 'Ops lead' }} />);
      expectSeen('Jonas Weber');
      return;
    }
    if (prop === 'current / onSelect') {
      const onSelect = vi.fn();
      render(<AutomationSidebar workspace={{ name: 'Harbor Automations' }} nav={[{ id: 'home', label: 'Home' }]} current="home" onSelect={onSelect} />);
      expect(screen.getByRole('button', { name: 'Home' })).toHaveAttribute('aria-current', 'page');
      await user.click(screen.getByRole('button', { name: 'Home' }));
      expect(onSelect).toHaveBeenCalledWith('home');
      return;
    }
    if (prop === 'collapsed / defaultCollapsed / onCollapsedChange') {
      const onCollapsedChange = vi.fn();
      render(<AutomationSidebar workspace={{ name: 'Harbor Automations' }} defaultCollapsed onCollapsedChange={onCollapsedChange} />);
      expect(screen.getByRole('complementary', { name: 'Harbor Automations' }).className).toMatch(/w-14/);
      await user.click(screen.getByRole('button', { name: /Expand Harbor Automations|Collapse Harbor Automations/ }));
      expect(onCollapsedChange).toHaveBeenCalled();
      return;
    }
    if (prop === 'labels') {
      render(<AutomationSidebar workspace={{ name: 'Harbor Automations' }} onSearch={() => undefined} labels={{ search: 'Find a workflow', workflows: 'Flows' }} flows={{ items: [] }} />);
      expect(screen.getByRole('button', { name: 'Find a workflow' })).toBeInTheDocument();
      return;
    }
  }

  if (subject === 'Client Context') {
    const clients = [
      { id: 'acme', name: 'Acme Corp', meta: 'EUR', kpis: [{ id: 'arr', label: 'ARR', value: '$240k' }], reports: [{ id: 'q3', name: 'Q3 renewal' }], context: [{ id: 'n1', kind: 'note' as const, text: 'Prefers annual billing.', author: 'Priya' }] },
      { id: 'north', name: 'Northwind', kpis: [{ id: 'arr', label: 'ARR', value: '$88k' }], reports: [{ id: 'sandbox', name: 'Sandbox request' }], context: [] },
    ];
    if (prop === 'clients') {
      render(<ClientContext clients={clients} me={{ name: 'Priya Shah' }} />);
      expectSeen('Acme Corp');
      expectSeen('ARR');
      await user.click(screen.getByRole('button', { name: /Acme Corp|Switch/ }));
      expect(screen.getByRole('option', { name: /Northwind/ })).toBeInTheDocument();
      return;
    }
    if (prop === 'context entries') {
      render(<ClientContext me={{ name: 'Priya Shah' }} clients={[{ id: 'acme', name: 'Acme Corp', reports: [{ id: 'q3', name: 'Q3 renewal' }], context: [{ id: 'n1', kind: 'note', text: 'See @Q3 renewal', author: 'Priya' }, { id: 'f1', kind: 'files', text: 'budget.pdf', files: [{ name: 'budget.pdf', type: 'pdf' }] }] }]} />);
      expectSeen('@Q3 renewal');
      expectSeen('budget.pdf');
      return;
    }
    if (prop === 'me') {
      render(<ClientContext clients={clients} me={{ name: 'Lena Hart' }} onAddContext={() => undefined} />);
      await user.type(screen.getByRole('textbox', { name: 'Add context' }), 'Renewal is in March');
      await user.keyboard('{Meta>}{Enter}{/Meta}');
      expectSeen('Lena Hart');
      expectSeen('Renewal is in March');
      return;
    }
    if (prop === 'onAddContext') {
      const onAddContext = vi.fn();
      render(<ClientContext clients={clients} me={{ name: 'Priya Shah' }} onAddContext={onAddContext} />);
      await user.type(screen.getByRole('textbox', { name: 'Add context' }), 'Renewal is in March');
      await user.keyboard('{Meta>}{Enter}{/Meta}');
      expect(onAddContext).toHaveBeenCalled();
      expect(onAddContext.mock.calls[0][0]).toBe('acme');
      expect(onAddContext.mock.calls[0][1]).toBe('Renewal is in March');
      return;
    }
    if (prop === 'onCreateClient') {
      const onCreateClient = vi.fn();
      render(<ClientContext clients={clients} me={{ name: 'Priya Shah' }} onCreateClient={onCreateClient} />);
      await user.click(screen.getByRole('button', { name: /Acme Corp|Switch/ }));
      await user.click(screen.getByRole('button', { name: 'New client' }));
      expect(onCreateClient).toHaveBeenCalledWith('New client');
      return;
    }
  }

  if (subject === 'Invoice & Credit Note') {
    if (prop === 'seller / buyer') {
      render(<InvoiceCredit {...invoiceBase} />);
      expectSeen('Harbor Labs');
      expectSeen('18 Dock Street');
      expectSeen('Northwind GmbH');
      expectSeen('90 King Street');
      return;
    }
    if (prop === 'invoiceNo / creditNo') {
      render(<InvoiceCredit {...invoiceBase} />);
      expectSeen('INV-9001');
      await user.click(screen.getByRole('tab', { name: 'Credit note' }));
      expectSeen('CN-9001');
      return;
    }
    if (prop === 'invoiceDate / dueDate / period') {
      render(<InvoiceCredit {...invoiceBase} invoiceDate="1 Oct 2026" dueDate="31 Oct 2026" period="1 Sep – 30 Sep 2026" />);
      expectSeen('1 Oct 2026');
      expectSeen('31 Oct 2026');
      expectSeen('1 Sep – 30 Sep 2026');
      cleanup();
      render(<InvoiceCredit {...invoiceBase} />);
      expect(screen.queryByText('Invoice date')).toBeNull();
      return;
    }
    if (prop === 'lines') {
      render(<InvoiceCredit {...invoiceBase} lines={[{ id: 'seats', name: 'Team seats', qty: 2, rate: 40, tax: 0.1, group: 'Plans' }, { id: 'bad', name: 'Unknown rate', qty: 1, rate: Number.NaN, tax: 0 }]} />);
      expectSeen('Plans');
      expectSeen('Team seats');
      expectSeen('—');
      return;
    }
    if (prop === 'currency') {
      render(<InvoiceCredit {...invoiceBase} currency="EUR" />);
      expectSeen(/€|EUR/);
      return;
    }
    if (prop === 'onIssue') {
      const onIssue = vi.fn();
      render(<InvoiceCredit {...invoiceBase} onIssue={onIssue} />);
      await user.click(screen.getByRole('tab', { name: 'Credit note' }));
      await user.click(screen.getByRole('checkbox', { name: /Team seats/ }));
      await user.click(screen.getByRole('button', { name: 'Issue' }));
      expect(onIssue).toHaveBeenCalled();
      expect(onIssue.mock.calls[0][0].seats).toBeGreaterThan(0);
      expect(onIssue.mock.calls[0][1]).toBeGreaterThan(0);
      return;
    }
  }

  if (subject === 'KPI Board') {
    if (prop === 'data') {
      render(<KpiBoard ranges={[{ id: '30d', label: 'Last 30 days' }]} defaultRange="30d" data={kpiData} />);
      expectSeen('Net revenue');
      await waitFor(() => expectSeen('$128k'));
      expectSeen('Team plan');
      return;
    }
    if (prop === 'ranges') {
      render(<KpiBoard ranges={[{ id: '7d', label: 'Last 7 days' }, { id: '30d', label: 'Last 30 days' }]} defaultRange="30d" data={kpiData} />);
      await user.click(screen.getByRole('combobox', { name: 'Date range' }));
      expect(screen.getByRole('option', { name: 'Last 7 days' })).toBeInTheDocument();
      return;
    }
    if (prop === 'range') {
      render(<KpiBoard range="7d" ranges={[{ id: '7d', label: 'Last 7 days' }, { id: '30d', label: 'Last 30 days' }]} data={kpiData} />);
      expect(screen.getByRole('combobox', { name: 'Date range' })).toHaveTextContent('Last 7 days');
      await waitFor(() => expectSeen('$4k'));
      return;
    }
    if (prop === 'defaultRange') {
      render(<KpiBoard ranges={[{ id: '7d', label: 'Last 7 days' }, { id: '30d', label: 'Last 30 days' }]} defaultRange="7d" data={kpiData} />);
      expect(screen.getByRole('combobox', { name: 'Date range' })).toHaveTextContent('Last 7 days');
      await waitFor(() => expectSeen('$4k'));
      return;
    }
    if (prop === 'onRangeChange') {
      const onRangeChange = vi.fn();
      render(<KpiBoard ranges={[{ id: '7d', label: 'Last 7 days' }, { id: '30d', label: 'Last 30 days' }]} defaultRange="30d" onRangeChange={onRangeChange} data={kpiData} />);
      await user.click(screen.getByRole('combobox', { name: 'Date range' }));
      await user.click(screen.getByRole('option', { name: 'Last 7 days' }));
      expect(onRangeChange).toHaveBeenCalledWith('7d');
      return;
    }
    if (prop === 'segments') {
      render(<KpiBoard ranges={[{ id: '30d', label: 'Last 30 days' }]} data={kpiData} segments={[{ id: 'team', label: 'Team' }, { id: 'pro', label: 'Pro' }]} />);
      expect(screen.getByRole('combobox', { name: 'Overview segment' })).toBeInTheDocument();
      return;
    }
    if (prop === 'segment') {
      render(<KpiBoard ranges={[{ id: '30d', label: 'Last 30 days' }]} data={kpiData} segments={[{ id: 'team', label: 'Team' }, { id: 'pro', label: 'Pro' }]} segment="pro" />);
      expect(screen.getByRole('combobox', { name: 'Overview segment' })).toHaveTextContent('Pro');
      return;
    }
    if (prop === 'defaultSegment') {
      render(<KpiBoard ranges={[{ id: '30d', label: 'Last 30 days' }]} data={kpiData} segments={[{ id: 'team', label: 'Team' }, { id: 'pro', label: 'Pro' }]} defaultSegment="pro" />);
      expect(screen.getByRole('combobox', { name: 'Overview segment' })).toHaveTextContent('Pro');
      return;
    }
    if (prop === 'onSegmentChange') {
      const onSegmentChange = vi.fn();
      render(<KpiBoard ranges={[{ id: '30d', label: 'Last 30 days' }]} data={kpiData} segments={[{ id: 'team', label: 'Team' }, { id: 'pro', label: 'Pro' }]} defaultSegment="team" onSegmentChange={onSegmentChange} />);
      await user.click(screen.getByRole('combobox', { name: 'Overview segment' }));
      await user.click(screen.getByRole('option', { name: 'Pro' }));
      expect(onSegmentChange).toHaveBeenCalledWith('pro');
      return;
    }
    if (prop === 'compareLabel') {
      render(<KpiBoard ranges={[{ id: '30d', label: 'Last 30 days' }]} data={kpiData} compareLabel="against last quarter" />);
      expectSeen('against last quarter');
      return;
    }
    if (prop === 'currentLabel') {
      render(<KpiBoard ranges={[{ id: '30d', label: 'Last 30 days' }]} data={kpiData} currentLabel="This quarter" />);
      expect(screen.getByRole('group', { name: /Overview/ })).toBeInTheDocument();
      screen.getByRole('group', { name: /Overview/ }).focus();
      await user.keyboard('{Home}');
      expectSeen('This quarter');
      return;
    }
    if (prop === 'previousLabel') {
      render(<KpiBoard ranges={[{ id: '30d', label: 'Last 30 days' }]} data={kpiData} previousLabel="Last quarter" />);
      screen.getByRole('group', { name: /Overview/ }).focus();
      await user.keyboard('{Home}');
      expectSeen('Last quarter');
      return;
    }
    if (prop === 'formatMoney') {
      render(<KpiBoard ranges={[{ id: '30d', label: 'Last 30 days' }]} data={{ '30d': { ...kpiData['30d'], stats: [{ id: 'rev', label: 'Net revenue', value: '128000', change: 0.1 }] } }} formatMoney={(value) => `EUR ${value}`} />);
      await waitFor(() => expectSeen('EUR'));
      return;
    }
    if (prop === 'icon') {
      render(<KpiBoard ranges={[{ id: '30d', label: 'Last 30 days' }]} data={kpiData} icon="◆" />);
      expectSeen('◆');
      return;
    }
    if (prop === 'title') {
      render(<KpiBoard title="Quarter" ranges={[{ id: '30d', label: 'Last 30 days' }]} data={kpiData} />);
      expect(screen.getByRole('heading', { name: 'Quarter' })).toBeInTheDocument();
      return;
    }
    if (prop === 'setup') {
      const onClick = vi.fn();
      render(<KpiBoard ranges={[{ id: '30d', label: 'Last 30 days' }]} data={kpiData} setup={{ label: 'Set up', onClick }} />);
      await user.click(screen.getByRole('button', { name: 'Set up' }));
      expect(onClick).toHaveBeenCalled();
      return;
    }
    if (prop === 'action') {
      const onClick = vi.fn();
      render(<KpiBoard ranges={[{ id: '30d', label: 'Last 30 days' }]} data={kpiData} action={{ label: 'Open plan', onClick }} />);
      await user.click(screen.getByRole('button', { name: 'Open plan' }));
      expect(onClick).toHaveBeenCalled();
      return;
    }
  }

  if (subject === 'Live Session') {
    const base = { task: 'Compare per-seat prices', agents: [{ id: 'research', name: 'Researcher' }, { id: 'writer', name: 'Writer' }], messages: [{ id: 'm1', from: 'research', to: 'writer', text: 'Linear charges $10.' }], steps: [{ id: 'prices', title: 'Compare prices', agent: 'research', status: 'done' as const }] };
    if (prop === 'agents') {
      render(<LiveSession {...base} />);
      expect(screen.getByRole('tab', { name: 'Researcher' })).toBeInTheDocument();
      expect(screen.getByRole('tab', { name: 'Writer' })).toBeInTheDocument();
      expect(screen.getByRole('tab', { name: 'Everyone' })).toBeInTheDocument();
      return;
    }
    if (prop === 'messages') {
      render(<LiveSession {...base} />);
      expectSeen('Linear charges $10.');
      return;
    }
    if (prop === 'task') {
      render(<LiveSession {...base} />);
      expect(screen.getByRole('region', { name: 'Compare per-seat prices' })).toBeInTheDocument();
      return;
    }
    if (prop === 'steps') {
      render(<LiveSession {...base} />);
      expectSeen('Compare prices');
      return;
    }
    if (prop === 'status') {
      render(<LiveSession {...base} status="paused" onResume={() => undefined} />);
      expect(screen.getByRole('button', { name: /Resume/ })).toBeInTheDocument();
      return;
    }
    if (prop === 'startedAt') {
      render(<LiveSession {...base} startedAt={NOW} />);
      expectSeen(/Running since/);
      return;
    }
    if (prop === 'context') {
      render(<LiveSession {...base} context={{ parts: [{ name: 'Notes', tokens: 1200 }], limit: 128000, model: 'Sonnet' }} />);
      expectSeen('Notes');
      cleanup();
      render(<LiveSession {...base} />);
      expect(screen.queryByText('Notes')).toBeNull();
      return;
    }
    if (prop === 'live') {
      render(<LiveSession {...base} live />);
      expectSeen(/Live|live/);
      return;
    }
    if (prop === 'logos') {
      render(<LiveSession {...base} messages={[{ id: 'm1', from: 'research', text: 'Stripe is connected.' }]} logos={{ Stripe: <span>Stripe mark</span> }} />);
      expectSeen('Stripe mark');
      return;
    }
    if (prop === 'focusAgent') {
      render(<LiveSession {...base} focusAgent="writer" steps={[{ id: 'prices', title: 'Compare prices', agent: 'research', status: 'done' }, { id: 'copy', title: 'Draft copy', agent: 'writer', status: 'active' }]} />);
      expect(screen.getByRole('tab', { name: 'Writer' })).toHaveAttribute('aria-selected', 'true');
      expectSeen('Draft copy');
      expect(screen.queryByText('Compare prices')).toBeNull();
      return;
    }
    if (prop === 'onFocusAgentChange') {
      const onFocusAgentChange = vi.fn();
      render(<LiveSession {...base} onFocusAgentChange={onFocusAgentChange} />);
      await user.click(screen.getByRole('tab', { name: 'Researcher' }));
      expect(onFocusAgentChange).toHaveBeenCalledWith('research');
      return;
    }
    if (prop === 'onSend') {
      const onSend = vi.fn();
      render(<LiveSession {...base} onSend={onSend} />);
      await user.type(screen.getByRole('textbox', { name: /Start by typing/ }), 'Ship the price');
      await user.click(screen.getByRole('button', { name: 'Send' }));
      expect(onSend).toHaveBeenCalled();
      expect(onSend.mock.calls[0][0].text).toBe('Ship the price');
      return;
    }
    if (prop === 'onPause / onResume') {
      const onPause = vi.fn();
      render(<LiveSession {...base} status="running" onPause={onPause} />);
      await user.click(screen.getByRole('button', { name: /Pause/ }));
      expect(onPause).toHaveBeenCalled();
      return;
    }
    if (prop === 'maxHeight') {
      render(<LiveSession {...base} maxHeight={320} />);
      expect(document.body.innerHTML).toMatch(/320/);
      return;
    }
  }

  if (subject === 'Logo Marquee') {
    if (prop === 'logos') {
      render(<LogoMarquee logos={[{ name: 'Northwind', href: '#northwind', color: '#0f766e' }, { name: 'Acme' }]} labels="beside" />);
      expect(screen.getByRole('link', { name: /Northwind/ })).toHaveAttribute('href', '#northwind');
      expectSeen('Acme');
      return;
    }
    if (prop === 'speed') {
      render(<LogoMarquee logos={[{ name: 'Northwind' }]} speed={12} />);
      expect(document.querySelector('[data-speed="12"]')).toBeTruthy();
      return;
    }
    if (prop === 'direction') {
      render(<LogoMarquee logos={[{ name: 'Northwind' }]} direction="right" />);
      expect(document.querySelector('[data-direction="right"]')).toBeTruthy();
      return;
    }
    if (prop === 'rows') {
      render(<LogoMarquee logos={[{ name: 'Northwind' }, { name: 'Acme' }, { name: 'Fieldnote' }]} rows={2} labels="beside" />);
      expect(document.querySelectorAll('[data-row]').length).toBe(2);
      return;
    }
    if (prop === 'gap') {
      render(<LogoMarquee logos={[{ name: 'Northwind' }, { name: 'Acme' }]} gap={24} />);
      expect(document.querySelector('[data-gap="24"]')).toBeTruthy();
      return;
    }
    if (prop === 'pauseOnHover') {
      render(<LogoMarquee logos={[{ name: 'Northwind', href: '#n' }]} pauseOnHover labels="beside" />);
      await user.hover(screen.getByRole('region', { name: /Logos/ }));
      expect(screen.getByRole('region', { name: /Logos/ })).toHaveAttribute('data-paused', 'true');
      return;
    }
    if (prop === 'grayscale') {
      render(<LogoMarquee logos={[{ name: 'Northwind' }]} grayscale labels="beside" />);
      expect(document.body.innerHTML).toMatch(/grayscale/);
      return;
    }
    if (prop === 'labels') {
      render(<LogoMarquee logos={[{ name: 'Northwind' }]} labels="below" />);
      expect(screen.getAllByText('Northwind')[0]).toBeVisible();
      return;
    }
    if (prop === 'label') {
      render(<LogoMarquee logos={[{ name: 'Northwind' }]} label="Trusted by teams" />);
      expect(screen.getByRole('region', { name: 'Trusted by teams' })).toBeInTheDocument();
      return;
    }
  }

  if (subject === 'Metrics Dashboard') {
    if (prop === 'title') {
      render(<MetricsDashboard title="Store sales" data={DAYS} products={[]} channels={[]} />);
      expect(screen.getByRole('heading', { name: 'Store sales' })).toBeInTheDocument();
      return;
    }
    if (prop === 'site') {
      render(<MetricsDashboard site="Harbor Store" data={DAYS} products={[]} channels={[]} />);
      expectSeen('Harbor Store');
      return;
    }
    if (prop === 'defaultRange') {
      render(<MetricsDashboard defaultRange="7d" data={DAYS} products={[]} channels={[]} />);
      expect(screen.getByRole('button', { name: 'Week' })).toHaveAttribute('aria-pressed', 'true');
      return;
    }
    if (prop === 'defaultMetric') {
      render(<MetricsDashboard defaultMetric="orders" data={DAYS} products={[]} channels={[]} />);
      expect(screen.getByRole('tab', { name: /Orders/ })).toHaveAttribute('aria-selected', 'true');
      return;
    }
    if (prop === 'onExport') {
      const onExport = vi.fn();
      render(<MetricsDashboard data={DAYS} products={[]} channels={[]} onExport={onExport} />);
      await user.click(screen.getByRole('button', { name: 'Export' }));
      expect(onExport).toHaveBeenCalled();
      expect(screen.getByRole('button', { name: 'Exported' })).toBeInTheDocument();
      return;
    }
    if (prop === 'data') {
      render(<MetricsDashboard data={DAYS} products={[]} channels={[]} />);
      expect(screen.getByRole('tab', { name: /Revenue/ })).toBeInTheDocument();
      expectSeen(/\$|Orders/);
      return;
    }
    if (prop === 'products') {
      render(<MetricsDashboard data={DAYS} products={[{ name: 'Linen overshirt', share: 0.4 }]} channels={[]} />);
      expectSeen('Linen overshirt');
      return;
    }
    if (prop === 'channels') {
      render(<MetricsDashboard data={DAYS} products={[]} channels={[{ name: 'Online store', share: 0.5 }]} />);
      expectSeen('Online store');
      return;
    }
    if (prop === 'currency') {
      render(<MetricsDashboard data={DAYS} products={[]} channels={[]} currency="EUR" />);
      expectSeen(/€|EUR/);
      return;
    }
  }

  if (subject === 'Mission Control' || subject === 'Mission Timeline') {
    const Mission = subject === 'Mission Control' ? MissionControl : MissionTimeline;
    if (prop === 'agents') {
      render(<Mission agents={AGENTS} events={[]} since={NOW - 1000} now={NOW} />);
      expectSeen('Support lead');
      expectSeen('Rotate the API keys');
      expectSeen('The card on file expired');
      return;
    }
    if (prop === 'events') {
      render(<Mission agents={AGENTS} events={[{ id: 'e1', agent: 'billing', at: NOW - 3000, kind: 'failed', title: 'Refund to Acme Corp' }]} since={NOW - 45000} now={NOW} />);
      expectSeen('Refund to Acme Corp');
      return;
    }
    if (prop === 'since') {
      render(<Mission agents={AGENTS} events={[]} since={NOW - 45_000} now={NOW} />);
      expectSeen(/Since/);
      return;
    }
    if (prop === 'now') {
      render(<Mission agents={AGENTS} events={[]} since={NOW - 45_000} now={NOW} />);
      expectSeen(/12m|30m|running|Needs you|Failed|Running/);
      return;
    }
    if (prop === 'span' && subject === 'Mission Timeline') {
      render(<MissionTimeline agents={AGENTS} events={[]} since={NOW - 1000} now={NOW} span={10 * 60 * 1000} />);
      expectSeen(/Last 10m|10m/);
      return;
    }
    if (prop === 'filter') {
      render(<Mission agents={AGENTS} events={[]} since={NOW - 1000} now={NOW} filter="failed" />);
      expect(screen.getByRole('radio', { name: /Failed/ })).toHaveAttribute('aria-checked', 'true');
      expect(screen.queryByText('Rotate the API keys')).toBeNull();
      return;
    }
    if (prop === 'defaultFilter') {
      render(<Mission agents={AGENTS} events={[]} since={NOW - 1000} now={NOW} defaultFilter="failed" />);
      expect(screen.getByRole('radio', { name: /Failed/ })).toHaveAttribute('aria-checked', 'true');
      return;
    }
    if (prop === 'onFilterChange') {
      const onFilterChange = vi.fn();
      render(<Mission agents={AGENTS} events={[]} since={NOW - 1000} now={NOW} onFilterChange={onFilterChange} />);
      await user.click(screen.getByRole('radio', { name: /Failed/ }));
      expect(onFilterChange).toHaveBeenCalledWith('failed');
      return;
    }
    if (prop === 'onApprove / onReject') {
      const onApprove = vi.fn();
      render(<Mission agents={AGENTS} events={[]} since={NOW - 1000} now={NOW} onApprove={onApprove} />);
      await user.click(screen.getByRole('button', { name: /Open Rotate the API keys/ }));
      await user.click(within(screen.getByRole('region', { name: 'Inbox' })).queryByRole('button', { name: 'Approve' }) ?? screen.getByRole('button', { name: 'Approve' }));
      expect(onApprove).toHaveBeenCalled();
      expect(onApprove.mock.calls[0][0].id).toBe('ops');
      return;
    }
    if (prop === 'onRetry') {
      const onRetry = vi.fn();
      render(<Mission agents={AGENTS} events={[]} since={NOW - 1000} now={NOW} onRetry={onRetry} />);
      await user.click(screen.getByRole('button', { name: /Open Refund/ }));
      await user.click(screen.getByRole('button', { name: 'Retry' }));
      expect(onRetry).toHaveBeenCalled();
      return;
    }
    if (prop === 'onDismiss' && subject === 'Mission Control') {
      const onDismiss = vi.fn();
      render(<MissionControl agents={AGENTS} events={[]} since={NOW - 1000} now={NOW} onDismiss={onDismiss} />);
      await user.click(screen.getByRole('button', { name: /Open Refund/ }));
      await user.click(screen.getByRole('button', { name: 'Dismiss' }));
      expect(onDismiss).toHaveBeenCalled();
      return;
    }
    if (prop === 'title') {
      render(<Mission agents={AGENTS} events={[]} since={NOW - 1000} now={NOW} title="Fleet now" />);
      expect(screen.getByRole('heading', { name: 'Fleet now' })).toBeInTheDocument();
      return;
    }
  }

  if (subject === 'Platform Sidebar') {
    if (prop === 'workspace') {
      const onSwitch = vi.fn();
      render(<PlatformSidebar workspace={{ name: 'Harbor AI', onSwitch }} />);
      expect(screen.getByRole('complementary', { name: 'Harbor AI' })).toBeInTheDocument();
      await user.click(screen.getByRole('button', { name: 'Harbor AI' }));
      expect(onSwitch).toHaveBeenCalled();
      return;
    }
    if (prop === 'modes / mode / onModeChange') {
      const onModeChange = vi.fn();
      render(<PlatformSidebar workspace={{ name: 'Harbor AI' }} modes={[{ id: 'home', label: 'Home' }, { id: 'ask', label: 'Ask', agent: true }]} mode="home" onModeChange={onModeChange} />);
      expect(screen.getByRole('tab', { name: 'Home' })).toHaveAttribute('aria-selected', 'true');
      await user.click(screen.getByRole('tab', { name: 'Ask' }));
      expect(onModeChange).toHaveBeenCalledWith('ask');
      return;
    }
    if (prop === 'onSearch / notifications') {
      const onSearch = vi.fn();
      const onOpen = vi.fn();
      render(<PlatformSidebar workspace={{ name: 'Harbor AI' }} onSearch={onSearch} notifications={{ unread: 3, onOpen }} />);
      await user.click(screen.getByRole('button', { name: 'Search' }));
      expect(onSearch).toHaveBeenCalled();
      await user.click(screen.getByRole('button', { name: '3 unread notifications' }));
      expect(onOpen).toHaveBeenCalled();
      return;
    }
    if (prop === 'nav') {
      render(<PlatformSidebar workspace={{ name: 'Harbor AI' }} nav={[{ id: 'models', label: 'Models', meta: '12' }]} />);
      expect(screen.getByRole('button', { name: 'Models' })).toBeInTheDocument();
      expectSeen('12');
      return;
    }
    if (prop === 'spaces') {
      render(<PlatformSidebar workspace={{ name: 'Harbor AI' }} spaces={{ label: 'Environments', items: [{ id: 'prod', label: 'Production', status: 'live', meta: 'v2.4' }, { id: 'stage', label: 'Staging', status: 'deploying' }] }} />);
      expect(screen.getByRole('button', { name: /Production, live, v2.4/ })).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /Staging, deploying/ })).toBeInTheDocument();
      return;
    }
    if (prop === 'usage') {
      render(<PlatformSidebar workspace={{ name: 'Harbor AI' }} usage={{ label: 'GPU hours', value: 0.62, detail: 'Dec' }} />);
      expectSeen('GPU hours');
      expectSeen('62%');
      return;
    }
    if (prop === 'links') {
      render(<PlatformSidebar workspace={{ name: 'Harbor AI' }} links={[{ id: 'docs', label: 'Documentation' }]} />);
      expect(screen.getByRole('button', { name: 'Documentation' })).toBeInTheDocument();
      return;
    }
    if (prop === 'user') {
      render(<PlatformSidebar workspace={{ name: 'Harbor AI' }} user={{ name: 'Theo Berg', detail: 'Platform admin' }} />);
      expectSeen('Theo Berg');
      return;
    }
    if (prop === 'current / onSelect') {
      const onSelect = vi.fn();
      render(<PlatformSidebar workspace={{ name: 'Harbor AI' }} nav={[{ id: 'models', label: 'Models' }]} current="models" onSelect={onSelect} />);
      expect(screen.getByRole('button', { name: 'Models' })).toHaveAttribute('aria-current', 'page');
      await user.click(screen.getByRole('button', { name: 'Models' }));
      expect(onSelect).toHaveBeenCalledWith('models');
      return;
    }
    if (prop === 'collapsed / defaultCollapsed / onCollapsedChange') {
      const onCollapsedChange = vi.fn();
      render(<PlatformSidebar workspace={{ name: 'Harbor AI' }} defaultCollapsed onCollapsedChange={onCollapsedChange} nav={[{ id: 'models', label: 'Models' }]} />);
      expect(screen.getByRole('complementary', { name: 'Harbor AI' }).className).toMatch(/w-14/);
      expect(screen.getByRole('button', { name: 'Models' })).toBeInTheDocument();
      await user.click(screen.getByRole('button', { name: /Expand Harbor AI|Collapse Harbor AI/ }));
      expect(onCollapsedChange).toHaveBeenCalled();
      return;
    }
    if (prop === 'labels') {
      render(<PlatformSidebar workspace={{ name: 'Harbor AI' }} spaces={{ label: 'Workspaces', items: [{ id: 'prod', label: 'Production', status: 'live' }] }} />);
      expect(screen.getByRole('region', { name: 'Workspaces' })).toBeInTheDocument();
      return;
    }
  }

  if (subject === 'Pricing Plans') {
    if (prop === 'plans') {
      render(<PricingPlans plans={[{ id: 'team', name: 'Team', monthly: 24, yearly: 20, badge: 'Popular', features: [{ label: 'SSO', included: false }] }, { id: 'custom', name: 'Enterprise', features: [{ label: 'SLA', included: true }] }]} />);
      expectSeen('Team');
      expectSeen('Popular');
      expectSeen('SSO (not included)');
      expectSeen('Custom');
      cleanup();
      render(<PricingPlans plans={[]} />);
      expectSeen(/No plans/);
      return;
    }
    if (prop === 'title') {
      render(<PricingPlans title="Pick a plan" plans={[{ id: 'team', name: 'Team', monthly: 24, yearly: 20, features: [] }]} />);
      expect(screen.getByRole('heading', { name: 'Pick a plan' })).toBeInTheDocument();
      return;
    }
    if (prop === 'subtitle') {
      render(<PricingPlans subtitle="Start with a trial" plans={[{ id: 'team', name: 'Team', monthly: 24, yearly: 20, features: [] }]} />);
      expectSeen('Start with a trial');
      return;
    }
    if (prop === 'defaultBilling') {
      render(<PricingPlans defaultBilling="monthly" plans={[{ id: 'team', name: 'Team', monthly: 24, yearly: 20, features: [] }]} />);
      expect(screen.getByRole('radio', { name: 'Monthly' })).toHaveAttribute('aria-checked', 'true');
      return;
    }
    if (prop === 'currency') {
      render(<PricingPlans currency="EUR" defaultBilling="monthly" plans={[{ id: 'team', name: 'Team', monthly: 24, yearly: 20, features: [] }]} />);
      expectSeen(/€|EUR/);
      return;
    }
  }

  if (subject === 'Research Sidebar') {
    if (prop === 'brand') {
      render(<ResearchSidebar brand={{ name: 'Fieldnote' }} />);
      expect(screen.getByRole('complementary', { name: 'Fieldnote' })).toBeInTheDocument();
      return;
    }
    if (prop === 'primary') {
      const onClick = vi.fn();
      render(<ResearchSidebar brand={{ name: 'Fieldnote' }} primary={{ label: 'Start a brief', busy: true, onClick }} />);
      await user.click(screen.getByRole('button', { name: /Start a brief/ }));
      expect(onClick).toHaveBeenCalled();
      return;
    }
    if (prop === 'onSearch') {
      const onSearch = vi.fn();
      render(<ResearchSidebar brand={{ name: 'Fieldnote' }} onSearch={onSearch} />);
      await user.click(screen.getByRole('button', { name: 'Search' }));
      expect(onSearch).toHaveBeenCalled();
      return;
    }
    if (prop === 'nav') {
      render(<ResearchSidebar brand={{ name: 'Fieldnote' }} nav={[{ id: 'sources', label: 'Sources', meta: '126', badge: '2' }]} />);
      expect(screen.getByRole('button', { name: 'Sources' })).toBeInTheDocument();
      expectSeen('126');
      return;
    }
    if (prop === 'notebook') {
      render(<ResearchSidebar brand={{ name: 'Fieldnote' }} notebook={{ label: 'Open project', title: 'Checkout interviews', items: [{ id: 'notes', label: 'Interview notes' }] }} />);
      expectSeen('Open project');
      expect(screen.getByRole('button', { name: 'Checkout interviews' })).toHaveAttribute('aria-expanded', 'true');
      expect(screen.getByRole('button', { name: 'Interview notes' })).toBeInTheDocument();
      return;
    }
    if (prop === 'history') {
      const onShowAll = vi.fn();
      render(<ResearchSidebar brand={{ name: 'Fieldnote' }} history={{ label: 'Recent', items: [{ id: 'r1', label: 'Pricing teardown', meta: '2h' }], onShowAll }} />);
      expectSeen('Pricing teardown');
      await user.click(screen.getByRole('button', { name: 'All' }));
      expect(onShowAll).toHaveBeenCalled();
      return;
    }
    if (prop === 'model') {
      const onClick = vi.fn();
      render(<ResearchSidebar brand={{ name: 'Fieldnote' }} model={{ name: 'Scout 2', onClick }} />);
      await user.click(screen.getByRole('button', { name: 'Scout 2' }));
      expect(onClick).toHaveBeenCalled();
      return;
    }
    if (prop === 'deepResearch / onDeepResearchChange') {
      const onDeepResearchChange = vi.fn();
      render(<ResearchSidebar brand={{ name: 'Fieldnote' }} deepResearch onDeepResearchChange={onDeepResearchChange} />);
      const toggle = screen.getByRole('switch', { name: 'Deep research' });
      expect(toggle).toBeChecked();
      await user.click(toggle);
      expect(onDeepResearchChange).toHaveBeenCalledWith(false);
      return;
    }
    if (prop === 'sources') {
      render(<ResearchSidebar brand={{ name: 'Fieldnote' }} sources={{ count: 126, apps: [{ id: 'drive', name: 'Drive' }] }} />);
      expectSeen('126 sources');
      expectSeen('Drive');
      return;
    }
    if (prop === 'user') {
      render(<ResearchSidebar brand={{ name: 'Fieldnote' }} user={{ name: 'Nora Lind', detail: 'Policy lab' }} />);
      expectSeen('Nora Lind');
      return;
    }
    if (prop === 'current / onSelect') {
      const onSelect = vi.fn();
      render(<ResearchSidebar brand={{ name: 'Fieldnote' }} nav={[{ id: 'sources', label: 'Sources' }]} current="sources" onSelect={onSelect} />);
      expect(screen.getByRole('button', { name: 'Sources' })).toHaveAttribute('aria-current', 'page');
      await user.click(screen.getByRole('button', { name: 'Sources' }));
      expect(onSelect).toHaveBeenCalledWith('sources');
      return;
    }
    if (prop === 'collapsed / defaultCollapsed / onCollapsedChange') {
      const onCollapsedChange = vi.fn();
      render(<ResearchSidebar brand={{ name: 'Fieldnote' }} defaultCollapsed onCollapsedChange={onCollapsedChange} nav={[{ id: 'sources', label: 'Sources' }]} />);
      expect(screen.getByRole('complementary', { name: 'Fieldnote' }).className).toMatch(/w-14/);
      await user.click(screen.getByRole('button', { name: /Expand Fieldnote|Collapse Fieldnote/ }));
      expect(onCollapsedChange).toHaveBeenCalled();
      return;
    }
    if (prop === 'labels') {
      render(<ResearchSidebar brand={{ name: 'Fieldnote' }} history={{ label: 'Zuletzt', items: [{ id: 'r1', label: 'Pricing teardown' }] }} />);
      expect(screen.getByRole('region', { name: 'Zuletzt' })).toBeInTheDocument();
      return;
    }
  }

  if (subject === 'Revenue Chat') {
    if (prop === 'onAsk') {
      const onAsk = vi.fn();
      render(<RevenueChat turns={[]} empty starters={['Which plan grew fastest?']} onAsk={onAsk} />);
      await user.click(screen.getByRole('button', { name: 'Which plan grew fastest?' }));
      await waitFor(() => expect(onAsk).toHaveBeenCalledWith('Which plan grew fastest?'));
      return;
    }
    if (prop === 'focus') {
      const onAsk = vi.fn();
      render(<RevenueChat turns={[{ role: 'assistant', text: 'Team grew fastest.', chart: { kind: 'split', groups: [{ name: 'Plans', parts: [{ name: 'Team', value: 62 }, { name: 'Starter', value: 38 }] }] }, caption: 'Plan mix' }]} onAsk={onAsk} />);
      await user.click(screen.getByRole('button', { name: /Ask about Team/ }));
      const field = screen.getByRole('textbox', { name: /Ask about/ });
      await user.type(field, 'Why Team?');
      await user.keyboard('{Enter}');
      await waitFor(() => expect(onAsk).toHaveBeenCalled());
      expect(onAsk.mock.calls[0][1]).toBeTruthy();
      return;
    }
    if (prop === 'chart') {
      render(<RevenueChat turns={[{ role: 'assistant', text: 'Revenue finished at $128k.', chart: { kind: 'trend', labels: ['W1', 'W2'], current: [28, 31], previous: [24, 26] }, caption: 'Weekly revenue' }]} />);
      expectSeen('Weekly revenue');
      expect(screen.getByRole('group', { name: /Weekly revenue|Revenue/ })).toBeInTheDocument();
      return;
    }
    if (prop === 'turns') {
      render(<RevenueChat turns={[{ role: 'user', text: 'How did revenue do last month?' }, { role: 'assistant', text: 'Revenue finished at $128k.' }]} />);
      expectSeen('How did revenue do last month?');
      expectSeen('Revenue finished at $128k.');
      return;
    }
    if (prop === 'loading') {
      render(<RevenueChat turns={[]} loading />);
      expect(document.querySelector('[aria-hidden], .animate-pulse, [class*="skeleton"]') || screen.queryByText(/loading/i)).toBeTruthy();
      return;
    }
    if (prop === 'empty') {
      render(<RevenueChat turns={[]} empty starters={['Which plan grew fastest?']} />);
      expect(screen.getByRole('button', { name: 'Which plan grew fastest?' })).toBeInTheDocument();
      expectSeen(/Ask about revenue/);
      return;
    }
  }

  if (subject === 'Run Inspector') {
    if (prop === 'run') {
      render(<RunInspector run={RUN} now={12_000} startedAt={0} />);
      expectSeen('Orchestrator');
      expectSeen('Coder');
      expectSeen('Run checkout tests');
      return;
    }
    if (prop === 'supervisor') {
      render(<RunInspector run={RUN} supervisor={{ id: 'watch', name: 'Inspector', kind: 'agent', status: 'running', start: 0, task: 'Watch the run' }} now={12_000} />);
      expectSeen('Supervisor');
      expectSeen('Inspector');
      return;
    }
    if (prop === 'now') {
      render(<RunInspector run={RUN} now={12_000} startedAt={0} />);
      expectSeen(/12s|Duration/);
      return;
    }
    if (prop === 'startedAt') {
      render(<RunInspector run={RUN} now={12_000} startedAt={NOW} />);
      expectSeen('Duration');
      return;
    }
    if (prop === 'selected') {
      render(<RunInspector run={RUN} now={12_000} selected="coder" />);
      expect(screen.getByLabelText('Numbers for Coder')).toBeInTheDocument();
      return;
    }
    if (prop === 'onSelectedChange') {
      const onSelectedChange = vi.fn();
      render(<RunInspector run={RUN} now={12_000} onSelectedChange={onSelectedChange} />);
      await user.click(screen.getAllByRole('treeitem', { name: /Coder/ })[0]);
      expect(onSelectedChange).toHaveBeenCalled();
      return;
    }
    if (prop === 'call') {
      render(<RunInspector run={RUN} now={12_000} selected="coder" call="tests" />);
      expect(screen.getByRole('button', { name: /Run checkout tests/ })).toHaveAttribute('aria-expanded', 'true');
      return;
    }
    if (prop === 'onCallChange') {
      const onCallChange = vi.fn();
      render(<RunInspector run={RUN} now={12_000} selected="coder" onCallChange={onCallChange} />);
      await user.click(screen.getByRole('button', { name: /Run checkout tests/ }));
      expect(onCallChange).toHaveBeenCalled();
      return;
    }
    if (prop === 'formatCost') {
      render(<RunInspector run={RUN} now={12_000} formatCost={(amount) => `EUR ${amount.toFixed(2)}`} />);
      expectSeen('EUR');
      return;
    }
  }

  if (subject === 'Support Sidebar') {
    if (prop === 'workspace') {
      render(<SupportSidebar workspace={{ name: 'Harbor Support' }} />);
      expect(screen.getByRole('complementary', { name: 'Harbor Support' })).toBeInTheDocument();
      return;
    }
    if (prop === 'onSearch') {
      const onSearch = vi.fn();
      render(<SupportSidebar workspace={{ name: 'Harbor Support' }} onSearch={onSearch} />);
      await user.click(screen.getByRole('button', { name: 'Search' }));
      expect(onSearch).toHaveBeenCalled();
      return;
    }
    if (prop === 'nav') {
      render(<SupportSidebar workspace={{ name: 'Harbor Support' }} nav={[{ id: 'inbox', label: 'Inbox', badge: 18 }, { id: 'mentions', label: 'Mentions', dot: true }]} />);
      expect(screen.getByRole('button', { name: 'Inbox' })).toBeInTheDocument();
      expectSeen('18');
      expect(screen.getByRole('button', { name: /Mentions, unread/ })).toBeInTheDocument();
      return;
    }
    if (prop === 'groups') {
      render(<SupportSidebar workspace={{ name: 'Harbor Support' }} groups={[{ id: 'views', label: 'Views', items: [{ id: 'all', label: 'All conversations', children: [{ id: 'open', label: 'Open', meta: 12 }] }] }]} />);
      expect(screen.getByRole('region', { name: 'Views' })).toBeInTheDocument();
      expect(screen.getByRole('button', { name: 'All conversations' })).toBeInTheDocument();
      expect(screen.getByRole('button', { name: 'Open' })).toBeInTheDocument();
      return;
    }
    if (prop === 'sla') {
      render(<SupportSidebar workspace={{ name: 'Harbor Support' }} sla={{ label: 'First reply', value: '12m', onTime: 42, atRisk: 5, breached: 2 }} />);
      expectSeen('First reply');
      expectSeen('12m');
      expect(screen.getByRole('img', { name: '42 on time, 5 at risk, 2 breached' })).toBeInTheDocument();
      return;
    }
    if (prop === 'user') {
      render(<SupportSidebar workspace={{ name: 'Harbor Support' }} user={{ name: 'Sofia Reyes', detail: 'Support lead' }} />);
      expectSeen('Sofia Reyes');
      return;
    }
    if (prop === 'current / onSelect') {
      const onSelect = vi.fn();
      render(<SupportSidebar workspace={{ name: 'Harbor Support' }} nav={[{ id: 'inbox', label: 'Inbox' }]} current="inbox" onSelect={onSelect} />);
      expect(screen.getByRole('button', { name: 'Inbox' })).toHaveAttribute('aria-current', 'page');
      await user.click(screen.getByRole('button', { name: 'Inbox' }));
      expect(onSelect).toHaveBeenCalledWith('inbox');
      return;
    }
    if (prop === 'collapsed / defaultCollapsed / onCollapsedChange') {
      const onCollapsedChange = vi.fn();
      render(<SupportSidebar workspace={{ name: 'Harbor Support' }} defaultCollapsed onCollapsedChange={onCollapsedChange} nav={[{ id: 'inbox', label: 'Inbox' }]} />);
      expect(screen.getByRole('complementary', { name: 'Harbor Support' }).className).toMatch(/w-14/);
      await user.click(screen.getByRole('button', { name: /Expand Harbor Support|Collapse Harbor Support/ }));
      expect(onCollapsedChange).toHaveBeenCalled();
      return;
    }
    if (prop === 'labels') {
      render(<SupportSidebar workspace={{ name: 'Harbor Support' }} groups={[{ id: 'views', label: 'Ansichten', items: [{ id: 'all', label: 'All conversations' }] }]} />);
      expect(screen.getByRole('region', { name: 'Ansichten' })).toBeInTheDocument();
      return;
    }
  }

  if (subject === 'Task Board') {
    const board = {
      tasks: [{ key: 'PR-12', title: 'Fix checkout coupon', status: 'todo', labels: ['bug'], assignee: 'lee', priority: 2, estimate: 'M', dueIn: 0 }],
      statuses: [{ id: 'todo', label: 'To do' }, { id: 'doing', label: 'Doing' }],
      labels: [{ id: 'bug', label: 'Bug' }],
      people: [{ id: 'lee', name: 'Lee Park' }],
      path: ['Launch', 'Sprint 14'],
    };
    if (prop === 'tasks') {
      render(<TaskBoard {...board} />);
      expectSeen('Fix checkout coupon');
      expectSeen('PR-12');
      expectSeen('Today');
      return;
    }
    if (prop === 'statuses') {
      render(<TaskBoard {...board} />);
      expectSeen('To do');
      expectSeen('Doing');
      return;
    }
    if (prop === 'labels') {
      render(<TaskBoard {...board} />);
      expectSeen('Bug');
      return;
    }
    if (prop === 'people') {
      render(<TaskBoard {...board} />);
      expectSeen('Lee Park');
      return;
    }
    if (prop === 'path') {
      render(<TaskBoard {...board} />);
      expectSeen('Launch');
      expectSeen('Sprint 14');
      return;
    }
    if (prop === 'onChange') {
      const onChange = vi.fn();
      render(<TaskBoard {...board} onChange={onChange} />);
      await user.click(screen.getByRole('button', { name: /Fix checkout coupon/ }));
      await user.click(screen.getByRole('radio', { name: 'Doing' }));
      expect(onChange).toHaveBeenCalled();
      expect(onChange.mock.calls[0][0][0].status).toBe('doing');
      return;
    }
  }

  if (subject === 'Testimonial Wall') {
    const items = [
      { quote: 'The run inspector put the failed test on the card.', name: 'Lena Hartmann', role: 'Design Lead', company: 'Fieldnote', rating: 5, verified: true },
      { quote: 'Mission control is the morning check-in.', name: 'Jonas Weber', role: 'Staff Engineer', company: 'Ledgerline', rating: 4 },
    ];
    if (prop === 'items') {
      render(<TestimonialWall items={items} />);
      expectSeen('Lena Hartmann');
      expect(screen.getByRole('img', { name: 'Rated 5 out of 5' })).toBeInTheDocument();
      expectSeen('Verified customer');
      cleanup();
      render(<TestimonialWall items={[]} />);
      expectSeen(/No quotes/);
      return;
    }
    if (prop === 'columns') {
      render(<TestimonialWall items={items} columns={2} />);
      expect(document.querySelector('[data-columns="2"], .grid-cols-2')).toBeTruthy();
      return;
    }
    if (prop === 'speed') {
      render(<TestimonialWall items={items} speed={12} />);
      expect(document.querySelector('[data-speed="12"]')).toBeTruthy();
      return;
    }
    if (prop === 'pauseOnHover') {
      render(<TestimonialWall items={items} pauseOnHover />);
      const column = document.querySelector('[data-paused]');
      expect(column).toBeTruthy();
      await user.hover(column!);
      expect(column).toHaveAttribute('data-paused', 'true');
      return;
    }
    if (prop === 'label') {
      render(<TestimonialWall items={items} label="Loved by teams" />);
      expect(screen.getByRole('region', { name: 'Loved by teams' })).toBeInTheDocument();
      return;
    }
  }

  if (subject === 'Workflow Monitor') {
    const agent = { agent: 'Portal agent', url: 'https://vendors.example/login', steps: [{ title: 'Open login' }, { title: 'Submit form' }], current: 1, status: 'running' as const, control: 'agent' as const };
    const runs = [{ id: 'login', title: 'Login', status: 'done' }, { id: 'form', title: 'Vendor form', status: 'running' }];
    if (prop === 'title') {
      render(<WorkflowMonitor title="Vendor onboarding" agent={agent} runs={runs} />);
      expect(screen.getByRole('region', { name: 'Vendor onboarding' })).toBeInTheDocument();
      return;
    }
    if (prop === 'agent') {
      render(<WorkflowMonitor title="Vendor onboarding" agent={agent} runs={runs} />);
      expectSeen('Portal agent');
      expect(screen.getByRole('button', { name: /Take over/ })).toBeInTheDocument();
      return;
    }
    if (prop === 'runs') {
      render(<WorkflowMonitor title="Vendor onboarding" agent={agent} runs={runs} />);
      expect(screen.getByRole('button', { name: /Vendor form/ })).toBeInTheDocument();
      return;
    }
    if (prop === 'from / to') {
      render(<WorkflowMonitor title="Vendor onboarding" agent={agent} runs={runs} from={NOW - 60_000} to={NOW} now={NOW} />);
      expectSeen(/Login|Vendor form/);
      return;
    }
    if (prop === 'now') {
      render(<WorkflowMonitor title="Vendor onboarding" agent={agent} runs={runs} now={NOW} />);
      expectSeen('Vendor form');
      return;
    }
    if (prop === 'labels') {
      render(<WorkflowMonitor title="Vendor onboarding" agent={agent} runs={[{ id: 'form', title: 'Vendor form', status: 'running', phases: [{ kind: 'click', label: 'Save', start: NOW - 1000, end: NOW - 1000 }] }]} labels={{ click: 'Pressed' }} />);
      expectSeen('Pressed');
      return;
    }
    if (prop === 'onShift') {
      const onShift = vi.fn();
      render(<WorkflowMonitor title="Vendor onboarding" agent={agent} runs={runs} onShift={onShift} />);
      await user.click(screen.getAllByRole('button', { name: 'Earlier' })[0]);
      expect(onShift).toHaveBeenCalledWith(-1);
      return;
    }
    if (prop === 'onOpen') {
      const onOpen = vi.fn();
      render(<WorkflowMonitor title="Vendor onboarding" agent={agent} runs={runs} onOpen={onOpen} />);
      await user.click(screen.getByRole('button', { name: /Vendor form/ }));
      expect(onOpen).toHaveBeenCalledWith('form');
      return;
    }
  }

  throw new Error(`Prop row is not asserted for ${subject}: ${criterion}`);
}
