import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { axe } from 'jest-axe';
import { describe, expect, it, vi } from 'vitest';
import { SCREEN_CATALOG } from '../../src/screens/catalog';
import { SCREEN_VIEWS } from '../../src/screens/registry';
import { AccountsDatabaseScreen } from '../../src/screens/workspace-screens';
import { AgentActivityScreen, AgentAgentsScreen, AgentCoordinationScreen, AgentDecisionsScreen, AgentExecutionsScreen, AgentGuardrailsScreen, AgentHQScreen, AgentInboxBoardScreen, AgentInboxScreen, AgentInvestigationScreen, AgentMemoryScreen, AgentModelUsageScreen, AgentPermissionsScreen, AgentReleasesScreen, AgentRoadmapScreen, AgentSchedulesScreen, AgentToolCallsScreen } from '../../src/screens/agent-screens';
import { AgentOrchestrationScreen, AgentRunHandoffsScreen } from '../../src/screens/run-screens';
import { orchestrationAgents } from '../../src/screens/fixtures';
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
  decisions: ['Send this reply to Dana', 'double charge', 'Which hero goes live', 'Northwind', '$6,000'],
  'agent-executions': ['Weekly support digest', 'Ticket #4821', 'Look up order #1043', 'Support Ops', 'Run now'],
  'agent-guardrails': ['Card numbers & IBANs', 'Refund limit', '1,294 checks', 'Ask you'],
  'agent-hq': ['Working now', 'Waiting for you', 'Claude Code', 'Kenny', 'Support inbox'],
  inbox: ['Which queue should the ingest service use?', 'Kafka'],
  'agent-inbox-board': ['Migrate users table', 'Clean up CRM contacts', 'Review PR #482', 'Needs you'],
  'agent-investigation': ['Latency spike', 'Run 4291', 'Search Sentry', 'PR #4127'],
  'agent-memory': ['Lead with the decision', 'Works from Vienna', 'Nothing goes out to clients on a Friday afternoon', 'Northwind'],
  'agent-analytics': ['Sonnet 5.5', 'Support Copilot', '48.3M', 'DeepSeek V4'],
  'agent-orchestration': ['Market research', 'Orchestrator', 'Q4 market report', 'Fact-checker', 'Claim check'],
  'agent-permissions': ['without asking', 'Gmail', 'Stripe', 'Does 14 things on its own', 'Issue refunds'],
  'agent-releases': ['v15 is rolling out', 'Promote to 25', 'Maya Chen', 'orders.lookup'],
  'agents-roadmap': ['Migrate 1,284 repos to Node 22', 'Translate the docs into 6 languages', 'Clean up 38 sales sheets', 'Jun'],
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

