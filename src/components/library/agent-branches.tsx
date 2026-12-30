import React from 'react';
import { Avatar } from '../../ui/avatar';
import { Badge, statusTone } from '../../ui/badge';
import { statusLabel } from '../../lib/format';
import { asItems, itemId, itemStatus, itemTitle } from './product';
import { ProductCard } from './product-card';

export type AgentBranchesProps = {
  title?: string;
  agents?: unknown[];
  tasks?: unknown[];
  duration?: number;
  window?: number;
  startAt?: number;
  contextLimit?: number;
  speed?: number;
  onTime?: ((...args: any[]) => void);
  autoPlay?: boolean;
  className?: string;
  children?: React.ReactNode;
};

export function AgentBranches({ title = 'Branches', agents, tasks, className }: AgentBranchesProps) {
  const people = asItems(agents);
  const findings = asItems(tasks);
  return (
    <ProductCard title={title} className={className}>
      <div className="flex flex-wrap gap-2">
        {people.map((agent, index) => (
          <span key={itemId(agent, index)} className="inline-flex items-center gap-2 rounded-full border px-2 py-1 text-sm">
            <Avatar name={itemTitle(agent)} size={20} />
            {itemTitle(agent)}
          </span>
        ))}
      </div>
      <ul className="mt-3 space-y-2 text-sm">
        {findings.map((task, index) => {
          const status = itemStatus(task);
          return (
            <li key={itemId(task, index)} className="flex items-center justify-between rounded-lg border px-3 py-2">
              <span>{itemTitle(task)}</span>
              {status ? <Badge tone={statusTone(status)}>{statusLabel(status)}</Badge> : null}
            </li>
          );
        })}
      </ul>
    </ProductCard>
  );
}

export default AgentBranches;
