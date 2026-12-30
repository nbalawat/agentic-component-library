import React from 'react';
import { Avatar } from '../../ui/avatar';
import { Badge, statusTone } from '../../ui/badge';
import { cn } from '../../lib/cn';
import { formatCost, statusLabel } from '../../lib/format';
import { asRecords, num, text } from './chart-data';

export type AgentFleetProps = {
  agents?: unknown[];
  steps?: unknown[];
  status?: string;
  cost?: number;
  open?: unknown;
  onOpenChange?: unknown;
  ask?: string;
  onResolve?: unknown;
  onSelect?: ((...args: any[]) => void);
  now?: number;
  formatCost?: ((...args: any[]) => void);
  title?: string;
  className?: string;
  children?: React.ReactNode;
};

export function AgentFleet({ agents, title = 'Agents', onSelect, formatCost: format = formatCost, className, children }: AgentFleetProps) {
  const list = asRecords(agents).map((agent, index) => ({
    id: text(agent.id, String(index)),
    name: text(agent.name, `Agent ${index + 1}`),
    model: text(agent.model),
    status: text(agent.status, 'running'),
    task: text(agent.task, text(agent.name)),
    cost: num(agent.cost),
  }));
  return (
    <section aria-label={title} className={cn('rounded-xl border bg-white p-4', className)}>
      <h3 className="text-sm font-semibold">{title}</h3>
      <ul className="mt-3 space-y-2">
        {list.map((agent) => (
          <li key={agent.id}>
            <button type="button" className="flex w-full items-start justify-between gap-3 rounded-lg border p-3 text-left" onClick={() => onSelect?.(agent)}>
              <span className="flex min-w-0 items-start gap-2">
                <Avatar name={agent.name} size={28} />
                <span className="min-w-0">
                  <span className="block font-medium">{agent.name}{agent.model ? <span className="ml-2 text-xs font-normal text-slate-500">{agent.model}</span> : null}</span>
                  <span className="block truncate text-sm text-slate-500">{agent.task}</span>
                  <span className="block text-xs text-slate-500">{typeof format === 'function' ? String(format(agent.cost) ?? agent.cost) : agent.cost}</span>
                </span>
              </span>
              <Badge tone={statusTone(agent.status)}>{statusLabel(agent.status)}</Badge>
            </button>
          </li>
        ))}
      </ul>
      {children}
    </section>
  );
}

export default AgentFleet;
