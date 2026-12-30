import React, { useMemo, useRef, useState } from 'react';
import { cn } from '../../lib/cn';
import { formatCost, formatDuration } from '../../lib/format';
import { asItems, itemId, itemTitle, type ProductItem } from './product';

export type CostStep = {
  id: string;
  name: string;
  kind?: 'agent' | 'llm' | 'tool';
  status?: 'running' | 'done' | 'failed' | string;
  model?: string;
  detail?: string;
  tokensIn?: number;
  tokensOut?: number;
  cost?: number;
  duration?: number;
  input?: string;
  output?: string;
  error?: string;
  children?: CostStep[];
};

export type CostWaterfallProps = {
  steps?: unknown[];
  kind?: string;
  status?: string;
  cost?: number;
  duration?: number;
  input?: string;
  task?: string;
  mode?: 'cost' | 'tokens';
  defaultMode?: 'cost' | 'tokens';
  onModeChange?: (mode: 'cost' | 'tokens') => void;
  collapsed?: string[];
  defaultCollapsed?: string[];
  onCollapsedChange?: (collapsed: string[]) => void;
  openId?: string | null;
  defaultOpenId?: string | null;
  onOpenChange?: (id: string | null, step?: CostStep) => void;
  maxHeight?: number;
  formatCost?: (amount: number) => string;
  title?: string;
  className?: string;
  children?: React.ReactNode;
};

function asStep(node: ProductItem, index = 0): CostStep {
  return {
    id: itemId(node, index),
    name: itemTitle(node, 'Step'),
    kind: (node.kind as CostStep['kind']) ?? (asItems(node.children).length ? 'agent' : 'llm'),
    status: typeof node.status === 'string' ? node.status : 'done',
    model: typeof node.model === 'string' ? node.model : undefined,
    detail: typeof node.detail === 'string' ? node.detail : undefined,
    tokensIn: Number(node.tokensIn) || 0,
    tokensOut: Number(node.tokensOut) || 0,
    cost: Number(node.cost) || 0,
    duration: Number(node.duration) || 0,
    input: typeof node.input === 'string' ? node.input : undefined,
    output: typeof node.output === 'string' ? node.output : undefined,
    error: typeof node.error === 'string' ? node.error : undefined,
    children: asItems(node.children).map((child, childIndex) => asStep(child, childIndex)),
  };
}

function rolled(step: CostStep): { cost: number; tokens: number } {
  const kids = (step.children ?? []).map(rolled);
  return {
    cost: (step.cost ?? 0) + kids.reduce((total, item) => total + item.cost, 0),
    tokens: (step.tokensIn ?? 0) + (step.tokensOut ?? 0) + kids.reduce((total, item) => total + item.tokens, 0),
  };
}

function flatten(steps: CostStep[], collapsed: Set<string>, depth = 0, parent?: string): { step: CostStep; depth: number; parent?: string }[] {
  return steps.flatMap((step) => {
    const row = [{ step, depth, parent }];
    if (collapsed.has(step.id) || !step.children?.length) return row;
    return [...row, ...flatten(step.children, collapsed, depth + 1, step.id)];
  });
}

