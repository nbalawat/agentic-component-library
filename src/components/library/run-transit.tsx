import React from 'react';
import { cn } from '../../lib/cn';
import { usePrefersReducedMotion } from '../../lib/motion';
import { text } from './chart-data';

export type RunTransitProps = {
  from?: unknown;
  to?: unknown;
  progress?: number;
  eta?: number;
  took?: number;
  status?: string;
  agent?: unknown;
  title?: string;
  icon?: React.ReactNode;
  actionLabel?: ((...args: any[]) => void);
  onAction?: () => void;
  className?: string;
  children?: React.ReactNode;
};

function place(value: unknown, fallback: string) {
  if (typeof value === 'string' && value) return { name: value, detail: '' };
  if (value && typeof value === 'object') {
    const record = value as { name?: string; code?: string; label?: string };
    return { name: text(record.code, text(record.name, fallback)), detail: text(record.label) };
  }
  return { name: fallback, detail: '' };
}

export function RunTransit({ from, to, progress = 0, eta, took, status = 'running', agent, title = 'Run Transit', onAction, className, children }: RunTransitProps) {
  const ratio = Math.min(1, Math.max(0, progress));
  const origin = place(from, 'Queued');
  const dest = place(to, 'Done');
  const who = agent && typeof agent === 'object' ? text((agent as { name?: string }).name, 'Agent') : 'Agent';
  const left = status === 'done' && took ? `Took ${Math.round(took / 1000)}s` : eta ? `ETA ${Math.round(eta / 1000)}s` : status;
  const reduced = usePrefersReducedMotion();
  const working = status === 'running';
  return (
    <section aria-label={title} data-motion={reduced ? 'still' : 'glide'} className={cn('@container rounded-xl border bg-white p-4 @max-[360px]:p-3 dark:border-slate-700 dark:bg-slate-900', className)}>
      <div className="flex items-start justify-between gap-2">
        <h3 className="text-sm font-semibold dark:text-slate-100">{title}</h3>
        {onAction ? <button type="button" className="text-xs" onClick={onAction}>Open</button> : null}
      </div>
      <div className="mt-2 flex items-center justify-between gap-2 text-sm">
        <span className="min-w-0 truncate" title={origin.name}>{origin.name}{origin.detail ? <span className="block text-xs text-slate-500 dark:text-slate-300">{origin.detail}</span> : null}</span>
        <span className={cn('capitalize text-slate-500 dark:text-slate-300', !reduced && 'card-rise')} data-pill={status}>{left}</span>
        <span className="min-w-0 truncate text-right" title={dest.name}>{dest.name}{dest.detail ? <span className="block text-xs text-slate-500 dark:text-slate-300">{dest.detail}</span> : null}</span>
      </div>
      <div
        className="relative mt-3 h-2 rounded-full bg-slate-100 dark:bg-slate-700"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(ratio * 100)}
        aria-label={`${who} carrying ${title} from ${origin.name} to ${dest.name}, ${Math.round(ratio * 100)}%${eta ? `, ${Math.round(eta / 1000)}s left` : ''}`}
      >
        <span className={cn('absolute inset-y-0 left-0 overflow-hidden rounded-full', status === 'failed' ? 'bg-rose-500' : 'bg-sky-500', !reduced && 'transition-[width] duration-500')} style={{ width: `${ratio * 100}%` }}>
          {working && !reduced ? <span className="sheen-sweep absolute inset-y-0 w-8 bg-white/40" /> : null}
        </span>
        <span className={cn('absolute -top-1.5 grid h-5 w-5 place-items-center rounded-sm bg-sky-600', !reduced && 'transition-[left] duration-500')} style={{ left: `calc(${ratio * 100}% - 10px)` }} aria-hidden data-mark={working && !reduced ? 'twinkle' : 'still'}>
          <span className={cn('grid h-3 w-3 grid-cols-3 gap-px', working && !reduced && 'pixel-twinkle')}>
            {Array.from({ length: 9 }, (_, index) => (
              <span key={index} className="rounded-[1px] bg-white" style={{ opacity: index % 2 === 0 ? 1 : 0.55 }} />
            ))}
          </span>
        </span>
      </div>
      {children}
    </section>
  );
}

export default RunTransit;
