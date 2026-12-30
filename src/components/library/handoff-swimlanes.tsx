import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Button } from '../../ui/button';
import { cn } from '../../lib/cn';
import { asItems, itemId, itemTitle } from './product';

export type SwimLane = { id: string; name: string; kind?: 'person' | 'agent' | 'tool'; role?: string };
export type SwimTask = {
  id: string;
  lane: string;
  title: string;
  status?: 'queued' | 'active' | 'waiting' | 'done' | 'failed' | 'skipped';
  kind?: 'task' | 'gate' | 'start' | 'end';
  after?: string[];
  duration?: string;
  detail?: string;
};

export type HandoffSwimlanesProps = {
  lanes?: unknown[];
  kind?: string;
  tasks?: unknown[];
  status?: string;
  after?: unknown[];
  title?: string;
  onSelect?: (task: SwimTask | null) => void;
  onApprove?: (task: SwimTask) => void;
  onReject?: (task: SwimTask) => void;
  laneHeight?: number;
  fitHeight?: number;
  className?: string;
  children?: React.ReactNode;
};

const DEFAULT_LANES: SwimLane[] = [
  { id: 'you', name: 'You', kind: 'person', role: 'Owner' },
  { id: 'planner', name: 'Planner', kind: 'agent', role: 'Splits the work' },
  { id: 'coder', name: 'Coder', kind: 'agent', role: 'Writes code' },
  { id: 'writer', name: 'Writer', kind: 'agent', role: 'Docs & changelog' },
  { id: 'reviewer', name: 'Reviewer', kind: 'agent', role: 'Reviews PRs' },
  { id: 'vercel', name: 'Vercel', kind: 'tool', role: 'Deploys' },
];

const DEFAULT_TASKS: SwimTask[] = [
  { id: 'split', lane: 'planner', title: 'Split into tasks', status: 'done' },
  { id: 'fix', lane: 'coder', title: 'Fix invoice rounding', status: 'active', after: ['split'] },
  { id: 'docs', lane: 'writer', title: 'Draft the changelog', status: 'queued', after: ['split'] },
  { id: 'review', lane: 'reviewer', title: 'Review PR #482', status: 'queued', after: ['fix'] },
  { id: 'approve', lane: 'you', title: 'Approve deploy', status: 'waiting', kind: 'gate', after: ['review'] },
  { id: 'deploy', lane: 'vercel', title: 'Deploy to production', status: 'queued', after: ['approve'] },
];

function statusText(status?: string) {
  if (status === 'active') return 'Running';
  if (status === 'waiting') return 'Waiting for you';
  if (status === 'done') return 'Done';
  if (status === 'failed') return 'Failed';
  if (status === 'skipped') return 'Skipped';
  return 'Queued';
}

