import { describe, expect, it } from 'vitest';
import { formatCost, formatDuration, statusLabel } from '../../src/lib/format';
import { branchCost, nestAgents, treeTotals } from '../../src/lib/tree';

describe('format helpers', () => {
  it('formats dollars and sub-cent amounts', () => {
    expect(formatCost(0.42)).toBe('$0.42');
    expect(formatCost(0.004)).toBe('<$0.01');
    expect(formatCost(1.2, (amount) => `${amount} credits`)).toBe('1.2 credits');
  });

  it('formats durations and waiting status', () => {
    expect(formatDuration(12_000)).toBe('12s');
    expect(formatDuration(75_000)).toBe('1m 15s');
    expect(statusLabel('waiting')).toBe('Needs you');
  });
});

describe('tree helpers', () => {
  const root = {
    id: 'lead',
    name: 'Orchestrator',
    task: 'Ship',
    status: 'running' as const,
    cost: 0.4,
    children: [
      { id: 'a', name: 'A', task: 'A', status: 'done' as const, cost: 0.2 },
      { id: 'b', name: 'B', task: 'B', status: 'waiting' as const, cost: 0.1 },
    ],
  };

  it('rolls branch cost up from each node own spend', () => {
    expect(branchCost(root)).toBeCloseTo(0.7);
    expect(treeTotals(root)).toMatchObject({ agents: 3, running: 1, waiting: 1, failed: 0 });
  });

  it('nests a flat parent-id list once', () => {
    const nested = nestAgents([
      { id: 'lead', name: 'Lead', status: 'running', started: 1 },
      { id: 'child', parentId: 'lead', name: 'Child', status: 'done', started: 2 },
    ]);
    expect(nested?.children?.[0].id).toBe('child');
  });
});
