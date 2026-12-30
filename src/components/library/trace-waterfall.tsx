import React, { useEffect, useMemo, useRef, useState } from 'react';
import { cn } from '../../lib/cn';
import { Badge, statusTone } from '../../ui/badge';
import { Button } from '../../ui/button';
import { Dialog } from '../../ui/dialog';
import { formatCost, formatDuration, statusLabel } from '../../lib/format';
import { asItems, itemId, itemStatus, itemTitle, type ProductItem } from './product';
import { usePrefersReducedMotion } from '../../lib/motion';

export type TraceSpan = {
  id: string;
  name: string;
  kind?: 'agent' | 'subagent' | 'llm' | 'tool';
  status?: 'running' | 'done' | 'failed' | string;
  start?: number;
  end?: number;
  started?: number;
  ended?: number;
  detail?: string;
  icon?: React.ReactNode;
  model?: string;
  tokensIn?: number;
  tokensOut?: number;
  cost?: number;
  input?: string;
  output?: string;
  error?: string;
  children?: TraceSpan[];
};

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
  collapsed?: string[];
  defaultCollapsed?: string[];
  onCollapsedChange?: (collapsed: string[]) => void;
  openId?: string | null;
  defaultOpenId?: string | null;
  onOpenChange?: (id: string | null, span?: TraceSpan) => void;
  markSlowest?: boolean;
  minRange?: number;
  formatCost?: (amount: number) => string;
  title?: string;
  className?: string;
  children?: React.ReactNode;
};

function asSpan(node: ProductItem, index = 0): TraceSpan {
  return {
    id: itemId(node, index),
    name: itemTitle(node, 'Span'),
    kind: (node.kind as TraceSpan['kind']) ?? (asItems(node.children).length ? 'agent' : 'llm'),
    status: itemStatus(node) ?? 'done',
    start: Number(node.start ?? node.started) || 0,
    end: node.end !== undefined || node.ended !== undefined ? Number(node.end ?? node.ended) : undefined,
    detail: typeof node.detail === 'string' ? node.detail : typeof node.model === 'string' ? node.model : undefined,
    model: typeof node.model === 'string' ? node.model : undefined,
    tokensIn: Number(node.tokensIn) || 0,
    tokensOut: Number(node.tokensOut) || 0,
    cost: Number(node.cost) || 0,
    input: typeof node.input === 'string' ? node.input : undefined,
    output: typeof node.output === 'string' ? node.output : undefined,
    error: typeof node.error === 'string' ? node.error : undefined,
    children: asItems(node.children).map((child, childIndex) => asSpan(child, childIndex)),
  };
}

function flatten(span: TraceSpan, collapsed: Set<string>, depth = 0, parent?: string): { span: TraceSpan; depth: number; parent?: string }[] {
  const rows = [{ span, depth, parent }];
  if (collapsed.has(span.id)) return rows;
  return [...rows, ...(span.children ?? []).flatMap((child) => flatten(child, collapsed, depth + 1, span.id))];
}

function sumCost(span: TraceSpan): number {
  return (span.cost ?? 0) + (span.children ?? []).reduce((total, child) => total + sumCost(child), 0);
}

function sumTokens(span: TraceSpan): number {
  return (span.tokensIn ?? 0) + (span.tokensOut ?? 0) + (span.children ?? []).reduce((total, child) => total + sumTokens(child), 0);
}

function countKind(span: TraceSpan, kind: TraceSpan['kind']): number {
  return (span.kind === kind ? 1 : 0) + (span.children ?? []).reduce((total, child) => total + countKind(child, kind), 0);
}

function countFailed(span: TraceSpan): number {
  return (span.status === 'failed' ? 1 : 0) + (span.children ?? []).reduce((total, child) => total + countFailed(child), 0);
}

function normalize(span: TraceSpan): TraceSpan {
  const starts = [span.start ?? 0, ...(span.children ?? []).map((child) => child.start ?? 0)];
  const epoch = Math.max(...starts) > 1_000_000_000;
  const origin = epoch ? Math.min(...[span.start ?? 0, ...(span.children ?? []).flatMap(function walk(child: TraceSpan): number[] {
    return [child.start ?? 0, ...(child.children ?? []).flatMap(walk)];
  })].filter(Boolean)) : 0;
  const shift = (node: TraceSpan): TraceSpan => ({
    ...node,
    start: epoch ? Math.max(0, (node.start ?? origin) - origin) : node.start ?? 0,
    end: node.end === undefined ? undefined : epoch ? Math.max(0, node.end - origin) : node.end,
    children: node.children?.map(shift),
  });
  return shift(span);
}

