import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { axe } from 'jest-axe';
import { describe, expect, it, vi } from 'vitest';
import { AgentRecap } from '../../src/components/library/agent-recap';
import { ChatComposer } from '../../src/components/library/chat-composer';
import { ComputerUse } from '../../src/components/library/computer-use';
import { StatCard } from '../../src/components/library/stat-card';
import { TrendChart } from '../../src/components/library/trend-chart';
import { TokenBudget } from '../../src/components/library/token-budget';
import { ToolActivity } from '../../src/components/library/tool-activity';
import { TraceWaterfall } from '../../src/components/library/trace-waterfall';
import { ToolCallCard } from '../../src/components/library/tool-call-card';
import { AgentTree } from '../../src/components/agents/agent-tree';
import { AgentSteering } from '../../src/components/agents/agent-steering';
import { AgentLanes } from '../../src/components/agents/agent-lanes';
import { AgentTimeSplit } from '../../src/components/library/agent-time-split';
import { CollaborationStream } from '../../src/components/library/collaboration-stream';
import { ContextWindow } from '../../src/components/library/context-window';
import type { TreeAgent } from '../../src/lib/tree';

const recapEvents = [
  { id: 'refund', at: 1_000, kind: 'needs', title: 'Refund $240 to Acme Corp', detail: 'Over the auto-approve limit', action: 'Approve' },
  { id: 'sync', at: 2_000, kind: 'failed', title: 'Contact sync to the CRM', detail: 'Token expired' },
  { id: 'tickets', at: 3_000, kind: 'done', title: 'Answered support tickets' },
];

