import React, { useRef, useState } from 'react';
import { Button } from '../../ui/button';
import { cn } from '../../lib/cn';
import { asItems, itemId, itemTitle } from './product';

export type RoadmapLane = {
  id: string;
  name: string;
  agent?: string;
  start?: string | number;
  target?: string;
  progress?: number;
  projected?: string;
  health?: 'on-track' | 'at-risk' | 'off-track' | 'waiting' | 'done';
  needs?: string;
  after?: string | string[];
  status?: string;
};

export type AgentRoadmapProps = {
  title?: string;
  lanes?: unknown[];
  agent?: unknown;
  start?: string;
  progress?: number;
  history?: unknown[];
  health?: string;
  after?: unknown;
  from?: string;
  today?: string;
  grid?: number;
  onAction?: (lane: RoadmapLane) => void;
  onOpen?: (lane: RoadmapLane) => void;
  className?: string;
  children?: React.ReactNode;
};

const MONTHS = ['Dec', 'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov'];

function healthOf(lane: RoadmapLane) {
  if (lane.health) return lane.health;
  if (lane.status === 'done') return 'done';
  if (lane.status === 'waiting' || lane.needs) return 'waiting';
  if ((lane.progress ?? 0) < 0.4) return 'at-risk';
  return 'on-track';
}

export function AgentRoadmap({ title = 'Roadmap', lanes, today = 'Jun 9', onAction, onOpen, className }: AgentRoadmapProps) {
  const rows: RoadmapLane[] = asItems(lanes ?? [
    { id: 'node', name: 'Migrate 1,284 repos to Node 22', agent: 'Build', progress: 0.62, target: 'Aug 14', health: 'on-track' },
    { id: 'embed', name: 'Backfill product embeddings', agent: 'Research', progress: 0.41, target: 'Jul 30', health: 'at-risk' },
    { id: 'docs', name: 'Translate the docs into 6 languages', agent: 'Writer', progress: 0.28, target: 'Sep 2', health: 'waiting', needs: 'Pick the glossary' },
    { id: 'sec', name: 'Security review of 340 pull requests', agent: 'Review', progress: 0.73, target: 'Jul 18', health: 'on-track' },
    { id: 'notes', name: 'Write the v4 release notes', agent: 'Writer', progress: 0.18, target: 'Aug 1', health: 'off-track' },
    { id: 'churn', name: 'Churn analysis for Q2', agent: 'Analyst', progress: 0.55, target: 'Jul 9', health: 'on-track' },
  ]).map((lane, index) => ({
    id: itemId(lane, index),
    name: itemTitle(lane),
    agent: typeof lane.agent === 'string' ? lane.agent : 'Team',
    start: lane.start as string | number | undefined,
    target: typeof lane.target === 'string' ? lane.target : 'Later',
    progress: typeof lane.progress === 'number' ? lane.progress : typeof lane.span === 'number' ? Math.min(1, Number(lane.span) / 7) : 0.4,
    projected: typeof lane.projected === 'string' ? lane.projected : undefined,
    health: lane.health as RoadmapLane['health'],
    needs: typeof lane.needs === 'string' ? lane.needs : lane.status === 'waiting' ? 'Needs you' : undefined,
    after: lane.after as string | string[] | undefined,
    status: typeof lane.status === 'string' ? lane.status : undefined,
  }));
  const [active, setActive] = useState(0);
  const [open, setOpen] = useState<string | null>(null);
  const laneRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const current = rows[active];

  const openLane = (lane: RoadmapLane) => {
    setOpen(open === lane.id ? null : lane.id);
    onOpen?.(lane);
  };

  if (!rows.length) {
    return (
      <section className={cn('rounded-2xl border bg-white p-4', className)}>
        <h2 className="text-sm font-semibold">{title}</h2>
        <p className="mt-2 text-sm text-slate-500">Nothing scheduled</p>
      </section>
    );
  }

  return (
    <section className={cn('rounded-2xl border bg-white p-4 dark:border-slate-700 dark:bg-slate-900', className)}>
      <div className="mb-3 flex items-center justify-between gap-2">
        <h2 className="text-sm font-semibold">{title}</h2>
        <p className="text-xs text-slate-500">Today {today}</p>
      </div>
      <div className="overflow-x-auto">
        <div className="mb-2 grid min-w-[40rem] grid-cols-[12rem_repeat(12,minmax(0,1fr))] gap-1 text-[10px] text-slate-500">
          <span />
          {MONTHS.map((month) => <span key={month}>{month}</span>)}
        </div>
        <ol
          className="min-w-[40rem] space-y-2"
          onKeyDown={(event) => {
            if (event.key === 'ArrowDown') {
              event.preventDefault();
              setActive((value) => Math.min(rows.length - 1, value + 1));
            }
            if (event.key === 'ArrowUp') {
              event.preventDefault();
              setActive((value) => Math.max(0, value - 1));
            }
            if (event.key === 'Home') {
              event.preventDefault();
              setActive(0);
            }
            if (event.key === 'End') {
              event.preventDefault();
              setActive(rows.length - 1);
            }
            if (event.key === 'Escape') {
              setOpen(null);
              if (current) laneRefs.current[current.id]?.focus();
            }
          }}
        >
          {rows.map((lane, index) => {
            const health = healthOf(lane);
            const done = Math.round((lane.progress ?? 0) * 100);
            const late = health === 'off-track' || Boolean(lane.projected);
            return (
              <li key={lane.id}>
                <button
                  ref={(node) => { laneRefs.current[lane.id] = node; }}
                  type="button"
                  aria-expanded={open === lane.id}
                  aria-label={`${lane.name}, ${health}, ${done}% done, ${lane.agent}, target ${lane.target}${late ? ', will land late' : ''}`}
                  className={cn('grid w-full grid-cols-[12rem_1fr] items-center gap-2 text-left text-sm', open && open !== lane.id && 'opacity-50')}
                  onFocus={() => {
                    setActive(index);
                    laneRefs.current[lane.id]?.scrollIntoView?.({ inline: 'nearest', block: 'nearest' });
                  }}
                  onClick={() => openLane(lane)}
                >
                  <span className="truncate font-medium" dir="auto" title={lane.name}>{lane.name}</span>
                  <span className="relative h-7 rounded-md bg-slate-100">
                    <span className={cn('absolute inset-y-0 left-0 rounded-md', health === 'waiting' ? 'bg-amber-200' : health === 'off-track' ? 'bg-rose-200' : health === 'done' ? 'bg-emerald-200' : 'bg-blue-200')} style={{ width: `${Math.max(12, done)}%` }} />
                    {late ? <span className="absolute inset-y-1 right-2 border-t-2 border-dashed border-rose-400" style={{ width: '18%' }} /> : null}
                  </span>
                </button>
                {open === lane.id ? (
                  <div className="mt-2 rounded-xl border p-3 text-sm">
                    <p>{lane.agent} · {done}% · {health} · lands {lane.target}</p>
                    {lane.needs ? (
                      <div className="mt-2 flex items-center gap-2">
                        <p>{lane.needs}</p>
                        <Button size="sm" onClick={() => onAction?.(lane)}>Review</Button>
                      </div>
                    ) : null}
                  </div>
                ) : null}
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}

export default AgentRoadmap;
