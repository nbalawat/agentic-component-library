import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { AgentTree } from '../../src/components/agents/agent-tree';

describe('reduced motion', () => {
  it('renders the running tree when motion is reduced', () => {
    window.matchMedia = ((query: string) => ({
      matches: query.includes('prefers-reduced-motion'),
      media: query,
      onchange: null,
      addListener: () => undefined,
      removeListener: () => undefined,
      addEventListener: () => undefined,
      removeEventListener: () => undefined,
      dispatchEvent: () => false,
    })) as typeof window.matchMedia;
    const { getByRole } = render(
      <AgentTree
        now={10_000}
        root={{ id: 'lead', name: 'Orchestrator', task: 'Launch', status: 'running', started: 1_000 }}
      />,
    );
    expect(getByRole('treeitem', { name: 'Orchestrator: Running' })).toBeInTheDocument();
  });
});
