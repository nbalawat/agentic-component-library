import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { AgentTree } from '../../src/components/agents/agent-tree';
import type { TreeAgent } from '../../src/lib/tree';

const root: TreeAgent = {
  id: 'lead',
  name: 'Orchestrator',
  task: 'Launch',
  status: 'running',
  cost: 0.4,
  started: 1_000,
  children: [
    { id: 'research', name: 'Researcher', task: 'Compare', status: 'done', cost: 0.2, started: 1_000, ended: 4_000 },
    { id: 'coder', name: 'Coder', task: 'Build', status: 'failed', error: 'Build failed', cost: 0.1, started: 1_000, ended: 3_000 },
    { id: 'review', name: 'Reviewer', task: 'Check', status: 'waiting', ask: 'Ship it?', cost: 0.05, started: 1_000 },
  ],
};

describe('AgentTree', () => {
  it('folds a branch and reports the collapsed ids', async () => {
    const user = userEvent.setup();
    const onCollapsedChange = vi.fn();
    render(<AgentTree root={root} now={10_000} onCollapsedChange={onCollapsedChange} />);
    await user.click(screen.getByRole('button', { name: 'Fold the sub-agents of Orchestrator' }));
    expect(onCollapsedChange).toHaveBeenCalledWith(['lead']);
    expect(screen.getByRole('button', { name: 'Show 3 sub-agents of Orchestrator' })).toBeInTheDocument();
  });

  it('selects a card only when onSelect is set', async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();
    const { rerender } = render(<AgentTree root={root} now={10_000} />);
    await user.click(screen.getByRole('treeitem', { name: 'Orchestrator: Running' }));
    rerender(<AgentTree root={root} now={10_000} onSelect={onSelect} />);
    await user.click(screen.getByRole('treeitem', { name: 'Orchestrator: Running' }));
    expect(onSelect).toHaveBeenCalled();
  });

  it('opens the failed dialog, focuses the first answer, and resolves retry', async () => {
    const user = userEvent.setup();
    const onResolve = vi.fn();
    render(<AgentTree root={root} now={10_000} onResolve={onResolve} />);
    await user.click(screen.getByRole('button', { name: 'Failed' }));
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Dismiss' })).toHaveFocus();
    await user.click(screen.getByRole('button', { name: 'Retry' }));
    expect(onResolve).toHaveBeenCalledWith(expect.objectContaining({ id: 'coder' }), 'retry');
  });

  it('closes the needs-you dialog with Escape', async () => {
    const user = userEvent.setup();
    render(<AgentTree root={root} now={10_000} onResolve={() => undefined} />);
    await user.click(screen.getByRole('button', { name: 'Needs you' }));
    expect(screen.getByRole('button', { name: 'Approve' })).toHaveFocus();
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });
});
