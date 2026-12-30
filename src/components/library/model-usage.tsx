import React, { useState } from 'react';
import { cn } from '../../lib/cn';
import { usePrefersReducedMotion } from '../../lib/motion';
import { asRecords, num, text } from './chart-data';

export type ModelUsageProps = {
  companies?: unknown[];
  UsageCompanymodels?: unknown[];
  UsageModelusage?: unknown;
  UsageModeltasks?: unknown;
  UsageCompanycolor?: unknown;
  metrics?: unknown;
  title?: string;
  previous?: unknown;
  kinds?: unknown;
  onPick?: (name: string) => void;
  picked?: string | null;
  className?: string;
  children?: React.ReactNode;
};

const COLORS = ['#2563eb', '#0f766e', '#c2410c', '#7c3aed', '#be185d'];
const METRICS = ['tokens', 'cost', 'requests'] as const;

function usageOf(part: Record<string, unknown>, metric: string) {
  const usage = part.usage && typeof part.usage === 'object' ? (part.usage as Record<string, unknown>) : part;
  if (metric === 'cost') return num(usage.cost, num(part.value, num(part.usage)));
  if (metric === 'requests') return num(usage.requests, num(part.value, num(part.usage)));
  return num(usage.tokens, num(part.value, num(part.usage)));
}

export function ModelUsage({ companies, metrics, title = 'Model usage', onPick, picked, className, children }: ModelUsageProps) {
  const measures = Array.isArray(metrics) && metrics.length ? metrics.map(String) : [...METRICS];
  const [metric, setMetric] = useState(measures[0] ?? 'tokens');
  const [hot, setHot] = useState<string | null>(null);
  const [cursor, setCursor] = useState(0);
  const reduced = usePrefersReducedMotion();
  const groups = asRecords(companies).map((company) => ({
    name: text(company.name, 'Company'),
    parts: asRecords(company.models ?? company.parts).map((part) => ({ name: text(part.name, 'Model'), value: usageOf(part, metric) })),
  }));
  const max = Math.max(1, ...groups.map((group) => group.parts.reduce((sum, part) => sum + part.value, 0)));
  const total = groups.reduce((sum, group) => sum + group.parts.reduce((partSum, part) => partSum + part.value, 0), 0);
  return (
    <section aria-label={title} data-motion={reduced ? 'still' : 'rise'} className={cn('rounded-xl border bg-white p-4 dark:border-slate-700 dark:bg-slate-900', className)}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-sm font-semibold">{title}</h3>
        {measures.length > 1 ? (
          <div role="group" aria-label="Measure" className="flex gap-1">
            {measures.map((item) => (
              <button key={item} type="button" aria-pressed={metric === item} className={cn('rounded-md px-2 py-0.5 text-xs capitalize', metric === item && 'bg-slate-900 text-white')} onClick={() => setMetric(item)}>
                {item}
              </button>
            ))}
          </div>
        ) : null}
      </div>
      <p className="mt-1 text-sm tabular-nums">{total.toLocaleString()} {metric}</p>
      {groups.length ? (
        <ul
          className="mt-3 space-y-3 outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
          tabIndex={0}
          aria-label={`${title} bars`}
          onKeyDown={(event) => {
            if (!groups.length) return;
            if (event.key === 'ArrowRight' || event.key === 'ArrowLeft' || event.key === 'Home' || event.key === 'End') {
              event.preventDefault();
              const next = event.key === 'Home' ? 0 : event.key === 'End' ? groups.length - 1 : event.key === 'ArrowRight' ? Math.min(groups.length - 1, cursor + 1) : Math.max(0, cursor - 1);
              setCursor(next);
              setHot(groups[next].name);
            }
            if (event.key === 'Escape') setHot(null);
          }}
        >
          {groups.map((group, groupIndex) => {
            const groupTotal = group.parts.reduce((sum, part) => sum + part.value, 0);
            return (
              <li key={group.name} className={cn(!reduced && 'card-rise')} style={!reduced ? { animationDelay: `${groupIndex * 50}ms` } : undefined} data-rise={reduced ? 'settled' : 'in'}>
                <button type="button" className={cn('flex w-full justify-between text-sm', hot && hot !== group.name && 'opacity-40')} onFocus={() => setHot(group.name)} onBlur={() => setHot(null)} onMouseEnter={() => setHot(group.name)} onMouseLeave={() => setHot(null)}>
                  <span>{group.name}</span>
                  <span className="text-slate-500">{groupTotal.toLocaleString()}</span>
                </button>
                <div className="mt-1 flex h-3 overflow-hidden rounded-full bg-slate-100" role={onPick ? 'group' : 'img'} aria-label={`${group.name} ${groupTotal}`}>
                  {group.parts.map((part, index) => (
                    onPick ? (
                      <button
                        key={part.name}
                        type="button"
                        aria-label={`Ask about ${part.name}`}
                        title={`${part.name} ${part.value}`}
                        className={cn('h-full', picked === part.name && 'ring-2 ring-sky-500 ring-offset-1')}
                        data-picked={picked === part.name ? 'true' : undefined}
                        style={{ width: `${(part.value / max) * 100}%`, background: COLORS[index % COLORS.length] }}
                        onClick={() => onPick(part.name)}
                      />
                    ) : (
                      <span key={part.name} title={`${part.name} ${part.value}`} style={{ width: `${(part.value / max) * 100}%`, background: COLORS[index % COLORS.length] }} />
                    )
                  ))}
                </div>
                {hot === group.name ? (
                  <ul className="mt-1 text-xs text-slate-500">
                    {group.parts.map((part) => <li key={part.name}>{part.name} {part.value.toLocaleString()}</li>)}
                  </ul>
                ) : null}
              </li>
            );
          })}
        </ul>
      ) : <p className="mt-3 text-sm text-slate-500">No usage this week</p>}
      {children}
    </section>
  );
}

export default ModelUsage;
