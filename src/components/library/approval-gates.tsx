import React from 'react';
import { Badge, statusTone } from '../../ui/badge';
import { statusLabel } from '../../lib/format';
import { asItems, itemId, itemStatus, itemTitle } from './product';
import { ProductCard } from './product-card';

export type ApprovalGatesProps = {
  gates?: unknown[];
  task?: string;
  live?: boolean;
  onDecide?: unknown;
  title?: string;
  className?: string;
  ApprovalGate?: unknown;
  children?: React.ReactNode;
};

export function ApprovalGates({ gates, title = 'Gates', className }: ApprovalGatesProps) {
  const rows = asItems(gates);
  return (
    <ProductCard title={title} className={className}>
      <ol className="space-y-2">
        {rows.map((gate, index) => {
          const status = itemStatus(gate);
          return (
            <li key={itemId(gate, index)} className="flex items-center justify-between rounded-xl border px-3 py-2 text-sm">
              <span>
                <span className="font-medium">{itemTitle(gate)}</span>
                <span className="mt-0.5 block text-xs text-slate-500">Gate {index + 1} of {rows.length}</span>
              </span>
              {status ? <Badge tone={statusTone(status)}>{statusLabel(status)}</Badge> : <Badge>Waiting</Badge>}
            </li>
          );
        })}
      </ol>
    </ProductCard>
  );
}

export default ApprovalGates;
