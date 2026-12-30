import type { ReactNode } from 'react';

export type AgentStatus = 'queued' | 'running' | 'waiting' | 'done' | 'failed' | 'stopped';

export type TreeAgent = {
  id: string;
  name: string;
  task: string;
  status: AgentStatus;
  model?: string;
  avatar?: string;
  tools?: ReactNode[];
  ask?: string;
  error?: string;
  cost?: number;
  started?: number;
  ended?: number;
  children?: TreeAgent[];
};

export type FlatSpan = {
  id: string;
  parentId?: string;
  name: string;
  task?: string;
  status: AgentStatus;
  model?: string;
  cost?: number;
  started?: number;
  ended?: number;
  ask?: string;
  error?: string;
};

export function walkTree<T extends { children?: T[] }>(node: T, visit: (node: T, depth: number) => void, depth = 0) {
  visit(node, depth);
  node.children?.forEach((child) => walkTree(child, visit, depth + 1));
}

export function collectAgents(root: TreeAgent) {
  const agents: TreeAgent[] = [];
  walkTree(root, (node) => agents.push(node));
  return agents;
}

export function branchCost(node: TreeAgent): number {
  const own = Number.isFinite(node.cost) ? Number(node.cost) : 0;
  return own + (node.children ?? []).reduce((sum, child) => sum + branchCost(child), 0);
}

export function treeTotals(root: TreeAgent) {
  const agents = collectAgents(root);
  return {
    agents: agents.length,
    running: agents.filter((agent) => agent.status === 'running').length,
    waiting: agents.filter((agent) => agent.status === 'waiting').length,
    failed: agents.filter((agent) => agent.status === 'failed').length,
    cost: branchCost(root),
  };
}

export function nestAgents(spans: FlatSpan[]): TreeAgent | undefined {
  const sorted = [...spans].sort((a, b) => (a.started ?? 0) - (b.started ?? 0));
  const ids = new Set(sorted.map((span) => span.id));
  const nodes = new Map<string, TreeAgent>(
    sorted.map((span) => [
      span.id,
      {
        id: span.id,
        name: span.name,
        task: span.task || span.name,
        status: span.status,
        model: span.model,
        cost: span.cost,
        started: span.started,
        ended: span.ended,
        ask: span.ask,
        error: span.error,
        children: [],
      },
    ]),
  );
  let root: TreeAgent | undefined;
  for (const span of sorted) {
    const node = nodes.get(span.id)!;
    if (span.parentId && ids.has(span.parentId)) {
      const parent = nodes.get(span.parentId)!;
      parent.children = parent.children ?? [];
      parent.children.push(node);
    } else if (!span.parentId && !root) {
      root = node;
    }
  }
  const prune = (node: TreeAgent) => {
    if (node.children?.length) node.children.forEach(prune);
    else delete node.children;
  };
  if (root) prune(root);
  return root;
}

export function descendantIds(node: TreeAgent): string[] {
  return (node.children ?? []).flatMap((child) => [child.id, ...descendantIds(child)]);
}
