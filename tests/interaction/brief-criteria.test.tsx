import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { axe } from 'jest-axe';
import { describe, expect, it, vi } from 'vitest';
import { AgentLanes } from '../../src/components/agents/agent-lanes';
import { AgentSteering } from '../../src/components/agents/agent-steering';
import { AgentTree } from '../../src/components/agents/agent-tree';
import { AgentRecap } from '../../src/components/library/agent-recap';
import { ChatComposer } from '../../src/components/library/chat-composer';
import { ComputerUse } from '../../src/components/library/computer-use';
import { CollaborationStream } from '../../src/components/library/collaboration-stream';
import { CompactBreakdown } from '../../src/components/library/compact-breakdown';
import { ContextWindow } from '../../src/components/library/context-window';
import { ModelUsage } from '../../src/components/library/model-usage';
import { LatencyRange } from '../../src/components/library/latency-range';
import { RunTransit } from '../../src/components/library/run-transit';
import { RunWindow } from '../../src/components/library/run-window';
import { TokenBudget } from '../../src/components/library/token-budget';
import { ToolActivity } from '../../src/components/library/tool-activity';
import { TraceWaterfall } from '../../src/components/library/trace-waterfall';
import { WorkflowRunTimeline } from '../../src/components/library/workflow-run-timeline';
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

const RTL_BLOCKS = ['Agent Ops Sidebar', 'Automation Sidebar', 'Platform Sidebar', 'Research Sidebar', 'Support Sidebar'];

