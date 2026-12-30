import React, { useState } from 'react';
import { cn } from '../../lib/cn';
import { usePrefersReducedMotion } from '../../lib/motion';
import { asRecords, num, text } from './chart-data';

export type CompactBreakdownProps = {
  items?: unknown[];
  title?: string;
  periods?: unknown[];
  period?: string;
  defaultPeriod?: string;
  onPeriodChange?: ((...args: any[]) => void);
  delta?: number;
  format?: ((...args: any[]) => void);
  totalLabel?: string;
  footer?: unknown;
  className?: string;
  children?: React.ReactNode;
};

export function CompactBreakdown({ items, title = 'Breakdown', periods, period, defaultPeriod, onPeriodChange, delta, format, totalLabel = 'Total', footer, className, children }: CompactBreakdownProps) {
  const options = asRecords(periods).map((item) => ({ id: text(item.id, text(item.label)), label: text(item.label, text(item.id, 'Period')) }));
  const [inner, setInner] = useState(defaultPeriod ?? options[0]?.id ?? '');
  const current = period ?? inner;
  const rows = asRecords(items).map((item) => ({ name: text(item.name, text(item.label, 'Item')), value: num(item.value, num(item.share)) })).sort((a, b) => b.value - a.value);
  const total = rows.reduce((sum, row) => sum + row.value, 0);
  const max = Math.max(1, ...rows.map((row) => row.value));
  const shown = (value: number) => (typeof format === 'function' ? String(format(value as never) ?? value) : value.toLocaleString());
  const pick = (id: string) => {
    if (period === undefined) setInner(id);
    onPeriodChange?.(id);
  };
  const reduced = usePrefersReducedMotion();
  const [hot, setHot] = useState<string | null>(null);
  const shownTotal = hot ? rows.find((row) => row.name === hot)?.value ?? total : total;
  return (
    <section aria-label={title} data-motion={reduced ? 'still' : 'glide'} className={cn('max-w-[360px] rounded-xl border bg-white p-4 dark:border-slate-700 dark:bg-slate-900', className)}>
      <div className="flex items-baseline justify-between gap-2">
        <h3 className="text-sm font-semibold">{title}</h3>
        {options.length ? (
          <div role="radiogroup" aria-label="Period" className="flex gap-1">
            {options.map((item, index) => (
              <button
                key={item.id}
                type="button"
                role="radio"
                aria-checked={current === item.id}
                tabIndex={current === item.id || (!current && index === 0) ? 0 : -1}
                className={cn('rounded-md px-2 py-0.5 text-xs', current === item.id && 'bg-slate-900 text-white')}
                onClick={() => pick(item.id)}
                onKeyDown={(event) => {
                  if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft' && event.key !== 'Home' && event.key !== 'End') return;
                  event.preventDefault();
                  const next = event.key === 'Home' ? 0 : event.key === 'End' ? options.length - 1 : event.key === 'ArrowRight' ? (index + 1) % options.length : (index - 1 + options.length) % options.length;
                  pick(options[next].id);
                }}
              >
                {item.label}
              </button>
            ))}
          </div>
        ) : null}
      </div>
      <p className="mt-1 text-sm tabular-nums" aria-hidden>{shown(shownTotal)} <span className="text-xs text-slate-500">{hot ?? totalLabel}</span></p>
      <p className="sr-only">{title}: {shown(total)}{delta !== undefined ? `, ${delta > 0 ? 'up' : 'down'} ${Math.abs(delta)}% against the previous period` : ''}</p>
      {delta !== undefined ? <p className={cn('text-xs', delta >= 0 ? 'text-emerald-700' : 'text-rose-700')}>{delta >= 0 ? 'Up' : 'Down'} {Math.abs(delta)}%</p> : null}
      {rows.length ? (
        <ul className="mt-3 space-y-2">
          {rows.map((row, rowIndex) => (
            <li key={row.name} className={cn(!reduced && 'rank-slide')} style={!reduced ? { animationDelay: `${rowIndex * 40}ms` } : undefined} data-rank={reduced ? 'still' : 'in'}>
              <button type="button" className={cn('flex w-full justify-between text-sm', hot && hot !== row.name && 'opacity-40')} onFocus={() => setHot(row.name)} onBlur={() => setHot(null)} onMouseEnter={() => setHot(row.name)} onMouseLeave={() => setHot(null)}>
                <span>{row.name}</span>
                <span className="text-slate-500">{shown(row.value)}{typeof format === 'function' ? '' : ` · ${total ? Math.round((row.value / total) * 100) : 0}%`}</span>
              </button>
              <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-700" aria-hidden>
                <span className={cn('block h-full rounded-full bg-sky-500', !reduced && 'transition-[width] duration-300')} style={{ width: `${(row.value / max) * 100}%` }} />
              </div>
            </li>
          ))}
        </ul>
      ) : <p className="mt-3 text-sm text-slate-500">Nothing to split yet.</p>}
      {footer === null ? null : <p className="mt-3 text-xs text-slate-500">{typeof footer === 'string' ? footer : rows[0] ? `Largest: ${rows[0].name}` : null}</p>}
      {typeof children === 'string' || children ? <div className="mt-3">{children}</div> : null}
    </section>
  );
}

export default CompactBreakdown;
