import React, { useState } from 'react';
import { cn } from '../../lib/cn';
import { useContainerWidth } from '../../lib/container';
import { usePrefersReducedMotion } from '../../lib/motion';
import { asRecords, num, text } from './chart-data';

export type ContextWindowProps = {
  parts?: unknown[];
  limit?: number;
  title?: string;
  model?: string;
  modelIcon?: React.ReactNode;
  onRemoveItem?: ((...args: any[]) => void);
  onCompact?: ((...args: any[]) => void);
  action?: { label: string; onClick: () => void } | ((...args: any[]) => void);
  warnAt?: number;
  cells?: number;
  columns?: number;
  className?: string;
  children?: React.ReactNode;
};

export function ContextWindow({ parts, limit = 1, title = 'Shared context', model, cells = 48, onCompact, onRemoveItem, warnAt = 0.8, className, children }: ContextWindowProps) {
  const reduced = usePrefersReducedMotion();
  const { ref, width } = useContainerWidth<HTMLElement>();
  const tight = width > 0 && width < 310;
  const columns = tight ? 8 : 12;
  const [rows, setRows] = useState(() => asRecords(parts).map((part) => ({
    id: text(part.id, text(part.name, 'Part')),
    name: text(part.label, text(part.name, 'Part')),
    tokens: num(part.tokens, num(part.value)),
    items: asRecords(part.items).map((item, index) => ({ id: text(item.id, String(index)), name: text(item.name, text(item.label, `Item ${index + 1}`)), tokens: num(item.tokens) })),
  })));
  const [open, setOpen] = useState<string | null>(null);
  const [compacting, setCompacting] = useState(false);
  const used = rows.reduce((sum, row) => sum + row.tokens, 0);
  const filled = Math.round((used / Math.max(1, limit)) * cells);
  const share = used / Math.max(1, limit);
  const [hot, setHot] = useState<string | null>(null);
  const hotRange = (() => {
    if (!hot) return null;
    let cursor = 0;
    for (const row of rows) {
      const next = cursor + Math.round((row.tokens / Math.max(1, limit)) * cells);
      if (row.name === hot) return { start: cursor, end: next };
      cursor = next;
    }
    return null;
  })();
  const [compacted, setCompacted] = useState(false);
  const [live, setLive] = useState(`${used.toLocaleString()} of ${limit.toLocaleString()} tokens used`);
  return (
    <section ref={ref} aria-label={title} data-motion={reduced ? 'still' : 'sweep'} className={cn('max-w-[360px] rounded-xl border bg-white p-4 dark:border-slate-700 dark:bg-slate-900', className)}>
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-sm font-semibold dark:text-slate-100">{title}</h3>
        {model ? <span className="text-xs text-slate-500">{tight ? model.slice(0, 8) : model}</span> : null}
      </div>
      <p className="mt-1 text-sm dark:text-slate-100" aria-hidden>{hot ? `${hot}: ${rows.find((row) => row.name === hot)?.tokens.toLocaleString() ?? used.toLocaleString()}` : `${used.toLocaleString()} / ${limit.toLocaleString()} tokens · ${Math.round(share * 100)}%`}</p>
      <p className="sr-only">{used.toLocaleString()} of {limit.toLocaleString()} tokens used, {Math.round(share * 100)} percent</p>
      <div className={cn('mt-2 grid gap-1', tight ? 'grid-cols-8' : 'grid-cols-12')} aria-hidden data-cells={columns}>
        {Array.from({ length: cells }, (_, index) => (
          <span key={index} className={cn('h-2 rounded-sm', index < filled ? (share >= warnAt ? 'bg-amber-500' : 'bg-sky-500') : 'bg-slate-100 dark:bg-slate-700', hotRange && (index < hotRange.start || index >= hotRange.end) && 'opacity-30', compacting && !reduced && 'animate-pulse', !reduced && 'cell-sweep')} style={!reduced ? { animationDelay: `${index * 12}ms` } : undefined} data-sweep={reduced ? 'still' : 'in'} />
        ))}
      </div>
      <ul className="mt-3 space-y-1 text-sm">
        {rows.map((row) => (
          <li key={row.id}>
            <button type="button" aria-expanded={row.items.length ? open === row.id : undefined} className={cn('flex w-full justify-between rounded px-1', hot === row.name && 'bg-sky-50')} onMouseEnter={() => setHot(row.name)} onMouseLeave={() => setHot(null)} onFocus={() => setHot(row.name)} onBlur={() => setHot(null)} onClick={() => row.items.length && setOpen(open === row.id ? null : row.id)}>
              <span>{row.name}</span>
              <span className="text-slate-500">{row.tokens.toLocaleString()}</span>
            </button>
            {row.items.length ? (
              <ul hidden={open !== row.id} {...(open !== row.id ? { inert: '' } : {})} className="mt-1 space-y-1 pl-3 text-xs">
                {row.items.map((item) => (
                  <li key={item.id} className="flex items-center justify-between gap-2">
                    <span>{item.name}</span>
                    <button type="button" aria-label={`Remove ${item.name}`} onClick={() => {
                      setRows((current) => current.map((part) => part.id === row.id ? { ...part, items: part.items.filter((entry) => entry.id !== item.id), tokens: Math.max(0, part.tokens - item.tokens) } : part));
                      onRemoveItem?.(item.id);
                    }}>Remove</button>
                  </li>
                ))}
              </ul>
            ) : null}
          </li>
        ))}
      </ul>
      <div className="mt-2 flex items-center justify-between gap-2">
        <p className="text-xs text-slate-500">{Math.max(0, limit - used).toLocaleString()} free</p>
        <button
          type="button"
          className="rounded-md border px-2 py-1 text-xs"
          aria-label={compacting ? 'Compacting' : compacted ? 'Compacted' : 'Compact'}
          onClick={() => {
            const conversation = rows.find((row) => /conversation/i.test(row.name)) ?? rows[0];
            if (!conversation) return;
            const next = Math.round(conversation.tokens * 0.4);
            const finish = () => {
              setRows((current) => current.map((row) => (row.id === conversation.id ? { ...row, tokens: next } : row)));
              setCompacted(true);
              setCompacting(false);
              onCompact?.(conversation.id);
              setLive(`Compacted ${conversation.name}. ${Math.max(0, limit - (used - conversation.tokens + next)).toLocaleString()} free`);
            };
            if (reduced) finish();
            else {
              setCompacting(true);
              setLive(`Compacting ${conversation.name}`);
              window.setTimeout(finish, 420);
            }
          }}
        >
          {compacting ? 'Compacting…' : compacted ? 'Compacted' : tight ? '▣' : 'Compact'}
        </button>
      </div>
      <p className="sr-only" aria-live="polite">{live}</p>
      {children}
    </section>
  );
}

export default ContextWindow;
