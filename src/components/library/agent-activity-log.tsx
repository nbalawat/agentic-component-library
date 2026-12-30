import React from 'react';
import { asItems, itemId, itemTitle } from './product';
import { ProductCard } from './product-card';

export type AgentActivityLogProps = {
  entries?: unknown[];
  kind?: string;
  chip?: unknown;
  thread?: string;
  merges?: unknown[];
  status?: string;
  agents?: unknown[];
  onAnswer?: unknown;
  task?: string;
  formatTime?: ((...args: any[]) => void);
  title?: string;
  empty?: string;
  className?: string;
  children?: React.ReactNode;
};

export function AgentActivityLog({ entries, title = 'Activity', empty = 'Nothing logged yet', className }: AgentActivityLogProps) {
  const rows = asItems(entries);
  return (
    <ProductCard title={title} className={className}>
      {rows.length ? (
        <ol className="space-y-2 text-sm">
          {rows.map((entry, index) => (
            <li key={itemId(entry, index)} className="flex gap-3 rounded-lg border px-3 py-2">
              <span className="w-16 shrink-0 text-xs text-slate-500">{String(entry.at ?? entry.time ?? 'Now')}</span>
              <span>{itemTitle(entry)}</span>
            </li>
          ))}
        </ol>
      ) : (
        <p className="text-sm text-slate-500">{empty}</p>
      )}
    </ProductCard>
  );
}

export default AgentActivityLog;
