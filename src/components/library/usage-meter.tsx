import React from 'react';
import { cn } from '../../lib/cn';
import { asItems, itemTitle } from './product';

export type UsageMeterProps = {
  total?: number;
  used?: unknown[];
  limits?: unknown;
  periods?: unknown[];
  period?: string;
  defaultPeriod?: string;
  onPeriodChange?: ((...args: any[]) => void);
  resetAt?: unknown;
  daily?: unknown;
  onUpgrade?: unknown;
  title?: string;
  plan?: string;
  unit?: string;
  warnAt?: number;
  upgradeLabel?: string;
  topUpLabel?: string;
  className?: string;
  children?: React.ReactNode;
};

export function UsageMeter({ title = 'Usage', used, total = 40, className }: UsageMeterProps) {
  const rows = asItems(used);
  const spent = rows.reduce((sum, row) => sum + (Number(row.value) || 0), 0);
  const pct = Math.min(100, Math.round((spent / Math.max(total, 1)) * 100));
  return (
    <section className={cn('rounded-2xl border bg-white p-4 dark:border-slate-700 dark:bg-slate-900', className)}>
      <h2 className="text-sm font-semibold">{title}</h2>
      <p className="mt-1 text-sm text-slate-500">{spent} of {total} used</p>
      <div className="mt-3 h-2 rounded-full bg-slate-100" role="meter" aria-label={title} aria-valuemin={0} aria-valuemax={total} aria-valuenow={spent}>
        <div className="h-2 rounded-full bg-accent" style={{ width: `${pct}%` }} />
      </div>
      <ul className="mt-3 space-y-1 text-sm">
        {rows.map((row, index) => (
          <li key={String(row.id ?? index)} className="flex justify-between"><span>{itemTitle(row)}</span><span>{String(row.value ?? '')}</span></li>
        ))}
      </ul>
    </section>
  );
}

export default UsageMeter;
