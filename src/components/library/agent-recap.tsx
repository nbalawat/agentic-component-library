import React, { useEffect, useMemo, useRef, useState } from 'react';
import { cn } from '../../lib/cn';
import { asRecords, num, text } from './chart-data';
import { usePrefersReducedMotion } from '../../lib/motion';

export type RecapKind = 'needs' | 'failed' | 'done';

export type RecapEvent = {
  id: string;
  at: number;
  kind: RecapKind;
  title: string;
  detail?: string;
  count?: number;
  action?: string;
  doneLabel?: string;
  agent?: string;
};

export type AgentRecapProps = {
  events?: unknown[];
  kind?: string;
  since?: unknown;
  until?: unknown;
  onAction?: (event: RecapEvent, action: 'primary' | 'review') => void | Promise<unknown>;
  onUndo?: (event: RecapEvent) => void;
  onRedo?: (event: RecapEvent) => void;
  onPoint?: (event: RecapEvent | null) => void;
  limit?: number;
  replay?: number;
  title?: string;
  locale?: string;
  className?: string;
  children?: React.ReactNode;
};

function parseEvents(events: unknown[] | undefined): RecapEvent[] {
  return asRecords(events).map((event, index) => ({
    id: text(event.id, String(index)),
    at: num(event.at, Date.now()),
    kind: (text(event.kind, 'done') as RecapKind) || 'done',
    title: text(event.title, text(event.name, 'Event')),
    detail: text(event.detail) || undefined,
    count: Number.isFinite(event.count) ? Number(event.count) : undefined,
    action: text(event.action) || undefined,
    doneLabel: text(event.doneLabel) || undefined,
    agent: text(event.agent) || undefined,
  }));
}

function asTime(value: unknown): number | undefined {
  if (typeof value === 'number' && Number.isFinite(value)) return value;
  if (value instanceof Date) return value.getTime();
  if (typeof value === 'string' && value) {
    const parsed = Date.parse(value);
    return Number.isFinite(parsed) ? parsed : undefined;
  }
  return undefined;
}

function laneLabel(kind: RecapKind) {
  if (kind === 'needs') return 'Needs you';
  if (kind === 'failed') return 'Failed';
  return 'Done';
}

function primaryLabel(event: RecapEvent) {
  if (event.action) return event.action;
  if (event.kind === 'needs') return 'Approve';
  if (event.kind === 'failed') return 'Retry';
  return 'Undo';
}