describe('Agent / Decisions brief', () => {
  it('opens the Dana email, sends it, and takes the answer back', async () => {
    const user = userEvent.setup();
    const onDecide = vi.fn();
    const onUndo = vi.fn();
    const { container } = render(<AgentDecisionsScreen onDecide={onDecide} onUndo={onUndo} />);
    expect(screen.getByRole('navigation', { name: 'Decisions' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Send this reply to Dana about the outage?' })).toBeInTheDocument();
    expect(screen.getByText(/You're right to be annoyed/)).toBeInTheDocument();
    expect(screen.getByText('Merge the fix for the double charge at checkout?')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Send email' }));
    expect(onDecide).toHaveBeenCalledWith(expect.objectContaining({ id: 'dana' }), expect.objectContaining({ verdict: 'primary' }));
    expect(screen.getByText(/Email sent. 4 left./)).toBeInTheDocument();
    await user.keyboard('z');
    expect(onUndo).toHaveBeenCalledWith(expect.objectContaining({ id: 'dana' }));
    expect(screen.getByText(/Taken back:/)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /Which hero goes live/ }));
    expect(screen.getByRole('radiogroup', { name: 'Hero images' })).toBeInTheDocument();
    expect(container.querySelector('[data-family-view], [data-family]')).toBeNull();
    expect(await axe(container)).toHaveNoViolations();
  });
});

describe('Agent / Executions brief', () => {
  it('opens Look up order, approves the waiting ticket, and retries a failed run', async () => {
    const user = userEvent.setup();
    const onApprove = vi.fn();
    const onRetry = vi.fn();
    const onRunNow = vi.fn();
    const { container } = render(<AgentExecutionsScreen onApprove={onApprove} onRetry={onRetry} onRunNow={onRunNow} />);
    expect(screen.getByRole('heading', { name: 'Support Ops' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Look up order #1043' })).toBeInTheDocument();
    expect(screen.getByText(/Research agent · Claude Sonnet/)).toBeInTheDocument();
    expect(screen.getByText(/Plan search · running/)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /Ticket #4821 · Refund request/ }));
    await user.click(screen.getByRole('button', { name: 'Approve' }));
    expect(onApprove).toHaveBeenCalledWith(expect.objectContaining({ id: 'ticket' }));
    await user.click(screen.getByRole('button', { name: /Retry failed webhooks/ }));
    await user.click(screen.getByRole('button', { name: 'Retry' }));
    expect(onRetry).toHaveBeenCalledWith(expect.objectContaining({ id: 'retry' }));
    await user.click(screen.getByRole('button', { name: 'Run now' }));
    expect(onRunNow).toHaveBeenCalled();
    expect(container.querySelector('[data-family-view], [data-family]')).toBeNull();
    expect(await axe(container)).toHaveNoViolations();
  });
});

describe('Agent / Guardrails brief', () => {
  it('opens Refund limit, approves the held catch, and tests the rule', async () => {
    const user = userEvent.setup();
    const onDecide = vi.fn();
    const onToggle = vi.fn();
    const { container } = render(<AgentGuardrailsScreen onDecide={onDecide} onToggle={onToggle} />);
    expect(screen.getByText(/1,294 checks in the last hour/)).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Refund limit' })).toBeInTheDocument();
    expect(screen.getAllByText('Refund $240 for order #1043 – arrived damaged').length).toBeGreaterThan(0);
    await user.click(screen.getByRole('button', { name: 'Approve' }));
    expect(onDecide).toHaveBeenCalledWith(expect.objectContaining({ id: 'h1' }), true);
    expect(screen.getByText(/No catches waiting on you/)).toBeInTheDocument();
    await user.click(screen.getByRole('switch', { name: 'Refund limit' }));
    expect(onToggle).toHaveBeenCalledWith(expect.objectContaining({ id: 'refund' }), false);
    expect(screen.getByRole('status')).toHaveTextContent(/set off Refund limit/);
    expect(container.querySelector('[data-family-view], [data-family]')).toBeNull();
    expect(await axe(container)).toHaveNoViolations();
  });
});

describe('Agent / HQ brief', () => {
  it('shows the public board, opens billing-api, and signs it off', async () => {
    const user = userEvent.setup();
    const onDecide = vi.fn();
    const { container } = render(<AgentHQScreen onDecide={onDecide} />);
    expect(screen.getAllByText('Claude Code').length).toBeGreaterThan(0);
    expect(screen.getAllByText('Kenny').length).toBeGreaterThan(0);
    expect(screen.getAllByText('Support inbox').length).toBeGreaterThan(0);
    expect(screen.getByText(/Latest updates/)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /billing-api, Wrote the Stripe v2 migration/ }));
    expect(screen.getByRole('dialog', { name: 'billing-api' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Approve' }));
    expect(onDecide).toHaveBeenCalledWith({ project: 'billing-api', agent: 'Claude Code', approved: true });
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog', { name: 'billing-api' })).not.toBeInTheDocument();
    expect(container.querySelector('[data-family-view], [data-family]')).toBeNull();
    expect(await axe(container)).toHaveNoViolations();
  });
});

describe('Agent / Inbox Board brief', () => {
  it('opens Migrate users table and approves it', async () => {
    const user = userEvent.setup();
    const onApprove = vi.fn();
    const { container } = render(<AgentInboxBoardScreen onApprove={onApprove} />);
    expect(screen.getByRole('button', { name: 'Migrate users table, Waiting, Builder' })).toBeInTheDocument();
    expect(screen.getByText('Clean up CRM contacts')).toBeInTheDocument();
    expect(screen.getByText('Review PR #482')).toBeInTheDocument();
    expect(screen.getByText(/2 need you, 3 running/)).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Migrate users table' })).toBeInTheDocument();
    expect(container.querySelector('[data-columns="3"]')).not.toBeNull();
    await user.click(screen.getByRole('button', { name: 'Approve' }));
    expect(onApprove).toHaveBeenCalledWith(expect.objectContaining({ id: 'migrate' }));
    expect(container.querySelector('[data-family-view], [data-family]')).toBeNull();
    expect(await axe(container)).toHaveNoViolations();
  });
});

describe('Agent / Investigation brief', () => {
  it('shows the latency run, opens Query, and approves the fix', async () => {
    const user = userEvent.setup();
    const onApprove = vi.fn();
    const { container } = render(<AgentInvestigationScreen onApprove={onApprove} />);
    expect(screen.getByRole('heading', { name: 'Latency spike' })).toBeInTheDocument();
    expect(screen.getByText(/Run 4291/)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Query, Database/ })).toBeInTheDocument();
    expect(screen.getByText(/PR #4127 lowered the database pool/)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /Query, Database/ }));
    expect(screen.getByText(/Every connection was taken/)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Approve' }));
    expect(onApprove).toHaveBeenCalledWith(expect.objectContaining({ fix: expect.stringContaining('config/database.yml') }));
    expect(screen.getByText('Fix approved')).toBeInTheDocument();
    expect(container.querySelector('[data-family-view], [data-family]')).toBeNull();
    expect(await axe(container)).toHaveNoViolations();
  });
});

describe('Agent / Memory brief', () => {
  it('opens the Friday memory, forgets it, and keeps a review item', async () => {
    const user = userEvent.setup();
    const onForget = vi.fn();
    const onKeep = vi.fn();
    const { container } = render(<AgentMemoryScreen onForget={onForget} onKeep={onKeep} />);
    expect(screen.getByRole('heading', { name: 'Nothing goes out to clients on a Friday afternoon' })).toBeInTheDocument();
    expect(screen.getByText(/Send the weekly update to Northwind now/)).toBeInTheDocument();
    expect(screen.getByText(/Held it until Monday 9:00/)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Forget' }));
    expect(onForget).toHaveBeenCalledWith('friday');
    expect(screen.getByText(/Forgotten:/)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /To review/ }));
    await user.click(screen.getAllByRole('button', { name: 'Keep' })[0]);
    expect(onKeep).toHaveBeenCalled();
    expect(container.querySelector('[data-family-view], [data-family]')).toBeNull();
    expect(await axe(container)).toHaveNoViolations();
  });
});

describe('Agent / Orchestration brief', () => {
  it('shows the live market-research tree, opens Writer, and pauses the run', async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();
    const onRunControl = vi.fn();
    const onResolve = vi.fn();
    const { container } = render(<AgentOrchestrationScreen agents={orchestrationAgents} onSelect={onSelect} onRunControl={onRunControl} onResolve={onResolve} />);
    expect(screen.getByRole('button', { name: 'Orchestrations' })).toBeInTheDocument();
    expect(screen.getByText(/Write the Q4 market report on European e-bike makers/)).toBeInTheDocument();
    expect(screen.getByRole('treeitem', { name: 'Fact-checker: Running' })).toBeInTheDocument();
    expect(screen.getByRole('treeitem', { name: 'Claim check: Failed' })).toBeInTheDocument();
    expect(screen.getByText('Agents done 10/17')).toBeInTheDocument();
    expect(screen.getByText('Cost $2.18')).toBeInTheDocument();
    expect(container.querySelector('[data-family-view], [data-family]')).toBeNull();
    await user.click(screen.getByRole('treeitem', { name: 'Writer: Needs you' }));
    expect(onSelect).toHaveBeenCalledWith(expect.objectContaining({ name: 'Writer' }));
    expect(screen.getByRole('heading', { name: 'Writer' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Approve' }));
    expect(onResolve).toHaveBeenCalledWith(expect.objectContaining({ name: 'Writer' }), 'approve');
    expect(screen.getByRole('treeitem', { name: 'Writer: Done' })).toBeInTheDocument();
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('heading', { name: 'Writer' })).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Pause run' }));
    expect(onRunControl).toHaveBeenCalledWith('pause');
    expect(screen.getByText('Paused')).toBeInTheDocument();
    await user.click(screen.getByRole('tab', { name: 'Tokens & cost' }));
    expect(screen.getByRole('table', { name: 'Tokens and cost' })).toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();
  });

  it('starts from the empty canvas', async () => {
    const user = userEvent.setup();
    const onRunControl = vi.fn();
    render(<AgentOrchestrationScreen empty onRunControl={onRunControl} />);
    expect(screen.getByRole('heading', { name: 'Start the run' })).toBeInTheDocument();
    await user.click(screen.getAllByRole('button', { name: 'Start run' })[0]);
    expect(onRunControl).toHaveBeenCalledWith('start');
  });
});

describe('Agent / Permissions brief', () => {
  it('shows the seven apps, Stripe actions, and a red line that stays never', async () => {
    const user = userEvent.setup();
    const onPreset = vi.fn();
    const onChange = vi.fn();
    const { container } = render(<AgentPermissionsScreen onPreset={onPreset} onChange={onChange} />);
    expect(screen.getByRole('radio', { name: /Balanced/ })).toHaveAttribute('aria-checked', 'true');
    expect(screen.getByText('Does 14 things on its own · asks before 6 · never does 6')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Gmail, alex@fieldwork.co: 3 on its own · asks before 1 · never 1' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Stripe' })).toBeInTheDocument();
    expect(screen.getByText('Refund 38 € to Hannah Kim – charged twice')).toBeInTheDocument();
    expect(screen.getByText(/Delete email · Gmail · Never/)).toBeInTheDocument();
    await user.click(screen.getByRole('radio', { name: /Hands-off/ }));
    expect(onPreset).toHaveBeenCalledWith('handsoff');
    expect(screen.getByText(/Delete email · Gmail · Never/)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /Issue refunds, On its own/ }));
    await user.click(screen.getByRole('menuitem', { name: 'Asks first' }));
    expect(onChange).toHaveBeenCalledWith(expect.objectContaining({ id: 'stripe-refund', level: 'ask' }));
    expect(screen.getByText('Issue refunds: Asks first')).toBeInTheDocument();
    expect(container.querySelector('[data-family-view], [data-family]')).toBeNull();
    expect(await axe(container)).toHaveNoViolations();
  });
});

describe('Agent / Releases brief', () => {
  it('rolls v15 from 5% and opens the prompt diff', async () => {
    const user = userEvent.setup();
    const onPromote = vi.fn();
    const { container } = render(<AgentReleasesScreen onPromote={onPromote} />);
    expect(screen.getByText(/v15 is rolling out/)).toBeInTheDocument();
    expect(screen.getByRole('progressbar', { name: '5 % of runs on the new version' })).toBeInTheDocument();
    expect(screen.getByText(/v15 96\.8 %/)).toBeInTheDocument();
    expect(screen.getByText(/Gate ≥ 93\.0 %/)).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Release v15' })).toBeInTheDocument();
    expect(screen.getByText(/Removed: Answer as completely as you can/)).toBeInTheDocument();
    expect(screen.getByText(/Look the order up before you answer anything about it/)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Promote to 25 %' }));
    expect(onPromote).toHaveBeenCalledWith(expect.objectContaining({ version: 'v15' }), 25);
    expect(screen.getByRole('progressbar', { name: '25 % of runs on the new version' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /v14, Clearer refund wording/ }));
    expect(screen.getByRole('heading', { name: 'Release v14' })).toBeInTheDocument();
    expect(container.querySelector('[data-family-view], [data-family]')).toBeNull();
    expect(await axe(container)).toHaveNoViolations();
  });
});

describe('Agent / Roadmap brief', () => {
  it('shows the six-week lanes, filters them, and opens a lane that needs you', async () => {
    const user = userEvent.setup();
    const onOpen = vi.fn();
    const onAction = vi.fn();
    const { container } = render(<AgentRoadmapScreen onOpen={onOpen} onAction={onAction} />);
    expect(screen.getByRole('button', { name: 'Roadmap' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Migrate 1,284 repos to Node 22, On track, 62%, Build/ })).toBeInTheDocument();
    expect(screen.getByText(/Today 2026-06-09/)).toBeInTheDocument();
    expect(screen.getByText('Clean up 38 sales sheets')).toBeInTheDocument();
    expect(screen.getByText('Translate the docs into 6 languages')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Filter' }));
    await user.click(screen.getByRole('menuitem', { name: 'Needs you' }));
    expect(screen.getByRole('button', { name: 'Filter · Needs you' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Translate the docs into 6 languages, Needs you/ })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Migrate 1,284 repos to Node 22/ })).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /Translate the docs into 6 languages, Needs you/ }));
    expect(onOpen).toHaveBeenCalledWith(expect.objectContaining({ id: 'docs' }));
    expect(screen.getByRole('heading', { name: 'Translate the docs into 6 languages' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Pick the glossary' }));
    expect(onAction).toHaveBeenCalledWith(expect.objectContaining({ id: 'docs' }));
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('heading', { name: 'Translate the docs into 6 languages' })).not.toBeInTheDocument();
    expect(container.querySelector('[data-family-view], [data-family]')).toBeNull();
    expect(await axe(container)).toHaveNoViolations();
  });
});

describe('Agent / Model Usage brief', () => {
  it('shows Support Copilot models, filters a row, and exports', async () => {
    const user = userEvent.setup();
    const onExport = vi.fn();
    const { container } = render(<AgentModelUsageScreen onExport={onExport} />);
    expect(screen.getByRole('button', { name: 'Support Copilot' })).toBeInTheDocument();
    expect(screen.getByText('12.4k')).toBeInTheDocument();
    expect(screen.getByText('94.9%')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Sonnet 5.5, Anthropic/ })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /Opus 5.5, Anthropic/ }));
    expect(screen.getByRole('button', { name: 'Opus 5.5' })).toHaveAttribute('aria-pressed', 'true');
    await user.click(screen.getByRole('button', { name: 'Export' }));
    expect(onExport).toHaveBeenCalledWith('Last 7d');
    expect(container.querySelector('[data-family-view], [data-family]')).toBeNull();
    expect(await axe(container)).toHaveNoViolations();
  });
});
