import { useRef, useState } from 'react';
import { usePrefersReducedMotion } from '../../lib/motion';
import { Avatar } from '../../ui/avatar';
import { Badge, statusTone } from '../../ui/badge';
import { Button } from '../../ui/button';
import { EmptyState } from '../../ui/empty-state';
import { elapsedMs, useNow } from '../../lib/clock';
import { cn } from '../../lib/cn';
import { formatDuration, statusLabel } from '../../lib/format';

export type LaneAgent = { id: string; name: string; model?: string; avatar?: string };
export type LaneTask = {
  id: string;
  agentId: string;
  title: string;
  status: 'done' | 'running' | 'waiting' | 'failed';
  start: number;
  end?: number;
  handoffTo?: string;
  ask?: string;
  summary?: string[];
};

export function AgentLanes({
  agents,
  tasks,
  span = 30 * 60 * 1000,
  now,
  onApprove,
  onReject,
  onOpen,
  title = 'Agents',
  className,
}: {
  agents: LaneAgent[];
  tasks: LaneTask[];
  span?: number;
  now?: number;
  onApprove?: (task: LaneTask) => void;
  onReject?: (task: LaneTask) => void;
  onOpen?: (task: LaneTask) => void;
  title?: string;
  className?: string;
}) {
  const clock = useNow(now, tasks.some((task) => !task.end));
  const start = clock - span;
  const waiting = tasks.filter((task) => task.status === 'waiting').length;
  const [openId, setOpenId] = useState<string | null>(tasks.find((task) => task.status === 'waiting')?.id ?? null);
  const [tipId, setTipId] = useState<string | null>(null);
  const reduced = usePrefersReducedMotion();
  const buttons = useRef<Record<string, HTMLButtonElement | null>>({});
  return (
    <section className={cn('max-w-[760px] rounded-2xl border bg-white p-4 dark:border-slate-700 dark:bg-slate-900', className)}>
      <div className="mb-3 flex justify-between text-sm">
        <h2 className="font-semibold">{title}</h2>
        <span aria-live="polite">{waiting} need you</span>
      </div>
      {!agents.length || !tasks.length ? <EmptyState title="No agents on the timeline" description="Lanes appear when a run has agents and tasks." /> : null}
      <div className="space-y-3">
        {agents.map((agent) => (
          <div key={agent.id} className="grid grid-cols-[140px_1fr] gap-3 max-[520px]:grid-cols-[40px_1fr]">
            <div>
              <Avatar name={agent.name} src={agent.avatar} size={24} className="hidden max-[520px]:inline-flex" />
              <div className="text-sm font-medium max-[520px]:sr-only">{agent.name}</div>
              <div className="text-xs text-slate-500 max-[520px]:hidden">{agent.model}</div>
              {!tasks.some((task) => task.agentId === agent.id && (task.status === 'running' || task.status === 'waiting')) ? (
                <span className="text-xs text-slate-500">Idle</span>
              ) : null}
            </div>
            <ul aria-label={agent.name} className={cn('relative min-w-0 overflow-x-auto overflow-y-visible rounded-lg bg-slate-50', tasks.some((task) => task.agentId === agent.id && task.status === 'waiting') ? 'min-h-36' : 'min-h-12')}>
              {tasks.filter((task) => task.agentId === agent.id).map((task) => {
                const left = Math.max(0, ((task.start - start) / span) * 100);
                const width = Math.max(8, ((((task.end ?? clock) - task.start) / span) * 100));
                const open = openId === task.id;
                return (
                  <li key={task.id} className={cn('absolute top-2 min-w-[9.5rem]', left < 4 && 'opacity-40', !reduced && 'transition-[left,width,opacity] duration-500')} style={{ left: `${Math.min(left, 62)}%`, width: `${Math.min(Math.max(width, 28), 100 - Math.min(left, 62))}%` }} data-clock={reduced ? 'still' : 'slide'}>
                    <button
                      type="button"
                      ref={(node) => { buttons.current[task.id] = node; }}
                      aria-expanded={task.status === 'waiting' ? open : undefined}
                      aria-label={`${agent.name}, ${task.title}, ${statusLabel(task.status)}, ${formatDuration(elapsedMs(task.start, task.end, clock) ?? 0)}`}
                      className={cn(
                        'w-full rounded-md border bg-white px-2 py-1 text-left text-xs dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100',
                        task.status === 'running' && !reduced && 'shimmer-slide',
                        task.status === 'waiting' && !reduced && 'ring-2 ring-amber-300 animate-pulse',
                      )}
                      onClick={() => {
                        if (task.status === 'waiting') setOpenId(open ? null : task.id);
                        else {
                          setTipId(tipId === task.id ? null : task.id);
                          onOpen?.(task);
                        }
                      }}
                      onKeyDown={(event) => {
                        if (event.key === 'Enter' && task.status !== 'waiting') {
                          event.preventDefault();
                          setTipId(task.id);
                        }
                        if (event.key === 'Escape' && (open || tipId === task.id)) {
                          event.preventDefault();
                          setOpenId(null);
                          setTipId(null);
                          buttons.current[task.id]?.focus();
                        }
                      }}
                    >
                      <span className="block truncate">{task.title}</span>
                      <span className="mt-0.5 flex flex-wrap items-center gap-1">
                        <Badge tone={statusTone(task.status)}>{statusLabel(task.status)}</Badge>
                        <span className="text-slate-500">{formatDuration(elapsedMs(task.start, task.end, clock) ?? 0)}</span>
                      </span>
                    </button>
                    {tipId === task.id && task.status !== 'waiting' ? (
                      <div role="tooltip" className="mt-1 rounded-md border bg-white p-2 text-xs dark:border-slate-600 dark:bg-slate-800">
                        {(task.summary ?? [task.title]).map((line) => <p key={line}>{line}</p>)}
                      </div>
                    ) : null}
                    {task.status === 'waiting' && open ? (
                      <div role="dialog" aria-label={task.ask || 'Approval'} className="mt-1 rounded-md border bg-white p-2 text-xs dark:border-slate-600 dark:bg-slate-800">
                        <p>{task.ask}</p>
                        <div className="mt-1 flex gap-1">
                          <Button size="sm" autoFocus onClick={() => { onApprove?.(task); setOpenId(null); buttons.current[task.id]?.focus(); }}>Approve</Button>
                          <Button size="sm" variant="secondary" onClick={() => { onReject?.(task); setOpenId(null); buttons.current[task.id]?.focus(); }}>Reject</Button>
                        </div>
                      </div>
                    ) : null}
                    {task.handoffTo ? (
                      <>
                        <span className="sr-only">Hands off to {task.handoffTo}</span>
                        <svg aria-hidden data-handoff={task.handoffTo} className="pointer-events-none absolute left-full top-3 h-8 w-10 overflow-visible">
                          <path d="M 0 8 C 16 8, 16 24, 36 24" fill="none" stroke="#38bdf8" strokeWidth="1.5" strokeDasharray={reduced ? undefined : '4 3'} className={reduced ? undefined : 'handoff-flow'} data-flow={reduced ? 'still' : 'flow'} />
                        </svg>
                      </>
                    ) : null}
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}
