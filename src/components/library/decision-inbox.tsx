import React, { useState } from 'react';
import { Button } from '../../ui/button';
import { asItems, itemId, itemTitle } from './product';
import { ProductCard } from './product-card';

export type DecisionInboxProps = {
  decisions?: unknown[];
  onDecide?: unknown;
  className?: string;
  children?: React.ReactNode;
};

export function DecisionInbox({ decisions, onDecide, className }: DecisionInboxProps) {
  const rows = asItems(decisions);
  const [done, setDone] = useState<Record<string, string>>({});
  return (
    <ProductCard title="Decisions" className={className}>
      <ul className="space-y-2">
        {rows.map((decision, index) => {
          const id = itemId(decision, index);
          return (
            <li key={id} className="rounded-xl border px-3 py-2 text-sm">
              <p className="font-medium">{itemTitle(decision)}</p>
              {done[id] ? (
                <p className="mt-1 text-xs text-slate-500">{done[id]}</p>
              ) : (
                <div className="mt-2 flex gap-2">
                  <Button size="sm" onClick={() => { setDone((current) => ({ ...current, [id]: 'Approved' })); if (typeof onDecide === 'function') onDecide(decision, 'approve'); }}>Approve</Button>
                  <Button size="sm" variant="secondary" onClick={() => { setDone((current) => ({ ...current, [id]: 'Held' })); if (typeof onDecide === 'function') onDecide(decision, 'hold'); }}>Hold</Button>
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </ProductCard>
  );
}

export default DecisionInbox;
