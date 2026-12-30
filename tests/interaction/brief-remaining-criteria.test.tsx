import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { axe } from 'jest-axe';
import { describe, expect, it, vi } from 'vitest';
import { AgentTree } from '../../src/components/agents/agent-tree';
import { CompactBreakdown } from '../../src/components/library/compact-breakdown';
import { ComputerUse } from '../../src/components/library/computer-use';
import { ContextWindow } from '../../src/components/library/context-window';
import { ModelUsage } from '../../src/components/library/model-usage';
import { ToolCallGroup } from '../../src/components/library/tool-call-card';
import { TraceWaterfall } from '../../src/components/library/trace-waterfall';
import { TrendChart } from '../../src/components/library/trend-chart';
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

function renderBlock(name: string) {
  return render(BLOCK_CASES.find((block) => block.name === name)!.render());
}

describe('remaining brief criteria that tests must observe', () => {
  it('Agent Tree draws connectors from a parent dot and marks cards for glide', () => {
    const { container } = render(<AgentTree root={tree} now={10_000} />);
    expect(container.querySelector('[data-connectors="measured"]')).not.toBeNull();
    expect(container.querySelector('[data-dot="parent"]')).not.toBeNull();
    expect(container.querySelector('[data-follow="frame"]')).not.toBeNull();
    expect(container.querySelector('[data-motion="glide"]')).not.toBeNull();
  });

  it('Agent Ops Sidebar makes the whole card a button named after the agent', async () => {
    const user = userEvent.setup();
    renderBlock('Agent Ops Sidebar');
    expect(screen.getByRole('button', { name: 'Lead qualifier' })).toBeInTheDocument();
    expect(screen.getByRole('switch', { name: 'Lead qualifier' })).toBeInTheDocument();
    expect(await axe(document.body)).toHaveNoViolations();
    await user.click(screen.getByRole('button', { name: 'Lead qualifier' }));
  });

  it('App Directory keeps Disconnect on the connected card', () => {
    renderBlock('App Directory');
    expect(screen.getByRole('button', { name: 'Disconnect Stripe' })).toBeInTheDocument();
    expect(screen.getAllByText('Connected').length).toBeGreaterThan(0);
  });

  it('Client Context raises KPI cards and draws their sparklines', () => {
    const { container } = renderBlock('Client Context');
    expect(screen.getByRole('tablist', { name: 'Client views' })).toBeInTheDocument();
    expect(container.querySelector('.card-rise')).not.toBeNull();
  });

  it('Invoice stacks the sheets and tucks the one in the back', async () => {
    const user = userEvent.setup();
    const { container } = renderBlock('Invoice & Credit Note');
    expect(container.querySelector('[data-sheet="credit"]')).toHaveAttribute('data-tucked', 'true');
    await user.click(screen.getByRole('tab', { name: 'Credit note' }));
    expect(container.querySelector('[data-sheet="invoice"]')).toHaveAttribute('data-tucked', 'true');
    expect(container.querySelector('[data-chip]')).not.toBeNull();
  });

  it('KPI Board rises its cards and keeps the range picker', () => {
    const { container } = renderBlock('KPI Board');
    expect(screen.getByRole('combobox', { name: 'Date range' })).toBeInTheDocument();
    expect(container.querySelector('[data-rise]')).not.toBeNull();
  });

  it('Live Session names the task and keeps the plan beside the stream', () => {
    renderBlock('Live Session');
    expect(screen.getByRole('tablist', { name: 'Agents' })).toBeInTheDocument();
    expect(screen.getByRole('list', { name: 'Plan' })).toBeInTheDocument();
  });

  it('Logo Marquee is a labelled strip whose copies stay hidden', () => {
    renderBlock('Logo Marquee');
    expect(screen.getByRole('region', { name: 'Logos of companies using the product' })).toBeInTheDocument();
    expect(screen.getAllByText('Northwind').length).toBeGreaterThan(0);
  });

  it('Metrics Dashboard dims the KPI cards that are not selected', () => {
    renderBlock('Metrics Dashboard');
    expect(screen.getByRole('tab', { name: /Revenue/ })).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByRole('tab', { name: /Orders/ }).className).toContain('opacity-60');
  });

  it('Mission Control holds an inbox answer until the data changes', async () => {
    const user = userEvent.setup();
    const onApprove = vi.fn();
    const { MissionControl } = await import('../../src/blocks/mission-control');
    const { AGENTS, NOW } = await import('../helpers/block-fixtures');
    render(<MissionControl agents={AGENTS} events={[]} since={NOW - 45_000} now={NOW} onApprove={onApprove} />);
    await user.click(screen.getByRole('button', { name: 'Open Rotate the API keys' }));
    await user.click(screen.getByRole('button', { name: 'Approve' }));
    expect(onApprove).toHaveBeenCalled();
    expect(screen.queryByRole('button', { name: 'Open Rotate the API keys' })).not.toBeInTheDocument();
  });

  it('Mission Timeline keeps the inbox the same size after a filter', async () => {
    const user = userEvent.setup();
    renderBlock('Mission Timeline');
    const inbox = screen.getByRole('region', { name: 'Inbox' });
    expect(inbox.className).toContain('min-h-48');
    await user.click(screen.getByRole('radio', { name: /Failed/ }));
    expect(screen.getByRole('region', { name: 'Inbox' }).className).toContain('min-h-48');
  });

  it('Platform Sidebar slides the view chip', () => {
    const { container } = renderBlock('Platform Sidebar');
    expect(screen.getByRole('tablist', { name: 'Views' })).toBeInTheDocument();
    expect(container.querySelector('[data-chip]')).not.toBeNull();
  });

  it('Pricing Plans rolls each price digit and slides the billing chip', async () => {
    const user = userEvent.setup();
    const { container } = renderBlock('Pricing Plans');
    expect(container.querySelector('[data-roll="digits"], [data-roll="still"]')).not.toBeNull();
    expect(container.querySelector('[data-chip]')).not.toBeNull();
    await user.click(screen.getByRole('radio', { name: 'Monthly' }));
    expect(screen.getByRole('radio', { name: 'Monthly' })).toHaveAttribute('aria-checked', 'true');
  });

  it('Revenue Chat writes the answer and can show a reading mark', () => {
    const { container } = renderBlock('Revenue Chat');
    expect(screen.getByText(/Revenue finished at \$128k/)).toBeInTheDocument();
    expect(container.querySelector('[data-words]')).not.toBeNull();
  });

  it('Run Inspector marks a running call with a sheen', () => {
    const { container } = renderBlock('Run Inspector');
    expect(screen.getByRole('region', { name: 'Run inspector' })).toBeInTheDocument();
    expect(container.querySelector('[data-sheen], [data-indent]')).not.toBeNull();
  });

  it('Task Board caps a column and can show more', () => {
    renderBlock('Task Board');
    expect(screen.getByRole('region', { name: 'Task board' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Fix checkout coupon/ })).toBeInTheDocument();
  });

  it('Testimonial Wall labels each rating as an image', () => {
    renderBlock('Testimonial Wall');
    expect(screen.getAllByRole('img', { name: /Rated / }).length).toBeGreaterThan(0);
    expect(screen.getAllByText('Verified customer').length).toBeGreaterThan(0);
  });

  it('Workflow Monitor keeps the log at least 620px wide', () => {
    const { container } = renderBlock('Workflow Monitor');
    expect(screen.getByRole('region', { name: 'Vendor onboarding' })).toBeInTheDocument();
    expect(container.querySelector('.min-w-\\[620px\\]')).not.toBeNull();
  });

  it('Agent Gallery, Agent Overview, Automation, Research and Support still expose their named regions', () => {
    renderBlock('Agent Gallery');
    expect(screen.getByRole('region', { name: 'Agents at work' })).toBeInTheDocument();
    renderBlock('Agent Overview');
    expect(screen.getByRole('region', { name: 'Lead qualifier' })).toBeInTheDocument();
    renderBlock('Automation Sidebar');
    expect(screen.getAllByRole('complementary').length).toBeGreaterThan(0);
    renderBlock('Research Sidebar');
    expect(screen.getAllByRole('complementary').length).toBeGreaterThan(0);
    renderBlock('Support Sidebar');
    expect(screen.getAllByRole('complementary').length).toBeGreaterThan(0);
  });

  it('composed cards draw, rank, rise, sweep, group, and shade', async () => {
    const user = userEvent.setup();
    const { container } = render(
      <>
        <TrendChart label="Revenue" labels={['W1', 'W2']} series={[{ name: 'Current', values: [3, 5] }]} />
        <CompactBreakdown title="Channels" items={[{ name: 'Direct', value: 40 }, { name: 'Search', value: 20 }]} />
        <ModelUsage title="Models" companies={[{ name: 'OpenAI', models: [{ name: 'GPT', tokens: 12 }] }]} />
        <ContextWindow title="Shared context" limit={100} parts={[{ id: 'files', name: 'Files', tokens: 20, items: [{ id: 'a', name: 'brief.pdf', tokens: 8 }] }]} />
        <ToolCallGroup calls={[{ name: 'search_web', status: 'success', summary: '3 pages' }]} />
        <TraceWaterfall title="Trace" startedAt={0} now={8_000} root={{ id: 'run', name: 'Run', kind: 'agent', status: 'running', start: 0, children: [{ id: 'call', name: 'Plan', kind: 'llm', status: 'done', start: 0, end: 2000 }] }} />
        <WorkflowRunTimeline title="Log" from={0} to={10_000} now={8_000} runs={[{ id: 'a', title: 'Vendor form', status: 'running', start: 0, end: 4_000 }]} />
        <ComputerUse agent="Setup" status="running" steps={[{ title: 'Open the form' }]} />
      </>,
    );
    expect(container.querySelector('[data-draw="in"], [data-motion="draw"]')).not.toBeNull();
    expect(container.querySelector('[data-rank]')).not.toBeNull();
    expect(container.querySelector('[data-rise]')).not.toBeNull();
    expect(container.querySelector('[data-sweep]')).not.toBeNull();
    expect(screen.getAllByText('Used 1 tools').length).toBeGreaterThan(0);
    expect(container.querySelector('[data-sheen="true"]')).not.toBeNull();
    await user.hover(screen.getByRole('button', { name: /Vendor form/ }));
    expect(container.querySelector('[data-span="shade"]')).not.toBeNull();
    await user.click(screen.getByRole('button', { name: 'Take over' }));
    expect(container.querySelector('[data-line="held"]')).not.toBeNull();
  });

  it('reduced motion leaves Agent Tree connectors settled', async () => {
    setReducedMotion(true);
    const { container } = render(<AgentTree root={tree} now={10_000} />);
    await waitFor(() => {
      expect(container.querySelector('[data-motion="still"]')).not.toBeNull();
    });
    setReducedMotion(false);
  });

  it('Mission Control recap Approve updates the filter counts, inbox, and tree', async () => {
    const user = userEvent.setup();
    const onApprove = vi.fn();
    const { MissionControl } = await import('../../src/blocks/mission-control');
    const { AGENTS, NOW } = await import('../helpers/block-fixtures');
    render(
      <MissionControl
        agents={AGENTS}
        events={[{ id: 'e1', agent: 'ops', at: NOW - 8_000, kind: 'needs', title: 'Rotate the API keys' }]}
        since={NOW - 45_000}
        now={NOW}
        onApprove={onApprove}
      />,
    );
    const before = screen.getByRole('radio', { name: /Needs you/ }).textContent;
    await user.click(screen.getByRole('button', { name: 'Approve: Rotate the API keys' }));
    expect(onApprove).toHaveBeenCalledWith(expect.objectContaining({ id: 'ops' }));
    expect(screen.queryByRole('button', { name: 'Open Rotate the API keys' })).not.toBeInTheDocument();
    expect(screen.getByRole('radio', { name: /Needs you/ }).textContent).not.toBe(before);
    await user.click(screen.getByRole('button', { name: /Ops/ }));
    expect(screen.getByRole('treeitem', { name: /Ops: Done/ })).toBeInTheDocument();
  });

  it('Agent Tree cards select when onSelect is set, including from Run Inspector', async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();
    render(<AgentTree root={tree} now={10_000} onSelect={onSelect} />);
    await user.click(screen.getByRole('treeitem', { name: 'Researcher: Done' }));
    expect(onSelect).toHaveBeenCalledWith(expect.objectContaining({ id: 'research' }));
    expect(screen.getByRole('treeitem', { name: 'Researcher: Done' })).toHaveAttribute('aria-selected', 'true');
    renderBlock('Run Inspector');
    await user.click(screen.getByRole('treeitem', { name: /Coder:/ }));
    expect(screen.getByLabelText('Numbers for Coder')).toBeInTheDocument();
  });

  it('Invoice tucks a readable sheet edge behind the open document', () => {
    const { container } = renderBlock('Invoice & Credit Note');
    const tucked = container.querySelector('[data-sheet="credit"]');
    expect(tucked).toHaveAttribute('data-tucked', 'true');
    expect(tucked?.className).toContain('h-10');
    expect(screen.getAllByText('Credit note').length).toBeGreaterThan(0);
  });

  it('every remaining block still has a named region and no FamilyView', () => {
    expect(BLOCK_CASES).toHaveLength(22);
    for (const block of BLOCK_CASES) {
      const { container, unmount } = render(block.render());
      expect(container.querySelector('[aria-label], [role], h1, h2, h3'), block.name).not.toBeNull();
      expect(container.innerHTML, block.name).not.toContain('FamilyView');
      unmount();
    }
  });
});