export function HandoffSwimlanes({
  lanes,
  tasks,
  title = 'Handoffs',
  onSelect,
  onApprove,
  onReject,
  laneHeight = 60,
  className,
}: HandoffSwimlanesProps) {
  const parsedLanes: SwimLane[] = asItems(lanes ?? DEFAULT_LANES).map((lane, index) => ({
    id: itemId(lane, index),
    name: itemTitle(lane),
    kind: (lane.kind as SwimLane['kind']) ?? 'agent',
    role: typeof lane.role === 'string' ? lane.role : undefined,
  }));
  const laneIds = new Set(parsedLanes.map((lane) => lane.id));
  const parsedTasks: SwimTask[] = asItems(tasks ?? DEFAULT_TASKS)
    .map((task, index) => ({
      id: itemId(task, index),
      lane: String(task.lane ?? task.agent ?? parsedLanes[0]?.id ?? ''),
      title: itemTitle(task),
      status: (task.status as SwimTask['status']) ?? 'queued',
      kind: (task.kind as SwimTask['kind']) ?? 'task',
      after: Array.isArray(task.after) ? task.after.map(String) : undefined,
      detail: typeof task.detail === 'string' ? task.detail : undefined,
    }))
    .filter((task, index, list) => laneIds.has(task.lane) && list.findIndex((item) => item.id === task.id) === index);

  const [open, setOpen] = useState<string | null>(null);
  const opener = useRef<HTMLButtonElement | null>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const current = parsedTasks.find((task) => task.id === open) ?? null;
  const laneName = (id: string) => parsedLanes.find((lane) => lane.id === id)?.name ?? id;
  const runState = parsedTasks.some((task) => task.status === 'failed')
    ? 'Failed'
    : parsedTasks.some((task) => task.status === 'waiting')
      ? 'Waiting for you'
      : parsedTasks.some((task) => task.status === 'active')
        ? 'Running'
        : parsedTasks.every((task) => task.status === 'done') && parsedTasks.length
          ? 'Done'
          : 'Queued';
  const doneCount = parsedTasks.filter((task) => task.status === 'done').length;

  const close = () => {
    setOpen(null);
    onSelect?.(null);
    opener.current?.focus();
  };

  useEffect(() => {
    if (!current) return;
    if (current.kind === 'gate' && current.status === 'waiting') {
      cardRef.current?.querySelector<HTMLButtonElement>('[data-approve]')?.focus();
    } else {
      cardRef.current?.focus();
    }
  }, [current]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && open) {
        event.preventDefault();
        close();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  const columns = useMemo(() => {
    const remaining = [...parsedTasks];
    const placed: SwimTask[][] = [];
    while (remaining.length) {
      const ready = remaining.filter((task) => (task.after ?? []).every((id) => placed.flat().some((item) => item.id === id) || !(task.after ?? []).length));
      const column = ready.length ? ready : [remaining[0]];
      placed.push(column);
      column.forEach((task) => {
        const index = remaining.findIndex((item) => item.id === task.id);
        if (index >= 0) remaining.splice(index, 1);
      });
    }
    return placed;
  }, [parsedTasks]);

  if (!parsedLanes.length) {
    return (
      <section className={cn('rounded-2xl border bg-white p-4 dark:border-slate-700 dark:bg-slate-900', className)} aria-label={title}>
        <h2 className="text-sm font-semibold">{title}</h2>
        <p className="mt-2 text-sm text-slate-500">Nothing to hand over yet</p>
      </section>
    );
  }

  return (
    <section className={cn('w-full rounded-2xl border bg-white p-4 dark:border-slate-700 dark:bg-slate-900', className)} aria-label={title}>
      <div className="mb-3 flex items-center justify-between gap-2">
        <h2 className="text-sm font-semibold">{title}</h2>
        <p className="text-xs text-slate-500">{doneCount} of {parsedTasks.length} · {runState}</p>
      </div>
      <p className="sr-only" aria-live="polite">{runState}</p>
      <div className="grid gap-2" style={{ gridTemplateColumns: `7rem repeat(${Math.max(columns.length, 1)}, minmax(0, 1fr))` }}>
        <span />
        {columns.map((_, index) => <span key={index} className="text-center text-[10px] text-slate-400">Step {index + 1}</span>)}
        {parsedLanes.map((lane) => {
          const laneTasks = parsedTasks.filter((task) => task.lane === lane.id);
          return (
            <React.Fragment key={lane.id}>
              <button type="button" className="truncate text-left text-xs font-medium" aria-expanded={false} title={`${lane.name}${lane.role ? ` · ${lane.role}` : ''}`}>
                <span className="hidden min-[520px]:inline">{lane.name}</span>
                <span className="min-[520px]:hidden">{lane.name.slice(0, 1)}</span>
              </button>
              {columns.map((column, columnIndex) => {
                const task = column.find((item) => item.lane === lane.id);
                return (
                  <div key={`${lane.id}-${columnIndex}`} className="flex items-center justify-center" style={{ minHeight: Math.max(48, laneHeight) }}>
                    {task ? (
                      <button
                        type="button"
                        aria-expanded={open === task.id}
                        aria-label={`${task.title} – ${lane.name}, ${statusText(task.status)}`}
                        className={cn(
                          'w-full max-w-[9rem] truncate border px-2 py-1 text-left text-xs',
                          task.kind === 'gate' ? 'rotate-0 rounded-md border-amber-400 bg-amber-50' : 'rounded-lg bg-white',
                          task.status === 'active' && 'border-blue-400 bg-blue-50',
                          task.status === 'waiting' && 'border-amber-400',
                          task.status === 'failed' && 'border-red-400',
                        )}
                        onClick={(event) => {
                          opener.current = event.currentTarget;
                          const next = open === task.id ? null : task;
                          setOpen(next?.id ?? null);
                          onSelect?.(next);
                        }}
                      >
                        {task.kind === 'gate' ? '◆ ' : ''}{task.title}
                        <span className="mt-0.5 block text-[10px] text-slate-500">{statusText(task.status)}</span>
                      </button>
                    ) : null}
                  </div>
                );
              })}
              {!laneTasks.length ? <p className="col-span-full text-xs text-slate-500">Nothing to hand over yet</p> : null}
            </React.Fragment>
          );
        })}
      </div>
      {current ? (
        <div ref={cardRef} tabIndex={-1} className="mt-3 rounded-xl border p-3 text-sm" role="dialog" aria-label={current.title}>
          <p className="font-medium">{current.title}</p>
          <p className="mt-1 text-xs text-slate-500">{laneName(current.lane)} · {statusText(current.status)}</p>
          <p className="mt-1 text-xs text-slate-500">
            Came from {(current.after ?? []).map((id) => parsedTasks.find((task) => task.id === id)?.title ?? id).join(', ') || 'the start'}
            {' · '}
            Goes to {parsedTasks.filter((task) => (task.after ?? []).includes(current.id)).map((task) => task.title).join(', ') || 'the end'}
          </p>
          {current.detail ? <p className="mt-2">{current.detail}</p> : null}
          {current.kind === 'gate' && current.status === 'waiting' ? (
            <div className="mt-2 flex gap-2">
              <Button size="sm" data-approve onClick={() => { onApprove?.(current); close(); }}>Approve</Button>
              <Button size="sm" variant="secondary" onClick={() => { onReject?.(current); close(); }}>Reject</Button>
            </div>
          ) : null}
        </div>
      ) : null}
    </section>
  );
}

export default HandoffSwimlanes;
