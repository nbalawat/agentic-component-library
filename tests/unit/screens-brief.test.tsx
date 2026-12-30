import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { axe } from 'jest-axe';
import { describe, expect, it, vi } from 'vitest';
import { SCREEN_CATALOG } from '../../src/screens/catalog';
import { SCREEN_VIEWS } from '../../src/screens/registry';
import { AccountsDatabaseScreen } from '../../src/screens/workspace-screens';
import { AgentActivityScreen, AgentAgentsScreen, AgentCoordinationScreen, AgentInboxScreen, AgentRoadmapScreen, AgentSchedulesScreen, AgentToolCallsScreen } from '../../src/screens/agent-screens';
import { AgentRunHandoffsScreen } from '../../src/screens/run-screens';
import { AIChatWorkflowBuilderScreen } from '../../src/screens/chat-screens';
import { FlowBuilder } from '../../src/components/library/flow-builder';
import { HandoffSwimlanes } from '../../src/components/library/handoff-swimlanes';
import { AgentOrgChart } from '../../src/components/library/agent-org-chart';
import { AgentRoadmap } from '../../src/components/library/agent-roadmap';
import { ScheduledRuns } from '../../src/components/library/scheduled-runs';
import { FilterMenu } from '../../src/components/library/filter-menu';
import { Pagination } from '../../src/components/library/pagination';

const PREVIEW_MARKERS: Record<string, string[]> = {
  'accounts-database': ['Bluepeak', 'Halcyon AI', 'Sundial Energy', 'No account open', 'Search…'],
  'agent-activity': ['Priya Shah', 'On its own', 'You approved'],
  agents: ['New agent', 'Working', 'Builder', 'All agents', 'Checking 48,210 rows'],
  'agent-coordination': ['Refund rules', 'Launch usage-based billing', 'Metering API', 'Import past usage'],
  decisions: ['Send this reply to Dana', 'double charge'],
  'agent-executions': ['Weekly support digest', 'Ticket #4821'],
  'agent-guardrails': ['Card numbers', 'Refund limit'],
  'agent-hq': ['Working now', 'Waiting for you'],
  inbox: ['Which queue should the ingest service use?', 'Kafka'],
  'agent-inbox-board': ['Migrate users table', 'Needs you'],
  'agent-investigation': ['Latency spike', 'Run 4291'],
  'agent-memory': ['Lead with the decision', 'Works from Vienna'],
  'agent-analytics': ['Sonnet', 'Tokens'],
  'agent-orchestration': ['Market research', 'Orchestrator'],
  'agent-permissions': ['without asking'],
  'agent-releases': ['rolling out', 'Promote'],
  'agents-roadmap': ['Migrate 1,284 repos to Node 22', 'Translate the docs into 6 languages'],
  'agent-run-detail': ['Migrate users table', 'Stop'],
  'agent-schedules': ['Competitor scan', 'Inbox triage'],
  'agent-skills': ['Brand voice', 'Cite sources'],
  'agent-step-inspector': ['Weekly content posts', 'Write post'],
  'agent-tasks': ['Ingest pipeline', 'Client dashboard'],
  'agent-thread': ['Northwind first this week'],
  'agent-tool-calls': ['Ops agent', 'Connect tool'],
  'agent-usage': ['Spent in November'],
  'agent-workload': ['Busiest hour', 'Longest wait'],
  'agent-handoffs': ['Ship the billing fix', 'Who does what', 'Approve deploy'],
  'agent-chat': ['Generate on-brand creative'],
  'ai-chat-agents': ['Board report'],
  'agent-chat-rail': ['Tone of voice, in five rules', 'Best fabric for a summer overshirt'],
  'ai-chat-connection': ['Fix the OpenAI connection'],
  'assistant-overview': ['Onboarding email draft'],
  'agent-chat-progress': ['Follow-up after sales calls'],
  'ai-chat-revenue': ['Q3 revenue review'],
  'agent-run': ['Board prep', 'Approve'],
  'ai-chat-spend': ['AI spend in November'],
  'assistant-home': ['New chat'],
  'ai-chat-workflow': ['Weekly content posts', 'Read content ideas'],
  'prompt-explorer': ['Prompt explorer'],
  'brand-regions': ['Brand Visibility'],
  analytics: ['Gross revenue', '$96,412', 'Annual plan'],
  'app-shell-flat': ['Your page goes here', 'Search…', 'New chat', 'Getting started', 'Terminal'],
  'app-shell-floating': ['Your page goes here', 'Search…', 'New chat', 'Getting started', 'Terminal'],
  'app-shell': ['Your page goes here', 'Search…', 'New chat', 'Getting started', 'Terminal'],
  'app-shell-island': ['Your page goes here', 'Search…', 'New chat', 'Getting started', 'Terminal'],
  crm: ['Notion', 'Company CRM', 'Mara Klein', 'Negotiation'],
  evals: ['Support reply', 'Pass rate', 'Run eval', 'TC-01'],
  folder: ['Q3 Campaign', 'Campaign-Brief', 'Upload files'],
  files: ['Brand assets', 'File templates', 'Create folder'],
  integrations: ['Slack', 'Google Drive', 'Connect the tools'],
  kanban: ['Reset password flow issue', 'Checkout fails on Safari', 'All tasks 11'],
  'mail-inbox': ['Priya Raman', 'Needs you', 'Reply drafted'],
  onboarding: ['Welcome', 'Tools'],
  'onboarding-brand': ['Northwind'],
  'onboarding-ready': ['Northwind'],
  'onboarding-tone': ['Northwind'],
  'onboarding-website': ['Northwind'],
  'pull-requests': ['Needs you 3', 'New pull request', 'Let owners pick their own alert threshold'],
  schedule: ['Release go / no-go', 'Join on Google Meet', 'New meeting', 'Sprint planning', 'Investor update'],
  'settings-subscription': ['Pro plan'],
  'settings-general': ['Workspace icon', 'Workspace name'],
  'settings-models': ['Chat model'],
  'settings-notifications': ['Choose what you hear'],
  'settings-preferences': ['Default model'],
  'settings-privacy': ['Data and cookies'],
  'settings-profile': ['Manage your personal details'],
  'settings-security': ['Email domains'],
  'settings-members': ['Members & teams'],
  'workflow-builder': ['Customer onboarding', 'New signup'],
};

