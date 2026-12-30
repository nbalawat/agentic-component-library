import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { AlertTriangle, Check, ChevronDown, ChevronRight, Clock, Loader2 } from 'lucide-react';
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
  reduced,
  activeId,
  selectedId,
  parentId,
  leaveDelay = 0,
}: {
  agent: TreeAgent;
  depth: number;
  now: number;
  format: (amount: number) => string;
  collapsed: Set<string>;
  onToggle: (id: string) => void;
  onSelect?: (agent: TreeAgent) => void;
  onOpenResolve: (agent: TreeAgent) => void;
  reduced: boolean;
  activeId?: string | null;
  selectedId?: string | null;
  parentId?: string;
  leaveDelay?: number;
}) {
  const children = agent.children ?? [];
  const folded = collapsed.has(agent.id);
  const muted = agent.status === 'queued' || agent.status === 'stopped';
  const duration = elapsedMs(agent.started, agent.ended, now);
  const cost = children.length ? branchCost(agent) : agent.cost;
  const climbing = branchRunning(agent);
  const [leaving, setLeaving] = useState(false);
  const [rising, setRising] = useState(!reduced && depth > 0);
  useEffect(() => {
    if (!folded || reduced || !children.length) {
      setLeaving(false);
      return;
    }
    setLeaving(true);
    const timer = window.setTimeout(() => setLeaving(false), 240 + (children.length - 1) * 80);
    return () => window.clearTimeout(timer);
  }, [folded, reduced, children.length]);
  useEffect(() => {
    if (reduced) {
      setRising(false);
      return;
    }
    const timer = window.setTimeout(() => setRising(false), 280 + depth * 80);
    return () => window.clearTimeout(timer);
  }, [depth, reduced]);

  return (
    <div className={cn('agent-tree-node', depth > 0 && 'agent-tree-child min-[560px]:min-w-0 min-[560px]:max-w-[220px] min-[560px]:flex-1')} data-depth={depth}>
      <div
        role="treeitem"
        data-agent-card={agent.id}
        data-parent={parentId}
        data-muted={muted ? 'true' : 'false'}
        aria-label={`${agent.name}: ${statusLabel(agent.status)}`}
        aria-expanded={children.length ? !folded : undefined}
        aria-selected={onSelect ? selectedId === agent.id : undefined}
        tabIndex={onSelect || children.length ? 0 : -1}
        className={cn(
          'flex min-h-[7.5rem] w-[220px] max-w-full min-w-0 flex-col rounded-xl border bg-white p-3 shadow-sm dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100',
          depth > 0 && 'min-[560px]:w-full',
          muted && 'opacity-60',
          selectedId === agent.id && 'ring-2 ring-accent',
          !reduced && 'transition-[transform,opacity] duration-300',
          rising && !reduced && 'card-rise',
          leaving && 'pointer-events-none opacity-0',
        )}
        data-motion={reduced ? 'still' : 'glide'}
        data-rise={rising && !reduced ? 'in' : 'settled'}
        style={leaveDelay ? { transitionDelay: `${leaveDelay}ms` } : undefined}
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
                  aria-expanded={activeId === agent.id}
                  aria-haspopup="dialog"
                  onClick={(event) => {
                    event.stopPropagation();
                    onOpenResolve(agent);
                  }}
                >
                  <Badge tone={statusTone(agent.status)}>
                    <span aria-hidden>{agent.status === 'waiting' ? <Clock className="h-3 w-3" /> : <AlertTriangle className="h-3 w-3" />}</span>
                    {agent.status === 'waiting' ? 'Needs you' : 'Failed'}
                  </Badge>
                </button>
              ) : (
                <Badge tone={statusTone(agent.status)} live={agent.status === 'running' && !reduced}>
                  <span aria-hidden>
                    {agent.status === 'running' ? <Loader2 className={cn('h-3 w-3', !reduced && 'animate-spin')} /> : agent.status === 'done' ? <Check className={cn('h-3 w-3', !reduced && 'check-pop')} /> : null}
                  </span>
                  {statusLabel(agent.status)}
                </Badge>
              )}
            </div>
            {agent.model ? <div className="text-xs text-slate-500 dark:text-slate-300">{agent.model}</div> : null}
          </div>
        </div>
        <p className="mt-2 line-clamp-2 text-sm text-slate-700 dark:text-slate-200">{agent.task}</p>
        <div className="mt-2 flex items-center justify-between text-xs text-slate-500 dark:text-slate-300">
          <span className={cn(climbing && !reduced && 'bg-gradient-to-r from-slate-600 via-slate-400 to-slate-600 bg-clip-text text-transparent animate-pulse dark:from-slate-100 dark:via-white dark:to-slate-100 motion-reduce:animate-none motion-reduce:bg-none motion-reduce:text-slate-600 motion-reduce:dark:text-slate-200')}>
            {cost === undefined ? '—' : format(cost)}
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
      {children.length && (!folded || leaving) ? (
        <div
          role="group"
          className={cn(
            'agent-tree-children mt-4 flex flex-col gap-3',
            depth === 0 && 'min-[560px]:flex-row min-[560px]:items-start min-[560px]:justify-center rtl:min-[560px]:flex-row-reverse',
            depth > 0 && 'ms-4 max-[559px]:ms-3',
            leaving && !reduced && 'opacity-0',
          )}
        >
          {children.map((child, index) => (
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
              reduced={reduced}
              activeId={activeId}
              selectedId={selectedId}
              parentId={agent.id}
              leaveDelay={leaving && !reduced ? (children.length - 1 - index) * 80 : 0}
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
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const live = `${totals.agents} agents${totals.running ? ` ${totals.running} running` : ''}${totals.waiting ? ` ${totals.waiting} needs you` : ''}${totals.failed ? ` ${totals.failed} failed` : ''} ${formatCost(totals.cost, formatCostProp)}`;
  const format = (amount: number) => formatCost(amount, formatCostProp);
  const treeRef = useRef<HTMLDivElement>(null);
  const places = useRef<Map<string, DOMRect>>(new Map());
  const [links, setLinks] = useState<{ key: string; d: string; muted: boolean; fresh: boolean }[]>([]);

  useLayoutEffect(() => {
    const node = treeRef.current;
    if (!node) return;
    const measure = (followOnly = false) => {
      const box = node.getBoundingClientRect();
      const cards = [...node.querySelectorAll<HTMLElement>('[data-agent-card]')];
      const next: { key: string; d: string; muted: boolean; fresh: boolean }[] = [];
      for (const card of cards) {
        const id = card.dataset.agentCard ?? '';
        const previous = places.current.get(id);
        const current = card.getBoundingClientRect();
        if (!followOnly && previous && !reduced && (previous.left !== current.left || previous.top !== current.top)) {
          const dx = previous.left - current.left;
          const dy = previous.top - current.top;
          card.dataset.glide = 'from';
          card.style.transform = `translate(${dx}px, ${dy}px)`;
          requestAnimationFrame(() => {
            card.style.transition = 'transform 300ms';
            card.style.transform = '';
            card.dataset.glide = 'to';
          });
          const followUntil = performance.now() + 320;
          const follow = () => {
            measure(true);
            if (performance.now() < followUntil) requestAnimationFrame(follow);
          };
          requestAnimationFrame(follow);
        }
        if (!followOnly) places.current.set(id, current);
        const parentId = card.dataset.parent;
        if (!parentId) continue;
        const parent = node.querySelector<HTMLElement>(`[data-agent-card="${parentId}"]`);
        if (!parent) continue;
        const from = parent.getBoundingClientRect();
        const to = current;
        const x1 = from.left + from.width / 2 - box.left + node.scrollLeft;
        const y1 = from.bottom - box.top + node.scrollTop;
        const x2 = to.left + to.width / 2 - box.left + node.scrollLeft;
        const y2 = to.top - box.top + node.scrollTop;
        const mid = (y1 + y2) / 2;
        const key = `${parentId}-${id}`;
        next.push({
          key,
          d: `M ${x1} ${y1} C ${x1} ${mid}, ${x2} ${mid}, ${x2} ${y2}`,
          muted: card.dataset.muted === 'true',
          fresh: !places.current.has(`link:${key}`),
        });
        places.current.set(`link:${key}`, current);
      }
      setLinks(next);
      if (!reduced) {
        window.setTimeout(() => {
          setLinks((current) => current.map((link) => ({ ...link, fresh: false })));
        }, 520);
      }
    };
    measure();
    const remeasure = () => measure();
    const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(remeasure);
    observer?.observe(node);
    window.addEventListener('resize', remeasure);
    return () => {
      observer?.disconnect();
      window.removeEventListener('resize', remeasure);
    };
  }, [root, folded, clock, reduced]);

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
      const card = items[index];
      const id = card.dataset.agentCard ?? '';
      const branch = agents.find((agent) => agent.id === id);
      if (event.key === 'ArrowDown') {
        event.preventDefault();
        items[Math.min(items.length - 1, index + 1)]?.focus();
      }
      if (event.key === 'ArrowUp') {
        event.preventDefault();
        items[Math.max(0, index - 1)]?.focus();
      }
      if (event.key === 'ArrowRight') {
        event.preventDefault();
        if (branch?.children?.length && foldedSet.has(id)) toggle(id);
        else node.querySelector<HTMLElement>(`[data-parent="${id}"]`)?.focus();
      }
      if (event.key === 'ArrowLeft') {
        event.preventDefault();
        if (branch?.children?.length && !foldedSet.has(id)) toggle(id);
        else if (card.dataset.parent) node.querySelector<HTMLElement>(`[data-agent-card="${card.dataset.parent}"]`)?.focus();
      }
    };
    node.addEventListener('keydown', onKey);
    return () => node.removeEventListener('keydown', onKey);
  }, [agents, foldedSet]);

  const answers: ResolveAction[] = active?.status === 'failed' ? ['dismiss', 'retry'] : ['approve', 'reject'];

  return (
    <section className={cn('rounded-2xl border bg-slate-50 p-4 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100', className)}>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2 text-sm">
        <h2 className="font-semibold">{title}</h2>
        <div className="text-slate-500" aria-live="polite">{live}</div>
      </div>
      <div ref={treeRef} role="tree" aria-label={title} className="relative overflow-x-auto">
        <svg aria-hidden className="pointer-events-none absolute inset-0 h-full w-full overflow-visible" data-connectors="measured">
          {links.map((link) => (
            <g key={link.key}>
              <circle className="agent-tree-link" cx={link.d.split(' ')[1]} cy={link.d.split(' ')[2]} r="3" fill="currentColor" data-dot="parent" data-muted={link.muted ? 'true' : 'false'} />
              <path
                d={link.d}
                fill="none"
                className={cn('agent-tree-link', !reduced && 'transition-[stroke-dashoffset,d] duration-500')}
                data-muted={link.muted ? 'true' : 'false'}
                strokeWidth="1.5"
                pathLength={1}
                strokeDasharray={1}
                strokeDashoffset={reduced || !link.fresh ? 0 : 1}
                data-draw={reduced || !link.fresh ? 'settled' : 'in'}
                data-follow="frame"
              />
            </g>
          ))}
        </svg>
        <AgentCard
          agent={root}
          depth={0}
          now={clock}
          format={format}
          collapsed={foldedSet}
          onToggle={toggle}
          onSelect={onSelect ? (agent) => { setSelectedId(agent.id); onSelect(agent); } : undefined}
          onOpenResolve={setActive}
          reduced={reduced}
          activeId={active?.id}
          selectedId={selectedId}
        />
      </div>
      <Dialog open={!!active} onClose={() => setActive(null)} title={active?.name} initialFocus="[data-resolve-first]">
        {active ? (
          <div className="space-y-3">
            <p className="text-sm text-slate-600">{active.task}</p>
            <p className="text-sm">{active.status === 'failed' ? active.error : active.ask}</p>
            <div className="flex justify-end gap-2">
              {answers.map((action) => (
                <Button
                  key={action}
                  data-resolve-first={action === answers[0] ? 'true' : undefined}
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
