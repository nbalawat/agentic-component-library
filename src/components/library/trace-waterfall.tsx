import React, { useMemo, useState } from 'react';
import { cn } from '../../lib/cn';
import { asRecords, num, text } from './chart-data';

export type TraceWaterfallProps = {
  root?: unknown;
  kind?: string;
  status?: string;
  start?: number;
  detail?: string;
  icon?: React.ReactNode;
  cost?: number;
  input?: string;
  now?: number;
  startedAt?: number;
  collapsed?: unknown[];
  onCollapsedChange?: ((...args: any[]) => void);
  openId?: unknown;
  onOpenChange?: unknown;
  markSlowest?: boolean;
  minRange?: number;
  formatCost?: ((...args: any[]) => void);
  title?: string;
  className?: string;
  children?: React.ReactNode;
};

type Span = { id: string; name: string; kind: string; start: number; end?: number; status: string; cost?: number; detail?: string; children?: Span[] };

function toSpan(value: unknown, fallback: string): Span {
  const record = value && typeof value === 'object' ? (value as Record<string, unknown>) : {};
  return {
    id: text(record.id, fallback),
    name: text(record.name, text(record.title, fallback)),
    kind: text(record.kind, 'agent'),
    start: num(record.start),
    end: typeof record.end === 'number' ? record.end : undefined,
    status: text(record.status, 'done'),
    cost: typeof record.cost === 'number' ? record.cost : undefined,
    detail: text(record.detail, text(record.model)) || undefined,
    children: Array.isArray(record.children) ? record.children.map((child, index) => toSpan(child, `${fallback}-${index}`)) : undefined,
  };
}

function flatten(span: Span, depth = 0, hidden = false): Array<Span & { depth: number; hidden: boolean }> {
  return [{ ...span, depth, hidden }, ...(span.children ?? []).flatMap((child) => flatten(child, depth + 1, hidden))];
}

export function TraceWaterfall({ root, now, startedAt = 0, title = 'Trace', markSlowest = true, formatCost, className, children }: TraceWaterfallProps) {
  const tree = toSpan(root ?? { id: 'root', name: title, children: asRecords(root) }, 'root');
  const [folded, setFolded] = useState<string[]>([]);
  const [focus, setFocus] = useState(0);
  const [open, setOpen] = useState<string | null>(null);
  const rows = useMemo(() => {
    const all = flatten(tree);
    const hide = new Set(folded);
    return all.filter((row) => {
      if (row.id === tree.id) return true;
      return !all.some((parent) => hide.has(parent.id) && parent.children?.some((child) => child.id === row.id || row.id.startsWith(`${child.id}-`)));
    });
  }, [tree, folded]);
  const clock = now ?? Date.now();
  const end = Math.max(clock, ...rows.map((row) => startedAt + (row.end ?? clock - startedAt)));
  const span = Math.max(1, end - startedAt);
  const slowest = markSlowest ? rows.reduce((best, row) => ((row.end ?? clock) - row.start > (best.end ?? clock) - best.start ? row : best), rows[0]) : null;
  const live = rows.some((row) => row.status === 'running') ? 'Live' : rows.some((row) => row.status === 'failed') ? 'Failed' : 'Done';
  const costText = (value?: number) => (value === undefined ? '' : typeof formatCost === 'function' ? String(formatCost(value as never) ?? value) : `$${value.toFixed(2)}`);
  const current = rows[Math.min(focus, Math.max(0, rows.length - 1))];
  return (
    <section aria-label={title} className={cn('rounded-xl border bg-white p-4 dark:border-slate-700 dark:bg-slate-900', className)}>
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-sm font-semibold">{title}</h3>
        <span aria-live="polite" className="text-xs text-slate-500">{live}</span>
      </div>
      <div
        role="tree"
        aria-label={title}
        tabIndex={0}
        className="mt-3 space-y-2 outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
        onKeyDown={(event) => {
          if (event.key === 'ArrowDown') { event.preventDefault(); setFocus((value) => Math.min(rows.length - 1, value + 1)); }
          if (event.key === 'ArrowUp') { event.preventDefault(); setFocus((value) => Math.max(0, value - 1)); }
          if (event.key === 'Home') { event.preventDefault(); setFocus(0); }
          if (event.key === 'End') { event.preventDefault(); setFocus(rows.length - 1); }
          if ((event.key === 'Enter' || event.key === ' ') && current) { event.preventDefault(); setOpen(open === current.id ? null : current.id); }
          if (event.key === 'Escape') setOpen(null);
          if (event.key === 'ArrowRight' && current?.children?.length) setFolded((value) => value.filter((id) => id !== current.id));
          if (event.key === 'ArrowLeft' && current?.children?.length) setFolded((value) => (value.includes(current.id) ? value : [...value, current.id]));
        }}
      >
        {rows.map((item, index) => {
          const left = (item.start / span) * 100;
          const width = ((((item.end !== undefined ? startedAt + item.end : clock) - (startedAt + item.start)) / span) * 100);
          const duration = (item.end !== undefined ? item.end : clock - startedAt) - item.start;
          return (
            <div
              key={item.id}
              role="treeitem"
              aria-level={item.depth + 1}
              aria-expanded={item.children?.length ? !folded.includes(item.id) : undefined}
              aria-label={`${item.name}, ${item.kind}, ${item.status}, ${Math.max(0, Math.round(duration))} ms${item.cost !== undefined ? `, ${costText(item.cost)}` : ''}`}
              className={cn('grid grid-cols-[140px_1fr] items-center gap-2 text-xs max-[560px]:grid-cols-1', index === focus && 'rounded bg-slate-50')}
              style={{ paddingLeft: item.depth * 8 }}
            >
              <span className="truncate">{item.name}{item.detail ? <span className="ml-1 text-slate-400 max-[360px]:hidden">{item.detail}</span> : null}</span>
              <span className="relative h-2 rounded-full bg-slate-100" aria-hidden>
                <span
                  className={cn('absolute top-0 h-2 rounded-full', item.status === 'failed' || item.status === 'error' ? 'bg-rose-400' : item.status === 'running' ? 'bg-sky-400' : item.kind === 'llm' ? 'bg-violet-400' : item.kind === 'tool' ? 'bg-teal-400' : 'bg-slate-400')}
                  style={{ left: `${Math.max(0, left)}%`, width: `${Math.max(4, width)}%` }}
                />
              </span>
              {slowest?.id === item.id ? <span className="text-[10px] text-amber-700">Slowest</span> : null}
            </div>
          );
        })}
      </div>
      {open && current ? (
        <div role="dialog" aria-label={current.name} className="mt-3 rounded-lg border p-3 text-sm">
          <p>{current.name} · {current.status}</p>
          <button type="button" className="mt-2 text-xs" onClick={() => setOpen(null)}>Close</button>
        </div>
      ) : null}
      {children}
    </section>
  );
}

export default TraceWaterfall;