export function CostWaterfall({
  steps,
  task,
  status,
  mode,
  defaultMode = 'cost',
  onModeChange,
  collapsed,
  defaultCollapsed = [],
  onCollapsedChange,
  openId,
  defaultOpenId = null,
  onOpenChange,
  maxHeight,
  formatCost: formatCostProp,
  title = 'Run cost',
  className,
}: CostWaterfallProps) {
  const rowsData = useMemo(() => asItems(steps).map((item, index) => asStep(item, index)), [steps]);
  const [internalMode, setInternalMode] = useState(defaultMode);
  const view = mode ?? internalMode;
  const [internalCollapsed, setInternalCollapsed] = useState(defaultCollapsed);
  const folded = new Set(collapsed ?? internalCollapsed);
  const [internalOpen, setInternalOpen] = useState<string | null>(defaultOpenId);
  const opened = openId === undefined ? internalOpen : openId;
  const rows = flatten(rowsData, folded);
  const totals = rowsData.map(rolled).reduce((acc, item) => ({ cost: acc.cost + item.cost, tokens: acc.tokens + item.tokens }), { cost: 0, tokens: 0 });
  const most = [...rows].sort((a, b) => (view === 'cost' ? rolled(b.step).cost - rolled(a.step).cost : rolled(b.step).tokens - rolled(a.step).tokens))[0];
  const runState = status ?? (rows.some(({ step }) => step.status === 'running') ? 'running' : rows.some(({ step }) => step.status === 'failed') ? 'failed' : 'done');
  const [focusId, setFocusId] = useState<string | null>(rows[0]?.step.id ?? null);
  const refs = useRef<Record<string, HTMLDivElement | null>>({});

  const setMode = (next: 'cost' | 'tokens') => {
    if (mode === undefined) setInternalMode(next);
    onModeChange?.(next);
  };
  const setFolded = (next: string[]) => {
    if (collapsed === undefined) setInternalCollapsed(next);
    onCollapsedChange?.(next);
  };
  const setOpened = (id: string | null, step?: CostStep) => {
    if (openId === undefined) setInternalOpen(id);
    onOpenChange?.(id, step);
  };

  if (!rowsData.length) {
    return (
      <section className={cn('rounded-2xl border bg-white p-4 dark:border-slate-700 dark:bg-slate-900', className)}>
        <h2 className="text-sm font-semibold">{title}</h2>
        <p className="mt-2 text-sm text-slate-500">Waiting for the first step…</p>
      </section>
    );
  }

  return (
    <section className={cn('@container rounded-2xl border bg-white p-4 dark:border-slate-700 dark:bg-slate-900', className)}>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-sm font-semibold">{title}</h2>
          {task ? <p className="text-xs text-slate-500">{task}</p> : null}
        </div>
        <div className="flex gap-1" role="group" aria-label="Measure">
          <button type="button" aria-pressed={view === 'cost'} className={cn('rounded-md border px-2 py-1 text-xs', view === 'cost' && 'bg-blue-50')} onClick={() => setMode('cost')}>Cost</button>
          <button type="button" aria-pressed={view === 'tokens'} className={cn('rounded-md border px-2 py-1 text-xs', view === 'tokens' && 'bg-blue-50')} onClick={() => setMode('tokens')}>Tokens</button>
        </div>
      </div>
      <p className="mb-2 text-xs" aria-live="polite">{runState === 'running' ? 'Live' : runState === 'failed' ? 'Failed' : 'Done'} · Total {view === 'cost' ? formatCost(totals.cost, formatCostProp) : `${totals.tokens} tokens`}</p>
      {most ? (
        <button
          type="button"
          className="mb-3 text-xs text-accent"
          onClick={() => {
            setOpened(most.step.id, most.step);
            setFocusId(most.step.id);
            refs.current[most.step.id]?.focus();
          }}
        >
          Most expensive · {most.step.name}
        </button>
      ) : null}
      <div
        role="tree"
        aria-label={title}
        className="space-y-1 overflow-auto"
        style={{ maxHeight }}
        onKeyDown={(event) => {
          const index = rows.findIndex(({ step }) => step.id === focusId);
          const move = (next: number) => {
            const row = rows[Math.max(0, Math.min(rows.length - 1, next))];
            if (!row) return;
            setFocusId(row.step.id);
            refs.current[row.step.id]?.focus();
          };
          if (event.key === 'ArrowDown') { event.preventDefault(); move(index + 1); }
          if (event.key === 'ArrowUp') { event.preventDefault(); move(index - 1); }
          if (event.key === 'Home') { event.preventDefault(); move(0); }
          if (event.key === 'End') { event.preventDefault(); move(rows.length - 1); }
          const current = rows[index];
          if (!current) return;
          if (event.key === 'ArrowRight' && current.step.children?.length && folded.has(current.step.id)) {
            event.preventDefault();
            setFolded([...folded].filter((id) => id !== current.step.id));
          }
          if (event.key === 'ArrowLeft' && current.step.children?.length && !folded.has(current.step.id)) {
            event.preventDefault();
            setFolded([...folded, current.step.id]);
          }
          if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            setOpened(opened === current.step.id ? null : current.step.id, current.step);
          }
          if (event.key === 'Escape') setOpened(null);
        }}
      >
        {rows.map(({ step, depth }) => {
          const amount = rolled(step);
          const max = view === 'cost' ? Math.max(totals.cost, 0.01) : Math.max(totals.tokens, 1);
          const value = view === 'cost' ? amount.cost : amount.tokens;
          return (
            <div key={step.id}>
              <div
                ref={(node) => { refs.current[step.id] = node; }}
                role="treeitem"
                aria-level={depth + 1}
                aria-expanded={step.children?.length ? !folded.has(step.id) : undefined}
                aria-label={`${step.name}, ${step.kind ?? 'step'}, ${step.status ?? 'done'}, ${formatCost(amount.cost, formatCostProp)}, ${amount.tokens} tokens, ${formatDuration(step.duration ?? 0)}`}
                tabIndex={focusId === step.id ? 0 : -1}
                className="grid gap-2 rounded-lg px-1 py-1 text-sm outline-none focus-visible:ring-2 focus-visible:ring-accent min-[520px]:grid-cols-[minmax(0,1fr)_minmax(8rem,1.2fr)_auto]"
                style={{ paddingLeft: 4 + depth * 12 }}
                onFocus={() => setFocusId(step.id)}
                onClick={() => setOpened(opened === step.id ? null : step.id, step)}
              >
                <span className="truncate">{step.name}{step.detail ? <span className="ml-1 text-xs text-slate-500">{step.detail}</span> : null}</span>
                <span className="relative hidden h-2 self-center rounded-full bg-slate-100 min-[520px]:block" aria-hidden>
                  <span className={cn('absolute inset-y-0 rounded-full', step.status === 'failed' ? 'bg-red-500' : 'bg-accent')} style={{ width: `${Math.max(6, (value / max) * 100)}%` }} />
                </span>
                <span className="text-xs text-slate-500">{view === 'cost' ? formatCost(amount.cost, formatCostProp) : `${amount.tokens}`}</span>
              </div>
              {opened === step.id ? (
                <div className="mb-2 ml-4 rounded-lg bg-slate-50 p-2 text-xs dark:bg-slate-800">
                  {step.input ? <p>Input · {step.input}</p> : null}
                  {step.output ? <p>Output · {step.output}</p> : null}
                  {step.error ? <p className="text-red-700">{step.error}</p> : null}
                  {!step.input && !step.output && !step.error ? <p>No details for this step.</p> : null}
                </div>
              ) : null}
            </div>
          );
        })}
      </div>
    </section>
  );
}

export default CostWaterfall;