describe('screens brief bar', () => {
  it('gives every screen the public app shell, not only a thin title bar', () => {
    for (const item of SCREEN_CATALOG) {
      const { container, unmount } = render(<>{SCREEN_VIEWS[item.slug]()}</>);
      expect(screen.getByRole('navigation', { name: 'Workspace' }), item.slug).toBeInTheDocument();
      expect(screen.getByRole('main'), item.slug).toBeInTheDocument();
      expect(container.textContent, item.slug).toMatch(/Search/);
      expect(container.textContent, item.slug).toMatch(/Projects|Q3 Campaign|Brand assets/);
      expect(screen.getAllByRole('button', { name: /Alex Morgan/ }).length, item.slug).toBeGreaterThan(0);
      expect(container.querySelector('[data-family-view], [data-family]'), item.slug).toBeNull();
      expect(container.textContent, item.slug).not.toMatch(/\\u2013|\\u2026|FamilyView/);
      unmount();
    }
  });

  it('shows the public preview regions named in the screen brief', () => {
    const missing: string[] = [];
    for (const item of SCREEN_CATALOG) {
      const markers = PREVIEW_MARKERS[item.slug] ?? [];
      const { container, unmount } = render(<>{SCREEN_VIEWS[item.slug]()}</>);
      for (const marker of markers) {
        if (!container.textContent?.includes(marker)) missing.push(`${item.slug}: ${marker}`);
      }
      unmount();
    }
    expect(missing, missing.join('\n')).toEqual([]);
  });
});

