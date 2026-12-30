import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { AgentGallery } from '../../src/blocks/agent-gallery';
import { AgentOpsSidebar } from '../../src/blocks/agent-ops-sidebar';
import { AppDirectory } from '../../src/blocks/app-directory';
import { AutomationSidebar } from '../../src/blocks/automation-sidebar';
import { MetricsDashboard } from '../../src/blocks/metrics-dashboard';
import { AgentTree } from '../../src/components/agents/agent-tree';
import type { TreeAgent } from '../../src/lib/tree';
import { DAYS } from '../helpers/block-fixtures';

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

describe('brief acceptance criteria that tests can observe', () => {
  it('Agent Ops Sidebar names the switch after the agent, shows tool tiles, and walks the hour chart', async () => {
    const user = userEvent.setup();
    const onToggleAgent = vi.fn();
    render(
      <AgentOpsSidebar
        workspace={{ name: 'Northwind Ops', onSwitch: () => undefined }}
        labels={{ pinned: 'Pinned agents', activity: 'Last 24 hours' }}
        agents={[{
          id: 'qualifier',
          name: 'Lead qualifier',
          on: true,
          busy: true,
          runs: 216,
          tools: [
            { id: 'hub', name: 'HubSpot' },
            { id: 'slack', name: 'Slack' },
            { id: 'mail', name: 'Gmail' },
            { id: 'sheet', name: 'Sheets' },
            { id: 'crm', name: 'CRM' },
          ],
        }]}
        onToggleAgent={onToggleAgent}
        activity={{ hours: [2, 4, 3, 8], retries: [3], status: { label: 'Healthy' } }}
      />,
    );
    expect(screen.getByRole('button', { name: 'Northwind Ops' })).toHaveTextContent('↕');
    expect(screen.getByRole('switch', { name: /Lead qualifier/ })).toHaveAttribute('role', 'switch');
    expect(screen.getByText('+2')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Lead qualifier' })).toBeInTheDocument();
    expect(screen.getByText(/Works through HubSpot, Slack, Gmail, Sheets, CRM/)).toBeInTheDocument();
    const chart = screen.getByRole('img', { name: /17 runs in the last 24 hours/ });
    chart.focus();
    await user.keyboard('{Home}');
    expect(screen.getByRole('status')).toHaveTextContent('Hour 1: 2 runs, no retries');
    await user.keyboard('{End}');
    expect(screen.getByRole('status')).toHaveTextContent('Hour 4: 8 runs, retries');
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
    await user.click(screen.getByRole('switch', { name: /Lead qualifier/ }));
    expect(onToggleAgent).toHaveBeenCalledWith('qualifier', false);
  });

  it('Agent Tree draws measured connectors and names fold buttons', async () => {
    const user = userEvent.setup();
    const { container } = render(<AgentTree root={tree} now={10_000} title="Who started whom" />);
    expect(container.querySelector('[data-connectors="measured"]')).not.toBeNull();
    expect(screen.getByRole('treeitem', { name: 'Researcher: Done' })).toHaveAttribute('data-parent', 'lead');
    await user.click(screen.getByRole('button', { name: 'Fold the sub-agents of Orchestrator' }));
    expect(screen.getByRole('button', { name: 'Show 2 sub-agents of Orchestrator' })).toBeInTheDocument();
    await waitFor(() => expect(screen.queryByRole('treeitem', { name: 'Researcher: Done' })).not.toBeInTheDocument());
  });

  it('App Directory filter is a radio menu that Escape closes, and connect names the app', async () => {
    const user = userEvent.setup();
    const onToggle = vi.fn();
    render(
      <AppDirectory
        title="Integrations"
        apps={[
          { id: 'slack', name: 'Slack', vendor: 'Slack', description: 'Team chat', categories: ['chat'], connected: true },
          { id: 'linear', name: 'Linear', vendor: 'Linear', description: 'Issues', categories: ['work'] },
        ]}
        categories={[{ id: 'chat', label: 'Chat' }, { id: 'work', label: 'Work' }]}
        onToggle={onToggle}
      />,
    );
    expect(screen.getByText(/1 connected/)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Filter' }));
    expect(screen.getByRole('menuitemradio', { name: /All apps/ })).toHaveAttribute('aria-checked', 'true');
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('menu', { name: 'App filter' })).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Connect Linear' }));
    expect(screen.getByRole('button', { name: 'Connect Linear' })).toHaveAttribute('aria-busy', 'true');
    await waitFor(() => expect(onToggle).toHaveBeenCalledWith(expect.objectContaining({ id: 'linear' }), true));
  });

  it('Automation Sidebar says the last runs in words and marks a live place', () => {
    render(
      <AutomationSidebar
        workspace={{ name: 'Northwind Automations', plan: 'Pro' }}
        nav={[{ id: 'runs', label: 'Runs', live: true }]}
        flows={{ items: [{ id: 'sync', label: 'Invoice sync', apps: [{ id: 'stripe', name: 'Stripe' }], runs: ['ok', 'ok', 'failed', 'running'] }] }}
      />,
    );
    expect(screen.getByRole('button', { name: 'Runs, running now' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Invoice sync. Last runs: 2 succeeded, 1 failed, 0 skipped, 1 running/ })).toBeInTheDocument();
  });

  it('Agent Gallery caption is announced and side panels are Show buttons', async () => {
    const user = userEvent.setup();
    render(
      <AgentGallery
        title="Agents that run your playbook"
        subtitle="Give each agent its steps"
        defaultIndex={0}
        items={[
          { id: 'support', name: 'Support triage', description: 'Reads a ticket', colors: ['#1d4ed8', '#93c5fd'] },
          { id: 'lead', name: 'Lead enrichment', description: 'Scores the lead', colors: ['#0f766e', '#99f6e4'] },
        ]}
      />,
    );
    expect(screen.getByText('Support triage: Reads a ticket')).toHaveAttribute('aria-live', 'polite');
    await user.click(screen.getByRole('button', { name: 'Show Lead enrichment' }));
    expect(screen.getByText('Lead enrichment: Scores the lead')).toBeInTheDocument();
  });

  it('Metrics Dashboard moves the metric with arrows and keeps Compare pressed state', async () => {
    const user = userEvent.setup();
    render(
      <MetricsDashboard
        data={DAYS}
        products={[{ name: 'Team plan', share: 0.46 }, { name: 'Pro plan', share: 0.54 }]}
        channels={[{ name: 'Direct', share: 1 }]}
      />,
    );
    screen.getByRole('tab', { name: /Revenue/ }).focus();
    await user.keyboard('{ArrowDown}');
    expect(screen.getByRole('tab', { name: /Orders/ })).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByRole('button', { name: 'Compare' })).toHaveAttribute('aria-pressed', 'true');
    await user.click(screen.getByRole('button', { name: 'Compare' }));
    expect(screen.getByRole('button', { name: 'Compare' })).toHaveAttribute('aria-pressed', 'false');
  });
});
