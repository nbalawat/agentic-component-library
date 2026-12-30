import React, { useState } from 'react';
import { cn } from '../../lib/cn';
import { usePrefersReducedMotion } from '../../lib/motion';
import { asRecords, num, text } from './chart-data';

export type TokenBudgetProps = {
  runs?: unknown[];
  limit?: number;
  models?: unknown[];
  title?: string;
  icon?: React.ReactNode;
  actionLabel?: ((...args: any[]) => void);
  onAction?: () => void;
  formatTokens?: ((...args: any[]) => void);
  className?: string;
  children?: React.ReactNode;
};

export function TokenBudget({ runs, limit = 0, models, title = 'Token Budget', formatTokens, onAction, className, children }: TokenBudgetProps) {
  const palette = asRecords(models).map((model, index) => ({ id: text(model.id, text(model.name, String(index))), name: text(model.name, `Model ${index + 1}`), color: text(model.color, ['#16a34a', '#0891b2', '#7c3aed', '#d97706', '#2563eb'][index % 5]) }));
  const list = asRecords(runs).map((run, index) => ({
    id: text(run.id, String(index)),
    name: text(run.label, text(run.name, `Run ${index + 1}`)),
    value: num(run.tokens, num(run.value)),
    model: text(run.model),
  }));
  const total = list.reduce((sum, run) => sum + run.value, 0);
  const avg = list.length ? Math.round(total / list.length) : 0;
  const max = Math.max(limit || 1, ...list.map((run) => run.value), 1);
  const over = list.filter((run) => limit && run.value > limit).length;
  const shown = (value: number) => (typeof formatTokens === 'function' ? String(formatTokens(value as never) ?? value) : value.toLocaleString());
  const [index, setIndex] = useState<number | null>(null);
  const reduced = usePrefersReducedMotion();
  const current = index === null ? null : list[index];
  return (
    <section aria-label={title} data-motion={reduced ? 'still' : 'grow'} className={cn('@container rounded-xl border bg-white p-4 dark:border-slate-700 dark:bg-slate-900', className)}>
      <div className="flex items-start justify-between gap-2">
        <h3 className="text-sm font-semibold dark:text-slate-100">{title}</h3>
        {onAction ? <button type="button" className="text-xs" onClick={onAction}>Open</button> : null}
      </div>
      <p className="mt-1 text-2xl font-semibold tabular-nums">{shown(avg)}</p>
      <p className="text-xs text-slate-500 dark:text-slate-300">avg / run · <span className="@max-[420px]:sr-only">limit {shown(limit)}</span>{over ? ` · ${over} over budget` : ''}</p>
      <div
        tabIndex={0}
        role="group"
        aria-label={current ? `${current.name}, ${current.model || 'run'}, ${shown(current.value)} tokens${limit && current.value > limit ? `, ${shown(current.value - limit)} over the limit` : ''}` : `${list.length} runs, average ${shown(avg)} tokens`}
        className="relative mt-3 flex h-24 items-end gap-1 outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
        onKeyDown={(event) => {
          if (!list.length) return;
          if (event.key === 'ArrowRight' || event.key === 'ArrowLeft' || event.key === 'Home' || event.key === 'End') {
            event.preventDefault();
            const at = index ?? list.length - 1;
            setIndex(event.key === 'Home' ? 0 : event.key === 'End' ? list.length - 1 : event.key === 'ArrowRight' ? Math.min(list.length - 1, at + 1) : Math.max(0, at - 1));
          }
          if (event.key === 'Escape') setIndex(null);
        }}
      >
        {limit ? <span className="pointer-events-none absolute inset-x-0 border-t border-dashed border-rose-400" style={{ bottom: `${(limit / max) * 100}%` }} /> : null}
        {list.map((run, runIndex) => {
          const color = palette.find((model) => model.id === run.model || model.name === run.model)?.color ?? '#0284c7';
          const overRun = Boolean(limit && run.value > limit);
          return (
            <span key={run.id} title={`${run.name} ${run.value}`} className={cn('relative w-full max-w-6 flex-1 rounded-t', runIndex === 0 && 'opacity-40', index !== null && index !== runIndex && 'opacity-40', !reduced && 'origin-bottom transition-[height] duration-500')} style={{ height: `${Math.max(12, (run.value / max) * 100)}%`, background: color }}>
              {overRun ? <span className="absolute inset-x-0 top-0 rounded-t bg-rose-500" style={{ height: `${((run.value - limit) / run.value) * 100}%` }} /> : null}
            </span>
          );
        })}
      </div>
      {palette.length ? (
        <ul className="mt-2 flex flex-wrap gap-2 text-xs text-slate-500 dark:text-slate-300">
          {palette.map((model) => <li key={model.id} className="flex items-center gap-1"><span className="h-2 w-2 rounded-full" style={{ background: model.color }} />{model.name}</li>)}
        </ul>
      ) : null}
      {children}
    </section>
  );
}

export default TokenBudget;
