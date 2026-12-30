import { useEffect, useMemo, useRef, useState } from 'react';
import { AgentLanes } from '../components/agents/agent-lanes';
import { AgentPlan } from '../components/agents/agent-plan';
import { AgentSteering } from '../components/agents/agent-steering';
import { ApprovalCard } from '../components/library/approval-card';
import { ChatComposer } from '../components/library/chat-composer';
import { HandoffSwimlanes } from '../components/library/handoff-swimlanes';
import { InlineDiff } from '../components/library/inline-diff';
import { ThinkingLoader } from '../components/library/thinking-loader';
import { ToolCallCard } from '../components/library/tool-call-card';
import { TraceWaterfall } from '../components/library/trace-waterfall';
import { Button } from '../ui/button';
import { formatCost, statusLabel } from '../lib/format';
import { cn } from '../lib/cn';
import { usePrefersReducedMotion } from '../lib/motion';
import { ScreenEmpty, ScreenFrame, ScreenLoading } from './frame';
import { FIXTURE_NOW, orchestrationAgents as defaultOrchestrationAgents, runDraft, runFiles, runRoot, runSteps } from './fixtures';
import type { OrchestrationAgent, RunStep, ScreenBaseProps, ScreenFile, TreeAgent } from './types';

const ORCH_NAV = ['Orchestrations', 'Runs 3', 'Agents', 'Traces', 'Datasets', 'Workspace', 'Knowledge', 'Settings'];
const ORCH_EVENTS = [
  { id: 'e1', at: 0, agent: 'Orchestrator', type: 'start', text: 'Started the Q4 market report' },
  { id: 'e2', at: 2_000, agent: 'Orchestrator', type: 'handoff', text: 'Started Researcher' },
  { id: 'e3', at: 44_000, agent: 'Writer', type: 'approval', text: 'Needs you: Approve the draft?' },
  { id: 'e4', at: 82_500, agent: 'Claim check', type: 'error', text: 'Two sources timed out' },
  { id: 'e5', at: 83_000, agent: 'Claim check · retry', type: 'retry', text: 'Retrying the 17 claims that are left' },
];

function asTree(agent: OrchestrationAgent): TreeAgent {
  return { id: agent.id, name: agent.name, task: agent.task, status: agent.status, model: agent.model, cost: agent.cost, ask: agent.ask, error: agent.error };
}

function flattenRoot(root: TreeAgent, parent?: string): OrchestrationAgent[] {
  return [{ id: root.id, parent, name: root.name, task: root.task, status: root.status, model: root.model, cost: root.cost, ask: root.ask, error: root.error }, ...(root.children ?? []).flatMap((child) => flattenRoot(child, root.id))];
}

