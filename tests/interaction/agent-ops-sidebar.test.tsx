import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { AgentOpsSidebar } from '../../src/blocks/agent-ops-sidebar';

describe('AgentOpsSidebar', () => {
  it('pauses a pinned agent and folds the rail', async () => {
    const user = userEvent.setup();
    const onToggleAgent = vi.fn();
    const onCollapsedChange = vi.fn();
    render(
      <AgentOpsSidebar
        workspace={{ name: 'Northwind Ops' }}
        nav={[{ id: 'agents', label: 'Agents', agent: true, meta: '2' }]}
        agents={[{ id: 'qualifier', name: 'Lead qualifier', on: true, runs: 12, tools: [{ id: 'slack', name: 'Slack' }] }]}
        onToggleAgent={onToggleAgent}
        activity={{ hours: [1, 2, 3, 4], retries: [2], status: { label: 'Healthy' } }}
        user={{ name: 'Priya Shah', detail: 'Ops lead' }}
        current="agents"
        onCollapsedChange={onCollapsedChange}
      />,
    );

    expect(screen.getByRole('complementary', { name: 'Northwind Ops' })).toBeInTheDocument();
    await user.click(screen.getByRole('switch', { name: /Lead qualifier/ }));
    expect(onToggleAgent).toHaveBeenCalledWith('qualifier', false);

    await user.click(screen.getByRole('button', { name: 'Collapse Northwind Ops' }));
    expect(onCollapsedChange).toHaveBeenCalledWith(true);
  });
});
