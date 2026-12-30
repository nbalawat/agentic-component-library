import React, { useState } from 'react';
import { Badge, statusTone } from '../../ui/badge';
import { Button } from '../../ui/button';
import { statusLabel } from '../../lib/format';
import { asItems, itemId, itemStatus, itemTitle } from './product';
import { ProductCard } from './product-card';

export type AgentInboxProps = {
  tasks?: unknown[];
  onApprove?: ((...args: any[]) => void);
  onReject?: ((...args: any[]) => void);
  onRetry?: ((...args: any[]) => void);
  onOpen?: ((...args: any[]) => void);
  title?: string;
  action?: ((...args: any[]) => void);
  view?: string;
  defaultView?: string;
  onViewChange?: ((...args: any[]) => void);
  className?: string;
  children?: React.ReactNode;
};

export function AgentInbox({ tasks, title = 'Inbox', className, onApprove, onReject, onOpen }: AgentInboxProps) {
  const rows = asItems(tasks);
  const [open, setOpen] = useState<string | null>(null);
  return (
    <ProductCard title={title} className={className}>
      {rows.length ? (
        <ul className="space-y-2">
          {rows.map((task, index) => {
            const id = itemId(task, index);
            const status = itemStatus(task);
            return (
              <li key={id} className="rounded-xl border px-3 py-2 text-sm">
                <button type="button" className="flex w-full items-center justify-between gap-2 text-left" onClick={() => { setOpen(id); onOpen?.(task); }}>
                  <span className="font-medium">{itemTitle(task)}</span>
                  {status ? <Badge tone={statusTone(status)}>{statusLabel(status)}</Badge> : <Badge>Needs you</Badge>}
                </button>
                {open === id ? (
                  <div className="mt-2 flex gap-2">
                    <Button size="sm" onClick={() => onApprove?.(task)}>Approve</Button>
                    <Button size="sm" variant="secondary" onClick={() => onReject?.(task)}>Reject</Button>
                  </div>
                ) : null}
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="text-sm text-slate-500">Inbox zero</p>
      )}
    </ProductCard>
  );
}

export default AgentInbox;
