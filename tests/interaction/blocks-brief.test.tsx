import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { axe } from 'jest-axe';
import { describe, expect, it, vi } from 'vitest';
import { AgentGallery } from '../../src/blocks/agent-gallery';
import { AgentOpsSidebar } from '../../src/blocks/agent-ops-sidebar';
import { AgentOverview } from '../../src/blocks/agent-overview';
import { KpiBoard } from '../../src/blocks/kpi-board';
import { LiveSession } from '../../src/blocks/live-session';
import { MissionControl } from '../../src/blocks/mission-control';
import { WorkflowMonitor } from '../../src/blocks/workflow-monitor';
import { AGENTS } from '../helpers/block-fixtures';

const galleryItems = [
  { id: 'support', name: 'Support triage', description: 'Reads a ticket', colors: ['#1d4ed8', '#93c5fd'] as [string, string], trigger: 'Ticket created', steps: ['Read the ticket'], skills: ['Inbox'], guardrail: 'Cannot close tickets' },
  { id: 'lead', name: 'Lead enrichment', description: 'Scores the lead', colors: ['#0f766e', '#99f6e4'] as [string, string] },
  { id: 'recap', name: 'Meeting recap', description: 'Writes decisions', colors: ['#9a3412', '#fdba74'] as [string, string] },
  { id: 'churn', name: 'Churn watch', description: 'Spots quiet accounts', colors: ['#6d28d9', '#ddd6fe'] as [string, string] },
  { id: 'coach', name: 'Onboarding coach', description: 'Walks a new workspace', colors: ['#0f766e', '#ccfbf1'] as [string, string] },
];

