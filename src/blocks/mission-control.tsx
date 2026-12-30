import { useEffect, useMemo, useState } from 'react';
import { AgentTree } from '../components/agents/agent-tree';
import { Avatar } from '../components/library/avatar';
import { Badge } from '../components/library/badge';
import { Button } from '../components/library/button';
import { Card } from '../components/library/card';
import { elapsedMs, useNow } from '../lib/clock';
import { cn } from '../lib/cn';
import { useContainerWidth } from '../lib/container';
import { formatCost, formatDuration, statusLabel } from '../lib/format';
import type { TreeAgent } from '../lib/tree';
import {
  FilterRadios,
  flattenMission,
  matchesFilter,
  type MissionAgent,
  type MissionEvent,
  type MissionFilter,
} from './shared';
import { AgentRecap, type RecapEvent } from '../components/library/agent-recap';

export type { MissionAgent, MissionEvent, MissionFilter };

export type MissionControlProps = {
  agents: MissionAgent[];
  events: MissionEvent[];
  since: number;
  now?: number;
  filter?: MissionFilter;
  defaultFilter?: MissionFilter;
  onFilterChange?: (filter: MissionFilter) => void;
  onApprove?: (agent: MissionAgent) => void;
  onReject?: (agent: MissionAgent) => void;
  onRetry?: (agent: MissionAgent) => void;
  onDismiss?: (agent: MissionAgent) => void;
  onSelect?: (agent: MissionAgent) => void;
  title?: string;
  className?: string;
};

function toTree(agent: MissionAgent): TreeAgent {
  return { ...agent, children: agent.children?.map(toTree) };
}

function applyHeld(agent: MissionAgent, held: Record<string, MissionAgent['status']>): MissionAgent {
  return {
    ...agent,
    status: held[agent.id] ?? agent.status,
    children: agent.children?.map((child) => applyHeld(child, held)),
  };
}

function leadFor(agents: MissionAgent[], id: string) {
  return agents.find((lead) => lead.id === id || flattenMission([lead]).some((agent) => agent.id === id));
}