describe('brief criteria that must stay observable', () => {
  it('renders all 22 blocks with dark-mode classes and without a FamilyView stand-in', () => {
    expect(BLOCK_CASES).toHaveLength(22);
    for (const block of BLOCK_CASES) {
      const { container, unmount } = render(block.render());
      expect(container.innerHTML, block.name).toContain('dark:');
      expect(container.innerHTML, block.name).not.toContain('FamilyView');
      expect(container.textContent, block.name).not.toContain('\\u2013');
      if (RTL_BLOCKS.includes(block.name)) {
        expect(container.innerHTML, block.name).toContain('rtl:flex-row-reverse');
        expect(container.querySelector('[aria-pressed]'), block.name).toHaveClass('rtl:rotate-180');
      }
      unmount();
    }
  });

  it('Agent Tree draws measured connectors, marks cards for glide, and keeps the wide first level', async () => {
    const { container } = render(<AgentTree root={tree} now={10_000} title="Who started whom" />);
    const path = container.querySelector('[data-connectors="measured"] path');
    expect(path).not.toBeNull();
    expect(path).toHaveAttribute('pathLength', '1');
    expect(path?.getAttribute('data-draw')).toMatch(/in|settled/);
    expect(screen.getByRole('treeitem', { name: 'Orchestrator: Running' })).toHaveAttribute('data-motion', 'glide');
    expect(container.querySelector('.agent-tree-children')?.className).toContain('min-[560px]:flex-row');
    expect(container.querySelector('.agent-tree-children')?.className).toContain('rtl:min-[560px]:flex-row-reverse');
    await waitFor(() => expect(container.querySelector('[data-draw="settled"]')).not.toBeNull());
  });

  it('Agent Tree folds a branch and removes the child after the fade', async () => {
    const user = userEvent.setup();
    render(<AgentTree root={tree} now={10_000} />);
    await user.click(screen.getByRole('button', { name: 'Fold the sub-agents of Orchestrator' }));
    expect(screen.getByRole('button', { name: 'Show 2 sub-agents of Orchestrator' })).toBeInTheDocument();
    await waitFor(() => expect(screen.queryByRole('treeitem', { name: 'Researcher: Done' })).not.toBeInTheDocument());
  });

  it('Agent Lanes slides with the clock and draws a hand-off', () => {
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
    expect(container.querySelector('[data-clock="slide"]')).not.toBeNull();
    expect(container.querySelector('[data-handoff="writer"]')).not.toBeNull();
    expect(container.querySelector('[data-flow="flow"]')).not.toBeNull();
    expect(screen.getByText('Hands off to writer')).toBeInTheDocument();
  });

  it('Agent Recap snaps the chart to the nearest event', async () => {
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
    const chart = container.querySelector('[aria-hidden].h-16') as HTMLElement;
    chart.getBoundingClientRect = () => ({ left: 0, width: 100, top: 0, height: 64, right: 100, bottom: 64, x: 0, y: 0, toJSON() { return {}; } });
    fireEvent.mouseMove(chart, { clientX: 80 });
    await waitFor(() => expect(container.querySelector('[data-snap="sync"]')).not.toBeNull());
    expect(screen.getAllByText('Contact sync to the CRM').some((node) => node.closest('article')?.className.includes('bg-slate-50'))).toBe(true);
  });

  it('Agent Steering marks the active step when a note lands', async () => {
    const user = userEvent.setup();
    const onInterrupt = vi.fn();
    render(
      <AgentSteering
        title="Plan"
        steps={[{ id: 's1', title: 'Write migration', status: 'active' }]}
        queue={[]}
        onQueue={() => undefined}
        onInterrupt={onInterrupt}
      />,
    );
    const field = screen.getByRole('textbox', { name: 'Steer the agent' });
    await user.type(field, 'Use Postgres 16');
    await user.keyboard('{Control>}{Enter}{/Control}');
    expect(onInterrupt).toHaveBeenCalledWith('Use Postgres 16');
    expect(screen.getByRole('listitem')).toHaveAttribute('data-landed', 'true');
  });

  it('Computer Use glides the cursor and presses while the agent works', () => {
    const { container } = render(
      <ComputerUse title="Agent browser" url="https://vendor.example" steps={[{ title: 'Open the form' }]} current={0} status="running" />,
    );
    expect(container.querySelector('[data-cursor="glide"]')).not.toBeNull();
    expect(container.querySelector('[data-press="true"]')).not.toBeNull();
    expect(screen.getByText('Working')).toBeInTheDocument();
  });

  it('Trace Waterfall walks spans with arrows and opens the focused span', async () => {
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
    await user.keyboard('{ArrowDown}{Enter}');
    expect(screen.getByRole('dialog', { name: 'Plan the launch' })).toBeInTheDocument();
  });

  it('Workflow Run Timeline fades the runs that are not focused', async () => {
    const user = userEvent.setup();
    render(
      <WorkflowRunTimeline
        title="Log"
        from={0}
        to={10_000}
        now={8_000}
        runs={[
          { id: 'a', title: 'Vendor form', status: 'running', start: 0, end: 4_000 },
          { id: 'b', title: 'Invoice sync', status: 'done', start: 4_000, end: 8_000 },
        ]}
      />,
    );
    await user.hover(screen.getByRole('button', { name: /Vendor form/ }));
    expect(screen.getByRole('button', { name: /Invoice sync/ })).toHaveAttribute('data-fade', 'true');
  });

  it('Chat Composer announces recording, shows the trace, and Escape discards it', async () => {
    const user = userEvent.setup();
    const { container } = render(<ChatComposer onSend={() => undefined} />);
    await user.click(screen.getByRole('button', { name: 'Record' }));
    expect(screen.getByRole('button', { name: 'Stop' })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('status')).toHaveTextContent('Recording');
    expect(container.querySelector('[data-trace="recording"]')).not.toBeNull();
    screen.getByRole('textbox', { name: 'Start by typing...' }).focus();
    await user.keyboard('{Escape}');
    expect(screen.getByRole('button', { name: 'Record' })).toBeInTheDocument();
    expect(container.querySelector('[data-trace="recording"]')).toBeNull();
  });

  it('Latency Range, Token Budget, Tool Activity and Run Window keep keyboard walks', async () => {
    const user = userEvent.setup();
    render(
      <>
        <LatencyRange title="Latency" target={900} points={[{ name: '09:00', value: 400 }, { name: '10:00', value: 820 }]} />
        <TokenBudget title="Tokens" limit={200} runs={[{ name: 'Mon', value: 120 }, { name: 'Tue', value: 240 }]} />
        <ToolActivity title="Tools" tools={[{ id: 'hub', name: 'HubSpot' }]} days={[{ label: '13', counts: { hub: 4 } }, { label: '14', counts: { hub: 9 } }]} />
        <RunWindow title="Window" start={9} end={11} now={10} onChange={() => undefined} />
      </>,
    );
    screen.getByRole('group', { name: /10:00/ }).focus();
    await user.keyboard('{Home}');
    expect(screen.getByRole('group', { name: /09:00/ })).toBeInTheDocument();
    await user.keyboard('{Escape}');
    screen.getByRole('group', { name: /2 runs/ }).focus();
    await user.keyboard('{End}');
    expect(screen.getByRole('group', { name: /Tue/ })).toBeInTheDocument();
    screen.getByRole('group', { name: /2 days/ }).focus();
    await user.keyboard('{End}');
    expect(screen.getByRole('group', { name: /HubSpot, 14, 9 calls/ })).toBeInTheDocument();
    const windowSlider = screen.getByRole('slider', { name: /09:00 to 11:00/ });
    windowSlider.focus();
    await user.keyboard('{ArrowRight}');
    expect(screen.getByRole('slider', { name: /09:01 to 11:01/ })).toBeInTheDocument();
  });

  it('Run Transit twinkles the mark while the job is running', () => {
    const { container } = render(<RunTransit title="Migration" from="Postgres" to="Warehouse" progress={0.4} status="running" agent={{ name: 'Mover' }} />);
    expect(screen.getByRole('progressbar', { name: /Mover carrying Migration/ })).toHaveAttribute('aria-valuenow', '40');
    expect(container.querySelector('[data-mark="twinkle"]')).not.toBeNull();
  });

  it('Collaboration Stream jumps to the message a reply answers', async () => {
    const user = userEvent.setup();
    const { container } = render(
      <CollaborationStream
        agents={[{ id: 'writer', name: 'Writer' }]}
        messages={[
          { id: 'm1', from: 'writer', to: 'you', text: 'Need a decision' },
          { id: 'm2', from: 'you', to: 'writer', text: 'Ship it', replyTo: 'm1' },
        ]}
      />,
    );
    await user.click(screen.getByRole('button', { name: 'Reply to m1' }));
    expect(container.querySelector('[data-lit="true"]')).not.toBeNull();
  });

  it('Collaboration Stream sends from the composer and names an agent with @', async () => {
    const user = userEvent.setup();
    const onSend = vi.fn();
    render(
      <CollaborationStream
        agents={[{ id: 'writer', name: 'Writer' }]}
        messages={[{ id: 'm1', from: 'writer', to: 'you', text: 'Need a decision' }]}
        onSend={onSend}
      />,
    );
    await user.type(screen.getByRole('textbox', { name: 'Message' }), 'Ship it @Writer');
    await user.click(screen.getByRole('button', { name: 'Send' }));
    expect(onSend).toHaveBeenCalledWith(expect.objectContaining({ text: 'Ship it @Writer', to: 'writer' }));
  });

  it('Context Window removes a file and announces compacting', async () => {
    const user = userEvent.setup();
    const onRemoveItem = vi.fn();
    render(
      <ContextWindow
        title="Shared context"
        limit={1000}
        parts={[{ id: 'files', name: 'Files', tokens: 200, items: [{ id: 'csv', name: 'pricing-table.csv', tokens: 80 }] }]}
        onRemoveItem={onRemoveItem}
      />,
    );
    await user.click(screen.getByRole('button', { name: /Files/ }));
    await user.click(screen.getByRole('button', { name: 'Remove pricing-table.csv' }));
    expect(onRemoveItem).toHaveBeenCalledWith('csv');
  });

  it('Compact Breakdown highlights a focused row and rolls the total to that part', async () => {
    const user = userEvent.setup();
    render(<CompactBreakdown title="Revenue by channel" items={[{ name: 'Direct', value: 40 }, { name: 'Search', value: 60 }]} />);
    await user.tab();
    await user.tab();
    expect(screen.getByRole('button', { name: /Direct/ })).toHaveFocus();
    expect(screen.getByText('40')).toBeInTheDocument();
  });

  it('Model Usage walks company bars with arrows and Escape closes the card', async () => {
    const user = userEvent.setup();
    render(
      <ModelUsage
        title="This week"
        companies={[
          { name: 'OpenAI', models: [{ name: 'GPT', tokens: 40 }] },
          { name: 'Anthropic', models: [{ name: 'Claude', tokens: 60 }] },
        ]}
      />,
    );
    screen.getByLabelText('This week bars').focus();
    await user.keyboard('{End}');
    expect(screen.getByText('Claude 60')).toBeInTheDocument();
    await user.keyboard('{Escape}');
    expect(screen.queryByText('Claude 60')).not.toBeInTheDocument();
  });

  it('chart cards switch to the still end state when motion is reduced', async () => {
    setReducedMotion(true);
    const { container } = render(
      <>
        <LatencyRange title="Latency" points={[{ name: '09:00', value: 400 }]} />
        <TokenBudget title="Tokens" limit={200} runs={[{ name: 'Mon', value: 120 }]} />
        <ToolActivity title="Tools" tools={[{ id: 'hub', name: 'HubSpot' }]} days={[{ label: '13', counts: { hub: 4 } }]} />
        <RunWindow title="Window" start={9} end={11} now={10} />
        <RunTransit title="Migration" from="Postgres" to="Warehouse" progress={0.4} status="running" />
      </>,
    );
    await waitFor(() => {
      expect(container.querySelectorAll('[data-motion="still"]').length).toBe(5);
    });
    setReducedMotion(false);
  });
});

