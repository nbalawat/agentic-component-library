import React, { useState } from 'react';
import { Badge, statusTone } from '../../ui/badge';
import { statusLabel } from '../../lib/format';
import { asItems, itemId, itemStatus, itemTitle } from './product';
import { ProductCard } from './product-card';

export type AgentMailroomProps = {
  mail?: unknown[];
  teams?: unknown[];
  dispatcher?: unknown;
  limit?: number;
  title?: string;
  className?: string;
  children?: React.ReactNode;
};

export function AgentMailroom({ mail, title = 'Mail', className }: AgentMailroomProps) {
  const rows = asItems(mail);
  const [open, setOpen] = useState(rows[0] ? itemId(rows[0], 0) : '');
  const current = rows.find((row, index) => itemId(row, index) === open);
  return (
    <ProductCard title={title} className={className}>
      <div className="grid gap-3 md:grid-cols-[220px_1fr]">
        <ul className="space-y-1">
          {rows.map((item, index) => {
            const id = itemId(item, index);
            const status = itemStatus(item);
            return (
              <li key={id}>
                <button type="button" className="flex w-full items-center justify-between rounded-lg px-2 py-2 text-left text-sm hover:bg-slate-50" aria-current={id === open ? 'true' : undefined} onClick={() => setOpen(id)}>
                  <span>{itemTitle(item)}</span>
                  {status ? <Badge tone={statusTone(status)}>{statusLabel(status)}</Badge> : null}
                </button>
              </li>
            );
          })}
        </ul>
        <div className="rounded-xl border p-3 text-sm">
          {current ? (
            <>
              <strong>{itemTitle(current)}</strong>
              <p className="mt-2 text-slate-500">{String(current.body ?? current.detail ?? 'The agent drafted a reply and is waiting for you.')}</p>
            </>
          ) : (
            <p className="text-slate-500">Inbox empty</p>
          )}
        </div>
      </div>
    </ProductCard>
  );
}

export default AgentMailroom;