export function AIChatRunScreen({
  title = 'Prepare the Q3 board update',
  steps = runSteps,
  draft = runDraft,
  files = runFiles,
  agent = 'Board prep',
  workspace,
  user,
  loading,
  empty,
  onApprove,
  onDeny,
  onStop,
  onNavigate,
  className,
}: ScreenBaseProps & {
  title?: string;
  steps?: RunStep[];
  draft?: { original: string; suggested: string; label?: string };
  files?: ScreenFile[];
  agent?: string;
  onApprove?: (stepId: string) => void;
  onDeny?: (stepId: string) => void;
  onStop?: () => void;
}) {
  const [resolved, setResolved] = useState<'approved' | 'denied' | null>(null);
  const [liveSteps, setLiveSteps] = useState(steps);
  const [openFile, setOpenFile] = useState(files[0]?.name ?? '');
  const waiting = resolved ? undefined : liveSteps.find((step) => step.approval && step.status === 'active');
  const calls = liveSteps.flatMap((step) => step.toolCalls ?? []);
  const planStatus = liveSteps.every((step) => step.status === 'done') ? 'done' : 'running';
  const approve = (stepId: string) => {
    setResolved('approved');
    setLiveSteps((current) => current.map((step) => {
      if (step.id === stepId) return { ...step, status: 'done' };
      if (step.status === 'pending') return { ...step, status: 'active' };
      return step;
    }));
    onApprove?.(stepId);
  };
  const deny = (stepId: string) => {
    setResolved('denied');
    setLiveSteps((current) => current.map((step) => (step.id === stepId ? { ...step, status: 'failed', error: 'You held the draft' } : step)));
    onDeny?.(stepId);
  };
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (!waiting) return;
      if ((event.metaKey || event.ctrlKey) && event.key === 'Enter') {
        event.preventDefault();
        approve(waiting.id);
      }
      if (event.key === 'Escape') {
        event.preventDefault();
        deny(waiting.id);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [waiting]);
  if (loading) {
    return (
      <ScreenFrame title={title} workspace={workspace} user={user} onNavigate={onNavigate} className={className} active="Runs">
        <ScreenLoading label="Loading run" />
      </ScreenFrame>
    );
  }
  if (empty) {
    return (
      <ScreenFrame title={title} workspace={workspace} user={user} onNavigate={onNavigate} className={className} active="Runs">
        <ScreenEmpty title="No runs yet" description="Start a run from Chat." action={<Button onClick={() => onNavigate?.('Chat')}>New run</Button>} />
      </ScreenFrame>
    );
  }
  return (
    <ScreenFrame
      title={title}
      workspace={workspace}
      user={user}
      onNavigate={onNavigate}
      className={className}
      active="Runs"
      actions={<Button variant="secondary" onClick={onStop}>Stop run</Button>}
      work={
        <div className="space-y-3">
          <h2 className="text-sm font-semibold">Needs your input</h2>
          {waiting?.approval ? (
            <ApprovalCard
              title={waiting.approval.title}
              description={waiting.approval.description}
              risk={waiting.approval.risk}
              details={waiting.approval.details}
              onApprove={() => approve(waiting.id)}
              onDeny={() => deny(waiting.id)}
            />
          ) : (
            <p className="text-sm text-slate-500">Nothing needs you.</p>
          )}
          <InlineDiff original={draft.original} suggested={draft.suggested} label={draft.label} />
          <h2 className="text-sm font-semibold">Files</h2>
          <div role="tablist" aria-label="Run files" className="flex flex-wrap gap-1">
            {files.map((file) => (
              <button
                key={file.name}
                type="button"
                role="tab"
                aria-selected={openFile === file.name}
                className={cn('rounded-md border px-2 py-1 text-xs', openFile === file.name ? 'bg-blue-50 text-blue-700' : '')}
                onClick={() => setOpenFile(file.name)}
              >
                {file.name}
              </button>
            ))}
          </div>
          {files.find((file) => file.name === openFile)?.body ? (
            <pre className="overflow-auto rounded-lg bg-slate-50 p-2 text-xs">{files.find((file) => file.name === openFile)?.body}</pre>
          ) : null}
        </div>
      }
    >
      <p className="mb-3 text-sm text-slate-500">{agent}</p>
      <AgentPlan title="Plan" status={planStatus} steps={liveSteps} />
      <div className="mt-4 space-y-2">
        {liveSteps.some((step) => step.status === 'active') ? <ThinkingLoader label="Working through the plan" /> : null}
        {calls.map((call) => (
          <ToolCallCard key={call.name} name={call.name} status={call.status} summary={call.summary} args={call.args} result={call.result} duration={call.duration} defaultOpen />
        ))}
      </div>
    </ScreenFrame>
  );
}

