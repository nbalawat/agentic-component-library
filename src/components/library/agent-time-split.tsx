import React, { useState } from 'react';
import { cn } from '../../lib/cn';
import { usePrefersReducedMotion } from '../../lib/motion';
import { asRecords, num, text } from './chart-data';

export type AgentTimeSplitProps = {
  slices?: unknown[];
  live?: boolean;
  ticks?: number;
  title?: string;
  icon?: React.ReactNode;
  actionLabel?: ((...args: any[]) => void);
  onAction?: () => void;
  formatDuration?: ((...args: any[]) => void);
  className?: string;
  children?: React.ReactNode;
};

const COLORS = ['bg-sky-500', 'bg-violet-500', 'bg-pink-400', 'bg-amber-400', 'bg-slate-300'];

export function AgentTimeSplit({ slices, title = 'Agent Time Split', live, ticks = 60, formatDuration, onAction, className, children }: AgentTimeSplitProps) {
  const list = asRecords(slices).map((slice) => ({
    id: text(slice.id, text(slice.label, text(slice.name))),
    name: text(slice.label, text(slice.name, 'Slice')),
    value: num(slice.ms, num(slice.value)),
  }));
  const total = list.reduce((sum, slice) => sum + slice.value, 0) || 1;
  const shares = (() => {
    const raw = list.map((slice) => (slice.value / total) * 100);
    const floors = raw.map((value) => Math.floor(value));
    let rest = 100 - floors.reduce((sum, value) => sum + value, 0);
    const order = raw.map((value, index) => ({ index, frac: value - Math.floor(value) })).sort((a, b) => b.frac - a.frac);
    const next = [...floors];
    for (const item of order) {
      if (rest <= 0) break;
      next[item.index] += 1;
      rest -= 1;
    }
    return next;
  })();
  const count = Math.min(160, Math.max(12, ticks));
  const shown = (value: number) => (typeof formatDuration === 'function' ? String(formatDuration(value as never) ?? value) : `${value}`);
  const [hot, setHot] = useState<string | null>(null);
  const reduced = usePrefersReducedMotion();
  const marks = list.flatMap((slice, index) => {
    const n = Math.max(slice.value ? 1 : 0, Math.round((slice.value / total) * count));
    return Array.from({ length: n }, (_, tick) => ({ key: `${slice.id}-${tick}`, color: COLORS[index % COLORS.length], id: slice.id }));
  }).slice(0, count);
  return (
    <section aria-label={title} data-motion={reduced ? 'still' : 'wave'} className={cn('@container rounded-xl border bg-white p-4 dark:border-slate-700 dark:bg-slate-900', className)}>
      <div className="flex items-baseline justify-between">
        <h3 className="text-sm font-semibold dark:text-slate-100">{title}</h3>
        <div className="flex items-center gap-2">
          {live ? <span className="text-xs text-sky-700">Live</span> : null}
          {onAction ? <button type="button" className="text-xs" onClick={onAction}>Open</button> : null}
        </div>
      </div>
      <p className="mt-1 text-2xl font-semibold tabular-nums">{shown(list.reduce((sum, slice) => sum + slice.value, 0))}<span className="ml-1 text-sm font-normal text-slate-500 dark:text-slate-300">hours this week</span></p>
      <div className="mt-3 flex h-8 items-end gap-px" aria-hidden>
        {marks.map((mark, index) => (
          <span key={mark.key} className={cn('w-full rounded-sm', mark.color, !reduced && 'tick-wave', hot && hot !== mark.id && 'opacity-30', live && mark.id === list[0]?.id && !reduced && 'animate-pulse')} style={{ height: '100%', animationDelay: reduced ? undefined : `${index * 12}ms` }} />
        ))}
      </div>
      <ul className="mt-3 space-y-1 text-sm @max-[420px]:grid @max-[420px]:grid-cols-1">
        {list.map((slice) => (
          <li key={slice.id}>
            <button
              type="button"
              aria-label={`${slice.name}, ${shown(slice.value)}, ${shares[list.indexOf(slice)]}%`}
              className={cn('flex w-full justify-between rounded px-1 @max-[420px]:flex-col', hot === slice.id && 'bg-slate-50')}
              onFocus={() => setHot(slice.id)}
              onBlur={() => setHot(null)}
              onMouseEnter={() => setHot(slice.id)}
              onMouseLeave={() => setHot(null)}
            >
              <span>{slice.name}</span>
              <span className="text-slate-500 dark:text-slate-300">{shown(slice.value)} · {shares[list.indexOf(slice)]}%</span>
            </button>
          </li>
        ))}
      </ul>
      {children}
    </section>
  );
}

export default AgentTimeSplit;