describe('blocks against the blocks brief', () => {
  it('Agent Gallery is a carousel whose side panels are Show buttons and arrows change the open panel', async () => {
    const user = userEvent.setup();
    const { container } = render(<AgentGallery title="Agents that run your playbook" subtitle="Give each agent its steps, tools and limits" items={galleryItems} />);
    expect(screen.getByRole('region', { name: 'Agents that run your playbook' })).toHaveAttribute('aria-roledescription', 'carousel');
    expect(screen.getByRole('button', { name: 'Show Support triage' })).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: 'Context' })).toHaveAttribute('aria-selected', 'true');
    screen.getByRole('region', { name: 'Agents that run your playbook' }).focus();
    await user.keyboard('{ArrowRight}');
    expect(screen.getByText(/Churn watch: Spots quiet accounts/)).toBeInTheDocument();
    await user.click(screen.getByRole('tab', { name: 'Context' }));
    await user.type(screen.getByRole('textbox', { name: 'Add context' }), 'Cannot close tickets');
    await user.click(screen.getByRole('button', { name: 'Add context' }));
    expect(screen.getByText('Cannot close tickets')).toBeInTheDocument();
    await user.click(screen.getByRole('tab', { name: 'Settings' }));
    expect(screen.getByText('No extra limit on this agent.')).toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();
  });

  it('Agent Ops Sidebar pauses with Space and walks the hour chart', async () => {
    const user = userEvent.setup();
    const onToggleAgent = vi.fn();
    render(
      <AgentOpsSidebar
        workspace={{ name: 'Northwind Ops' }}
        agents={[{ id: 'lead', name: 'Lead qualifier', on: true, busy: true, runs: 216, tools: [{ id: 'hub', name: 'HubSpot' }] }]}
        onToggleAgent={onToggleAgent}
        activity={{ hours: [2, 4, 8, 3], retries: [2], status: { label: 'Healthy' } }}
      />,
    );
    screen.getByRole('switch', { name: /Lead qualifier/ }).focus();
    await user.keyboard(' ');
    expect(onToggleAgent).toHaveBeenCalledWith('lead', false);
    screen.getByRole('img', { name: /17 runs in the last 24 hours/ }).focus();
    await user.keyboard('{Home}');
    expect(screen.getByText(/Hour 1: 2 runs/)).toBeInTheDocument();
    await user.keyboard('{Escape}');
    expect(screen.queryByText(/Hour 1: 2 runs/)).not.toBeInTheDocument();
  });

  it('Agent Overview keeps each chart as one keyboard stop and Open changes the notice', async () => {
    const user = userEvent.setup();
    const onAction = vi.fn();
    render(
      <AgentOverview
        title="Lead qualifier"
        activity={{ title: 'Tool calls', tools: [{ id: 'hub', name: 'HubSpot' }], days: [{ label: '13', counts: { hub: 4 } }, { label: '14', counts: { hub: 8 } }], onAction }}
        budget={{ title: 'Tokens per run', limit: 200, runs: [{ name: 'Mon', value: 120 }, { name: 'Tue', value: 90 }], onAction }}
      />,
    );
    expect(screen.getByRole('region', { name: 'Lead qualifier' })).toBeInTheDocument();
    screen.getByRole('group', { name: /2 days/ }).focus();
    await user.keyboard('{ArrowRight}');
    await user.click(screen.getAllByRole('button', { name: 'Open' })[0]);
    expect(onAction).toHaveBeenCalled();
  });

  it('KPI Board opens the range menu from the keyboard and Escape leaves the range', async () => {
    const user = userEvent.setup();
    const onRangeChange = vi.fn();
    render(
      <KpiBoard
        title="Dashboard"
        ranges={[{ id: '90d', label: 'Last 90 days' }, { id: '30d', label: 'Last 30 days' }]}
        defaultRange="90d"
        onRangeChange={onRangeChange}
        data={{
          '90d': { stats: [{ id: 'rev', label: 'Total revenue', value: '$18,272' }], overview: { labels: ['16 Jul'], current: [18], previous: [15] }, focus: { label: 'Pro license', value: '12 licenses' } },
          '30d': { stats: [{ id: 'rev', label: 'Total revenue', value: '$6,100' }], overview: { labels: ['1 Aug'], current: [6], previous: [5] }, focus: { label: 'Pro license', value: '4 licenses' } },
        }}
      />,
    );
    screen.getByRole('combobox', { name: 'Date range' }).focus();
    await user.keyboard('{ArrowDown}');
    expect(screen.getByRole('listbox', { name: 'Date range' })).toBeInTheDocument();
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('listbox', { name: 'Date range' })).not.toBeInTheDocument();
    expect(onRangeChange).not.toHaveBeenCalled();
    await user.click(screen.getByRole('combobox', { name: 'Date range' }));
    await user.click(screen.getByRole('option', { name: 'Last 30 days' }));
    expect(onRangeChange).toHaveBeenCalledWith('30d');
  });

  it('Live Session names the task, marks the running step, and sends from the composer', async () => {
    const user = userEvent.setup();
    const onSend = vi.fn();
    render(
      <LiveSession
        task="Compare per-seat prices"
        agents={[{ id: 'research', name: 'Researcher' }, { id: 'writer', name: 'Writer' }]}
        messages={[{ id: 'm1', from: 'you', to: 'research', text: 'Find the Team price.', at: Date.now() }]}
        steps={[{ id: 'prices', title: 'Compare per-seat prices', agent: 'research', status: 'active' }]}
        context={{ parts: [{ name: 'Conversation', tokens: 18000 }], limit: 200000, model: 'Opus' }}
        live
        onSend={onSend}
        onPause={() => undefined}
      />,
    );
    expect(screen.getByRole('region', { name: 'Compare per-seat prices' })).toBeInTheDocument();
    expect(screen.getByRole('list', { name: 'Plan' })).toBeInTheDocument();
    expect(screen.getByText('Compare per-seat prices').closest('li')).toHaveAttribute('aria-current', 'step');
    await user.type(screen.getByRole('textbox', { name: 'Start by typing...' }), 'Ship it{Enter}');
    expect(onSend).toHaveBeenCalledWith({ text: 'Ship it', to: 'everyone' });
    await user.type(screen.getByRole('textbox', { name: 'Start by typing...' }), '@');
    expect(screen.getByRole('listbox', { name: 'Agents to name' })).toBeInTheDocument();
    await user.keyboard('{Enter}');
    expect(screen.getByRole('textbox', { name: 'Start by typing...' })).toHaveValue('@Researcher ');
  });

  it('Mission Control filters with arrows and keeps the recap lanes', async () => {
    const user = userEvent.setup();
    render(<MissionControl agents={AGENTS} events={[{ id: 'e1', agent: 'ops', at: Date.now(), kind: 'needs', title: 'Rotate the API keys' }]} since={Date.now() - 45 * 60_000} now={Date.now()} />);
    expect(screen.getByRole('heading', { name: /Needs you 1/ })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Approve: Rotate the API keys' })).toBeInTheDocument();
    screen.getByRole('radio', { name: /All/ }).focus();
    await user.keyboard('{ArrowRight}');
    expect(screen.getByRole('radio', { name: /Running/ })).toHaveAttribute('aria-checked', 'true');
    await user.keyboard('{ArrowRight}');
    expect(screen.getByRole('radio', { name: /Needs you/ })).toHaveAttribute('aria-checked', 'true');
    expect(screen.queryByRole('treeitem', { name: /Support lead/ })).not.toBeInTheDocument();
    expect(screen.getByRole('treeitem', { name: /Billing: Failed|Ops: Needs you/ })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Open Rotate the API keys' })).toBeInTheDocument();
    expect(screen.queryByText('Answer the open tickets')).not.toBeInTheDocument();
    await user.click(screen.getByRole('radio', { name: /Running/ }));
    expect(screen.queryByRole('treeitem', { name: /Release/ })).not.toBeInTheDocument();
  });

  it('Workflow Monitor takes over and opens a timeline run', async () => {
    const user = userEvent.setup();
    const onOpen = vi.fn();
    render(
      <WorkflowMonitor
        title="Setup"
        agent={{ agent: { name: 'Setup agent' }, url: 'app.lumen.ai/setup', steps: [{ label: 'Open the setup' }, { label: 'Choose the tone' }], current: 1, status: 'running' }}
        runs={[{ id: 'company', title: 'Company name', status: 'done', start: 0, end: 2_000, phases: [{ kind: 'click', start: 1_000, end: 1_000, label: 'Click' }] }]}
        from={0}
        to={10_000}
        now={4_000}
        onOpen={onOpen}
      />,
    );
    expect(screen.getByRole('region', { name: 'Setup' })).toBeInTheDocument();
    expect(screen.getByRole('list', { name: 'Steps' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Take over' }));
    expect(screen.getByText("You're in control")).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /Company name/ }));
    expect(onOpen).toHaveBeenCalledWith('company');
  });
});
