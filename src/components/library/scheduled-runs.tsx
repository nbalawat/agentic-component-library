import React, { useMemo, useState } from 'react';
import { cn } from '../../lib/cn';
import { asItems, itemId, itemTitle } from './product';

export type ScheduledTask = {
  id: string;
  title: string;
  usage?: number;
  agent?: string;
  detail?: string;
  at?: { day: number; session: number };
};

export type ScheduledPart = { task: ScheduledTask; day: number; session: number; usage: number; part: number; parts: number };

export type ScheduledRunsProps = {
  tasks?: unknown[];
  usage?: number;
  days?: unknown;
  sessions?: unknown[];
  now?: { day: number; session: number };
  limit?: number;
  minPiece?: number;
  agents?: unknown[];
  defaultMode?: 'auto' | 'manual';
  autoRun?: boolean | number;
  loop?: boolean;
  title?: string;
  note?: string;
  onScheduled?: (parts: ScheduledPart[]) => void;
  onPlace?: (task: ScheduledTask, parts: ScheduledPart[]) => void;
  onMove?: (part: ScheduledPart, to: { day: number; session: number }) => void;
  className?: string;
  children?: React.ReactNode;
};

const DEFAULT_TASKS: ScheduledTask[] = [
  { id: 'oauth', title: 'Migrate auth to OAuth 2.1', usage: 140, agent: 'Claude Code', detail: 'Move every login to PKCE and keep the old tokens working', at: { day: 0, session: 0 } },
  { id: 'api', title: 'Public API reference', usage: 85, agent: 'Codex', detail: 'Every endpoint with a curl and an SDK example', at: { day: 0, session: 1 } },
  { id: 'flaky', title: 'Fix the flaky checkout suite', usage: 35, agent: 'Claude Code', detail: 'Find why 12 tests fail one run in twenty and fix them', at: { day: 1, session: 0 } },
  { id: 'themes', title: 'Support themes for October', usage: 25, agent: 'Gemini CLI', detail: 'Cluster 480 tickets into themes, with quotes for each', at: { day: 1, session: 1 } },
  { id: 'billing', title: 'Split billing into a service', usage: 90, agent: 'Claude Code', detail: 'Move invoices, usage and webhooks out of the monolith', at: { day: 2, session: 0 } },
  { id: 'notes', title: 'November changelog', usage: 20, agent: 'Gemini CLI', detail: 'Everything merged since November 1, grouped for skimmers', at: { day: 2, session: 2 } },
];