describe('composed components against the family brief', () => {
  it('Agent Recap shows three lanes and names each action after its task', async () => {
    const user = userEvent.setup();
    const onAction = vi.fn();
    const onUndo = vi.fn();
    render(<AgentRecap events={recapEvents} since={0} onAction={onAction} onUndo={onUndo} replay={0} />);
    expect(screen.getByRole('heading', { name: /Needs you 1/ })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /Failed 1/ })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /Done 1/ })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Approve: Refund $240 to Acme Corp' }));
    expect(onAction).toHaveBeenCalledWith(expect.objectContaining({ id: 'refund' }), 'primary');
    expect(screen.getByRole('button', { name: 'Undo: Refund $240 to Acme Corp' })).toBeInTheDocument();
    expect(screen.queryByText('\\u2013')).not.toBeInTheDocument();
  });

  it('Chat Composer opens the model list and sends with the picked model', async () => {
    const user = userEvent.setup();
    const onSend = vi.fn();
    const onModelChange = vi.fn();
    render(<ChatComposer onSend={onSend} onModelChange={onModelChange} models={[{ id: 'auto', name: 'Auto' }, { id: 'opus', name: 'Opus' }]} />);
    await user.click(screen.getByRole('combobox', { name: 'Model' }));
    expect(screen.getByRole('combobox', { name: 'Model' })).toHaveAttribute('aria-activedescendant');
    await user.click(screen.getByRole('option', { name: 'Opus' }));
    expect(onModelChange).toHaveBeenCalledWith(expect.objectContaining({ id: 'opus' }));
    await user.type(screen.getByRole('textbox', { name: 'Start by typing...' }), 'Ship it{Enter}');
    expect(onSend).toHaveBeenCalledWith('Ship it', { model: 'opus' });
  });

  it('Stat Card speaks the final value and turns a rise red when lower is better', () => {
    render(<StatCard label="Refunds" value={280} change={0.352} changeLabel="vs. last period" lowerIsBetter />);
    expect(screen.getByText(/Refunds, 280, up 35.2% vs. last period/)).toBeInTheDocument();
    expect(screen.getByText(/Up 35.2%/)).toHaveClass('text-rose-700');
  });

  it('Trend Chart moves with arrows and closes the tooltip with Escape', async () => {
    const user = userEvent.setup();
    const onIndexChange = vi.fn();
    render(<TrendChart label="Spend" labels={['Mon', 'Tue', 'Wed']} series={[{ name: 'This period', values: [10, 20, 30] }, { name: 'Last period', values: [8, 12, 16], previous: true }]} onIndexChange={onIndexChange} />);
    screen.getByRole('group', { name: /Spend/ }).focus();
    await user.keyboard('{ArrowLeft}');
    expect(onIndexChange).toHaveBeenCalled();
    await user.keyboard('{Escape}');
    expect(onIndexChange).toHaveBeenLastCalledWith(null);
    expect(screen.getByText(/Last period previous/)).toBeInTheDocument();
  });

  it('Computer Use announces control and lists every step', async () => {
    const user = userEvent.setup();
    const onTakeOver = vi.fn();
    render(<ComputerUse agent={{ name: 'Setup agent' }} model={{ name: 'Opus' }} url="app.lumen.ai/setup" steps={[{ label: 'Open the setup' }, { label: 'Choose the tone' }]} current={1} status="running" onTakeOver={onTakeOver} onHandBack={() => undefined} />);
    expect(screen.getByText('Working')).toBeInTheDocument();
    expect(screen.getByRole('list', { name: 'Steps' })).toHaveTextContent('Open the setup');
    await user.click(screen.getByRole('button', { name: 'Take over' }));
    expect(onTakeOver).toHaveBeenCalled();
    expect(screen.getByText("You're in control")).toBeInTheDocument();
  });

  it('Token Budget and Tool Activity walk their points from the keyboard', async () => {
    const user = userEvent.setup();
    render(
      <>
        <TokenBudget title="Tokens per run" limit={200} runs={[{ name: 'Mon', value: 120 }, { name: 'Tue', value: 240 }]} />
        <ToolActivity title="Tool calls" tools={[{ id: 'hub', name: 'HubSpot' }]} days={[{ label: '13', counts: { hub: 4 } }, { label: '14', counts: { hub: 9 } }]} />
      </>,
    );
    expect(screen.getByText(/1 over budget/)).toBeInTheDocument();
    screen.getByRole('group', { name: /2 runs/ }).focus();
    await user.keyboard('{Home}');
    expect(screen.getByRole('group', { name: /Mon/ })).toBeInTheDocument();
    screen.getByRole('group', { name: /2 days/ }).focus();
    await user.keyboard('{Home}');
    expect(screen.getByRole('group', { name: /HubSpot, 13, 4 calls/ })).toBeInTheDocument();
  });

  it('Trace Waterfall is a tree and opens a span with Enter', async () => {
    const user = userEvent.setup();
    render(<TraceWaterfall title="Trace" now={4_000} startedAt={0} root={{ id: 'run', name: 'Launch', kind: 'agent', status: 'running', start: 0, children: [{ id: 'plan', name: 'Plan the launch', kind: 'llm', status: 'done', start: 0, end: 900, cost: 0.04 }] }} />);
    expect(screen.getByRole('tree', { name: 'Trace' })).toBeInTheDocument();
    screen.getByRole('tree', { name: 'Trace' }).focus();
    await user.keyboard('{Enter}');
    expect(screen.getByRole('dialog', { name: 'Launch' })).toBeInTheDocument();
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('Tool Call Card copies arguments and Agent Steering queues with Enter', async () => {
    const user = userEvent.setup();
    const onQueue = vi.fn();
    render(
      <>
        <ToolCallCard name="search_web" status="success" summary="Searched pricing" args={{ query: 'pricing' }} result={{ hits: 5 }} defaultOpen />
        <AgentSteering title="Plan" steps={[{ id: 's1', title: 'Write migration', status: 'active' }]} queue={[]} onQueue={onQueue} />
      </>,
    );
    expect(screen.getByRole('button', { name: 'Copy arguments' })).toBeInTheDocument();
    await user.type(screen.getByRole('textbox', { name: 'Steer the agent' }), 'Use Postgres 16{Enter}');
    expect(onQueue).toHaveBeenCalledWith('Use Postgres 16');
    await user.keyboard('{Escape}');
    expect(screen.getByRole('textbox', { name: 'Steer the agent' })).toHaveValue('');
  });

  it('Agent Lanes names each block and opens a waiting decision that Escape closes', async () => {
    const user = userEvent.setup();
    const onApprove = vi.fn();
    render(
      <AgentLanes
        now={20_000}
        agents={[{ id: 'writer', name: 'Writer' }]}
        tasks={[{ id: 'draft', agentId: 'writer', title: 'Draft the plans', status: 'waiting', start: 1_000, ask: 'Ship the copy?' }]}
        onApprove={onApprove}
      />,
    );
    const block = screen.getByRole('button', { name: /Writer, Draft the plans, Needs you/ });
    expect(screen.getByRole('list', { name: 'Writer' })).toBeInTheDocument();
    expect(screen.getByRole('dialog', { name: 'Ship the copy?' })).toBeInTheDocument();
    block.focus();
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('Agent Time Split shares add to 100 and each part is a named stop', () => {
    render(<AgentTimeSplit title="Where the time went" slices={[{ id: 'work', label: 'Working', ms: 40 }, { id: 'wait', label: 'Waiting', ms: 35 }, { id: 'idle', label: 'Idle', ms: 25 }]} />);
    const shares = screen.getAllByRole('button').map((button) => Number(button.textContent?.match(/(\d+)%/)?.[1] ?? 0));
    expect(shares.reduce((sum, value) => sum + value, 0)).toBe(100);
    expect(screen.getByRole('button', { name: /Working/ })).toBeInTheDocument();
  });

  it('Collaboration Stream tabs are one stop and messages are a log', async () => {
    const user = userEvent.setup();
    render(
      <CollaborationStream
        agents={[{ id: 'writer', name: 'Writer' }]}
        messages={[{ id: 'm1', from: 'writer', to: 'you', text: 'Need a decision', kind: 'question' }]}
      />,
    );
    expect(screen.getByRole('log', { name: 'Conversation log' })).toBeInTheDocument();
    expect(screen.getByRole('list', { name: 'Conversation' })).toBeInTheDocument();
    expect(screen.getByRole('toolbar', { name: 'Agents' })).toBeInTheDocument();
    screen.getByRole('button', { name: 'Everyone' }).focus();
    await user.keyboard('{ArrowRight}');
    expect(screen.getByRole('button', { name: 'Writer' })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByText(/Needs you/)).toBeInTheDocument();
  });

  it('Context Window rolls the total to the hovered part', async () => {
    const user = userEvent.setup();
    render(<ContextWindow title="Shared context" limit={1000} parts={[{ id: 'files', name: 'Files', tokens: 200 }, { id: 'chat', name: 'Conversation', tokens: 300 }]} onCompact={() => undefined} />);
    await user.hover(screen.getByRole('button', { name: /Files/ }));
    expect(screen.getByText('Files: 200')).toBeInTheDocument();
  });

  it('Agent Tree marks the open resolve window and keeps a real dash', async () => {
    const user = userEvent.setup();
    const root: TreeAgent = {
      id: 'lead',
      name: 'Orchestrator',
      task: 'Launch',
      status: 'running',
      cost: 0.4,
      started: 1_000,
      children: [{ id: 'review', name: 'Reviewer', task: 'Check', status: 'waiting', ask: 'Ship it?', cost: 0.05, started: 1_000 }],
    };
    const { container } = render(<AgentTree root={root} now={10_000} onResolve={() => undefined} />);
    await user.click(screen.getByRole('button', { name: 'Needs you' }));
    expect(screen.getByRole('button', { name: 'Needs you' })).toHaveAttribute('aria-expanded', 'true');
    expect(container.textContent).not.toContain('\\u2013');
    expect(await axe(container)).toHaveNoViolations();
  });
});
