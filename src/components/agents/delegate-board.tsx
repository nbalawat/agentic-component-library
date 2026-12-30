import { useState } from 'react';
import { Button } from '../../ui/button';
import { cn } from '../../lib/cn';
import { formatCost } from '../../lib/format';

export type DelegateAgent = { id: string; name: string; model?: string; current?: number; rate?: number };
export type DelegateTask = { id: string; title: string; estimate: number; agentId?: string };

export function DelegateBoard({
  agents,
  tasks,
  onAssign,
  mode,
  defaultMode = 'manual',
  onModeChange,
  formatCost: format = formatCost,
  title = 'Delegate',
  className,
}: {
  agents: DelegateAgent[];
  tasks: DelegateTask[];
  onAssign?: (taskId: string, agentId: string | null) => void;
  mode?: 'auto' | 'manual';
  defaultMode?: 'auto' | 'manual';
  onModeChange?: (mode: 'auto' | 'manual') => void;
  now?: number;
  formatCost?: (amount: number) => string;
  title?: string;
  className?: string;
}) {
  const [internalMode, setInternalMode] = useState(defaultMode);
  const currentMode = mode ?? internalMode;
  const [picked, setPicked] = useState<string | null>(null);
  const unassigned = tasks.filter((task) => !task.agentId);
  return (
    <section className={cn('rounded-2xl border bg-white p-4', className)}>
      <div className="mb-3 flex items-center justify-between">
        <h2 className="font-semibold">{title}</h2>
        <Button
          size="sm"
          variant="secondary"
          role="switch"
          aria-checked={currentMode === 'auto'}
          onClick={() => {
            const next = currentMode === 'auto' ? 'manual' : 'auto';
            if (mode === undefined) setInternalMode(next);
            onModeChange?.(next);
          }}
        >
          Auto
        </Button>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <div>
          <h3 className="mb-2 text-sm font-medium">Unassigned {unassigned.length}</h3>
          <ul className="space-y-2">
            {unassigned.map((task) => (
              <li key={task.id}>
                <button type="button" className={cn('w-full rounded-lg border p-2 text-left text-sm', picked === task.id && 'ring-2 ring-accent')} onClick={() => setPicked(task.id)}>
                  {task.title} · ~{task.estimate} min
                </button>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h3 className="mb-2 text-sm font-medium">Agents</h3>
          <ul className="space-y-2">
            {agents.map((agent) => (
              <li key={agent.id}>
                <button
                  type="button"
                  className="w-full rounded-lg border p-2 text-left text-sm"
                  onClick={() => {
                    if (!picked) return;
                    onAssign?.(picked, agent.id);
                    setPicked(null);
                  }}
                >
                  <div className="font-medium">{agent.name}</div>
                  <div className="text-xs text-slate-500">{agent.model} {agent.rate !== undefined ? format(agent.rate) + '/min' : ''}</div>
                  <ul className="mt-1 text-xs">
                    {tasks.filter((task) => task.agentId === agent.id).map((task) => <li key={task.id}>{task.title}</li>)}
                  </ul>
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
