import { useMemo, useState } from 'react';
import { AgentTree } from '../components/agents/agent-tree';
import { Avatar } from '../components/library/avatar';
import { Badge } from '../components/library/badge';
import { Card } from '../components/library/card';
import { ToolCallCard } from '../components/library/tool-call-card';
import { TraceWaterfall } from '../components/library/trace-waterfall';
import { elapsedMs, useNow } from '../lib/clock';
import { cn } from '../lib/cn';
import { useContainerWidth } from '../lib/container';
import { usePrefersReducedMotion } from '../lib/motion';
import { formatCost as defaultFormatCost, formatDuration, statusLabel } from '../lib/format';
import type { TreeAgent } from '../lib/tree';

export type RunSpanStatus = 'queued' | 'running' | 'waiting' | 'done' | 'failed' | 'stopped' | 'success' | 'error';

export type RunSpan = {
  id: string;
  name: string;
  kind: 'agent' | 'llm' | 'tool';
  status: RunSpanStatus;
  start: number;
  end?: number;
  model?: string;
  task?: string;
  tool?: string;
  args?: unknown;
  result?: unknown;
  tokensIn?: number;
  tokensOut?: number;
  cost?: number;
  input?: string;
  output?: string;
  error?: string;
  children?: RunSpan[];
};

export type RunInspectorProps = {
  run: RunSpan;
  supervisor?: RunSpan;
  now?: number;
  startedAt?: number;
  selected?: string | null;
  onSelectedChange?: (id: string | null) => void;
  call?: string | null;
  onCallChange?: (id: string | null) => void;
  formatCost?: (amount: number) => string;
  className?: string;
};

function walk(span: RunSpan, visit: (span: RunSpan) => void) {
  visit(span);
  span.children?.forEach((child) => walk(child, visit));
}

function agentsOf(span: RunSpan): RunSpan[] {
  const agents: RunSpan[] = [];
  walk(span, (node) => {
    if (node.kind === 'agent') agents.push(node);
  });
  return agents;
}

function callsOf(agent: RunSpan): RunSpan[] {
  const calls: RunSpan[] = [];
  const visit = (node: RunSpan) => {
    for (const child of node.children ?? []) {
      if (child.kind === 'agent') continue;
      calls.push(child);
      visit(child);
    }
  };
  visit(agent);
  return calls;
}

function toTree(span: RunSpan, startedAt: number): TreeAgent {
  const status = span.status === 'success' ? 'done' : span.status === 'error' ? 'failed' : span.status;
  return {
    id: span.id,
    name: span.name,
    task: span.task ?? span.name,
    status: (['queued', 'running', 'waiting', 'done', 'failed', 'stopped'] as const).includes(status as TreeAgent['status'])
      ? (status as TreeAgent['status'])
      : 'running',
    model: span.model,
    cost: ownAndCallCost(span),
    started: startedAt + span.start,
    ended: span.end !== undefined ? startedAt + span.end : undefined,
    error: span.error,
    children: (span.children ?? []).filter((child) => child.kind === 'agent').map((child) => toTree(child, startedAt)),
  };
}

function ownAndCallCost(span: RunSpan): number {
  let total = Number.isFinite(span.cost) ? Number(span.cost) : 0;
  for (const child of span.children ?? []) {
    if (child.kind === 'agent') continue;
    total += sumCost(child);
  }
  return total;
}

function sumCost(span: RunSpan): number {
  let total = Number.isFinite(span.cost) ? Number(span.cost) : 0;
  span.children?.forEach((child) => {
    total += sumCost(child);
  });
  return total;
}

function sumTokens(span: RunSpan): number {
  let total = (span.tokensIn ?? 0) + (span.tokensOut ?? 0);
  span.children?.forEach((child) => {
    total += sumTokens(child);
  });
  return total;
}

function toneFor(status: string): 'neutral' | 'info' | 'success' | 'warning' | 'danger' {
  if (status === 'running') return 'info';
  if (status === 'waiting') return 'warning';
  if (status === 'done' || status === 'success') return 'success';
  if (status === 'failed' || status === 'error') return 'danger';
  return 'neutral';
}

function callStatus(status: RunSpanStatus): 'running' | 'success' | 'error' {
  if (status === 'failed' || status === 'error') return 'error';
  if (status === 'running') return 'running';
  return 'success';
}

