import { Badge, statusTone } from '../../ui/badge';
import { Button } from '../../ui/button';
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
  return (
    <section className={cn('rounded-2xl border bg-white p-4', className)}>
      <div className="mb-3 flex justify-between text-sm">
        <h2 className="font-semibold">{title}</h2>
        <span aria-live="polite">{waiting} need you</span>
      </div>
      <div className="space-y-3">
        {agents.map((agent) => (
          <div key={agent.id} aria-label={agent.name} className="grid grid-cols-[140px_1fr] gap-3">
            <div>
              <div className="text-sm font-medium">{agent.name}</div>
              <div className="text-xs text-slate-500">{agent.model}</div>
            </div>
            <ul className="relative min-h-12 rounded-lg bg-slate-50">
              {tasks.filter((task) => task.agentId === agent.id).map((task) => {
                const left = Math.max(0, ((task.start - start) / span) * 100);
                const width = Math.max(8, ((((task.end ?? clock) - task.start) / span) * 100));
                return (
                  <li key={task.id} className="absolute top-2" style={{ left: `${left}%`, width: `${Math.min(width, 100 - left)}%` }}>
                    <button
                      type="button"
                      className="w-full rounded-md border bg-white px-2 py-1 text-left text-xs"
                      onClick={() => (task.status === 'waiting' ? undefined : onOpen?.(task))}
                    >
                      <span className="block truncate">{task.title}</span>
                      <Badge tone={statusTone(task.status)}>{statusLabel(task.status)}</Badge>
                      <span className="ml-1 text-slate-500">{formatDuration(elapsedMs(task.start, task.end, clock) ?? 0)}</span>
                    </button>
                    {task.status === 'waiting' ? (
                      <div role="dialog" aria-label={task.ask || 'Approval'} className="mt-1 rounded-md border bg-white p-2 text-xs">
                        <p>{task.ask}</p>
                        <div className="mt-1 flex gap-1">
                          <Button size="sm" onClick={() => onApprove?.(task)}>Approve</Button>
                          <Button size="sm" variant="secondary" onClick={() => onReject?.(task)}>Reject</Button>
                        </div>
                      </div>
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
