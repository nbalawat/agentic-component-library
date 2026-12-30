import { useMemo, useState } from 'react';
import { AgentLanes, type LaneAgent, type LaneTask } from '../components/agents/agent-lanes';
import { Button } from '../components/library/button';
import { Card } from '../components/library/card';
import { elapsedMs, useNow } from '../lib/clock';
import { cn } from '../lib/cn';
import { useContainerWidth } from '../lib/container';
import { formatDuration } from '../lib/format';
import {
  FilterRadios,
  flattenMission,
  matchesFilter,
  type MissionAgent,
  type MissionEvent,
  type MissionFilter,
} from './shared';
import { AgentRecap, type RecapEvent } from '../components/library/agent-recap';

export type MissionTimelineProps = {
  agents: MissionAgent[];
  events: MissionEvent[];
  since: number;
  now?: number;
  span?: number;
  filter?: MissionFilter;
  defaultFilter?: MissionFilter;
  onFilterChange?: (filter: MissionFilter) => void;
  onApprove?: (agent: MissionAgent) => void;
  onReject?: (agent: MissionAgent) => void;
  onRetry?: (agent: MissionAgent) => void;
  onDismiss?: (agent: MissionAgent) => void;
  title?: string;
  className?: string;
};

export function MissionTimeline({
  agents,
  events,
  since,
  now,
  span = 30 * 60 * 1000,
  filter,
  defaultFilter = 'all',
  onFilterChange,
  onApprove,
  onReject,
  onRetry,
  onDismiss,
  title = 'Mission timeline',
  className,
}: MissionTimelineProps) {
  const clock = useNow(now, true);
  const [inner, setInner] = useState<MissionFilter>(defaultFilter);
  const [openInbox, setOpenInbox] = useState<string | null>(null);
  const [held, setHeld] = useState<Record<string, MissionAgent['status']>>({});
  const [pointed, setPointed] = useState<string | null>(null);
  const current = filter ?? inner;
  const setFilter = (next: MissionFilter) => {
    if (filter === undefined) setInner(next);
    onFilterChange?.(next);
  };
  const all = useMemo(() => flattenMission(agents).map((agent) => (held[agent.id] ? { ...agent, status: held[agent.id] } : agent)), [agents, held]);
  const counts = {
    all: all.length,
    running: all.filter((agent) => agent.status === 'running').length,
    waiting: all.filter((agent) => agent.status === 'waiting' || agent.status === 'failed').length,
    failed: all.filter((agent) => agent.status === 'failed').length,
  };
  const visible = all.filter((agent) => matchesFilter(agent, current));
  const inbox = visible.filter((agent) => agent.status === 'waiting' || agent.status === 'failed');
  const liveEvents = events.map((event) => {
    const agent = all.find((item) => item.id === event.agent);
    if (!agent) return event;
    if (agent.status === 'waiting') return { ...event, kind: 'needs' as const };
    if (agent.status === 'failed') return { ...event, kind: 'failed' as const };
    if (event.kind === 'needs' || event.kind === 'failed') return { ...event, kind: 'done' as const };
    return event;
  });
  const laneAgents: LaneAgent[] = visible.map((agent) => ({ id: agent.id, name: agent.name, model: agent.model, avatar: agent.avatar }));
  const { ref, width } = useContainerWidth<HTMLElement>();
  const split = width === 0 || width >= 860;
  const tasks: LaneTask[] = visible.flatMap((agent) =>
    (agent.tasks ?? [{ id: `${agent.id}-task`, title: agent.task, status: agent.status === 'done' || agent.status === 'failed' || agent.status === 'waiting' ? agent.status : 'running', start: agent.started ?? clock - 60_000, end: agent.ended, ask: agent.ask }]).map((task) => ({
      id: task.id,
      agentId: agent.id,
      title: task.title,
      status: task.status,
      start: task.start,
      end: task.end,
      ask: task.ask,
    })),
  );

  return (
    <section ref={ref} aria-label={title} className={cn('space-y-4 dark:text-slate-100', className)}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-semibold">{title}</h2>
        <p className="text-sm text-slate-500">Last {Math.max(1, Math.round(span / 60000))}m</p>
        <FilterRadios value={current} counts={counts} onChange={setFilter} />
      </div>
      <AgentRecap
        events={liveEvents.filter((event) => visible.some((agent) => agent.id === event.agent) || current === 'all')}
        since={since}
        until={clock}
        onPoint={(event: RecapEvent | null) => setPointed(event?.agent ?? null)}
        onAction={(event) => {
          const agent = all.find((item) => item.id === event.agent);
          if (!agent) return;
          if (event.kind === 'needs') {
            setHeld((currentHeld) => ({ ...currentHeld, [agent.id]: 'done' }));
            onApprove?.(agent);
          }
          if (event.kind === 'failed') {
            setHeld((currentHeld) => ({ ...currentHeld, [agent.id]: 'running' }));
            onRetry?.(agent);
          }
        }}
        onUndo={(event) => {
          if (!event.agent) return;
          setHeld((currentHeld) => {
            const next = { ...currentHeld };
            delete next[event.agent!];
            return next;
          });
        }}
      />
      <div className={cn('grid min-w-0 gap-4 overflow-x-auto', split && 'grid-cols-[minmax(0,1fr)_280px]')}>
        <AgentLanes
          agents={laneAgents}
          tasks={tasks}
          span={span}
          now={clock}
          title="Lanes"
          onApprove={(task) => {
            const agent = all.find((item) => item.id === task.agentId);
            if (agent) {
              setHeld((currentHeld) => ({ ...currentHeld, [agent.id]: 'done' }));
              onApprove?.(agent);
            }
          }}
          onReject={(task) => {
            const agent = all.find((item) => item.id === task.agentId);
            if (agent) onReject?.(agent);
          }}
        />
        <section aria-label="Inbox" className="min-h-48 space-y-2">
          <h3 className="font-medium">Needs you {inbox.length}</h3>
          {inbox.map((agent) => {
            const open = openInbox === agent.id;
            return (
              <Card key={agent.id} className={cn('p-3', pointed && pointed !== agent.id && 'opacity-40')}>
                <button type="button" className="w-full text-left" aria-expanded={open} aria-label={`Open ${agent.task}`} onClick={() => setOpenInbox(open ? null : agent.id)}>
                  <div className="font-medium">{agent.task}</div>
                  <p className="text-xs text-slate-500">{agent.ask ?? agent.error}</p>
                  <p className="text-xs text-slate-500">{formatDuration(elapsedMs(agent.started, agent.ended, clock) ?? 0)}</p>
                </button>
                {open ? (
                  <div className="mt-2 flex gap-2">
                    {agent.status === 'waiting' ? (
                      <>
                        <Button size="sm" onClick={() => { setHeld((currentHeld) => ({ ...currentHeld, [agent.id]: 'done' })); onApprove?.(agent); }}>Approve</Button>
                        <Button size="sm" variant="secondary" onClick={() => onReject?.(agent)}>Reject</Button>
                      </>
                    ) : (
                      <>
                        <Button size="sm" onClick={() => { setHeld((currentHeld) => ({ ...currentHeld, [agent.id]: 'running' })); onRetry?.(agent); }}>Retry</Button>
                        <Button size="sm" variant="secondary" onClick={() => { setHeld((currentHeld) => ({ ...currentHeld, [agent.id]: 'done' })); onDismiss?.(agent); }}>Dismiss</Button>
                      </>
                    )}
                  </div>
                ) : null}
              </Card>
            );
          })}
        </section>
      </div>
    </section>
  );
}