function AgentCard({
  agent,
  selected,
  dimmed,
  openCall,
  now,
  startedAt,
  formatCost,
  onSelect,
  onToggleCall,
  narrow,
  depth = 0,
  reduced,
}: {
  agent: RunSpan;
  selected: boolean;
  dimmed: boolean;
  openCall: string | null;
  now: number;
  startedAt: number;
  formatCost: (amount: number) => string;
  onSelect: () => void;
  onToggleCall: (id: string) => void;
  narrow?: boolean;
  depth?: number;
  reduced?: boolean;
}) {
  const calls = callsOf(agent);
  const duration = elapsedMs(startedAt + agent.start, agent.end !== undefined ? startedAt + agent.end : undefined, now);
  return (
    <Card className={cn('p-3', narrow ? 'w-full' : 'w-[280px]', dimmed && 'opacity-40', selected && 'ring-2 ring-accent')} style={narrow ? { marginLeft: depth * 16 } : undefined} data-indent={narrow ? String(depth) : '0'}>
      <button
        type="button"
        className="flex w-full items-start gap-2 text-left"
        aria-label={`Select ${agent.name}`}
        aria-pressed={selected}
        onClick={onSelect}
        onKeyDown={(event) => {
          if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            onSelect();
          }
        }}
      >
        <Avatar name={agent.name} size={28} />
        <span className="min-w-0 flex-1">
          <span className="flex items-center justify-between gap-2">
            <span className="truncate font-medium">{agent.name}</span>
            <Badge tone={toneFor(agent.status)}>
              {statusLabel(agent.status === 'error' ? 'failed' : agent.status === 'success' ? 'done' : agent.status)}
            </Badge>
          </span>
          <span className="mt-1 block truncate text-xs text-slate-500">{agent.task ?? agent.model}</span>
          <span className="mt-1 block text-xs text-slate-500">
            {formatCost(sumCost(agent))} · {formatDuration(duration ?? 0)}
          </span>
        </span>
      </button>
      <ul aria-label={`${agent.name} calls`} className="mt-3 space-y-1">
        {calls.map((call) => {
          const callDuration = elapsedMs(startedAt + call.start, call.end !== undefined ? startedAt + call.end : undefined, now) ?? 0;
          const open = openCall === call.id;
          const failed = call.status === 'failed' || call.status === 'error';
          return (
            <li key={call.id}>
              <button
                type="button"
                className="flex w-full items-center gap-2 rounded-md px-1 py-1 text-left text-xs hover:bg-slate-50"
                aria-expanded={open}
                aria-controls={`call-${call.id}`}
                aria-label={`${call.name}, ${formatDuration(callDuration)}${failed ? ', failed' : ''}`}
                onClick={() => onToggleCall(call.id)}
                onKeyDown={(event) => {
                  if (event.key === 'Escape' && open) {
                    event.preventDefault();
                    onToggleCall(call.id);
                  }
                }}
              >
                <span className={cn('relative h-2 flex-1 overflow-hidden rounded-full', failed ? 'bg-red-400' : call.status === 'running' ? 'bg-sky-400' : 'bg-slate-300')} style={{ maxWidth: `${Math.min(100, Math.max(12, callDuration / 200))}%` }} data-sheen={call.status === 'running' && !reduced ? 'true' : undefined}>
                  {call.status === 'running' && !reduced ? <span className="sheen-sweep absolute inset-y-0 w-6 bg-white/50" /> : null}
                </span>
                <span className="truncate">{call.name}</span>
                <span className="text-slate-500">{formatDuration(callDuration)}</span>
              </button>
              {open ? (
                <div id={`call-${call.id}`} className="mt-1">
                  <ToolCallCard
                    name={call.tool ?? call.name}
                    status={callStatus(call.status)}
                    summary={call.error ?? call.output}
                    args={call.args}
                    result={call.result}
                    error={call.error}
                    duration={callDuration}
                    defaultOpen
                  />
                </div>
              ) : null}
            </li>
          );
        })}
      </ul>
    </Card>
  );
}

