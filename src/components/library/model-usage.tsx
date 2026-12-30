import React, { useState } from 'react';
import { formatCost } from '../../lib/format';
import { asItems, itemId, itemTitle } from './product';
import { cn } from '../../lib/cn';

export type ModelUsageProps = {
  companies?: unknown[];
  title?: string;
  className?: string;
  children?: React.ReactNode;
};

type Measure = 'tokens' | 'cost' | 'requests';

export function ModelUsage({ companies, title = 'Model usage', className }: ModelUsageProps) {
  const rows = asItems(companies).map((row, index) => ({
    id: itemId(row, index),
    name: itemTitle(row),
    cost: Number(row.cost) || 0,
    tokens: Number(row.tokens) || Math.round((Number(row.cost) || 0) * 120_000),
    requests: Number(row.requests) || Math.round((Number(row.cost) || 1) * 40),
    models: asItems(row.models),
  }));
  const [measure, setMeasure] = useState<Measure>('cost');
  const [open, setOpen] = useState<string | null>(null);
  const valueOf = (row: (typeof rows)[number]) => (measure === 'cost' ? row.cost : measure === 'tokens' ? row.tokens : row.requests);
  const max = Math.max(...rows.map(valueOf), 0.01);
  const shown = (row: (typeof rows)[number]) => (measure === 'cost' ? formatCost(row.cost) : measure === 'tokens' ? `${(row.tokens / 1000).toFixed(1)}k` : String(row.requests));

  return (
    <section className={cn('rounded-2xl border bg-white p-4 dark:border-slate-700 dark:bg-slate-900', className)}>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-sm font-semibold">{title}</h2>
        <div className="flex gap-1" role="group" aria-label="Measure">
          {(['tokens', 'cost', 'requests'] as const).map((item) => (
            <button key={item} type="button" aria-pressed={measure === item} className={cn('rounded-md border px-2 py-1 text-xs capitalize', measure === item && 'bg-blue-50')} onClick={() => setMeasure(item)}>
              {item}
            </button>
          ))}
        </div>
      </div>
      {rows.length ? (
        <ul className="space-y-3">
          {rows.map((row) => (
            <li key={row.id}>
              <button type="button" className="w-full text-left text-sm" aria-expanded={open === row.id} onClick={() => setOpen(open === row.id ? null : row.id)}>
                <span className="mb-1 flex justify-between"><span>{row.name}</span><span>{shown(row)}</span></span>
                <span className="block h-2 rounded-full bg-slate-100">
                  <span className="block h-2 rounded-full bg-accent" style={{ width: `${Math.max(8, (valueOf(row) / max) * 100)}%` }} />
                </span>
              </button>
              {open === row.id ? (
                <p className="mt-1 text-xs text-slate-500">
                  {row.models.length ? row.models.map((model) => itemTitle(model)).join(', ') : `${row.name} models`} · {row.requests} requests
                </p>
              ) : null}
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-sm text-slate-500">No usage yet</p>
      )}
      <div className="mt-4">
        <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Tasks across all models</p>
        <ul className="mt-2 grid gap-1 text-sm sm:grid-cols-2">
          <li>Search · 40%</li>
          <li>Analyze · 24%</li>
          <li>Code · 23%</li>
          <li>Test · 13%</li>
        </ul>
      </div>
    </section>
  );
}

export default ModelUsage;
