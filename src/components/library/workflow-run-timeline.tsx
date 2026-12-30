import React, { useState } from 'react';
import { cn } from '../../lib/cn';
import { usePrefersReducedMotion } from '../../lib/motion';
import { asRecords, num, text } from './chart-data';

export type WorkflowRunTimelineProps = {
  runs?: unknown[];
  title?: string;
  from?: unknown;
  to?: unknown;
  now?: number;
  labels?: unknown;
  onShift?: unknown;
  onOpen?: ((...args: any[]) => void);
  className?: string;
  children?: React.ReactNode;
};

function statusWord(status: string) {
  if (status === 'waiting' || status === 'needs') return 'Needs you';
  if (status === 'failed') return 'Failed';
  if (status === 'running') return 'Running';
  if (status === 'done') return 'Done';
  return status;
}

export function WorkflowRunTimeline({ runs, title = 'Runs', from, to, now, labels, onShift, onOpen, className, children }: WorkflowRunTimelineProps) {
  const words = labels && typeof labels === 'object' ? (labels as Record<string, string>) : {};
  const list = asRecords(runs).map((run, index) => ({
    id: text(run.id, String(index)),
    title: text(run.label, text(run.title, text(run.name, `Run ${index + 1}`))),
    subject: text(run.subject),
    status: text(run.status, 'queued'),
    start: num(run.start, num(from)),
    end: num(run.end, num(to, now ?? Date.now())),
    phases: asRecords(run.phases).map((phase, phaseIndex) => ({
      id: text(phase.id, `${index}-${phaseIndex}`),
      kind: text(phase.kind, 'click'),
      start: num(phase.start, num(run.start)),
      end: num(phase.end, num(phase.start, num(run.start))),
      label: text(phase.label, text(phase.kind, 'click')),
    })),
  }));
  const start = num(from, Math.min(...list.map((run) => run.start), now ?? Date.now()));
  const end = Math.max(start + 1, num(to, now ?? Date.now()), ...list.map((run) => run.end));
  const span = end - start;
  const nowLeft = now ? ((now - start) / span) * 100 : null;
  const [focus, setFocus] = useState<string | null>(null);
  const focused = list.find((run) => run.id === focus);
  const reduced = usePrefersReducedMotion();
  return (
    <section aria-label={title} data-motion={reduced ? 'still' : 'grow'} className={cn('min-w-0 overflow-x-auto rounded-xl border bg-slate-50 p-3 dark:border-slate-700 dark:bg-slate-900', className)}>
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-sm font-semibold dark:text-slate-100">{title}</h3>
        <div className="flex items-center gap-2">
          {typeof onShift === 'function' ? (
            <>
              <button type="button" aria-label="Earlier" onClick={() => onShift(-1)}>‹</button>
              <button type="button" aria-label="Later" onClick={() => onShift(1)}>›</button>
            </>
          ) : null}
          <p className="text-xs text-slate-500">Pages, clicks, and entries</p>
        </div>
      </div>
      {list.length ? (
        <ul className="relative mt-3 min-w-[620px] space-y-2 overflow-auto" style={{ maxHeight: 'var(--ui-wrtc-max-height, 560px)' }}>
          {nowLeft !== null ? <span className="pointer-events-none absolute bottom-0 top-0 w-px bg-rose-400" style={{ left: `calc(120px + ${Math.min(100, Math.max(0, nowLeft))}% * 0.62)` }} aria-hidden data-now="line" /> : null}
          {list.map((run) => {
            const left = ((run.start - start) / span) * 100;
            const width = Math.max(6, ((run.end - run.start) / span) * 100);
            const label = `Run ${run.title}${run.subject ? `, ${run.subject}` : ''} – ${statusWord(run.status)}`;
            return (
              <li key={run.id}>
                <button
                  type="button"
                  aria-label={label}
                  aria-describedby={focus === run.id ? `run-card-${run.id}` : undefined}
                  data-fade={focus && focus !== run.id ? 'true' : 'false'}
                  className={cn('grid w-full grid-cols-[120px_1fr_auto] items-center gap-2 text-left text-sm transition-opacity', focus && focus !== run.id && 'opacity-50')}
                  onFocus={() => { setFocus(run.id); onOpen?.(run.id); }}
                  onMouseEnter={() => setFocus(run.id)}
                  onClick={() => onOpen?.(run.id)}
                >
                  <span className="truncate">{run.title}</span>
                  <span className="relative h-3 rounded-full bg-white">
                    {focus === run.id ? <span aria-hidden data-span="shade" className="absolute inset-y-0 bg-sky-100/80" style={{ left: `${Math.max(0, left)}%`, width: `${Math.min(100 - Math.max(0, left), width)}%` }} /> : null}
                    <span className={cn('absolute top-0 h-3 rounded-full', run.status === 'failed' ? 'bg-rose-400' : run.status === 'running' ? cn('bg-pink-400', !reduced && 'animate-pulse') : 'bg-emerald-400', focus === run.id && 'ring-2 ring-sky-400')} style={{ left: `${Math.max(0, left)}%`, width: `${Math.min(100 - Math.max(0, left), width)}%` }} data-sheen={run.status === 'running' && !reduced ? 'true' : undefined} />
                    {run.status === 'running' && !reduced ? <span className="absolute top-0 h-3 w-3 -translate-x-1/2 rounded-full bg-pink-500 ring-2 ring-pink-200 animate-ping" style={{ left: `${Math.min(100, Math.max(0, left + width))}%` }} aria-hidden data-ping="running" /> : null}
                    {(run.status === 'waiting' || run.status === 'needs') && !reduced ? <span className="absolute top-0 h-3 w-3 -translate-x-1/2 rounded-full border border-dashed border-amber-500 animate-ping [animation-duration:700ms]" style={{ left: `${Math.min(100, Math.max(0, left + width))}%` }} aria-hidden data-ping="waiting" /> : null}
                    {run.phases.map((phase) => {
                      const phaseLeft = ((phase.start - start) / span) * 100;
                      const phaseWidth = Math.max(phase.end === phase.start ? 0 : 2, ((phase.end - phase.start) / span) * 100);
                      return phase.end === phase.start ? (
                        <span key={phase.id} title={phase.label} className="absolute top-0.5 h-2 w-2 -translate-x-1/2 rounded-full bg-slate-800" style={{ left: `${Math.min(100, Math.max(0, phaseLeft))}%` }} />
                      ) : (
                        <span key={phase.id} title={phase.label} className={cn('absolute top-1 h-1 rounded-full', phase.kind === 'approval' ? cn('border border-dashed border-amber-500 bg-amber-200', !reduced && 'animate-pulse') : 'bg-amber-400')} style={{ left: `${Math.max(0, phaseLeft)}%`, width: `${phaseWidth}%` }} data-wait={phase.kind === 'approval' ? 'true' : undefined} />
                      );
                    })}
                  </span>
                  <span className="text-xs text-slate-500">{statusWord(run.status)}</span>
                </button>
                {focus === run.id ? (
                  <div id={`run-card-${run.id}`} role="tooltip" className="mt-1 rounded-md border bg-white p-2 text-xs">
                    {run.phases.length ? run.phases.map((phase) => <p key={phase.id}>{phase.label} · {phase.kind}</p>) : <p>No phases yet</p>}
                  </div>
                ) : null}
              </li>
            );
          })}
        </ul>
      ) : <p className="mt-3 text-sm text-slate-500">No runs in this range</p>}
      <ul className="mt-3 flex flex-wrap gap-3 text-xs text-slate-500">
        <li className="flex items-center gap-1"><span className="h-2 w-4 rounded-full bg-pink-400" /> {words.page ?? 'Page'}</li>
        <li className="flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-slate-800" /> {words.click ?? 'Click'}</li>
        <li className="flex items-center gap-1"><span className="h-1 w-4 rounded-full bg-amber-400" /> {words.entry ?? 'Entry'}</li>
      </ul>
      {focused ? <p className="sr-only">{focused.title} selected</p> : null}
      {children}
    </section>
  );
}

export default WorkflowRunTimeline;