export function RunInspector({
  run,
  supervisor,
  now,
  startedAt = 0,
  selected,
  onSelectedChange,
  call,
  onCallChange,
  formatCost = defaultFormatCost,
  className,
}: RunInspectorProps) {
  const agents = useMemo(() => agentsOf(run).concat(supervisor ? agentsOf(supervisor) : []), [run, supervisor]);
  const clock = useNow(now, agents.some((agent) => agent.status === 'running') || Boolean(callsOf(run).some((item) => item.status === 'running')));
  const [innerSelected, setInnerSelected] = useState<string | null>(null);
  const [innerCall, setInnerCall] = useState<string | null>(null);
  const picked = selected !== undefined ? selected : innerSelected;
  const openCall = call !== undefined ? call : innerCall;
  const setPicked = (id: string | null) => {
    if (selected === undefined) setInnerSelected(id);
    onSelectedChange?.(id);
  };
  const setOpenCall = (id: string | null) => {
    if (call === undefined) setInnerCall(id);
    onCallChange?.(id);
  };
  const focus = picked ? agents.find((agent) => agent.id === picked) ?? run : run;
  const reduced = usePrefersReducedMotion();
  const { ref, width } = useContainerWidth<HTMLElement>();
  const narrow = width > 0 && width < 720;
  const callCount = agents.reduce((sum, agent) => sum + callsOf(agent).length, 0);
  const failed = agents.reduce((sum, agent) => sum + callsOf(agent).filter((item) => item.status === 'failed' || item.status === 'error').length, 0);

  return (
    <section ref={ref} className={cn('space-y-4 dark:text-slate-100', className)} aria-label="Run inspector">
      <div className="flex items-baseline justify-between gap-3">
        <h2 className="text-lg font-semibold">{run.name}</h2>
        <p aria-live="polite" className="text-sm text-slate-500">{agents.length} agents</p>
      </div>
      <dl aria-label={picked ? `Numbers for ${focus.name}` : 'Numbers for the whole run'} className="grid max-w-[680px] grid-cols-2 gap-3 sm:grid-cols-3">
        <div><dt className="text-xs text-slate-500">Cost</dt><dd className="font-medium">{formatCost(sumCost(focus))}</dd></div>
        <div><dt className="text-xs text-slate-500">Tokens</dt><dd className="font-medium">{sumTokens(focus).toLocaleString()}</dd></div>
        <div><dt className="text-xs text-slate-500">Calls</dt><dd className="font-medium">{picked ? callsOf(focus).length : callCount}</dd></div>
        <div><dt className="text-xs text-slate-500">Failed</dt><dd className="font-medium">{picked ? callsOf(focus).filter((item) => item.status === 'failed' || item.status === 'error').length : failed}</dd></div>
        <div><dt className="text-xs text-slate-500">Agents</dt><dd className="font-medium">{picked ? 1 : agents.length}</dd></div>
        <div><dt className="text-xs text-slate-500">Duration</dt><dd className="font-medium">{formatDuration(elapsedMs(startedAt + focus.start, focus.end !== undefined ? startedAt + focus.end : undefined, clock) ?? 0)}</dd></div>
      </dl>
      <div className={cn('flex items-start gap-4', narrow ? 'flex-col' : 'flex-wrap')}>
        {supervisor ? (
          <div className="border-r border-dashed pr-4">
            <p className="mb-2 text-xs uppercase tracking-wide text-slate-500">Supervisor</p>
            <AgentCard
              agent={supervisor}
              selected={picked === supervisor.id}
              dimmed={Boolean(picked && picked !== supervisor.id)}
              openCall={openCall}
              now={clock}
              startedAt={startedAt}
              formatCost={formatCost}
              narrow={narrow}
              reduced={reduced}
              onSelect={() => setPicked(picked === supervisor.id ? null : supervisor.id)}
              onToggleCall={(id) => setOpenCall(openCall === id ? null : id)}
            />
          </div>
        ) : null}
        <div className={cn(narrow ? 'flex w-full flex-col gap-2' : 'flex flex-wrap gap-3')}>
          {agents.filter((agent) => !supervisor || agent.id !== supervisor.id).map((agent, index) => (
            <AgentCard
              key={agent.id}
              agent={agent}
              selected={picked === agent.id}
              dimmed={Boolean(picked && picked !== agent.id)}
              openCall={openCall}
              now={clock}
              startedAt={startedAt}
              formatCost={formatCost}
              narrow={narrow}
              depth={narrow ? Math.min(index, 3) : 0}
              reduced={reduced}
              onSelect={() => setPicked(picked === agent.id ? null : agent.id)}
              onToggleCall={(id) => setOpenCall(openCall === id ? null : id)}
            />
          ))}
        </div>
      </div>
      <div className="min-w-0 overflow-x-auto"><AgentTree root={toTree(run, startedAt)} now={clock} title="Who started whom" formatCost={formatCost} onSelect={(agent) => setPicked(picked === agent.id ? null : agent.id)} /></div>
      <TraceWaterfall title="Trace" root={run} now={clock} startedAt={startedAt} />
    </section>
  );
}
