import { useEffect, useMemo, useRef, useState } from 'react';
import { ChevronDown, ChevronRight } from 'lucide-react';
import { Avatar } from '../../ui/avatar';
import { Badge, statusTone } from '../../ui/badge';
import { Button } from '../../ui/button';
import { Dialog } from '../../ui/dialog';
import { elapsedMs, useNow } from '../../lib/clock';
import { cn } from '../../lib/cn';
import { formatCost, formatDuration, statusLabel } from '../../lib/format';
import { usePrefersReducedMotion } from '../../lib/motion';
import { branchCost, collectAgents, descendantIds, treeTotals, type TreeAgent } from '../../lib/tree';

export type { TreeAgent };
export type ResolveAction = 'approve' | 'reject' | 'retry' | 'dismiss';

export type AgentTreeProps = {
  root: TreeAgent;
  collapsed?: string[];
  defaultCollapsed?: string[];
  onCollapsedChange?: (collapsed: string[]) => void;
  onResolve?: (agent: TreeAgent, action: ResolveAction) => void;
  onSelect?: (agent: TreeAgent) => void;
  now?: number;
  formatCost?: (amount: number) => string;
  title?: string;
  className?: string;
};

function branchRunning(agent: TreeAgent): boolean {
  return agent.status === 'running' || (agent.children ?? []).some(branchRunning);
}

