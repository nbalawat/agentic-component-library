import React from 'react';
import { Badge, statusTone } from '../../ui/badge';
import { statusLabel } from '../../lib/format';
import { asItems, itemId, itemStatus, itemTitle } from './product';
import { ProductCard } from './product-card';

export type AgentTaskQueueProps = {
  jobs?: unknown[];
  agent?: unknown;
  progress?: number;
  elapsed?: number;
  done?: number;
  open?: boolean;
  onOpenChange?: ((...args: any[]) => void);
  onJobsChange?: ((...args: any[]) => void);
  onHoldChange?: ((...args: any[]) => void);
  text?: string;
  icon?: React.ReactNode;
  eta?: unknown;
  label?: string;
  className?: string;
  children?: React.ReactNode;
};

export function AgentTaskQueue({ jobs, label = 'Tasks', className }: AgentTaskQueueProps) {
  const rows = asItems(jobs);
  return (
    <ProductCard title={label} className={className}>
      <ol className="space-y-2">
        {rows.map((job, index) => {
          const status = itemStatus(job);
          return (
            <li key={itemId(job, index)} className="flex items-center justify-between rounded-xl border px-3 py-2 text-sm">
              <span>
                <span className="font-medium">{itemTitle(job)}</span>
                <span className="mt-0.5 block text-xs text-slate-500">{String(job.agent ?? job.owner ?? 'Unassigned')}</span>
              </span>
              {status ? <Badge tone={statusTone(status)}>{statusLabel(status)}</Badge> : null}
            </li>
          );
        })}
      </ol>
    </ProductCard>
  );
}

export default AgentTaskQueue;
