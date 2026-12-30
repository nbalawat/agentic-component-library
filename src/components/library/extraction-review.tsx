import React, { useState } from 'react';
import { Badge, statusTone } from '../../ui/badge';
import { statusLabel } from '../../lib/format';
import { asItems, itemId, itemStatus, itemTitle } from './product';
import { ProductCard } from './product-card';

export type ExtractionReviewProps = {
  docs?: unknown[];
  docsfieldsfrom?: unknown;
  model?: unknown;
  cases?: unknown[];
  reasons?: unknown[];
  onSaveCase?: ((...args: any[]) => void);
  initialDoc?: string;
  initialField?: string;
  className?: string;
  children?: React.ReactNode;
};

export function ExtractionReview({ docs, className }: ExtractionReviewProps) {
  const rows = asItems(docs);
  const [open, setOpen] = useState(rows[0] ? itemId(rows[0], 0) : '');
  const current = rows.find((row, index) => itemId(row, index) === open) ?? rows[0];
  return (
    <ProductCard title="Step inspector" className={className}>
      <div className="grid gap-3 md:grid-cols-[180px_1fr]">
        <ul className="space-y-1">
          {rows.map((doc, index) => {
            const id = itemId(doc, index);
            return (
              <li key={id}>
                <button type="button" className="w-full rounded-md px-2 py-1 text-left text-sm hover:bg-slate-50" aria-current={id === open ? 'true' : undefined} onClick={() => setOpen(id)}>
                  {itemTitle(doc)}
                </button>
              </li>
            );
          })}
        </ul>
        {current ? (
          <div className="rounded-xl border p-3 text-sm">
            <div className="flex items-center justify-between gap-2">
              <strong>{itemTitle(current)}</strong>
              {itemStatus(current) ? <Badge tone={statusTone(itemStatus(current)!)}>{statusLabel(itemStatus(current)!)}</Badge> : null}
            </div>
            <p className="mt-2 text-slate-500">{String(current.detail ?? current.reason ?? 'The extractor skipped this row. Review the source and retry.')}</p>
          </div>
        ) : (
          <p className="text-sm text-slate-500">No step selected</p>
        )}
      </div>
    </ProductCard>
  );
}

export default ExtractionReview;
