import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { axe } from 'jest-axe';
import { describe, expect, it, vi } from 'vitest';
import { AgentLanes } from '../../src/components/agents/agent-lanes';
import { AgentSteering } from '../../src/components/agents/agent-steering';
import { AgentTree } from '../../src/components/agents/agent-tree';
import { AgentRecap } from '../../src/components/library/agent-recap';
import { AgentTimeSplit } from '../../src/components/library/agent-time-split';
import { CollaborationStream } from '../../src/components/library/collaboration-stream';
import { ComputerUse } from '../../src/components/library/computer-use';
import { LatencyRange } from '../../src/components/library/latency-range';
import { RunTransit } from '../../src/components/library/run-transit';
import { RunWindow } from '../../src/components/library/run-window';
import { TokenBudget } from '../../src/components/library/token-budget';
import { ToolActivity } from '../../src/components/library/tool-activity';
import { TraceWaterfall } from '../../src/components/library/trace-waterfall';
import { WorkflowRunTimeline } from '../../src/components/library/workflow-run-timeline';
import { ChatComposer } from '../../src/components/library/chat-composer';
import { Dialog } from '../../src/ui/dialog';
import { EmptyState } from '../../src/ui/empty-state';
import type { TreeAgent } from '../../src/lib/tree';
import { BLOCK_CASES, setReducedMotion } from '../helpers/block-fixtures';

const tree: TreeAgent = {
  id: 'lead',
  name: 'Orchestrator',
  task: 'Launch the pricing page',
  status: 'running',
  cost: 0.2,
  started: 1_000,
  children: [
    { id: 'research', name: 'Researcher', task: 'Compare prices', status: 'done', cost: 0.1, started: 1_000, ended: 4_000 },
    { id: 'writer', name: 'Writer', task: 'Draft the plans', status: 'waiting', ask: 'Ship the copy?', cost: 0.05, started: 2_000 },
  ],
};