export function MissionControl({
  agents,
  events,
  since,
  now,
  filter,
  defaultFilter = 'all',
  onFilterChange,
  onApprove,
  onReject,
  onRetry,
  onDismiss,
  onSelect,
  title = 'Mission control',
  className,
}: MissionControlProps) {
  const clock = useNow(now, true);
  const [inner, setInner] = useState<MissionFilter>(defaultFilter);
  const [openLead, setOpenLead] = useState(agents[0]?.id ?? '');
  const [openInbox, setOpenInbox] = useState<string | null>(null);
  const [held, setHeld] = useState<Record<string, MissionAgent['status']>>({});
  const [pointed, setPointed] = useState<string | null>(null);
  const [picked, setPicked] = useState<string | null>(null);
  useEffect(() => {
    setHeld((currentHeld) => {
      const next = { ...currentHeld };
      for (const agent of flattenMission(agents)) {
        if (next[agent.id] && agent.status === next[agent.id]) delete next[agent.id];
        if (next[agent.id] && agent.status !== 'waiting' && agent.status !== 'failed' && agent.status !== next[agent.id]) delete next[agent.id];
      }
      return next;
    });
  }, [agents]);
  const current = filter ?? inner;
  const setFilter = (next: MissionFilter) => {
    if (filter === undefined) setInner(next);
    onFilterChange?.(next);
  };
  const mapped = useMemo(() => agents.map((agent) => applyHeld(agent, held)), [agents, held]);
  const all = useMemo(() => flattenMission(mapped), [mapped]);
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
  const shownEvents = liveEvents.filter((event) => visible.some((agent) => agent.id === event.agent) || current === 'all');
  const shownLeads = current === 'all' ? mapped : visible;
  const leadSource = shownLeads.find((agent) => agent.id === openLead) ?? shownLeads[0];
  const { ref, width } = useContainerWidth<HTMLElement>();
  const split = width === 0 || width >= 860;
  const beside = width === 0 || width >= 720;
  const lead = leadSource && current !== 'all'
    ? { ...leadSource, children: (leadSource.children ?? []).filter((child) => matchesFilter(child, current)) }
    : leadSource;

  const answer = (agent: MissionAgent, action: 'approve' | 'reject' | 'retry' | 'dismiss') => {
    if (action === 'approve' || action === 'dismiss') setHeld((currentHeld) => ({ ...currentHeld, [agent.id]: 'done' }));
    if (action === 'reject') setHeld((currentHeld) => ({ ...currentHeld, [agent.id]: 'stopped' }));
    if (action === 'retry') setHeld((currentHeld) => ({ ...currentHeld, [agent.id]: 'running' }));
    if (action === 'approve') onApprove?.(agent);
    if (action === 'reject') onReject?.(agent);
    if (action === 'retry') onRetry?.(agent);
    if (action === 'dismiss') onDismiss?.(agent);
  };

  const point = (event: RecapEvent | null) => {
    const id = event?.agent ?? null;
    setPointed(id);
    if (!id) return;
    const leadMatch = leadFor(mapped, id);
    if (leadMatch) setOpenLead(leadMatch.id);
  };

  return (
    <section ref={ref} aria-label={title} className={cn('space-y-4', className)}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-semibold dark:text-slate-100">{title}</h2>
        <FilterRadios value={current} counts={counts} onChange={setFilter} />
      </div>
      <AgentRecap
        events={shownEvents}
        since={since}
        until={clock}
        onPoint={point}
        onAction={(event) => {
          const agent = all.find((item) => item.id === event.agent);
          if (!agent) return;
          if (event.kind === 'needs') answer(agent, 'approve');
          if (event.kind === 'failed') answer(agent, 'retry');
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
      <div className={cn('grid min-w-0 gap-4', split && 'grid-cols-[minmax(0,1fr)_280px]')}>
        <div className="space-y-3">
          <div className={cn('grid gap-2', beside ? 'md:grid-cols-3' : 'grid-cols-1')}>
            {shownLeads.map((agent) => (
              <button
                key={agent.id}
                type="button"
                className={cn(
                  'rounded-xl border p-3 text-left dark:border-slate-700',
                  openLead === agent.id && 'ring-2 ring-accent',
                  pointed && leadFor([agent], pointed)?.id !== agent.id && 'opacity-40',
                )}
                onClick={() => setOpenLead(agent.id)}
              >
                <div className="flex items-center gap-2">
                  <Avatar name={agent.name} src={agent.avatar} size={24} />
                  <span className="font-medium dark:text-slate-100">{agent.name}</span>
                </div>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-300">{agent.task}</p>
                <Badge tone={agent.status === 'running' ? 'info' : agent.status === 'waiting' ? 'warning' : agent.status === 'failed' ? 'danger' : agent.status === 'done' ? 'success' : 'neutral'}>{statusLabel(agent.status)}</Badge>
              </button>
            ))}
          </div>
          {lead ? (
            <div className="min-w-0 overflow-x-auto">
              <AgentTree
                root={toTree(lead)}
                now={clock}
                title={lead.name}
                onSelect={(agent) => {
                  setPicked(agent.id);
                  const found = all.find((item) => item.id === agent.id);
                  if (found) onSelect?.(found);
                }}
                onResolve={(agent, action) => {
                  const found = all.find((item) => item.id === agent.id);
                  if (!found) return;
                  answer(found, action);
                }}
              />
              {picked ? <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">Opened {all.find((agent) => agent.id === picked)?.name ?? picked}: {all.find((agent) => agent.id === picked)?.task}</p> : null}
            </div>
          ) : null}
        </div>
        <section aria-label="Inbox" className="min-h-48 space-y-2">
          <h3 className="font-medium dark:text-slate-100">Needs you {inbox.length}</h3>
          {inbox.map((agent) => {
            const open = openInbox === agent.id;
            return (
              <Card key={agent.id} className={cn('p-3', pointed && pointed !== agent.id && 'opacity-40')}>
                <button
                  type="button"
                  className="w-full text-left"
                  aria-expanded={open}
                  aria-label={`Open ${agent.task}`}
                  onClick={() => setOpenInbox(open ? null : agent.id)}
                >
                  <div className="font-medium dark:text-slate-100">{agent.task}</div>
                  <p className="text-xs text-slate-500 dark:text-slate-300">{agent.ask ?? agent.error}</p>
                  <p className="text-xs text-slate-500 dark:text-slate-300">
                    {agent.status === 'failed' ? 'Failed' : 'Waiting for you'} · {formatDuration(elapsedMs(agent.started, agent.ended, clock) ?? 0)}
                  </p>
                </button>
                {open ? (
                  <div className="mt-2 flex flex-wrap gap-2">
                    {agent.status === 'waiting' ? (
                      <>
                        <Button size="sm" onClick={() => answer(agent, 'approve')}>Approve</Button>
                        <Button size="sm" variant="secondary" onClick={() => answer(agent, 'reject')}>Reject</Button>
                      </>
                    ) : (
                      <>
                        <Button size="sm" onClick={() => answer(agent, 'retry')}>Retry</Button>
                        <Button size="sm" variant="secondary" onClick={() => answer(agent, 'dismiss')}>Dismiss</Button>
                      </>
                    )}
                  </div>
                ) : null}
              </Card>
            );
          })}
          <p className="text-xs text-slate-500 dark:text-slate-300">Fleet cost {formatCost(all.reduce((sum, agent) => sum + (agent.cost ?? 0), 0))}</p>
        </section>
      </div>
    </section>
  );
}