export function AgentOrchestrationScreen({
  workspace,
  user,
  project = 'Market research',
  runId = 'run_8f3a2c',
  agents,
  root = runRoot,
  loading,
  empty,
  now = FIXTURE_NOW,
  elapsed = 100_000,
  live = true,
  defaultTab = 'Trace',
  onSelect,
  onResolve,
  onRunControl,
  onNavigate,
  className,
}: ScreenBaseProps & {
  project?: string;
  runId?: string;
  agents?: OrchestrationAgent[];
  root?: TreeAgent;
  now?: number;
  elapsed?: number;
  live?: boolean;
  defaultTab?: 'Trace' | 'Tokens & cost' | 'Events';
  onSelect?: (agent: TreeAgent | null) => void;
  onResolve?: (agent: TreeAgent, action: 'approve' | 'reject' | 'retry' | 'dismiss') => void;
  onRunControl?: (action: 'start' | 'pause' | 'resume' | 'stop' | 'restart') => void;
}) {
  const reduced = usePrefersReducedMotion();
  const roster = useMemo(() => (agents?.length ? agents : defaultOrchestrationAgents.length && !root ? defaultOrchestrationAgents : agents?.length ? agents : flattenRoot(root)), [agents, root]);
  const [list, setList] = useState(agents?.length ? agents : defaultOrchestrationAgents);
  const byId = useMemo(() => new Map(list.map((agent) => [agent.id, agent])), [list]);
  const childrenOf = (id?: string) => list.filter((agent) => (id ? agent.parent === id : !agent.parent));
  const lead = list.find((agent) => !agent.parent) ?? list[0];
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [focusId, setFocusId] = useState(lead?.id ?? '');
  const [tab, setTab] = useState<'Trace' | 'Tokens & cost' | 'Events'>(defaultTab);
  const [paused, setPaused] = useState(!live);
  const [stopped, setStopped] = useState(false);
  const [clock, setClock] = useState(elapsed);
  const [zoom, setZoom] = useState(0.86);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [menu, setMenu] = useState(false);
  const [folded, setFolded] = useState(false);
  const [answer, setAnswer] = useState<string | null>(null);
  const canvasRef = useRef<HTMLDivElement>(null);
  const selected = selectedId ? byId.get(selectedId) ?? null : null;
  const done = list.filter((agent) => agent.status === 'done').length;
  const errors = ORCH_EVENTS.filter((event) => event.type === 'error' && event.at <= clock).length;
  void roster;
  void now;

  useEffect(() => {
    if (paused || stopped || reduced) return;
    const timer = window.setInterval(() => setClock((value) => value + 1000), 1000);
    return () => window.clearInterval(timer);
  }, [paused, reduced, stopped]);

  const openAgent = (agent: OrchestrationAgent) => {
    setSelectedId(agent.id);
    setFocusId(agent.id);
    onSelect?.(asTree(agent));
  };
  const closeAgent = () => {
    setSelectedId(null);
    onSelect?.(null);
    canvasRef.current?.querySelector<HTMLElement>(`[data-agent="${focusId}"]`)?.focus();
  };

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && selectedId) {
        event.preventDefault();
        closeAgent();
      }
      if (event.key === '+' || event.key === '=') setZoom((value) => Math.min(1, value + 0.1));
      if (event.key === '-') setZoom((value) => Math.max(0.5, value - 0.1));
      if (event.key === '!' || (event.shiftKey && event.key === '1')) setZoom(1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [focusId, onSelect, selectedId]);

  const move = (id: string, key: string) => {
    const agent = byId.get(id);
    if (!agent) return;
    const siblings = childrenOf(agent.parent);
    const index = siblings.findIndex((item) => item.id === id);
    if (key === 'ArrowUp') setFocusId(agent.parent ?? id);
    if (key === 'ArrowDown') setFocusId(childrenOf(id)[0]?.id ?? siblings[index + 1]?.id ?? id);
    if (key === 'ArrowLeft') setFocusId(siblings[Math.max(0, index - 1)]?.id ?? id);
    if (key === 'ArrowRight') setFocusId(siblings[Math.min(siblings.length - 1, index + 1)]?.id ?? id);
    if (key === 'Home') setFocusId(lead.id);
    if (key === 'End') setFocusId(list[list.length - 1].id);
  };

  if (loading) {
    return (
      <ScreenFrame title="Orchestration" workspace={workspace} user={user} onNavigate={onNavigate} className={className} nav={ORCH_NAV} active="Orchestrations">
        <div role="status" aria-busy="true" aria-label="Loading orchestration" className="space-y-3">
          <div className="h-24 rounded-xl bg-slate-100" />
          <div className="grid gap-2 md:grid-cols-3">{[0, 1, 2].map((item) => <div key={item} className="h-20 rounded-xl bg-slate-100" />)}</div>
        </div>
      </ScreenFrame>
    );
  }
  if (empty) {
    return (
      <ScreenFrame title={`${project} / ${runId}`} workspace={workspace} user={user} onNavigate={onNavigate} className={className} nav={ORCH_NAV} active="Orchestrations" actions={<Button onClick={() => onRunControl?.('start')}>Start run</Button>}>
        <ScreenEmpty title="Start the run" description="The canvas is empty until the orchestrator starts." action={<Button onClick={() => onRunControl?.('start')}>Start run</Button>} />
      </ScreenFrame>
    );
  }

  const renderBranch = (agent: OrchestrationAgent, depth: number, place: number, total: number) => {
    const kids = childrenOf(agent.id);
    const parent = agent.parent ? byId.get(agent.parent) : undefined;
    const running = agent.status === 'running' && !paused && !stopped && !reduced;
    return (
      <div key={agent.id} className="flex flex-col items-center">
        {depth > 0 ? <div className={cn('h-6 w-px', running ? 'bg-gradient-to-b from-blue-200 via-blue-500 to-blue-200' : 'bg-slate-300', running && 'animate-pulse')} aria-hidden="true" /> : null}
        <div
          role="treeitem"
          data-agent={agent.id}
          aria-label={`${agent.name}: ${statusLabel(agent.status)}`}
          aria-selected={selectedId === agent.id}
          aria-expanded={kids.length ? true : undefined}
          tabIndex={focusId === agent.id ? 0 : -1}
          title={`${agent.name}, ${agent.role ?? 'Agent'}, ${statusLabel(agent.status)}${parent ? `, started by ${parent.name}` : ''}, ${place} of ${total}${kids.length ? `, started ${kids.length}` : ''}`}
          className={cn('w-[13.5rem] rounded-xl border bg-white p-3 text-left shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent', selectedId && selectedId !== agent.id && 'opacity-50', selectedId === agent.id && 'ring-2 ring-accent')}
          onClick={() => openAgent(agent)}
          onFocus={() => setFocusId(agent.id)}
          onKeyDown={(event) => {
            if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) {
              event.preventDefault();
              move(agent.id, event.key);
              requestAnimationFrame(() => canvasRef.current?.querySelector<HTMLElement>(`[data-agent="${event.key === 'Home' ? lead.id : event.key === 'End' ? list[list.length - 1].id : focusId}"]`)?.focus());
            }
            if (event.key === 'Enter' || event.key === ' ') {
              event.preventDefault();
              openAgent(agent);
            }
          }}
        >
          <div className="flex items-center justify-between gap-2">
            <span className="truncate text-sm font-medium" title={agent.name}>{agent.name}</span>
            <span className="text-xs">{statusLabel(agent.status)}</span>
          </div>
          <p className="mt-1 text-xs text-slate-500">{agent.role} · {agent.model}</p>
          <p className="mt-1 line-clamp-2 text-sm">{agent.task}</p>
          <p className="mt-2 text-xs text-slate-500">{agent.cost != null ? formatCost(agent.cost) : '–'} · {agent.duration ?? '–'}</p>
        </div>
        {kids.length ? (
          <div role="group" className="mt-1 flex flex-wrap justify-center gap-3">
            {kids.map((child, index) => renderBranch(child, depth + 1, index + 1, kids.length))}
          </div>
        ) : null}
      </div>
    );
  };

  return (
    <ScreenFrame
      title={`${project} / ${runId}`}
      workspace={workspace}
      user={user}
      onNavigate={onNavigate}
      className={className}
      nav={ORCH_NAV}
      active="Orchestrations"
      defaultWorkOpen={Boolean(selected)}
      workTitle={selected ? 'Agent' : undefined}
      panelWidth={{ min: 240, max: 360, default: 280 }}
      work={
        selected ? (
          <div className="text-sm" tabIndex={0}>
            <div className="mb-2 flex items-center justify-between">
              <h2 className="text-sm font-semibold">{selected.name}</h2>
              <Button variant="ghost" size="sm" onClick={closeAgent}>Close agent</Button>
            </div>
            <p>{selected.role} · {statusLabel(selected.status)}</p>
            <p className="mt-2">{selected.task}</p>
            <p className="mt-2">Cost {selected.cost != null ? formatCost(selected.cost) : '–'} · Tokens {selected.tokens ?? '–'} · {selected.duration ?? '–'}</p>
            <p className="mt-2 text-slate-500">{selected.context ?? 'No extra context'}</p>
            <p className="mt-3 font-medium">Tasks</p>
            <ul className="mt-1 space-y-1">{(selected.tasks ?? [{ id: 'task', title: selected.task, status: selected.status }]).map((task) => <li key={task.id}>{task.title} · {task.status ?? selected.status}</li>)}</ul>
            {selected.error ? <p className="mt-2">Failed: {selected.error}</p> : null}
            {selected.retryOf ? <p className="mt-2">Retry of {byId.get(selected.retryOf)?.name}</p> : null}
            {selected.ask && !answer ? (
              <div className="mt-3 flex gap-2">
                <Button size="sm" onClick={() => { setAnswer('Approved'); setList((rows) => rows.map((row) => row.id === selected.id ? { ...row, status: 'done', ask: undefined } : row)); onResolve?.(asTree({ ...selected, status: 'done' }), 'approve'); }}>Approve</Button>
                <Button size="sm" variant="secondary" onClick={() => { setAnswer('Rejected'); setList((rows) => rows.map((row) => row.id === selected.id ? { ...row, status: 'stopped', ask: undefined } : row)); onResolve?.(asTree({ ...selected, status: 'stopped' }), 'reject'); }}>Reject</Button>
              </div>
            ) : null}
            {answer ? <p className="mt-2" role="status">{answer} {selected.name}</p> : null}
          </div>
        ) : undefined
      }
      actions={
        <>
          <span className="text-sm" role="status">{stopped ? 'Stopped' : paused ? 'Paused' : 'Live'}</span>
          {stopped ? (
            <Button variant="secondary" onClick={() => { setStopped(false); setPaused(false); onRunControl?.('restart'); }}>Run again</Button>
          ) : (
            <>
              <Button variant="secondary" onClick={() => { const next = !paused; setPaused(next); onRunControl?.(next ? 'pause' : 'resume'); }}>{paused ? 'Resume' : 'Pause run'}</Button>
              <Button variant="secondary" onClick={() => { setStopped(true); setPaused(true); onRunControl?.('stop'); }}>Stop</Button>
            </>
          )}
        </>
      }
    >
      <div className="mb-3 flex flex-wrap items-center gap-2 text-sm">
        <button type="button" className="rounded-md border px-2 py-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent" aria-haspopup="menu" aria-expanded={menu} onClick={() => setMenu((value) => !value)} onKeyDown={(event) => { if (event.key === 'ArrowDown' || event.key === 'Enter' || event.key === ' ') { event.preventDefault(); setMenu(true); } if (event.key === 'Escape') setMenu(false); }}>
          {project} / {runId}
        </button>
        {menu ? (
          <div role="menu" className="rounded-md border bg-white p-1 shadow">
            {['Earlier run run_7c11aa', 'Compare', 'Copy run ID', 'Download trace'].map((item) => (
              <button key={item} type="button" role="menuitem" className="block w-full rounded px-2 py-1 text-left" onClick={() => setMenu(false)}>{item}</button>
            ))}
          </div>
        ) : null}
        <span className="ml-auto tabular-nums">{Math.floor(clock / 60000).toString().padStart(2, '0')}:{Math.floor((clock % 60000) / 1000).toString().padStart(2, '0')}</span>
      </div>
      <div className="mb-2 flex flex-wrap gap-2">
        <Button size="sm" variant="secondary" aria-label="Zoom out" title="Zoom out -" onClick={() => setZoom((value) => Math.max(0.5, value - 0.1))}>−</Button>
        <Button size="sm" variant="secondary" aria-label="Zoom in" title="Zoom in +" onClick={() => setZoom((value) => Math.min(1, value + 0.1))}>+</Button>
        <Button size="sm" variant="secondary" aria-label="Fit to view" title="Fit to view Shift+1" onClick={() => { setZoom(0.86); setPan({ x: 0, y: 0 }); }}>Fit to view</Button>
      </div>
      <div
        ref={canvasRef}
        role="tree"
        aria-label="Run canvas"
        className="relative min-h-[22rem] overflow-auto rounded-2xl border bg-[radial-gradient(circle,_#cbd5e1_1px,_transparent_1px)] p-4"
        style={{ backgroundSize: `${16 * zoom}px ${16 * zoom}px` }}
        onWheel={(event) => {
          if (event.ctrlKey || event.metaKey) {
            event.preventDefault();
            setZoom((value) => Math.min(1, Math.max(0.5, value + (event.deltaY > 0 ? -0.05 : 0.05))));
          } else setPan((value) => ({ x: value.x - event.deltaX, y: value.y - event.deltaY }));
        }}
      >
        <div className="origin-top" style={{ transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})` }}>
          {lead ? renderBranch(lead, 0, 1, 1) : null}
        </div>
      </div>
      <div className="mt-4 rounded-2xl border">
        <div className="flex items-center justify-between border-b px-3 py-2">
          <div role="tablist" aria-label="Run panel" className="flex gap-2">
            {(['Trace', 'Tokens & cost', 'Events'] as const).map((item) => (
              <button
                key={item}
                type="button"
                role="tab"
                aria-selected={tab === item}
                aria-label={item === 'Events' ? `Events, ${errors} error` : item}
                tabIndex={tab === item ? 0 : -1}
                className="rounded-md border px-2 py-1 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                onClick={() => setTab(item)}
                onKeyDown={(event) => {
                  const tabs = ['Trace', 'Tokens & cost', 'Events'] as const;
                  const index = tabs.indexOf(tab);
                  if (event.key === 'ArrowRight') setTab(tabs[(index + 1) % tabs.length]);
                  if (event.key === 'ArrowLeft') setTab(tabs[(index + tabs.length - 1) % tabs.length]);
                }}
              >
                {item === 'Events' ? `Events ${errors}` : item}
              </button>
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-2 text-xs tabular-nums">
            <span>{Math.round((done / list.length) * 100)}%</span>
            <span>Agents done {done}/{list.length}</span>
            <span>Elapsed {Math.floor(clock / 60000).toString().padStart(2, '0')}:{Math.floor((clock % 60000) / 1000).toString().padStart(2, '0')}</span>
            <span>Tokens 580.6K</span>
            <span>Cost $2.18</span>
            <button type="button" className="rounded border px-2 py-1" onClick={() => setFolded((value) => !value)}>{folded ? 'Open run panel' : 'Fold run panel'}</button>
          </div>
        </div>
        {folded ? null : tab === 'Trace' ? (
          <div role="tree" aria-label="Trace" tabIndex={0} className="max-h-56 overflow-auto p-3 text-sm">
            {list.map((agent) => {
              const width = Math.max(8, ((agent.end ?? clock) - (agent.start ?? 0)) / Math.max(clock, 1) * 100);
              return (
                <div key={agent.id} role="treeitem" aria-label={`${agent.name}, ${statusLabel(agent.status)}, ${agent.duration ?? '–'}`} className="mb-1 grid grid-cols-[9rem_1fr] items-center gap-2">
                  <button type="button" className="truncate text-left" onClick={() => openAgent(agent)}>{agent.name}</button>
                  <span className="relative h-3 rounded-full bg-slate-100">
                    <span className={cn('absolute h-3 rounded-full', agent.status === 'failed' ? 'bg-red-400' : agent.status === 'running' ? 'bg-blue-500' : 'bg-slate-400', agent.status === 'running' && !paused && !reduced && 'animate-pulse')} style={{ left: `${((agent.start ?? 0) / Math.max(clock, 1)) * 100}%`, width: `${width}%` }} />
                  </span>
                </div>
              );
            })}
            <p className="mt-2 text-xs text-slate-500">0s · 15s · 30s · 45s · 1m · 1m 15s · 1m 30s · 1m 45s</p>
          </div>
        ) : tab === 'Tokens & cost' ? (
          <table className="w-full text-sm">
            <caption className="sr-only">Tokens and cost</caption>
            <thead><tr><th className="px-3 py-2 text-left">Agent</th><th className="px-3 py-2 text-left">Tokens</th><th className="px-3 py-2 text-left">Cost</th><th className="px-3 py-2 text-left">Status</th></tr></thead>
            <tbody>
              {list.map((agent) => (
                <tr key={agent.id}>
                  <th className="px-3 py-1 text-left font-medium"><button type="button" onClick={() => openAgent(agent)}>{agent.name}</button></th>
                  <td className="px-3 py-1">{agent.tokens ?? '–'}</td>
                  <td className="px-3 py-1">{agent.cost != null ? formatCost(agent.cost) : '–'}</td>
                  <td className="px-3 py-1">{statusLabel(agent.status)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <ol className="space-y-1 p-3 text-sm" tabIndex={0} aria-label={`Events, ${errors} error`}>
            {ORCH_EVENTS.filter((event) => event.at <= clock).slice().reverse().map((event) => (
              <li key={event.id}>{Math.floor(event.at / 1000)}s · {event.agent} · {event.type} · {event.text}</li>
            ))}
          </ol>
        )}
      </div>
    </ScreenFrame>
  );
}

export function AgentRunDetailScreen({
  title = 'Migrate users table',
  steps = runSteps,
  loading,
  empty,
  workspace,
  user,
  onNavigate,
  className,
}: ScreenBaseProps & { title?: string; steps?: RunStep[] }) {
  const [index, setIndex] = useState(1);
  const current = steps[index] ?? steps[0];
  if (loading) return <ScreenFrame title={title} workspace={workspace} user={user} onNavigate={onNavigate} className={className}><ScreenLoading /></ScreenFrame>;
  if (empty) return <ScreenFrame title={title} workspace={workspace} user={user} onNavigate={onNavigate} className={className}><ScreenEmpty title="No run selected" /></ScreenFrame>;
  return (
    <ScreenFrame
      title={title}
      workspace={workspace}
      user={user}
      onNavigate={onNavigate}
      className={className}
      active="Runs"
      actions={<Button variant="secondary" size="sm">Stop</Button>}
      work={
        current ? (
          <div className="space-y-3 text-sm">
            <h2 className="font-semibold">{current.title}</h2>
            <section>
              <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500">Came in</h3>
              <pre className="mt-1 whitespace-pre-wrap rounded-lg bg-slate-50 p-2 text-xs">{current.toolCalls?.[0]?.args ? JSON.stringify(current.toolCalls[0].args, null, 2) : 'Board brief and last quarter figures'}</pre>
            </section>
            <section>
              <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500">Went out</h3>
              <pre className="mt-1 whitespace-pre-wrap rounded-lg bg-slate-50 p-2 text-xs">{current.toolCalls?.[0]?.result ? JSON.stringify(current.toolCalls[0].result, null, 2) : current.approval?.description ?? 'Waiting on this step'}</pre>
            </section>
          </div>
        ) : null
      }
    >
      <div className="mb-4 grid gap-3 md:grid-cols-4">
        <p className="rounded-xl border p-3 text-sm">Time · 1m 34s</p>
        <p className="rounded-xl border p-3 text-sm">Cost · $0.42</p>
        <p className="rounded-xl border p-3 text-sm">Tokens · 18.4k</p>
        <p className="rounded-xl border p-3 text-sm">Model · Opus</p>
      </div>
      <TraceWaterfall
        title="Run detail"
        now={FIXTURE_NOW}
        root={{
          id: 'run',
          name: title,
          started: FIXTURE_NOW - 94_000,
          ended: FIXTURE_NOW,
          children: steps.map((step, stepIndex) => ({
            id: step.id,
            name: step.title,
            status: step.status,
            started: FIXTURE_NOW - 94_000 + stepIndex * 18_000,
            ended: step.status === 'pending' ? undefined : FIXTURE_NOW - 94_000 + (stepIndex + 1) * 18_000,
          })),
        }}
      />
      <ol
        className="mt-4 space-y-2"
        tabIndex={0}
        aria-label="Run steps"
        onKeyDown={(event) => {
          if (event.key === 'j' || event.key === 'ArrowDown') setIndex((value) => Math.min(steps.length - 1, value + 1));
          if (event.key === 'k' || event.key === 'ArrowUp') setIndex((value) => Math.max(0, value - 1));
        }}
      >
        {steps.map((step, stepIndex) => (
          <li key={step.id}>
            <button type="button" aria-current={stepIndex === index ? 'true' : undefined} className={cn('w-full rounded-xl border px-3 py-2 text-left text-sm', stepIndex === index && 'bg-blue-50')} onClick={() => setIndex(stepIndex)}>
              {step.title} · {step.status}{step.tool ? ` · ${step.tool}` : ''}
            </button>
          </li>
        ))}
      </ol>
      <div className="mt-4">
        <AgentSteering title="Steer this run" steps={steps.map((step) => ({ id: step.id, title: step.title, status: step.status === 'active' ? 'active' : step.status === 'done' ? 'done' : 'pending' }))} queue={[]} />
      </div>
    </ScreenFrame>
  );
}

export function AgentRunHandoffsScreen({
  workspace,
  user,
  loading,
  empty,
  onNavigate,
  className,
}: ScreenBaseProps) {
  const [decision, setDecision] = useState('');
  const [open, setOpen] = useState('h2');
  const rows = [
    { id: 'h1', from: 'Writer', to: 'You', change: 'board-memo.md', state: 'waiting', at: '09:14' },
    { id: 'h2', from: 'You', to: 'Mail', change: 'Publish the memo', state: decision || 'waiting', at: '09:16' },
  ];
  if (loading) return <ScreenFrame title="Handoffs" workspace={workspace} user={user} onNavigate={onNavigate} className={className}><ScreenLoading /></ScreenFrame>;
  if (empty) return <ScreenFrame title="Handoffs" workspace={workspace} user={user} onNavigate={onNavigate} className={className}><ScreenEmpty title="No handoffs yet" /></ScreenFrame>;
  return (
    <ScreenFrame title="Ship the billing fix" workspace={workspace} user={user} onNavigate={onNavigate} className={className} active="Runs" actions={<Button variant="secondary" size="sm">Stop run</Button>}>
      <p className="mb-3 text-sm" role="status">{decision ? `Run ${decision}` : 'Waiting on your approval'}</p>
      <HandoffSwimlanes
        title="Who does what"
        lanes={[
          { id: 'you', name: 'You', kind: 'person', role: 'Owner' },
          { id: 'planner', name: 'Planner', kind: 'agent', role: 'Splits the work' },
          { id: 'researcher', name: 'Researcher', kind: 'agent', role: 'Finds causes' },
          { id: 'coder', name: 'Coder', kind: 'agent', role: 'Writes code' },
          { id: 'writer', name: 'Writer', kind: 'agent', role: 'Docs & changelog' },
          { id: 'vercel', name: 'Vercel', kind: 'tool', role: 'Deploys' },
        ]}
        tasks={[
          { id: 'split', lane: 'planner', title: 'Split into tasks', status: 'done' },
          { id: 'trace', lane: 'researcher', title: 'Trace the rounding bug', status: 'done', after: ['split'] },
          { id: 'docs', lane: 'writer', title: 'Draft the changelog', status: 'done', after: ['split'] },
          { id: 'fix', lane: 'coder', title: 'Fix invoice rounding', status: 'active', after: ['trace'] },
          { id: 'approve', lane: 'you', title: 'Approve deploy', status: decision ? 'done' : 'waiting', kind: 'gate', after: ['fix'] },
          { id: 'deploy', lane: 'vercel', title: 'Deploy to production', status: decision === 'approved' ? 'queued' : 'queued', after: ['approve'] },
        ]}
        onApprove={() => setDecision('approved')}
        onReject={() => setDecision('rejected')}
      />
      <ol className="mt-4 space-y-2" aria-label="Handoff history">
        {rows.map((row) => (
          <li key={row.id} className="rounded-xl border bg-white p-3 text-sm">
            <button type="button" className="w-full text-left" aria-expanded={open === row.id} onClick={() => setOpen(open === row.id ? '' : row.id)}>
              {row.from} → {row.to} · {row.change} · {row.state} · {row.at}
            </button>
            {open === row.id ? (
              <div className="mt-2 text-slate-600">
                <p>{row.from} handed {row.change} to {row.to}.</p>
                {row.id === 'h2' && !decision ? (
                  <div className="mt-2 flex gap-2">
                    <Button size="sm" onClick={() => setDecision('approved')}>Approve</Button>
                    <Button size="sm" variant="secondary" onClick={() => setDecision('rejected')}>Reject</Button>
                  </div>
                ) : null}
              </div>
            ) : null}
          </li>
        ))}
      </ol>
    </ScreenFrame>
  );
}

export function AIChatAgentRunScreen({
  messages,
  workspace,
  user,
  loading,
  empty,
  onSend,
  onNavigate,
  className,
}: ScreenBaseProps & { messages?: { id: string; role: string; text: string }[]; onSend?: (message: string) => void }) {
  const [resolved, setResolved] = useState('');
  const [openAgent, setOpenAgent] = useState<string | null>(null);
  if (loading) return <ScreenFrame title="Agent run chat" workspace={workspace} user={user} onNavigate={onNavigate} className={className}><ScreenLoading /></ScreenFrame>;
  if (empty) return <ScreenFrame title="Agent run chat" workspace={workspace} user={user} onNavigate={onNavigate} className={className}><ScreenEmpty title="No prompt yet" /></ScreenFrame>;
  return (
    <ScreenFrame title="Agent run chat" workspace={workspace} user={user} onNavigate={onNavigate} className={className} active="Chat">
      <div className="grid gap-4 lg:grid-cols-[minmax(0,380px)_minmax(0,1fr)]">
        <ChatColumn messages={messages} onSend={onSend} resolved={resolved} onResolve={setResolved} />
        <div className="rounded-2xl border bg-[radial-gradient(#cbd5e1_1px,transparent_1px)] bg-[length:16px_16px] p-4">
          <p className="mb-3 text-xs text-slate-500">Board report · {resolved ? 'Writer continued' : 'Writer needs you'}</p>
          <div className="grid gap-3 md:grid-cols-2">
            {[
              { id: 'research', name: 'Researcher', state: 'Comparing pricing', stuck: '' },
              { id: 'writer', name: 'Writer', state: resolved ? 'Drafting with the source' : 'Stuck', stuck: resolved ? '' : 'Need a source for the 12% figure' },
            ].map((agent) => (
              <button key={agent.id} type="button" className="rounded-xl border bg-white p-3 text-left text-sm" onClick={() => setOpenAgent(openAgent === agent.id ? null : agent.id)}>
                <strong>{agent.name}</strong>
                <span className="mt-1 block text-slate-500">{agent.state}</span>
                {agent.stuck ? <span className="mt-2 block rounded-md bg-amber-50 px-2 py-1 text-amber-800">{agent.stuck}</span> : null}
              </button>
            ))}
          </div>
          {openAgent ? <p className="mt-3 rounded-xl border bg-white p-3 text-sm">{openAgent === 'writer' ? 'Writer searched the draft and stopped at the 12% figure.' : 'Researcher opened three public pricing pages.'}</p> : null}
          <div className="mt-4">
            <AgentLanes
              agents={[{ id: 'research', name: 'Researcher' }, { id: 'writer', name: 'Writer' }]}
              tasks={[
                { id: 't1', agentId: 'research', title: 'Compare pricing', status: 'running', start: FIXTURE_NOW - 20_000 },
                { id: 't2', agentId: 'writer', title: 'Draft memo', status: resolved ? 'running' : 'waiting', start: FIXTURE_NOW - 8_000, ask: resolved ? undefined : 'Need a source for the 12% figure' },
              ]}
              now={FIXTURE_NOW}
            />
          </div>
        </div>
      </div>
    </ScreenFrame>
  );
}

function ChatColumn({
  messages = [
    { id: 'm1', role: 'user', text: 'Compare the three pricing pages.' },
    { id: 'm2', role: 'assistant', text: 'Writer is stuck and needs a source.' },
  ],
  onSend,
  resolved,
  onResolve,
}: {
  messages?: { id: string; role: string; text: string }[];
  onSend?: (message: string) => void;
  resolved?: string;
  onResolve?: (value: string) => void;
}) {
  return (
    <div className="space-y-3">
      <ol className="space-y-2" aria-live="polite">
        {messages.map((message) => (
          <li key={message.id} className="rounded-xl border bg-white p-3 text-sm">{message.text}</li>
        ))}
      </ol>
      <h2 className="text-sm font-semibold">Needs you</h2>
      {resolved ? <p className="text-sm" role="status">{resolved}</p> : (
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-3">
          <ApprovalCard title="Need a source for the 12% figure" description="Writer is stuck." onApprove={() => onResolve?.('Source accepted')} onDeny={() => onResolve?.('Skipped the figure')} />
          <div className="mt-2 flex gap-2">
            <Button size="sm" onClick={() => onResolve?.('Source accepted')}>Use the 10-K</Button>
            <Button size="sm" variant="secondary" onClick={() => onResolve?.('Skipped the figure')}>Skip</Button>
          </div>
        </div>
      )}
      <ChatComposer onSend={onSend} />
    </div>
  );
}
