import { useEffect, useMemo, useState } from 'react';
import { AgentLanes } from '../components/agents/agent-lanes';
import { AgentPlan } from '../components/agents/agent-plan';
import { AgentSteering } from '../components/agents/agent-steering';
import { AgentTree } from '../components/agents/agent-tree';
import { ApprovalCard } from '../components/library/approval-card';
import { ChatComposer } from '../components/library/chat-composer';
import { CostWaterfall } from '../components/library/cost-waterfall';
import { HandoffSwimlanes } from '../components/library/handoff-swimlanes';
import { InlineDiff } from '../components/library/inline-diff';
import { ThinkingLoader } from '../components/library/thinking-loader';
import { ToolCallCard } from '../components/library/tool-call-card';
import { TraceWaterfall } from '../components/library/trace-waterfall';
import { Button } from '../ui/button';
import { nestAgents } from '../lib/tree';
import { formatCost } from '../lib/format';
import { cn } from '../lib/cn';
import { ScreenEmpty, ScreenFrame, ScreenLoading } from './frame';
import { FIXTURE_NOW, runDraft, runFiles, runRoot, runSteps } from './fixtures';
import type { OrchestrationAgent, RunStep, ScreenBaseProps, ScreenFile, TreeAgent } from './types';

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
  onSelect?: (agent: TreeAgent | null) => void;
  onResolve?: (agent: TreeAgent, action: 'approve' | 'reject' | 'retry' | 'dismiss') => void;
  onRunControl?: (action: 'start' | 'pause' | 'resume' | 'stop' | 'restart') => void;
}) {
  const tree = useMemo(() => {
    if (!agents?.length) return root;
    const nested = nestAgents(
      agents.map((agent) => ({
        id: agent.id,
        parentId: agent.parent,
        name: agent.name,
        task: agent.task,
        status: agent.status,
        model: agent.model,
        cost: agent.cost,
        started: agent.start != null ? FIXTURE_NOW - 94_000 + agent.start : undefined,
        ended: agent.end != null ? FIXTURE_NOW - 94_000 + agent.end : undefined,
        ask: agent.ask,
        error: agent.error,
      })),
    );
    return nested ?? root;
  }, [agents, root]);
  const [selected, setSelected] = useState<TreeAgent | null>(null);
  const [tab, setTab] = useState<'Trace' | 'Tokens & cost' | 'Events'>('Trace');
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && selected) {
        setSelected(null);
        onSelect?.(null);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onSelect, selected]);
  if (loading) {
    return (
      <ScreenFrame title="Orchestration" workspace={workspace} user={user} onNavigate={onNavigate} className={className} active="Runs">
        <ScreenLoading label="Loading orchestration" />
      </ScreenFrame>
    );
  }
  if (empty) {
    return (
      <ScreenFrame title="Orchestration" workspace={workspace} user={user} onNavigate={onNavigate} className={className} active="Runs" actions={<Button onClick={() => onRunControl?.('start')}>Start run</Button>}>
        <ScreenEmpty title="Start the run" description="The canvas is empty until the orchestrator starts." action={<Button onClick={() => onRunControl?.('start')}>Start run</Button>} />
      </ScreenFrame>
    );
  }
  return (
    <ScreenFrame
      title={`${project} / ${runId}`}
      workspace={workspace}
      user={user}
      onNavigate={onNavigate}
      className={className}
      active="Runs"
      actions={
        <>
          <Button variant="secondary" onClick={() => onRunControl?.('pause')}>Pause run</Button>
          <Button variant="secondary" onClick={() => onRunControl?.('stop')}>Stop</Button>
        </>
      }
      work={
        selected ? (
          <div>
            <div className="mb-2 flex items-center justify-between">
              <h2 className="text-sm font-semibold">{selected.name}</h2>
              <Button variant="ghost" size="sm" onClick={() => { setSelected(null); onSelect?.(null); }}>Close agent</Button>
            </div>
            <p className="text-sm">{selected.task}</p>
            <p className="mt-2 text-sm">{selected.cost != null ? formatCost(selected.cost) : '–'}</p>
            {selected.ask ? <ApprovalCard title={selected.ask} onApprove={() => onResolve?.(selected, 'approve')} onDeny={() => onResolve?.(selected, 'reject')} /> : null}
          </div>
        ) : (
          <p className="text-sm text-slate-500">Open an agent to see its tasks, context and cost.</p>
        )
      }
    >
      <AgentTree
        root={tree}
        now={now}
        onSelect={(agent) => {
          setSelected(agent);
          onSelect?.(agent);
        }}
        onResolve={onResolve}
      />
      <div className="mt-4">
        <div role="tablist" aria-label="Run panel" className="mb-2 flex gap-2">
          {(['Trace', 'Tokens & cost', 'Events'] as const).map((item) => (
            <button
              key={item}
              type="button"
              role="tab"
              aria-selected={tab === item}
              className="rounded-md border px-2 py-1 text-sm"
              onClick={() => setTab(item)}
              onKeyDown={(event) => {
                const tabs = ['Trace', 'Tokens & cost', 'Events'] as const;
                const index = tabs.indexOf(tab);
                if (event.key === 'ArrowRight') setTab(tabs[(index + 1) % tabs.length]);
                if (event.key === 'ArrowLeft') setTab(tabs[(index + tabs.length - 1) % tabs.length]);
              }}
            >
              {item}
            </button>
          ))}
        </div>
        {tab === 'Trace' ? <TraceWaterfall title="Trace" root={tree} now={now} /> : null}
        {tab === 'Tokens & cost' ? <CostWaterfall title="Tokens & cost" steps={(tree.children ?? []).map((child) => ({ id: child.id, title: child.name, cost: child.cost, status: child.status }))} /> : null}
        {tab === 'Events' ? (
          <ol className="space-y-1 text-sm">
            <li>Orchestrator started Researcher</li>
            <li>Writer needs you: Publish the draft?</li>
          </ol>
        ) : null}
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
