import React, { useMemo, useState } from 'react';
import { AgentTree } from '../agents/agent-tree';
import type { TreeAgent } from '../../lib/tree';
import { Avatar } from '../../ui/avatar';
import { Badge, statusTone } from '../../ui/badge';
import { formatCost, statusLabel } from '../../lib/format';
import { cn } from '../../lib/cn';
import { asItems, itemId, itemStatus, itemTitle } from './product';

export type AgentFleetProps = {
  agents?: unknown[];
  steps?: unknown[];
  status?: string;
  cost?: number;
  open?: string | null;
  defaultOpen?: string | null;
  onOpenChange?: (id: string | null) => void;
  ask?: string;
  onResolve?: (agent: unknown, action: 'approve' | 'reject' | 'retry' | 'dismiss') => void;
  onSelect?: (agent: unknown) => void;
  now?: number;
  formatCost?: (amount: number) => string;
  title?: string;
  className?: string;
  children?: React.ReactNode;
};

function asAgent(item: Record<string, unknown>, index: number): TreeAgent {
  return {
    id: itemId(item, index),
    name: itemTitle(item),
    task: String(item.task ?? ''),
    status: (itemStatus(item) as TreeAgent['status']) ?? 'queued',
    cost: Number(item.cost) || 0,
    model: typeof item.model === 'string' ? item.model : undefined,
    started: Number(item.started) || undefined,
    ended: Number(item.ended) || undefined,
    ask: typeof item.ask === 'string' ? item.ask : undefined,
    error: typeof item.error === 'string' ? item.error : undefined,
    children: asItems(item.children).map((child, childIndex) => asAgent(child, childIndex)),
  };
}

function branchCost(agent: TreeAgent): number {
  return (agent.cost ?? 0) + (agent.children ?? []).reduce((total, child) => total + branchCost(child), 0);
}

export function AgentFleet({
  agents,
  open,
  defaultOpen,
  onOpenChange,
  onResolve,
  onSelect,
  now,
  formatCost: formatCostProp,
  title = 'Fleet',
  className,
}: AgentFleetProps) {
  const rows = useMemo(() => asItems(agents).map((item, index) => asAgent(item, index)), [agents]);
  const [internal, setInternal] = useState<string | null>(defaultOpen === undefined ? rows[0]?.id ?? null : defaultOpen);
  const opened = open === undefined ? internal : open;
  const current = rows.find((agent) => agent.id === opened) ?? null;
  const running = rows.filter((agent) => agent.status === 'running').length;
  const waiting = rows.filter((agent) => agent.status === 'waiting' || (agent.children ?? []).some((child) => child.status === 'waiting')).length;
  const sub = rows.reduce((total, agent) => total + (agent.children?.length ?? 0), 0);
  const cost = rows.reduce((total, agent) => total + branchCost(agent), 0);

  const setOpened = (id: string | null) => {
    if (open === undefined) setInternal(id);
    onOpenChange?.(id);
  };

  return (
    <section className={cn('rounded-2xl border bg-white p-4 dark:border-slate-700 dark:bg-slate-900', className)}>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-sm font-semibold">{title}</h2>
        <p className="text-xs text-slate-500" aria-live="polite">{rows.length} agents / {sub} sub-agents · {running} running · {waiting} needs you · {formatCost(cost, formatCostProp)}</p>
      </div>
      {rows.length ? (
        <div className="grid gap-4 min-[720px]:grid-cols-[minmax(12rem,16rem)_1fr]">
          <ul className="space-y-2">
            {rows.map((agent) => (
              <li key={agent.id}>
                <button
                  type="button"
                  aria-expanded={opened === agent.id}
                  aria-controls={opened === agent.id ? `fleet-tree-${agent.id}` : undefined}
                  className={cn('h-[4.5rem] w-full rounded-xl border p-3 text-left', opened && opened !== agent.id && 'opacity-50', opened === agent.id && 'border-blue-300 bg-blue-50')}
                  onClick={() => setOpened(opened === agent.id ? null : agent.id)}
                >
                  <span className="flex items-center gap-2">
                    <Avatar name={agent.name} size={24} />
                    <span className="min-w-0">
                      <span className="block truncate font-medium">{agent.name}</span>
                      <span className="block truncate text-xs text-slate-500">{agent.model ? `${agent.model} · ` : ''}{agent.task || 'Waiting for work'}</span>
                    </span>
                    <Badge className="ml-auto" tone={statusTone(agent.status)}>{statusLabel(agent.status)}</Badge>
                  </span>
                </button>
              </li>
            ))}
          </ul>
          {current ? (
            <div id={`fleet-tree-${current.id}`}>
              <AgentTree
                title={`Sub-agents of ${current.name}`}
                root={current}
                now={now}
                formatCost={formatCostProp}
                onSelect={onSelect}
                onResolve={onResolve}
              />
            </div>
          ) : (
            <p className="text-sm text-slate-500">All agents folded</p>
          )}
        </div>
      ) : (
        <p className="text-sm text-slate-500">No agents yet</p>
      )}
    </section>
  );
}

export default AgentFleet;