export function ScheduledRuns({
  tasks,
  days = ['Mon', 'Tue', 'Wed'],
  sessions = ['07:00', '12:00', '17:00'],
  now = { day: 0, session: 1 },
  limit = 100,
  defaultMode = 'auto',
  title = 'This week',
  note = '5-hour sessions',
  onScheduled,
  onMove,
  className,
}: ScheduledRunsProps) {
  const parsed: ScheduledTask[] = asItems(tasks ?? DEFAULT_TASKS).map((task, index) => ({
    id: itemId(task, index),
    title: itemTitle(task),
    usage: typeof task.usage === 'number' ? task.usage : 30,
    agent: typeof task.agent === 'string' ? task.agent : 'Agent',
    detail: typeof task.detail === 'string' ? task.detail : typeof task.cadence === 'string' ? String(task.cadence) : undefined,
    at: task.at && typeof task.at === 'object' ? task.at as { day: number; session: number } : { day: index % 3, session: index % 3 },
  }));
  const dayNames = asItems(days).length ? asItems(days).map((day) => itemTitle(day)) : ['Mon', 'Tue', 'Wed'];
  const sessionNames = asItems(sessions).length ? asItems(sessions).map((session) => itemTitle(session)) : ['07:00', '12:00', '17:00'];
  const [mode, setMode] = useState<'auto' | 'manual'>(defaultMode);
  const [placed, setPlaced] = useState(parsed);
  const [open, setOpen] = useState<string | null>(null);
  const [held, setHeld] = useState<string | null>(null);
  const [aim, setAim] = useState(now);
  const [announce, setAnnounce] = useState('');
  const agents = [...new Set(placed.map((task) => task.agent).filter(Boolean))] as string[];
  const [agentFilter, setAgentFilter] = useState<string | null>(null);
  const stack = placed.filter((task) => !task.at);
  const visible = placed.filter((task) => task.at && (!agentFilter || task.agent === agentFilter));

  const parts = useMemo<ScheduledPart[]>(() => visible.map((task) => ({
    task,
    day: task.at!.day,
    session: task.at!.session,
    usage: Math.min(limit, task.usage ?? 0),
    part: 1,
    parts: (task.usage ?? 0) > limit ? 2 : 1,
  })), [limit, visible]);

  const cell = (day: number, session: number) => visible.filter((task) => task.at?.day === day && task.at?.session === session);
  const past = (day: number, session: number) => day < now.day || (day === now.day && session < now.session);

  const drop = (task: ScheduledTask, to: { day: number; session: number }) => {
    if (past(to.day, to.session) || cell(to.day, to.session).length >= 2) {
      setAnnounce(`${task.title} cannot move there`);
      return;
    }
    const next = placed.map((item) => item.id === task.id ? { ...item, at: to } : item);
    setPlaced(next);
    const part = { task, day: to.day, session: to.session, usage: task.usage ?? 0, part: 1, parts: 1 };
    onMove?.(part, to);
    onScheduled?.(parts);
    setAnnounce(`${task.title} landed on ${dayNames[to.day]} ${sessionNames[to.session]}`);
    setHeld(null);
  };

  return (
    <section className={cn('rounded-2xl border bg-white p-4 dark:border-slate-700 dark:bg-slate-900', className)}>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-sm font-semibold">{title}</h2>
          <p className="text-xs text-slate-500">{note} · {parsed.length} tasks</p>
        </div>
        <div role="radiogroup" aria-label="Schedule mode" className="flex gap-1">
          {(['auto', 'manual'] as const).map((item) => (
            <button
              key={item}
              type="button"
              role="radio"
              aria-checked={mode === item}
              className={cn('rounded-md border px-2 py-1 text-xs capitalize', mode === item && 'bg-blue-50')}
              onClick={() => setMode(item)}
              onKeyDown={(event) => {
                if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
                  event.preventDefault();
                  setMode(item === 'auto' ? 'manual' : 'auto');
                }
              }}
            >
              {item}
            </button>
          ))}
        </div>
      </div>
      <div className="mb-3 flex flex-wrap gap-1">
        {agents.map((agent) => (
          <button key={agent} type="button" aria-pressed={agentFilter === agent} className={cn('rounded-full border px-2 py-0.5 text-xs', agentFilter === agent && 'bg-blue-50')} onClick={() => setAgentFilter(agentFilter === agent ? null : agent)}>
            {agent}
          </button>
        ))}
      </div>
      <div className="grid gap-3 md:grid-cols-[12rem_1fr]">
        <div className="max-h-72 overflow-auto rounded-xl border p-2">
          <p className="text-xs font-semibold">To schedule {stack.length}</p>
          {stack.length ? stack.map((task) => (
            <button key={task.id} type="button" className="mt-2 block w-full rounded-lg border px-2 py-1 text-left text-xs" onClick={() => setOpen(task.id)}>{task.title}</button>
          )) : <p className="mt-2 text-xs text-slate-500">Everything&apos;s scheduled</p>}
        </div>
        <div className="overflow-x-auto">
          <div role="grid" aria-label="Week sessions" className="min-w-[28rem]">
            <div role="row" className="grid gap-1" style={{ gridTemplateColumns: `4rem repeat(${dayNames.length}, minmax(0, 1fr))` }}>
              <span role="columnheader">Session</span>
              {dayNames.map((day) => <span key={day} role="columnheader" className="text-xs font-medium">{day}</span>)}
            </div>
            {sessionNames.map((session, sessionIndex) => (
              <div key={session} role="row" className="mt-1 grid gap-1" style={{ gridTemplateColumns: `4rem repeat(${dayNames.length}, minmax(0, 1fr))` }}>
                <span role="rowheader" className="text-xs text-slate-500">{session}</span>
                {dayNames.map((day, dayIndex) => {
                  const over = past(dayIndex, sessionIndex);
                  const running = now.day === dayIndex && now.session === sessionIndex;
                  return (
                    <div
                      key={`${day}-${session}`}
                      role="gridcell"
                      className={cn('min-h-16 rounded-lg border p-1', over && 'bg-slate-50 opacity-60', running && 'border-red-400', held && aim.day === dayIndex && aim.session === sessionIndex && 'ring-2 ring-accent')}
                    >
                      {running ? <span className="mb-1 block h-0.5 bg-red-500" aria-hidden /> : null}
                      {cell(dayIndex, sessionIndex).map((task) => (
                        <button
                          key={task.id}
                          type="button"
                          className="mb-1 block w-full rounded-md border bg-white px-1 py-1 text-left text-[11px]"
                          aria-label={over ? `${task.title}. This session is over, so it can't be moved.` : `${task.title}. Enter shows the details. Space picks it up to move it.`}
                          onClick={() => setOpen(open === task.id ? null : task.id)}
                          onKeyDown={(event) => {
                            if (event.key === 'Enter') {
                              event.preventDefault();
                              setOpen(open === task.id ? null : task.id);
                            }
                            if (event.key === ' ' && !over) {
                              event.preventDefault();
                              if (held === task.id) drop(task, aim);
                              else {
                                setHeld(task.id);
                                setAim({ day: dayIndex, session: sessionIndex });
                                setAnnounce(`Picked up ${task.title}`);
                              }
                            }
                            if (held === task.id) {
                              if (event.key === 'ArrowRight') setAim((value) => ({ ...value, day: Math.min(dayNames.length - 1, value.day + 1) }));
                              if (event.key === 'ArrowLeft') setAim((value) => ({ ...value, day: Math.max(0, value.day - 1) }));
                              if (event.key === 'ArrowDown') setAim((value) => ({ ...value, session: Math.min(sessionNames.length - 1, value.session + 1) }));
                              if (event.key === 'ArrowUp') setAim((value) => ({ ...value, session: Math.max(0, value.session - 1) }));
                              if (event.key === 'Escape') {
                                setHeld(null);
                                setAnnounce(`Put ${task.title} back`);
                              }
                            }
                          }}
                        >
                          {task.title}
                          <span className="block text-slate-500">{task.agent} · {task.usage}%</span>
                        </button>
                      ))}
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      </div>
      {open ? (
        <div className="mt-3 rounded-xl border p-3 text-sm">
          {(() => {
            const task = placed.find((item) => item.id === open);
            return task ? <p>{task.title} · {task.agent} · {task.detail ?? 'No detail'} · {task.usage}% of a session</p> : null;
          })()}
        </div>
      ) : null}
      <p className="sr-only" aria-live="polite">{announce}</p>
    </section>
  );
}

export default ScheduledRuns;