export function AgentRecap({
  events,
  since,
  until,
  onAction,
  onUndo,
  onRedo,
  onPoint,
  limit = 3,
  replay = 1800,
  title = 'Since you looked',
  locale,
  className,
  children,
}: AgentRecapProps) {
  const reduced = usePrefersReducedMotion();
  const list = useMemo(() => parseEvents(events).sort((a, b) => a.at - b.at), [events]);
  const start = asTime(since) ?? Date.now() - 45 * 60_000;
  const end = asTime(until) ?? Math.max(start + 1, ...list.map((event) => event.at), Date.now());
  const [acted, setActed] = useState<Record<string, 'done' | 'undone'>>({});
  const [busy, setBusy] = useState<string | null>(null);
  const [live, setLive] = useState('');
  const [hot, setHot] = useState<string | null>(null);
  const [drawn, setDrawn] = useState(reduced);
  const [shownCounts, setShownCounts] = useState(reduced ? null : { done: 0, needs: 0, failed: 0 });
  const undoButtons = useRef<Record<string, HTMLButtonElement | null>>({});
  useEffect(() => {
    if (reduced) {
      setDrawn(true);
      return;
    }
    const timer = window.setTimeout(() => setDrawn(true), Math.max(0, replay) / 8);
    return () => window.clearTimeout(timer);
  }, [reduced, replay]);
  const lanes: RecapKind[] = ['needs', 'failed', 'done'];
  const counts = {
    done: list.filter((event) => event.kind === 'done').length,
    needs: list.filter((event) => event.kind === 'needs').length,
    failed: list.filter((event) => event.kind === 'failed').length,
  };
  useEffect(() => {
    if (reduced) {
      setShownCounts(null);
      return;
    }
    const started = performance.now();
    let frame = 0;
    const tick = (now: number) => {
      const t = Math.min(1, (now - started) / 480);
      setShownCounts({
        done: Math.round(counts.done * t),
        needs: Math.round(counts.needs * t),
        failed: Math.round(counts.failed * t),
      });
      if (t < 1) frame = window.requestAnimationFrame(tick);
      else setShownCounts(null);
    };
    frame = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(frame);
  }, [counts.done, counts.failed, counts.needs, reduced]);

  const run = async (event: RecapEvent, action: 'primary' | 'review') => {
    setBusy(event.id);
    try {
      await onAction?.(event, action);
      setActed((current) => ({ ...current, [event.id]: 'done' }));
      setLive(`${primaryLabel(event)}: ${event.title}`);
      window.setTimeout(() => undoButtons.current[event.id]?.focus(), 0);
    } catch {
      setLive(`Could not finish ${event.title}`);
    } finally {
      setBusy(null);
    }
  };

  return (
    <section aria-label={title} className={cn('rounded-xl border bg-white p-4 dark:border-slate-700 dark:bg-slate-900', className)}>
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h3 className="font-medium dark:text-slate-100">{title}</h3>
        <p className="text-sm text-slate-500">
          Since <time dateTime={new Date(start).toISOString()}>{new Date(start).toLocaleTimeString(locale, { hour: 'numeric', minute: '2-digit' })}</time>
        </p>
      </div>
      <p className="mt-1 text-sm dark:text-slate-100">{(shownCounts ?? counts).done} done · {(shownCounts ?? counts).needs} need you · {(shownCounts ?? counts).failed} failed</p>
      <div
        className="relative mt-3 h-16"
        aria-hidden
        onMouseMove={(event) => {
          if (!list.length) return;
          const box = event.currentTarget.getBoundingClientRect();
          const ratio = box.width ? (event.clientX - box.left) / box.width : 0;
          const at = start + ratio * (end - start);
          const nearest = list.reduce((best, eventItem) => (Math.abs(eventItem.at - at) < Math.abs(best.at - at) ? eventItem : best));
          setHot(nearest.id);
          onPoint?.(nearest);
        }}
        onMouseLeave={() => {
          setHot(null);
          onPoint?.(null);
        }}
      >
        <span className="absolute inset-x-0 bottom-0 h-px bg-slate-200" />
        <svg viewBox="0 0 100 40" preserveAspectRatio="none" className="absolute inset-0 h-full w-full">
          <defs>
            <linearGradient id="recap-area" x1="0" x2="0" y1="0" y2="1">
              <stop offset="0%" stopColor="#94a3b8" stopOpacity="0.35" />
              <stop offset="100%" stopColor="#94a3b8" stopOpacity="0" />
            </linearGradient>
          </defs>
          {list.length ? (
            <polygon
              fill="url(#recap-area)"
              points={`0,40 ${list.map((event) => {
                const x = ((event.at - start) / (end - start)) * 100;
                const y = event.kind === 'failed' ? 8 : event.kind === 'needs' ? 14 : 22;
                return `${x},${y}`;
              }).join(' ')} 100,40`}
              opacity={drawn ? 1 : 0}
            />
          ) : null}
          <polyline
            fill="none"
            stroke="#475569"
            strokeWidth="1.5"
            pathLength={1}
            strokeDasharray={1}
            strokeDashoffset={drawn ? 0 : 1}
            className={reduced ? undefined : 'transition-[stroke-dashoffset]'}
            style={reduced ? undefined : { transitionDuration: `${Math.max(0, replay)}ms` }}
            points={list.map((event) => {
              const x = ((event.at - start) / (end - start)) * 100;
              const y = event.kind === 'failed' ? 8 : event.kind === 'needs' ? 14 : 22;
              return `${x},${y}`;
            }).join(' ')}
          />
        </svg>
        {list.map((event) => {
          const left = ((event.at - start) / (end - start)) * 100;
          return (
            <span
              key={event.id}
              title={event.title}
              className={cn(
                'absolute bottom-0 w-2 rounded-t',
                event.kind === 'failed' ? 'bg-rose-400' : event.kind === 'needs' ? 'bg-amber-400' : 'bg-emerald-400',
                hot === event.id && 'scale-125 ring-2 ring-slate-900',
                !reduced && 'transition',
                drawn || reduced ? 'scale-100' : 'scale-0',
              )}
              style={{ left: `${Math.min(98, Math.max(0, left))}%`, height: event.kind === 'failed' ? '70%' : event.kind === 'needs' ? '55%' : '40%', transitionDelay: reduced ? undefined : `${Math.round(left * 7)}ms` }}
            />
          );
        })}
        {hot ? (
          <>
            <span
              data-snap={hot}
              className="absolute inset-y-0 w-px bg-slate-900 dark:bg-slate-100"
              style={{ left: `${Math.min(98, Math.max(0, ((list.find((event) => event.id === hot)?.at ?? start) - start) / (end - start) * 100))}%` }}
            />
            <span className="absolute left-0 top-0 rounded bg-white px-1 text-[10px] text-slate-700 shadow dark:bg-slate-800 dark:text-slate-100">
              {list.find((event) => event.id === hot)?.title}
            </span>
          </>
        ) : null}
      </div>
      <div className="mt-4 grid gap-3 min-[640px]:grid-cols-3">
        {lanes.map((kind) => {
          const lane = list.filter((event) => event.kind === kind);
          const shown = lane.slice(0, limit);
          return (
            <section key={kind} aria-label={`${laneLabel(kind)} ${lane.length}`} className="space-y-2">
              <h4 className="text-sm font-medium">{laneLabel(kind)} {lane.length}</h4>
              {shown.length ? shown.map((event) => {
                const resolved = acted[event.id] === 'done';
                return (
                  <article
                    key={event.id}
                    className={cn('flex min-h-28 flex-col rounded-lg border p-3', hot === event.id && 'bg-slate-50', !reduced && drawn && 'card-rise')}
                    onMouseEnter={() => { setHot(event.id); onPoint?.(event); }}
                    onMouseLeave={() => { setHot(null); onPoint?.(null); }}
                    onFocus={() => { setHot(event.id); onPoint?.(event); }}
                    onBlur={() => { setHot(null); onPoint?.(null); }}
                  >
                    <p className="text-sm font-medium">{event.title}</p>
                    {event.detail ? <p className="mt-1 text-xs text-slate-500">{event.detail}</p> : null}
                    <p className="mt-1 text-xs text-slate-500">
                      <time dateTime={new Date(event.at).toISOString()}>{new Date(event.at).toLocaleTimeString(locale, { hour: 'numeric', minute: '2-digit' })}</time>
                    </p>
                    <div className="mt-auto flex flex-wrap items-center gap-2 pt-2">
                      <span className="text-xs text-slate-500">{resolved ? (event.kind === 'failed' ? 'Fixed' : event.kind === 'needs' ? 'Approved' : 'Done') : event.kind === 'failed' ? 'Failed' : event.kind === 'needs' ? 'Needs you' : 'Done'}</span>
                      {resolved ? (
                        <button
                          type="button"
                          ref={(node) => { undoButtons.current[event.id] = node; }}
                          className="rounded-md border px-2 py-1 text-xs"
                          onClick={() => {
                            onUndo?.(event);
                            setActed((current) => ({ ...current, [event.id]: 'undone' }));
                            setLive(`Undid ${event.title}`);
                          }}
                        >
                          Undo: {event.title}
                        </button>
                      ) : (
                        <>
                          {event.kind === 'needs' ? (
                            <button type="button" className="rounded-md border px-2 py-1 text-xs dark:border-slate-600 dark:text-slate-100" onClick={() => run(event, 'review')}>
                              Review: {event.title}
                            </button>
                          ) : null}
                          <button
                            type="button"
                            className="rounded-md bg-slate-900 px-2 py-1 text-xs text-white dark:bg-slate-100 dark:text-slate-900"
                            disabled={busy === event.id}
                            onClick={() => {
                              if (event.kind === 'done') {
                                onUndo?.(event);
                                setActed((current) => ({ ...current, [event.id]: 'done' }));
                                setLive(`Undo: ${event.title}`);
                                return;
                              }
                              void run(event, 'primary');
                            }}
                          >
                            {busy === event.id ? 'Working' : `${primaryLabel(event)}: ${event.title}`}
                          </button>
                        </>
                      )}
                      {acted[event.id] === 'undone' ? (
                        <button
                          type="button"
                          className="rounded-md border px-2 py-1 text-xs"
                          onClick={() => {
                            onRedo?.(event);
                            setActed((current) => ({ ...current, [event.id]: 'done' }));
                            setLive(`Redid ${event.title}`);
                          }}
                        >
                          Redo: {event.title}
                        </button>
                      ) : null}
                    </div>
                  </article>
                );
              }) : <p className="text-sm text-slate-500">Nothing in this lane.</p>}
            </section>
          );
        })}
      </div>
      <p className="sr-only" aria-live="polite">{live}</p>
      {children}
    </section>
  );
}

export default AgentRecap;