describe('Accounts / Database brief', () => {
  it('renders the airy research table from the public preview', () => {
    render(<AccountsDatabaseScreen />);
    expect(screen.getByRole('table', { name: 'Accounts' })).toBeInTheDocument();
    expect(screen.getByRole('columnheader', { name: /Company/ })).toHaveAttribute('aria-sort');
    expect(screen.getAllByText('Bluepeak').length).toBeGreaterThan(0);
    expect(screen.getByText('Canada')).toBeInTheDocument();
    expect(screen.getAllByText('New funding').length).toBeGreaterThan(0);
    expect(screen.getByText('Fit 95 of 100')).toBeInTheDocument();
    expect(screen.getByText('No account open')).toBeInTheDocument();
    expect(screen.getByRole('navigation', { name: 'Pages' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Previous page' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Next page' })).toBeInTheDocument();
    expect(screen.getByText('1–12 of 12')).toBeInTheDocument();
  });

  it('filters, sorts, and opens an account in the work area', async () => {
    const user = userEvent.setup();
    const onOpen = vi.fn();
    render(<AccountsDatabaseScreen onOpen={onOpen} />);
    await user.click(screen.getByRole('button', { name: 'Filter' }));
    await user.click(screen.getByLabelText('New funding'));
    expect(screen.getAllByText('Bluepeak').length).toBeGreaterThan(0);
    expect(screen.queryByText('Lumen Health')).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Clear all' }));
    await user.click(screen.getByRole('button', { name: 'Company' }));
    expect(screen.getByRole('columnheader', { name: /Company/ })).toHaveAttribute('aria-sort', 'ascending');
    await user.click(screen.getByRole('button', { name: /Bluepeak/ }));
    expect(onOpen).toHaveBeenCalledWith(expect.objectContaining({ name: 'Bluepeak' }));
    expect(screen.getByRole('heading', { name: 'Bluepeak' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Open account' })).toBeInTheDocument();
    expect(screen.getByText('What the agent found')).toBeInTheDocument();
    expect(screen.getByRole('columnheader', { name: /Fit/ })).toBeInTheDocument();
    expect(screen.getAllByText('Fit 92 of 100').length).toBeGreaterThan(0);
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('button', { name: 'Clear all' })).not.toBeInTheDocument();
  });

  it('keeps messy rows readable and passes axe after opening a row', async () => {
    const user = userEvent.setup();
    const { container } = render(
      <AccountsDatabaseScreen
        accounts={[
          { id: 'dup', name: 'Bluepeak', signal: 'funding', fit: 92 },
          { id: 'dup', name: '', signal: 'mystery', fit: 140 },
        ]}
      />,
    );
    expect(screen.getAllByText('Untitled').length).toBeGreaterThan(0);
    expect(screen.getByText('Unknown')).toBeInTheDocument();
    expect(screen.getByText('Fit 100 of 100')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /Bluepeak/ }));
    expect(await axe(container)).toHaveNoViolations();
  });
});

