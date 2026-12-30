import React from 'react';
import { Badge, statusTone } from '../../ui/badge';
import { statusLabel } from '../../lib/format';
import { asItems, itemId, itemStatus, itemTitle } from './product';
import { ProductCard } from './product-card';

export type MergeQueueProps = {
  branches?: unknown[];
  branchesstatus?: string;
  branchesprogress?: number;
  branchescommits?: number;
  branchescommit?: string;
  branchesconflicts?: number;
  target?: string;
  title?: string;
  onResolve?: ((...args: any[]) => void);
  className?: string;
  children?: React.ReactNode;
};

export function MergeQueue({ branches, title = 'Pull requests', className }: MergeQueueProps) {
  const rows = asItems(branches);
  return (
    <ProductCard title={title} className={className}>
      <ul className="space-y-2">
        {rows.map((branch, index) => {
          const status = itemStatus(branch);
          return (
            <li key={itemId(branch, index)} className="flex items-center justify-between rounded-xl border px-3 py-2 text-sm">
              <span>
                <span className="font-medium">{itemTitle(branch)}</span>
                <span className="mt-0.5 block text-xs text-slate-500">Ready to merge into main</span>
              </span>
              {status ? <Badge tone={statusTone(status)}>{statusLabel(status)}</Badge> : <Badge>Open</Badge>}
            </li>
          );
        })}
      </ul>
    </ProductCard>
  );
}

export default MergeQueue;
