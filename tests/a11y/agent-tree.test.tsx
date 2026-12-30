import { render } from '@testing-library/react';
import { axe } from 'jest-axe';
import { describe, expect, it } from 'vitest';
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
    { id: 'review', name: 'Reviewer', task: 'Check', status: 'waiting', ask: 'Ship it?', cost: 0.05, started: 1_000 },
  ],
};

describe('AgentTree accessibility', () => {
  it('has no axe violations in the running and waiting tree', async () => {
    const { container } = render(<AgentTree root={root} now={10_000} onSelect={() => undefined} onResolve={() => undefined} />);
    expect(await axe(container)).toHaveNoViolations();
  });

  it('has no axe violations when a branch is folded', async () => {
    const { container } = render(<AgentTree root={root} now={10_000} defaultCollapsed={['lead']} />);
    expect(await axe(container)).toHaveNoViolations();
  });
});
