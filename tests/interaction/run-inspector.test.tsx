import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { RunInspector, type RunSpan } from '../../src/blocks/run-inspector';

const run: RunSpan = {
  id: 'lead',
  name: 'Orchestrator',
  kind: 'agent',
  status: 'running',
  start: 0,
  task: 'Launch the pricing page',
  cost: 0.1,
  children: [
    { id: 'plan', name: 'Plan the launch', kind: 'llm', status: 'done', start: 200, end: 4000, cost: 0.03, tokensIn: 100, tokensOut: 20 },
    {
      id: 'coder',
      name: 'Coder',
      kind: 'agent',
      status: 'failed',
      start: 5000,
      end: 12000,
      task: 'Build the page',
      error: 'Tests failed',
      cost: 0.08,
      children: [
        { id: 'tests', name: 'Run checkout tests', kind: 'tool', status: 'failed', start: 6000, end: 11000, tool: 'run_tests', error: '2 of 14 checkout tests fail', cost: 0.04 },
      ],
    },
  ],
};

describe('RunInspector', () => {
  it('picks an agent and opens a failed call, then closes it with Escape', async () => {
    const user = userEvent.setup();
    const onSelectedChange = vi.fn();
    const onCallChange = vi.fn();
    render(<RunInspector run={run} now={12_000} startedAt={0} onSelectedChange={onSelectedChange} onCallChange={onCallChange} />);

    await user.click(screen.getByRole('button', { name: 'Select Coder' }));
    expect(onSelectedChange).toHaveBeenCalledWith('coder');
    expect(screen.getByLabelText('Numbers for Coder')).toBeInTheDocument();

    const call = screen.getByRole('button', { name: /Run checkout tests, .*, failed/ });
    await user.click(call);
    expect(onCallChange).toHaveBeenCalledWith('tests');
    expect(screen.getAllByText('2 of 14 checkout tests fail').length).toBeGreaterThan(0);
    expect(call).toHaveAttribute('aria-expanded', 'true');

    call.focus();
    await user.keyboard('{Escape}');
    expect(onCallChange).toHaveBeenCalledWith(null);
    expect(call).toHaveAttribute('aria-expanded', 'false');
  });
});
