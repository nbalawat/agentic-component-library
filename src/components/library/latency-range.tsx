import React, { useState } from 'react';
import { cn } from '../../lib/cn';
import { usePrefersReducedMotion } from '../../lib/motion';
import { asRecords, num, text } from './chart-data';

export type LatencyRangeProps = {
  points?: unknown[];
  target?: number;
  title?: string;
  icon?: React.ReactNode;
  actionLabel?: ((...args: any[]) => void);
  onAction?: () => void;
  formatMs?: ((...args: any[]) => void);
  className?: string;
  children?: React.ReactNode;
};

export function LatencyRange({ points, target, title = 'Latency Range', formatMs, onAction, className, children }: LatencyRangeProps) {
  const list = asRecords(points).map((point, index) => {
    const value = num(point.value, num(point.p50, num(point.ms)));
    return { name: text(point.label, text(point.name, `Point ${index + 1}`)), p50: num(point.p50, value), p95: num(point.p95, Math.round(value * 1.25)), value, runs: num(point.runs) };
  });
  const latest = list[list.length - 1];
  const max = Math.max(1, target ?? 0, ...list.map((point) => point.p95));
  const shown = (value: number) => (typeof formatMs === 'function' ? String(formatMs(value as never) ?? value) : `${value} ms`);
  const [index, setIndex] = useState<number | null>(null);
  const reduced = usePrefersReducedMotion();
  const current = index === null ? latest : list[index];
  return (
    <section aria-label={title} data-motion={reduced ? 'still' : 'grow'} className={cn('@container rounded-xl border bg-white p-4 dark:border-slate-700 dark:bg-slate-900', className)}>
      <div className="flex items-start justify-between gap-2">
        <h3 className="text-sm font-semibold dark:text-slate-100">{title}</h3>
        {onAction ? <button type="button" className="text-xs" onClick={onAction}>Open</button> : null}
      </div>
      <p className="mt-1 text-2xl font-semibold tabular-nums">{current ? shown(current.value) : '—'}</p>
      <p className="text-xs text-slate-500 dark:text-slate-300">{list.length ? `${shown(Math.min(...list.map((point) => point.p50)))} – ${shown(Math.max(...list.map((point) => point.p95)))}` : 'No samples'}{target ? ` · target ${shown(target)}` : ''}{current && target && current.p95 > target ? ' · above the target' : ''}</p>
      <div
        tabIndex={0}
        role="group"
        aria-label={current ? `${current.name}, p50 ${shown(current.p50)}, p95 ${shown(current.p95)}${current.runs ? `, ${current.runs} runs` : ''}${target && current.p95 > target ? ', above the target' : ''}` : 'No latency samples'}
        className="relative mt-3 flex h-24 items-end gap-1 outline-none focus-visible:ring-2 focus-visible:ring-sky-500 @max-[400px]:gap-0.5"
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
        {target ? <span className="pointer-events-none absolute inset-x-0 border-t border-dashed border-rose-400" style={{ bottom: `${(target / max) * 100}%` }} /> : null}
        {list.map((point, pointIndex) => (
          <span key={point.name} className={cn('relative flex h-full w-full max-w-6 flex-1 items-end justify-center', pointIndex === 0 && 'opacity-40', index !== null && index !== pointIndex && 'opacity-40')}>
            <span
              className={cn('absolute w-1.5 rounded-full', target && point.p95 > target ? 'bg-rose-400' : 'bg-indigo-400', !reduced && 'origin-center transition-[height,bottom] duration-500')}
              style={{ bottom: `${(point.p50 / max) * 100}%`, height: `${Math.max(8, ((point.p95 - point.p50) / max) * 100)}%` }}
              data-bar="range"
            />
          </span>
        ))}
      </div>
      {children}
    </section>
  );
}

export default LatencyRange;