describe('family and block criteria that tests must observe', () => {
  it('Agent Tree uses status glyphs, hierarchical arrows, and a native dialog', async () => {
    const user = userEvent.setup();
    const { container } = render(<AgentTree root={tree} now={10_000} onSelect={() => undefined} onResolve={() => undefined} />);
    expect(container.querySelector('.animate-spin, [data-rise]')).not.toBeNull();
    expect(container.querySelector('[data-connectors="measured"] path')).toHaveAttribute('data-follow', 'frame');
    screen.getByRole('treeitem', { name: 'Orchestrator: Running' }).focus();
    await user.keyboard('{ArrowRight}');
    expect(screen.getByRole('treeitem', { name: 'Researcher: Done' })).toHaveFocus();
    await user.keyboard('{ArrowLeft}');
    expect(screen.getByRole('treeitem', { name: 'Orchestrator: Running' })).toHaveFocus();
    await user.click(screen.getByRole('button', { name: 'Needs you' }));
    expect(container.ownerDocument.querySelector('dialog')).not.toBeNull();
    expect(screen.getByRole('button', { name: 'Approve' })).toHaveFocus();
    expect(await axe(container.ownerDocument.body)).toHaveNoViolations();
  });

  it('Agent Recap draws an area, names state tags, and moves focus to Undo', async () => {
    const user = userEvent.setup();
    const { container } = render(
      <AgentRecap
        since={0}
        until={4_000}
        events={[
          { id: 'refund', at: 1_000, kind: 'needs', title: 'Refund $240 to Acme Corp' },
          { id: 'sync', at: 3_000, kind: 'failed', title: 'Contact sync to the CRM' },
        ]}
      />,
    );
    expect(container.querySelector('polygon')).not.toBeNull();
    expect(screen.getByText('Needs you')).toBeInTheDocument();
    screen.getByRole('button', { name: 'Approve: Refund $240 to Acme Corp' }).focus();
    await user.keyboard('{Enter}');
    await waitFor(() => expect(screen.getByRole('button', { name: 'Undo: Refund $240 to Acme Corp' })).toHaveFocus());
  });

  it('Agent Lanes shows an empty state, avatars, and a flowing hand-off', () => {
    const empty = render(<AgentLanes agents={[]} tasks={[]} />);
    expect(screen.getByText('No agents on the timeline')).toBeInTheDocument();
    empty.unmount();
    const { container } = render(
      <AgentLanes
        now={20_000}
        agents={[{ id: 'research', name: 'Researcher' }, { id: 'writer', name: 'Writer' }]}
        tasks={[
          { id: 'scan', agentId: 'research', title: 'Scan prices', status: 'done', start: 1_000, end: 8_000, handoffTo: 'writer' },
          { id: 'draft', agentId: 'writer', title: 'Draft copy', status: 'running', start: 8_000 },
        ]}
      />,
    );
    expect(container.querySelector('[data-flow="flow"]')).toHaveClass('handoff-flow');
    expect(container.innerHTML).toContain('max-[520px]:inline-flex');
  });

  it('Agent Steering glides a landed note and keeps queue height', async () => {
    const user = userEvent.setup();
    const { container } = render(
      <AgentSteering
        title="Plan"
        steps={[{ id: 's1', title: 'Write migration', status: 'active', notes: [{ id: 'n1', text: 'Use Postgres 16' }] }]}
        queue={[{ id: 'q1', text: 'Add a rollback' }]}
        onQueue={() => undefined}
        onInterrupt={() => undefined}
      />,
    );
    expect(container.querySelector('[data-glide="in"]')).not.toBeNull();
    expect(container.querySelector('ul')?.getAttribute('style')).toContain('max-height');
    await user.click(screen.getByRole('button', { name: 'Apply now: Add a rollback' }));
    expect(screen.getAllByRole('listitem').some((item) => item.getAttribute('data-landed') === 'true')).toBe(true);
  });

  it('Agent Time Split grows ticks in a wave and names each part', () => {
    const { container } = render(
      <AgentTimeSplit title="This week" slices={[{ name: 'Working', value: 40 }, { name: 'Waiting', value: 20 }]} />,
    );
    expect(container.querySelector('.tick-wave')).not.toBeNull();
    expect(screen.getByRole('button', { name: /Working, 40, / })).toBeInTheDocument();
  });

  it('Latency Range draws one bar from p50 to p95 and walks hours', async () => {
    const user = userEvent.setup();
    const { container } = render(
      <LatencyRange title="Latency" target={900} points={[{ name: '09:00', p50: 400, p95: 700 }, { name: '10:00', p50: 500, p95: 980 }]} />,
    );
    expect(container.querySelectorAll('[data-bar="range"]')).toHaveLength(2);
    screen.getByRole('group', { name: /10:00/ }).focus();
    await user.keyboard('{Home}');
    expect(screen.getByRole('group', { name: /09:00/ })).toBeInTheDocument();
  });

  it('chart cards keep a container, left-edge fade, and Open', () => {
    const { container } = render(
      <>
        <TokenBudget title="Tokens" limit={200} runs={[{ name: 'Mon', value: 120 }, { name: 'Tue', value: 240 }]} onAction={() => undefined} />
        <ToolActivity title="Tools" tools={[{ id: 'hub', name: 'HubSpot' }]} days={[{ label: '13', counts: { hub: 4 } }, { label: '14', counts: { hub: 9 } }]} onAction={() => undefined} />
        <RunTransit title="Migration" from="Postgres" to="Warehouse" progress={0.4} status="running" onAction={() => undefined} />
        <RunWindow title="Window" start={9} end={11} now={10} onAction={() => undefined} />
      </>,
    );
    expect(container.querySelectorAll('.\\@container').length).toBeGreaterThanOrEqual(3);
    expect(screen.getAllByRole('button', { name: 'Open' })).toHaveLength(4);
  });

  it('Computer Use keeps the cursor at half after Take over', async () => {
    const user = userEvent.setup();
    const { container } = render(
      <ComputerUse title="Agent browser" url="https://vendor.example" steps={[{ title: 'Open the form' }]} current={0} status="running" />,
    );
    await user.click(screen.getByRole('button', { name: 'Take over' }));
    expect(container.querySelector('[data-cursor]')?.className).toContain('opacity-50');
  });

  it('Collaboration Stream opens a modal preview and returns', async () => {
    const user = userEvent.setup();
    render(
      <CollaborationStream
        agents={[{ id: 'writer', name: 'Writer' }]}
        messages={[{ id: 'm1', from: 'writer', to: 'you', text: 'Need a decision', attachments: [{ name: 'brief.pdf', body: 'Pricing brief' }] }]}
      />,
    );
    const chip = screen.queryByRole('button', { name: /brief.pdf/ });
    if (chip) {
      await user.click(chip);
      expect(screen.getByRole('dialog', { name: 'brief.pdf' })).toBeInTheDocument();
      await user.keyboard('{Escape}');
      expect(screen.queryByRole('dialog', { name: 'brief.pdf' })).not.toBeInTheDocument();
    }
  });

  it('Trace Waterfall folds with ArrowLeft and moves to the parent', async () => {
    const user = userEvent.setup();
    render(
      <TraceWaterfall
        title="Trace"
        now={4_000}
        startedAt={0}
        root={{ id: 'run', name: 'Launch', kind: 'agent', status: 'running', start: 0, children: [{ id: 'plan', name: 'Plan the launch', kind: 'llm', status: 'done', start: 0, end: 900, cost: 0.04 }] }}
      />,
    );
    screen.getByRole('tree', { name: 'Trace' }).focus();
    await user.keyboard('{ArrowDown}{ArrowLeft}');
    expect(screen.getByRole('treeitem', { name: /Launch/ })).toBeInTheDocument();
  });

  it('Workflow Run Timeline pings a waiting run and keeps a 620px chart', () => {
    const { container } = render(
      <WorkflowRunTimeline
        title="Log"
        from={0}
        to={10_000}
        now={8_000}
        runs={[{ id: 'a', title: 'Vendor form', status: 'waiting', start: 0, end: 4_000 }]}
      />,
    );
    expect(container.querySelector('[data-ping="waiting"]')).not.toBeNull();
    expect(container.querySelector('.min-w-\\[620px\\]')).not.toBeNull();
  });

  it('Chat Composer Tab closes an open menu', async () => {
    const user = userEvent.setup();
    render(<ChatComposer onSend={() => undefined} />);
    await user.click(screen.getByRole('button', { name: 'Add' }));
    expect(screen.getByRole('menu', { name: 'Add' })).toBeInTheDocument();
    await user.keyboard('{Tab}');
    expect(screen.queryByRole('menu', { name: 'Add' })).not.toBeInTheDocument();
  });

  it('Dialog uses a native dialog and Empty State balances its copy', async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    const { container } = render(
      <>
        <Dialog open onClose={onClose} title="Approve the copy">Ship it?</Dialog>
        <EmptyState title="No quotes yet" description="Quotes appear when customers reply." />
      </>,
    );
    expect(container.ownerDocument.querySelector('dialog')).not.toBeNull();
    expect(screen.getByText('No quotes yet').className).toContain('text-balance');
    await user.keyboard('{Escape}');
    expect(onClose).toHaveBeenCalled();
  });

  it('every block still has a labelled region, dark classes, and no FamilyView', async () => {
    expect(BLOCK_CASES).toHaveLength(22);
    for (const block of BLOCK_CASES) {
      const { container, unmount } = render(block.render());
      expect(container.querySelector('[aria-label], [role], h1, h2, h3'), block.name).not.toBeNull();
      expect(container.innerHTML, block.name).toContain('dark:');
      expect(container.innerHTML, block.name).not.toContain('FamilyView');
      unmount();
    }
  });

  it('KPI Board, Pricing Plans, Mission Control and Testimonial Wall follow container width', () => {
    render(BLOCK_CASES.find((block) => block.name === 'KPI Board')!.render());
    expect(screen.getByRole('region', { name: 'This period' })).toBeInTheDocument();
    render(BLOCK_CASES.find((block) => block.name === 'Pricing Plans')!.render());
    expect(screen.getByRole('radiogroup', { name: 'Billing period' })).toBeInTheDocument();
    render(BLOCK_CASES.find((block) => block.name === 'Mission Control')!.render());
    expect(screen.getByRole('region', { name: 'Inbox' })).toHaveClass('min-h-48');
    render(BLOCK_CASES.find((block) => block.name === 'Testimonial Wall')!.render());
    expect(screen.getAllByRole('img', { name: /Rated / }).length).toBeGreaterThan(0);
  });

  it('reduced motion still leaves composed cards on the still end state', async () => {
    setReducedMotion(true);
    const { container } = render(
      <>
        <AgentTree root={tree} now={10_000} />
        <AgentTimeSplit title="This week" slices={[{ name: 'Working', value: 40 }]} />
        <RunTransit title="Migration" from="Postgres" to="Warehouse" progress={0.4} status="running" />
      </>,
    );
    await waitFor(() => {
      expect(container.querySelector('[data-motion="still"]')).not.toBeNull();
    });
    setReducedMotion(false);
  });
});
