import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { MissionControl, type MissionAgent } from '../../src/blocks/mission-control';

const agents: MissionAgent[] = [
  {
    id: 'support',
    name: 'Support lead',
    status: 'running',
    task: 'Answer the open tickets',
    started: 1_000,
    children: [
      { id: 'billing', name: 'Billing', status: 'failed', task: 'Refund $240 to Acme Corp', error: 'The card on file expired', started: 1_000, ended: 4_000 },
    ],
  },
  { id: 'ops', name: 'Ops', status: 'waiting', task: 'Rotate the API keys', ask: 'Rotate the Stripe keys now?', started: 1_000 },
];

describe('MissionControl', () => {
  it('filters to agents that need you and opens an inbox card', async () => {
    const user = userEvent.setup();
    const onFilterChange = vi.fn();
    const onApprove = vi.fn();
    render(
      <MissionControl
        agents={agents}
        events={[{ id: 'e1', agent: 'billing', at: 2_000, kind: 'failed', title: 'Refund to Acme Corp' }]}
        since={0}
        now={10_000}
        onFilterChange={onFilterChange}
        onApprove={onApprove}
      />,
    );

    await user.click(screen.getByRole('radio', { name: /Needs you/ }));
    expect(onFilterChange).toHaveBeenCalledWith('waiting');
    expect(screen.getByRole('radio', { name: /Needs you/ })).toHaveAttribute('aria-checked', 'true');

    await user.click(screen.getByRole('button', { name: 'Open Rotate the API keys' }));
    expect(screen.getByRole('button', { name: 'Approve' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Approve' }));
    expect(onApprove).toHaveBeenCalledWith(expect.objectContaining({ id: 'ops' }));
  });
});