describe('Agent / Activity brief', () => {
  it('groups steps by day, filters with counts, and undoes from the panel', async () => {
    const user = userEvent.setup();
    const onUndo = vi.fn();
    const onNavigate = vi.fn();
    render(<AgentActivityScreen onUndo={onUndo} onNavigate={onNavigate} />);
    expect(screen.getByRole('button', { name: 'Thread' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'All 9' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'On its own 4' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'You approved 5' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Today 6' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /12:58 Sent the weekly update to Priya Shah/ })).toBeInTheDocument();
    await user.click(screen.getAllByRole('button', { name: 'Undo Sent the weekly update to Priya Shah' })[0]);
    expect(onUndo).toHaveBeenCalledWith(expect.objectContaining({ id: 'a1' }));
    expect(screen.getByText('Undone: Sent the weekly update to Priya Shah')).toBeInTheDocument();
    await user.click(screen.getAllByRole('button', { name: 'Permissions' })[0]);
    expect(onNavigate).toHaveBeenCalledWith('Permissions');
  });

  it('shows Nothing yet and Set permissions when empty', async () => {
    const user = userEvent.setup();
    const onNavigate = vi.fn();
    render(<AgentActivityScreen empty onNavigate={onNavigate} />);
    expect(screen.getByRole('heading', { name: 'Nothing yet' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Set permissions' }));
    expect(onNavigate).toHaveBeenCalledWith('Permissions');
  });
});

describe('Agent / Inbox brief', () => {
  it('lists five questions, picks an option, and sends to the next item', async () => {
    const user = userEvent.setup();
    render(<AgentInboxScreen />);
    expect(screen.getByRole('listbox', { name: 'Inbox items' })).toBeInTheDocument();
    expect(screen.getByRole('option', { name: /Which queue should the ingest service use/ })).toBeInTheDocument();
    expect(screen.getByText('Which empty state for the dashboard?')).toBeInTheDocument();
    await user.click(screen.getByRole('radio', { name: /Kafka/ }));
    expect(screen.getByRole('radio', { name: /Kafka/ })).toHaveAttribute('aria-checked', 'true');
    expect(screen.getByText(/Replays any day after a bad deploy/)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Send' }));
    expect(screen.getByText('Sent. 4 left.')).toBeInTheDocument();
    expect(screen.getAllByText('Which empty state for the dashboard?').length).toBeGreaterThan(0);
  });
});

describe('composed components screens mount', () => {
  it('lets Flow Builder add a step, run a test, and announce the result', async () => {
    const user = userEvent.setup();
    const onRun = vi.fn();
    render(<FlowBuilder name="Weekly content posts" onRun={onRun} />);
    expect(screen.getByRole('button', { name: 'Run test' })).toBeEnabled();
    await user.click(screen.getByRole('button', { name: 'Add a step after Research the company' }));
    expect(screen.getByRole('menu', { name: 'Add a step' })).toBeInTheDocument();
    await user.click(screen.getByRole('menuitem', { name: 'Send welcome email' }));
    await user.click(screen.getByRole('button', { name: 'Run test' }));
    expect(onRun).toHaveBeenCalled();
  });

  it('opens a waiting handoff gate and approves it in place', async () => {
    const user = userEvent.setup();
    const onApprove = vi.fn();
    render(<HandoffSwimlanes onApprove={onApprove} />);
    await user.click(screen.getByRole('button', { name: /Approve deploy/ }));
    await user.click(screen.getByRole('button', { name: 'Approve' }));
    expect(onApprove).toHaveBeenCalled();
  });

  it('shows people, agents, and a waiting escalation on the org chart', async () => {
    const user = userEvent.setup();
    const onApprove = vi.fn();
    render(
      <AgentOrgChart
        escalations={[{ id: 'e1', from: 'refunds', label: 'Refund €640 for order #48213?' }]}
        onApprove={onApprove}
      />,
    );
    expect(screen.getByRole('tree', { name: 'Org chart' })).toBeInTheDocument();
    expect(screen.getAllByText('Lena Hoffmann').length).toBeGreaterThan(0);
    expect(screen.getAllByText('Refunds').length).toBeGreaterThan(0);
    await user.click(screen.getByRole('button', { name: /Refunds/ }));
    await user.click(screen.getByRole('button', { name: 'Approve' }));
    expect(onApprove).toHaveBeenCalled();
  });

  it('opens a roadmap lane card with progress and a late state', async () => {
    const user = userEvent.setup();
    render(<AgentRoadmap />);
    await user.click(screen.getByRole('button', { name: /Write the v4 release notes/ }));
    expect(screen.getByText(/off-track/)).toBeInTheDocument();
  });

  it('places scheduled tasks in week sessions and keeps a stack', () => {
    render(<ScheduledRuns />);
    expect(screen.getByRole('grid', { name: 'Week sessions' })).toBeInTheDocument();
    expect(screen.getByText('Migrate auth to OAuth 2.1')).toBeInTheDocument();
    expect(screen.getByText("Everything's scheduled")).toBeInTheDocument();
  });

  it('filters with grouped checkboxes and pages a long list', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    const onPageChange = vi.fn();
    render(
      <>
        <FilterMenu title="Filter" groups={[{ id: 'signal', title: 'Signal' }]} onChange={onChange} />
        <Pagination aria-label="Pages" page={1} total={1284} pageSize={25} pageSizes={[25, 50, 100]} onPageChange={onPageChange} />
      </>,
    );
    await user.click(screen.getByRole('button', { name: 'Filter' }));
    await user.click(screen.getByLabelText('Hiring surge'));
    expect(onChange).toHaveBeenCalledWith(['hiring']);
    expect(screen.getByText('1–25 of 1,284')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Next page' }));
    expect(onPageChange).toHaveBeenCalledWith(2);
  });

  it('mounts the rebuilt composed pieces on the screens that need them', () => {
    const roadmap = render(<AgentRoadmapScreen />);
    expect(roadmap.container.textContent).toMatch(/Migrate 1,284 repos to Node 22/);
    roadmap.unmount();
    const handoffs = render(<AgentRunHandoffsScreen />);
    expect(handoffs.container.textContent).toMatch(/Who does what/);
    expect(handoffs.container.textContent).toMatch(/Approve deploy/);
    handoffs.unmount();
    const workflow = render(<AIChatWorkflowBuilderScreen />);
    expect(workflow.container.textContent).toMatch(/Read content ideas/);
    workflow.unmount();
    const tools = render(<AgentToolCallsScreen />);
    expect(tools.getByRole('tree')).toBeInTheDocument();
    tools.unmount();
    const schedules = render(<AgentSchedulesScreen />);
    expect(schedules.getByRole('grid', { name: 'Week sessions' })).toBeInTheDocument();
  });
});

describe('Agent / Agents brief', () => {
  it('shows the public team, opens Builder, pauses, and creates an agent', async () => {
    const user = userEvent.setup();
    const onPause = vi.fn();
    const onCreate = vi.fn();
    const onNavigate = vi.fn();
    const { container } = render(<AgentAgentsScreen onPause={onPause} onCreate={onCreate} onNavigate={onNavigate} />);
    expect(screen.getByRole('tab', { name: 'All agents 6' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Builder, Writes and ships code, Working' })).toHaveAttribute('aria-current', 'true');
    expect(screen.getByText('Checking 48,210 rows')).toBeInTheDocument();
    expect(screen.getByText(/3 working, 2 idle, 1 paused/)).toBeInTheDocument();
    expect(screen.getByText('Migrate users table now')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Pause' }));
    expect(onPause).toHaveBeenCalledWith(expect.objectContaining({ id: 'builder' }), true);
    await user.click(screen.getByRole('tab', { name: 'Paused 2' }));
    expect(screen.getByRole('button', { name: /Builder, Writes and ships code, Paused/ })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'New agent' }));
    await user.type(screen.getByLabelText('Agent name'), 'Scout');
    await user.keyboard('{Meta>}{Enter}{/Meta}');
    expect(onCreate).toHaveBeenCalledWith(expect.objectContaining({ name: 'Scout' }));
    await user.click(screen.getAllByRole('button', { name: 'Permissions' }).at(-1)!);
    expect(onNavigate).toHaveBeenCalledWith('Permissions');
    expect(container.querySelector('[data-family-view], [data-family]')).toBeNull();
    expect(await axe(container)).toHaveNoViolations();
  });

  it('shows loading cards and the empty note', () => {
    const loading = render(<AgentAgentsScreen loading />);
    expect(loading.getByLabelText('Loading agents')).toBeInTheDocument();
    loading.unmount();
    render(<AgentAgentsScreen empty />);
    expect(screen.getByText('No agents yet')).toBeInTheDocument();
  });
});

describe('Agent / Coordination brief', () => {
  it('shows the public board, opens a task, and approves from the keyboard path', async () => {
    const user = userEvent.setup();
    const onApprove = vi.fn();
    const onAssign = vi.fn();
    const { container } = render(<AgentCoordinationScreen onApprove={onApprove} onAssign={onAssign} />);
    expect(screen.getByText('Launch usage-based billing')).toBeInTheDocument();
    expect(screen.getByText('2/21 done')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Refund rules, Ready to hand out, Unassigned' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Import past usage, OK to write to production\?, Reviewer/ })).toBeInTheDocument();
    expect(screen.getByText('Nothing open')).toBeInTheDocument();
    expect(screen.getByText(/2 of 21 tasks done, 1 needs your OK/)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /Import past usage, OK to write to production\?, Reviewer/ }));
    expect(screen.getByRole('heading', { name: 'Import past usage' })).toBeInTheDocument();
    await user.selectOptions(screen.getByLabelText('Agent'), 'builder');
    expect(onAssign).toHaveBeenCalledWith(expect.objectContaining({ id: 'import' }), 'builder');
    await user.click(screen.getByRole('button', { name: 'Approve' }));
    expect(onApprove).toHaveBeenCalledWith(expect.objectContaining({ id: 'import' }));
    expect(container.querySelector('[data-family-view], [data-family]')).toBeNull();
    expect(await axe(container)).toHaveNoViolations();
  });
});