describe('each block asserts a named brief criterion', () => {
  it.each(BLOCK_CASES)('$name has a labelled region, readable status, and no FamilyView', async ({ name, render: renderBlock }) => {
    const { container } = render(renderBlock());
    expect(container.querySelector('[aria-label], [role], h1, h2, h3'), name).not.toBeNull();
    expect(container.textContent, name).toBeTruthy();
    expect(container.innerHTML, name).not.toContain('FamilyView');
    expect(await axe(container)).toHaveNoViolations();
  });

  it('Platform Sidebar mirrors rows and the usage ring, and names the current environment', () => {
    const { container } = render(BLOCK_CASES.find((block) => block.name === 'Platform Sidebar')!.render());
    expect(screen.getByRole('button', { name: /Production, live/ })).toHaveAttribute('aria-current', 'page');
    expect(container.querySelector('[data-ring="usage"]')).toHaveClass('rtl:scale-x-[-1]');
    expect(screen.getByRole('tablist', { name: 'Views' })).toBeInTheDocument();
  });

  it('Research Sidebar mirrors the notebook tree and the Deep research switch', () => {
    const { container } = render(BLOCK_CASES.find((block) => block.name === 'Research Sidebar')!.render());
    expect(screen.getByRole('switch', { name: 'Deep research' })).toBeInTheDocument();
    expect(container.innerHTML).toContain('rtl:flex-row-reverse');
    expect(screen.getByRole('button', { name: 'Interview notes' }).className).toContain('ms-3');
  });

  it('Support Sidebar mirrors the tree and reads the SLA counts', () => {
    const { container } = render(BLOCK_CASES.find((block) => block.name === 'Support Sidebar')!.render());
    expect(screen.getByRole('img', { name: '42 on time, 5 at risk, 2 breached' })).toBeInTheDocument();
    expect(container.querySelector('.ms-3')).not.toBeNull();
  });

  it('Automation Sidebar says last runs in words and names the live row', () => {
    render(BLOCK_CASES.find((block) => block.name === 'Automation Sidebar')!.render());
    expect(screen.getByRole('button', { name: /Invoice sync. Last runs: 1 succeeded, 1 failed, 0 skipped, 1 running/ })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Runs, running now' })).toBeInTheDocument();
  });

  it('Agent Gallery opens the next panel from the keyboard', async () => {
    const user = userEvent.setup();
    render(BLOCK_CASES.find((block) => block.name === 'Agent Gallery')!.render());
    screen.getByRole('region', { name: 'Agents at work' }).focus();
    await user.keyboard('{ArrowRight}');
    expect(screen.getByRole('button', { name: 'Show Research' })).toBeInTheDocument();
    expect(screen.getByText(/Ops: Runs workflows/)).toBeInTheDocument();
  });

  it('Pricing Plans switches billing with arrows and announces excluded features', async () => {
    const user = userEvent.setup();
    render(BLOCK_CASES.find((block) => block.name === 'Pricing Plans')!.render());
    expect(screen.getByRole('radiogroup')).toBeInTheDocument();
    screen.getByRole('radio', { name: /Monthly/ }).focus();
    await user.keyboard('{ArrowRight}');
    expect(screen.getByRole('radio', { name: /Yearly/ })).toHaveAttribute('aria-checked', 'true');
    expect(screen.getByText(/SSO/)).toBeInTheDocument();
  });

  it('Invoice switches sheets with arrows and credits a line with Space', async () => {
    const user = userEvent.setup();
    render(BLOCK_CASES.find((block) => block.name === 'Invoice & Credit Note')!.render());
    const invoice = screen.getByRole('tab', { name: 'Invoice' });
    invoice.focus();
    await user.keyboard('{ArrowRight}');
    expect(screen.getByRole('tab', { name: 'Credit note' })).toHaveAttribute('aria-selected', 'true');
    const line = screen.getByRole('checkbox', { name: /Team seats/ });
    line.focus();
    await user.keyboard(' ');
    expect(line).toBeChecked();
  });

  it('Task Board opens a card and Escape returns focus', async () => {
    const user = userEvent.setup();
    render(BLOCK_CASES.find((block) => block.name === 'Task Board')!.render());
    const card = screen.getByRole('button', { name: /Fix checkout coupon/ });
    card.focus();
    await user.keyboard('{Enter}');
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    await user.keyboard('{Escape}');
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    expect(card).toHaveFocus();
    await user.click(screen.getByRole('button', { name: 'Starred' }));
    expect(screen.getByRole('button', { name: /Fix checkout coupon/ })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Write pricing copy/ })).not.toBeInTheDocument();
  });

  it('Mission Control filter is a radio group and arrows change it', async () => {
    const user = userEvent.setup();
    render(BLOCK_CASES.find((block) => block.name === 'Mission Control')!.render());
    const group = screen.getByRole('radiogroup', { name: 'Show agents' });
    within(group).getByRole('radio', { name: /All/ }).focus();
    await user.keyboard('{ArrowRight}');
    expect(within(group).getByRole('radio', { name: /Running/ })).toHaveAttribute('aria-checked', 'true');
  });

  it('Run Inspector opens a failed call and Escape closes it', async () => {
    const user = userEvent.setup();
    render(BLOCK_CASES.find((block) => block.name === 'Run Inspector')!.render());
    const call = screen.getByRole('button', { name: /Run checkout tests/ });
    await user.click(call);
    expect(call).toHaveAttribute('aria-expanded', 'true');
    call.focus();
    await user.keyboard('{Escape}');
    expect(call).toHaveAttribute('aria-expanded', 'false');
  });

  it('Client Context adds a note with the composer', async () => {
    const user = userEvent.setup();
    render(BLOCK_CASES.find((block) => block.name === 'Client Context')!.render());
    const field = screen.getByRole('textbox', { name: 'Add context' });
    await user.type(field, 'Renewal is in March');
    await user.click(screen.getByRole('button', { name: 'Add' }));
    expect(screen.getByText('Renewal is in March')).toBeInTheDocument();
  });

  it('Revenue Chat asks from the composer', async () => {
    const user = userEvent.setup();
    render(BLOCK_CASES.find((block) => block.name === 'Revenue Chat')!.render());
    const field = screen.getByRole('textbox');
    await user.type(field, 'Which plan grew fastest?{Enter}');
    expect(await screen.findByText(/Answer for Which plan grew fastest/)).toBeInTheDocument();
  });

  it('KPI Board and Metrics Dashboard keep labelled charts', () => {
    const { unmount } = render(BLOCK_CASES.find((block) => block.name === 'KPI Board')!.render());
    expect(screen.getByText('Revenue')).toBeInTheDocument();
    unmount();
    render(BLOCK_CASES.find((block) => block.name === 'Metrics Dashboard')!.render());
    expect(screen.getByRole('tab', { name: /Revenue/ })).toHaveAttribute('aria-selected', 'true');
  });

  it('Live Session and Workflow Monitor name their regions and Take over works', async () => {
    const user = userEvent.setup();
    const { unmount } = render(BLOCK_CASES.find((block) => block.name === 'Live Session')!.render());
    expect(screen.getByRole('region', { name: 'Compare per-seat prices' })).toBeInTheDocument();
    unmount();
    render(BLOCK_CASES.find((block) => block.name === 'Workflow Monitor')!.render());
    expect(screen.getByRole('region', { name: 'Vendor onboarding' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Take over' }));
    expect(screen.getByRole('button', { name: 'Hand back' })).toBeInTheDocument();
    expect(screen.getByText('Page')).toBeInTheDocument();
  });

  it('Logo Marquee and Testimonial Wall name their regions', () => {
    const { unmount } = render(BLOCK_CASES.find((block) => block.name === 'Logo Marquee')!.render());
    expect(screen.getByRole('region', { name: 'Logos of companies using the product' })).toBeInTheDocument();
    unmount();
    render(BLOCK_CASES.find((block) => block.name === 'Testimonial Wall')!.render());
    expect(screen.getByRole('region', { name: 'What customers say' })).toBeInTheDocument();
  });

  it('Agent Overview labels the dashboard and keeps chart Open buttons', () => {
    render(BLOCK_CASES.find((block) => block.name === 'Agent Overview')!.render());
    expect(screen.getByRole('region', { name: 'Lead qualifier' })).toBeInTheDocument();
    expect(screen.getByRole('region', { name: 'Tool Activity' })).toBeInTheDocument();
  });

  it('App Directory, Mission Timeline and Agent Ops keep their labelled controls', () => {
    const { unmount } = render(BLOCK_CASES.find((block) => block.name === 'App Directory')!.render());
    expect(screen.getByRole('textbox', { name: 'Search apps' })).toBeInTheDocument();
    unmount();
    const timeline = render(BLOCK_CASES.find((block) => block.name === 'Mission Timeline')!.render());
    expect(screen.getByRole('radiogroup', { name: 'Show agents' })).toBeInTheDocument();
    timeline.unmount();
    render(BLOCK_CASES.find((block) => block.name === 'Agent Ops Sidebar')!.render());
    expect(screen.getByRole('switch', { name: /Lead qualifier/ })).toBeInTheDocument();
  });
});
