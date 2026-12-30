import { useMemo, useState } from 'react';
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
import { AgentRecap } from '../components/library/agent-recap';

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
  title?: string;
  className?: string;
};

function toTree(agent: MissionAgent): TreeAgent {
  return { ...agent, children: agent.children?.map(toTree) };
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
  title = 'Mission control',
  className,
}: MissionControlProps) {
  const clock = useNow(now, true);
  const [inner, setInner] = useState<MissionFilter>(defaultFilter);
  const [openLead, setOpenLead] = useState(agents[0]?.id ?? '');
  const [openInbox, setOpenInbox] = useState<string | null>(null);
  const current = filter ?? inner;
  const setFilter = (next: MissionFilter) => {
    if (filter === undefined) setInner(next);
    onFilterChange?.(next);
  };
  const all = useMemo(() => flattenMission(agents), [agents]);
  const counts = {
    all: all.length,
    running: all.filter((agent) => agent.status === 'running').length,
    waiting: all.filter((agent) => agent.status === 'waiting' || agent.status === 'failed').length,
    failed: all.filter((agent) => agent.status === 'failed').length,
  };
  const visible = all.filter((agent) => matchesFilter(agent, current));
  const inbox = visible.filter((agent) => agent.status === 'waiting' || agent.status === 'failed');
  const shownEvents = events.filter((event) => visible.some((agent) => agent.id === event.agent) || current === 'all');
  const shownLeads = current === 'all' ? agents : visible;
  const leadSource = shownLeads.find((agent) => agent.id === openLead) ?? shownLeads[0];
  const { ref, width } = useContainerWidth<HTMLElement>();
  const split = width === 0 || width >= 860;
  const lead = leadSource && current !== 'all'
    ? { ...leadSource, children: (leadSource.children ?? []).filter((child) => matchesFilter(child, current)) }
    : leadSource;

  return (
    <section ref={ref} aria-label={title} className={cn('space-y-4', className)}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-semibold dark:text-slate-100">{title}</h2>
        <FilterRadios value={current} counts={counts} onChange={setFilter} />
      </div>
      <AgentRecap events={shownEvents} since={since} />
      <div className={cn('grid min-w-0 gap-4', split && 'grid-cols-[minmax(0,1fr)_280px]')}>
        <div className="space-y-3">
          <div className="grid gap-2 md:grid-cols-3">
            {shownLeads.map((agent) => (
              <button
                key={agent.id}
                type="button"
                className={cn('rounded-xl border p-3 text-left', openLead === agent.id && 'ring-2 ring-accent')}
                onClick={() => setOpenLead(agent.id)}
              >
                <div className="flex items-center gap-2">
                  <Avatar name={agent.name} src={agent.avatar} size={24} />
                  <span className="font-medium dark:text-slate-100">{agent.name}</span>
                </div>
                <p className="mt-1 text-xs text-slate-500">{agent.task}</p>
                <Badge tone={agent.status === 'running' ? 'info' : agent.status === 'waiting' ? 'warning' : agent.status === 'failed' ? 'danger' : agent.status === 'done' ? 'success' : 'neutral'}>{statusLabel(agent.status)}</Badge>
              </button>
            ))}
          </div>
          {lead ? <div className="min-w-0 overflow-x-auto"><AgentTree root={toTree(lead)} now={clock} title={lead.name} onResolve={(agent, action) => {
            const found = all.find((item) => item.id === agent.id);
            if (!found) return;
            if (action === 'approve') onApprove?.(found);
            if (action === 'reject') onReject?.(found);
            if (action === 'retry') onRetry?.(found);
            if (action === 'dismiss') onDismiss?.(found);
          }} /></div> : null}
        </div>
        <section aria-label="Inbox" className="min-h-48 space-y-2">
          <h3 className="font-medium">Needs you {inbox.length}</h3>
          {inbox.map((agent) => {
            const open = openInbox === agent.id;
            return (
              <Card key={agent.id} className="p-3">
                <button
                  type="button"
                  className="w-full text-left"
                  aria-expanded={open}
                  aria-label={`Open ${agent.task}`}
                  onClick={() => setOpenInbox(open ? null : agent.id)}
                >
                  <div className="font-medium dark:text-slate-100">{agent.task}</div>
                  <p className="text-xs text-slate-500">{agent.ask ?? agent.error}</p>
                  <p className="text-xs text-slate-500">
                    {agent.status === 'failed' ? 'Failed' : 'Waiting for you'} · {formatDuration(elapsedMs(agent.started, agent.ended, clock) ?? 0)}
                  </p>
                </button>
                {open ? (
                  <div className="mt-2 flex flex-wrap gap-2">
                    {agent.status === 'waiting' ? (
                      <>
                        <Button size="sm" onClick={() => onApprove?.(agent)}>Approve</Button>
                        <Button size="sm" variant="secondary" onClick={() => onReject?.(agent)}>Reject</Button>
                      </>
                    ) : (
                      <>
                        <Button size="sm" onClick={() => onRetry?.(agent)}>Retry</Button>
                        <Button size="sm" variant="secondary" onClick={() => onDismiss?.(agent)}>Dismiss</Button>
                      </>
                    )}
                  </div>
                ) : null}
              </Card>
            );
          })}
          <p className="text-xs text-slate-500">Fleet cost {formatCost(all.reduce((sum, agent) => sum + (agent.cost ?? 0), 0))}</p>
        </section>
      </div>
    </section>
  );
}