export function TraceWaterfall({
  root,
  now,
  startedAt,
  collapsed,
  defaultCollapsed = [],
  onCollapsedChange,
  openId,
  defaultOpenId = null,
  onOpenChange,
  markSlowest = true,
  minRange = 10000,
  formatCost: formatCostProp,
  title = 'Trace',
  className,
}: TraceWaterfallProps) {
  const reduced = usePrefersReducedMotion();
  const tree = useMemo(() => (root && typeof root === 'object' ? normalize(asSpan(root as ProductItem)) : null), [root]);
  const [internalCollapsed, setInternalCollapsed] = useState(defaultCollapsed);
  const folded = new Set(collapsed ?? internalCollapsed);
  const [internalOpen, setInternalOpen] = useState<string | null>(defaultOpenId);
  const opened = openId === undefined ? internalOpen : openId;
  const [focusId, setFocusId] = useState<string | null>(tree?.id ?? null);
  const rowRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const [clock, setClock] = useState(now ?? 0);

  useEffect(() => {
    if (now !== undefined) {
      setClock(now > 1_000_000_000 && tree ? Math.max(0, now - (startedAt ?? 0) > 0 && now > 1_000_000_000 ? (tree.end ?? 0) || 0 : now) : now);
      if (now > 1_000_000_000) {
        const origin = startedAt ?? 0;
        setClock(origin ? Math.max(0, now - origin) : (tree?.end ?? minRange));
      } else {
        setClock(now);
      }
      return;
    }
    if (!startedAt) return;
    const id = window.setInterval(() => setClock(Date.now() - startedAt), 250);
    return () => window.clearInterval(id);
  }, [minRange, now, startedAt, tree]);

  const rows = tree ? flatten(tree, folded) : [];
  const liveEnd = Math.max(clock, ...rows.map(({ span }) => span.end ?? span.start ?? 0), minRange);
  const range = Math.max(minRange, Math.ceil(liveEnd / 2000) * 2000);
  const slowest = rows
    .filter(({ span }) => (span.kind === 'llm' || span.kind === 'tool') && span.end !== undefined)
    .sort((a, b) => ((b.span.end ?? 0) - (b.span.start ?? 0)) - ((a.span.end ?? 0) - (a.span.start ?? 0)))[0]?.span.id;
  const runState = !tree ? 'Done' : rows.some(({ span }) => span.status === 'running') ? 'Live' : rows.some(({ span }) => span.status === 'failed') ? 'Failed' : 'Done';
  const selected = rows.find(({ span }) => span.id === opened)?.span;

  const setFolded = (next: string[]) => {
    if (collapsed === undefined) setInternalCollapsed(next);
    onCollapsedChange?.(next);
  };
  const setOpened = (id: string | null, span?: TraceSpan) => {
    if (openId === undefined) setInternalOpen(id);
    onOpenChange?.(id, span);
  };
  const toggle = (id: string) => setFolded(folded.has(id) ? [...folded].filter((item) => item !== id) : [...folded, id]);

  const move = (delta: number) => {
    const index = rows.findIndex(({ span }) => span.id === focusId);
    const next = rows[Math.max(0, Math.min(rows.length - 1, (index < 0 ? 0 : index) + delta))];
    if (!next) return;
    setFocusId(next.span.id);
    rowRefs.current[next.span.id]?.focus();
  };

  if (!tree) {
    return (
      <section className={cn('rounded-2xl border bg-white p-4 dark:border-slate-700 dark:bg-slate-900', className)}>
        <h2 className="text-sm font-semibold">{title}</h2>
        <p className="mt-2 text-sm text-slate-500">No spans yet</p>
      </section>
    );
  }

  return (
    <section className={cn('@container rounded-2xl border bg-white p-4 dark:border-slate-700 dark:bg-slate-900', className)}>
      <div className="mb-3 flex flex-wrap items-end justify-between gap-2">
        <div>
          <h2 className="text-sm font-semibold">{title}</h2>
          <p className="text-xs text-slate-500">{tree.input ?? tree.name}</p>
        </div>
        <p className="text-xs" aria-live="polite">{runState}</p>
      </div>
      <dl className="mb-3 grid grid-cols-3 gap-2 text-xs sm:grid-cols-6">
        <div><dt className="text-slate-500">Duration</dt><dd>{formatDuration(tree.end ?? clock)}</dd></div>
        <div><dt className="text-slate-500">Cost</dt><dd>{formatCost(sumCost(tree), formatCostProp)}</dd></div>
        <div><dt className="text-slate-500">Tokens</dt><dd>{sumTokens(tree) || '0'}</dd></div>
        <div><dt className="text-slate-500">LLM calls</dt><dd>{countKind(tree, 'llm')}</dd></div>
        <div><dt className="text-slate-500">Tool calls</dt><dd>{countKind(tree, 'tool')}</dd></div>
        <div><dt className="text-slate-500">Errors</dt><dd>{countFailed(tree)}</dd></div>
      </dl>
      <div className="mb-1 hidden grid-cols-[minmax(0,1fr)_minmax(8rem,1.4fr)] text-[10px] text-slate-400 min-[560px]:grid" aria-hidden>
        <span>Span</span>
        <span className="flex justify-between"><span>0s</span><span>{formatDuration(range)}</span></span>
      </div>
      <div
        role="tree"
        aria-label={title}
        className="space-y-1"
        onKeyDown={(event) => {
          if (event.key === 'ArrowDown') { event.preventDefault(); move(1); }
          if (event.key === 'ArrowUp') { event.preventDefault(); move(-1); }
          if (event.key === 'Home') { event.preventDefault(); move(-rows.length); }
          if (event.key === 'End') { event.preventDefault(); move(rows.length); }
          const current = rows.find(({ span }) => span.id === focusId);
          if (!current) return;
          if (event.key === 'ArrowRight') {
            event.preventDefault();
            if (current.span.children?.length && folded.has(current.span.id)) toggle(current.span.id);
            else move(1);
          }
          if (event.key === 'ArrowLeft') {
            event.preventDefault();
            if (current.span.children?.length && !folded.has(current.span.id)) toggle(current.span.id);
            else if (current.parent) {
              setFocusId(current.parent);
              rowRefs.current[current.parent]?.focus();
            }
          }
          if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            setOpened(opened === current.span.id ? null : current.span.id, current.span);
          }
          if (event.key === 'Escape') setOpened(null);
        }}
      >
        {rows.map(({ span, depth }) => {
          const start = span.start ?? 0;
          const end = span.end ?? Math.max(clock, start + 1);
          const left = (start / range) * 100;
          const width = Math.max(2, ((end - start) / range) * 100);
          const duration = Math.max(0, end - start);
          return (
            <div
              key={span.id}
              ref={(node) => { rowRefs.current[span.id] = node; }}
              role="treeitem"
              aria-level={depth + 1}
              aria-expanded={span.children?.length ? !folded.has(span.id) : undefined}
              aria-label={`${span.name}, ${span.kind ?? 'span'}, ${statusLabel(span.status ?? 'done')}, ${formatDuration(duration)}, ${formatCost(span.cost ?? 0, formatCostProp)}`}
              tabIndex={focusId === span.id || (!focusId && span.id === tree.id) ? 0 : -1}
              className={cn('grid gap-2 rounded-lg px-1 py-1 text-sm outline-none focus-visible:ring-2 focus-visible:ring-accent min-[560px]:grid-cols-[minmax(0,1fr)_minmax(8rem,1.4fr)]', !reduced && 'transition-[width]')}
              style={{ paddingLeft: 4 + depth * 12 }}
              onFocus={() => setFocusId(span.id)}
              onClick={() => setOpened(span.id, span)}
            >
              <span className="flex min-w-0 items-center justify-between gap-2">
                <span className="min-w-0 truncate">
                  {span.children?.length ? (
                    <button
                      type="button"
                      className="mr-1 text-xs"
                      aria-label={folded.has(span.id) ? `Open ${span.name}` : `Fold ${span.name}`}
                      onClick={(event) => {
                        event.stopPropagation();
                        toggle(span.id);
                      }}
                    >
                      {folded.has(span.id) ? '+' : 'Fold'}
                    </button>
                  ) : null}
                  {span.name}
                  {span.detail ? <span className="ml-1 hidden text-xs text-slate-500 min-[360px]:inline">{span.detail}</span> : null}
                  {markSlowest && slowest === span.id ? <Badge className="ml-1">Slowest</Badge> : null}
                </span>
                <span className="shrink-0 text-xs text-slate-500">{formatDuration(duration)} · {formatCost(span.cost ?? 0, formatCostProp)}</span>
              </span>
              <span className="relative h-2 self-center rounded-full bg-slate-100" aria-hidden>
                <span
                  className={cn(
                    'absolute inset-y-0 rounded-full',
                    span.status === 'failed' ? 'bg-red-500' : span.kind === 'tool' ? 'bg-teal-500' : span.kind === 'llm' ? 'bg-violet-500' : 'bg-slate-500',
                    span.status === 'running' && !reduced && 'animate-pulse',
                  )}
                  style={{ left: `${left}%`, width: `${width}%` }}
                />
              </span>
            </div>
          );
        })}
      </div>
      <Dialog open={!!selected} onClose={() => setOpened(null)} title={selected?.name}>
        {selected ? (
          <div className="space-y-2 text-sm">
            <p>{statusLabel(selected.status ?? 'done')} · {selected.kind ?? 'span'}</p>
            {selected.input ? <pre className="overflow-auto rounded bg-slate-50 p-2 text-xs">{selected.input}</pre> : null}
            {selected.output ? <pre className="overflow-auto rounded bg-slate-50 p-2 text-xs">{selected.output}</pre> : null}
            {selected.error ? <p className="text-red-700">{selected.error}</p> : null}
            <Button size="sm" variant="secondary" onClick={() => setOpened(null)}>Close</Button>
          </div>
        ) : null}
      </Dialog>
    </section>
  );
}

export default TraceWaterfall;