function AgentCard({
  agent,
  depth,
  now,
  format,
  collapsed,
  onToggle,
  onSelect,
  onOpenResolve,
  resolveOpen,
  reduced,
}: {
  agent: TreeAgent;
  depth: number;
  now: number;
  format: (amount: number) => string;
  collapsed: Set<string>;
  onToggle: (id: string) => void;
  onSelect?: (agent: TreeAgent) => void;
  onOpenResolve: (agent: TreeAgent) => void;
  resolveOpen?: string | null;
  reduced: boolean;
}) {
  const children = agent.children ?? [];
  const folded = collapsed.has(agent.id);
  const muted = agent.status === 'queued' || agent.status === 'stopped';
  const duration = elapsedMs(agent.started, agent.ended, now);
  const cost = children.length ? branchCost(agent) : agent.cost;
  const climbing = branchRunning(agent);

  return (
    <div className={cn('agent-tree-node', depth > 0 && 'agent-tree-child')} data-depth={depth}>
      <div
        role="treeitem"
        aria-label={`${agent.name}: ${statusLabel(agent.status)}`}
        aria-expanded={children.length ? !folded : undefined}
        aria-selected={undefined}
        tabIndex={0}
        className={cn(
          'w-[220px] rounded-xl border bg-white p-3 shadow-sm dark:bg-slate-900',
          muted && 'opacity-60',
          !reduced && 'transition-transform',
        )}
        onClick={() => onSelect?.(agent)}
        onKeyDown={(event) => {
          if (!onSelect) return;
          if (event.key === 'Enter') {
            event.preventDefault();
            onSelect(agent);
          }
        }}
      >
        <div className="flex items-start gap-2">
          <Avatar name={agent.name} src={agent.avatar} seed={agent.id} size={24} />
          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between gap-2">
              <div className="truncate text-sm font-medium">{agent.name}</div>
              {agent.status === 'waiting' || agent.status === 'failed' ? (
                <button
                  type="button"
                  className="rounded-full"
                  aria-expanded={resolveOpen === agent.id}
                  aria-haspopup="dialog"
                  onClick={(event) => {
                    event.stopPropagation();
                    onOpenResolve(agent);
                  }}
                >
                  <Badge tone={statusTone(agent.status)}>{statusLabel(agent.status)}</Badge>
                </button>
              ) : (
                <Badge tone={statusTone(agent.status)} live={agent.status === 'running'}>
                  {statusLabel(agent.status)}
                </Badge>
              )}
            </div>
            {agent.model ? <div className="text-xs text-slate-500">{agent.model}</div> : null}
          </div>
        </div>
        <p className="mt-2 line-clamp-2 text-sm text-slate-700 dark:text-slate-200">{agent.task}</p>
        <div className="mt-2 flex items-center justify-between text-xs text-slate-500">
          <span className={cn(climbing && !reduced && 'animate-pulse')}>
            {cost === undefined ? '–' : format(cost)}
            {duration !== undefined ? ` · ${formatDuration(duration)}` : ''}
          </span>
          {children.length ? (
            <button
              type="button"
              className="inline-flex items-center gap-1 rounded px-1 hover:bg-slate-100"
              aria-label={folded ? `Show ${children.length} sub-agents of ${agent.name}` : `Fold the sub-agents of ${agent.name}`}
              onClick={(event) => {
                event.stopPropagation();
                onToggle(agent.id);
              }}
              onKeyDown={(event) => {
                if (event.key === 'Enter' || event.key === ' ') {
                  event.preventDefault();
                  onToggle(agent.id);
                }
              }}
            >
              {folded ? <ChevronRight className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
              {folded ? `+${children.length}` : children.length}
            </button>
          ) : null}
        </div>
        {agent.tools?.length ? (
          <div className="mt-2 flex -space-x-1">
            {agent.tools.slice(0, 3).map((tool, index) => (
              <span key={index} className="inline-flex h-5 w-5 items-center justify-center rounded-full border bg-white text-[10px]">
                {tool}
              </span>
            ))}
          </div>
        ) : null}
      </div>
      {children.length && !folded ? (
        <div
          role="group"
          className={cn(
            'agent-tree-children mt-4 flex flex-col gap-3',
            depth === 0 && 'min-[560px]:flex-row min-[560px]:items-start min-[560px]:justify-center',
            depth > 0 && 'ml-4 border-l pl-3',
          )}
        >
          {children.map((child) => (
            <AgentCard
              key={child.id}
              agent={child}
              depth={depth + 1}
              now={now}
              format={format}
              collapsed={collapsed}
              onToggle={onToggle}
              onSelect={onSelect}
              onOpenResolve={onOpenResolve}
              resolveOpen={resolveOpen}
              reduced={reduced}
            />
          ))}
        </div>
      ) : null}
    </div>
  );
}

export function AgentTree({
  root,
  collapsed,
  defaultCollapsed = [],
  onCollapsedChange,
  onResolve,
  onSelect,
  now,
  formatCost: formatCostProp,
  title = 'Agents',
  className,
}: AgentTreeProps) {
  const [internal, setInternal] = useState(defaultCollapsed);
  const folded = collapsed ?? internal;
  const foldedSet = useMemo(() => new Set(folded), [folded]);
  const agents = useMemo(() => collectAgents(root), [root]);
  const running = agents.some((agent) => agent.status === 'running');
  const clock = useNow(now, running);
  const totals = treeTotals(root);
  const reduced = usePrefersReducedMotion();
  const [active, setActive] = useState<TreeAgent | null>(null);
  const live = `${totals.agents} agents${totals.running ? ` ${totals.running} running` : ''}${totals.waiting ? ` ${totals.waiting} needs you` : ''}${totals.failed ? ` ${totals.failed} failed` : ''} ${formatCost(totals.cost, formatCostProp)}`;
  const format = (amount: number) => formatCost(amount, formatCostProp);
  const treeRef = useRef<HTMLDivElement>(null);

  const setFolded = (next: string[]) => {
    if (collapsed === undefined) setInternal(next);
    onCollapsedChange?.(next);
  };

  const toggle = (id: string) => {
    setFolded(foldedSet.has(id) ? folded.filter((item) => item !== id) : [...folded, id]);
  };

  useEffect(() => {
    const node = treeRef.current;
    if (!node) return;
    const onKey = (event: KeyboardEvent) => {
      const items = [...node.querySelectorAll<HTMLElement>('[role="treeitem"]')];
      const index = items.indexOf(document.activeElement as HTMLElement);
      if (index < 0) return;
      if (event.key === 'ArrowDown' || event.key === 'ArrowRight') {
        event.preventDefault();
        items[Math.min(items.length - 1, index + 1)]?.focus();
      }
      if (event.key === 'ArrowUp' || event.key === 'ArrowLeft') {
        event.preventDefault();
        items[Math.max(0, index - 1)]?.focus();
      }
    };
    node.addEventListener('keydown', onKey);
    return () => node.removeEventListener('keydown', onKey);
  }, []);

  const answers: ResolveAction[] = active?.status === 'failed' ? ['dismiss', 'retry'] : ['approve', 'reject'];

  return (
    <section className={cn('rounded-2xl border bg-slate-50 p-4 dark:bg-slate-950', className)}>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2 text-sm">
        <h2 className="font-semibold">{title}</h2>
        <div className="text-slate-500" aria-live="polite">{live}</div>
      </div>
      <div ref={treeRef} role="tree" aria-label={title} className="overflow-x-auto">
        <AgentCard
          agent={root}
          depth={0}
          now={clock}
          format={format}
          collapsed={foldedSet}
          onToggle={toggle}
          onSelect={onSelect}
          onOpenResolve={setActive}
          resolveOpen={active?.id ?? null}
          reduced={reduced}
        />
      </div>
      <Dialog open={!!active} onClose={() => setActive(null)} title={active?.name}>
        {active ? (
          <div className="space-y-3">
            <p className="text-sm text-slate-600">{active.task}</p>
            <p className="text-sm">{active.status === 'failed' ? active.error : active.ask}</p>
            <div className="flex justify-end gap-2">
              {answers.map((action) => (
                <Button
                  key={action}
                  variant={action === 'retry' || action === 'approve' ? 'primary' : 'secondary'}
                  onClick={() => {
                    onResolve?.(active, action);
                    setActive(null);
                  }}
                >
                  {action.charAt(0).toUpperCase() + action.slice(1)}
                </Button>
              ))}
            </div>
          </div>
        ) : null}
      </Dialog>
    </section>
  );
}

export function foldFinished(root: TreeAgent) {
  return collectAgents(root)
    .filter((agent) => agent.children?.length && agent.status === 'done')
    .map((agent) => agent.id);
}

export { descendantIds };
