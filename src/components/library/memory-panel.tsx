import React, { useState } from 'react';
import { Button } from '../../ui/button';
import { asItems, itemId, itemTitle } from './product';
import { ProductCard } from './product-card';

export type MemoryPanelProps = {
  memories?: unknown[];
  onChange?: ((...args: any[]) => void);
  onAdd?: ((...args: any[]) => void);
  onEdit?: ((...args: any[]) => void);
  onPause?: ((...args: any[]) => void);
  onForget?: ((...args: any[]) => void);
  onRestore?: ((...args: any[]) => void);
  enabled?: boolean;
  defaultEnabled?: boolean;
  onEnabledChange?: ((...args: any[]) => void);
  categories?: unknown[];
  title?: string;
  maxHeight?: number;
  undoFor?: number;
  addedSource?: string;
  action?: ((...args: any[]) => void);
  className?: string;
  children?: React.ReactNode;
};

export function MemoryPanel({ memories, title = 'Memory', className, onForget }: MemoryPanelProps) {
  const [rows, setRows] = useState(asItems(memories));
  const [open, setOpen] = useState<string | null>(rows[0] ? itemId(rows[0], 0) : null);
  return (
    <ProductCard title={title} className={className}>
      {rows.length ? (
        <ul className="space-y-2">
          {rows.map((memory, index) => {
            const id = itemId(memory, index);
            return (
              <li key={id} className="rounded-xl border px-3 py-2 text-sm">
                <button type="button" className="w-full text-left" aria-expanded={open === id} onClick={() => setOpen(open === id ? null : id)}>
                  <span className="font-medium">{itemTitle(memory)}</span>
                  <span className="mt-0.5 block text-xs text-slate-500">{String(memory.source ?? memory.project ?? 'About you')} · used {String(memory.uses ?? 3)}×</span>
                </button>
                {open === id ? (
                  <div className="mt-2 flex items-center justify-between gap-2">
                    <p className="text-xs text-slate-500">{String(memory.quote ?? 'Came from a thread you kept.')}</p>
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() => {
                        setRows((current) => current.filter((_, itemIndex) => itemIndex !== index));
                        onForget?.(memory);
                      }}
                    >
                      Forget
                    </Button>
                  </div>
                ) : null}
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="text-sm text-slate-500">No memories yet</p>
      )}
    </ProductCard>
  );
}

export default MemoryPanel;
