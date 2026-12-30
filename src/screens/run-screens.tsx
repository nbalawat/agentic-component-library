import { useMemo, useState } from 'react';
import { AgentLanes } from '../components/agents/agent-lanes';
import { AgentPlan } from '../components/agents/agent-plan';
import { AgentSteering } from '../components/agents/agent-steering';
import { AgentTree } from '../components/agents/agent-tree';
import { ApprovalCard } from '../components/library/approval-card';
import { CostWaterfall } from '../components/library/cost-waterfall';
import { HandoffSwimlanes } from '../components/library/handoff-swimlanes';
import { InlineDiff } from '../components/library/inline-diff';
import { ThinkingLoader } from '../components/library/thinking-loader';
import { ToolCallCard } from '../components/library/tool-call-card';
import { TraceWaterfall } from '../components/library/trace-waterfall';
import { Button } from '../ui/button';
import { nestAgents } from '../lib/tree';
import { formatCost } from '../lib/format';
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
  const waiting = steps.find((step) => step.approval && step.status === 'active');
  const calls = steps.flatMap((step) => step.toolCalls ?? []);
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
              onApprove={() => onApprove?.(waiting.id)}
              onDeny={() => onDeny?.(waiting.id)}
            />
          ) : (
            <p className="text-sm text-slate-500">Nothing needs you.</p>
          )}
          <InlineDiff original={draft.original} suggested={draft.suggested} label={draft.label} />
          <p className="text-sm"><span className="text-slate-500">Original: </span>{draft.original}</p>
          <p className="text-sm"><span className="text-slate-500">Suggested: </span>{draft.suggested}</p>
          <h2 className="text-sm font-semibold">Files</h2>
          <ul className="space-y-1 text-sm">
            {files.map((file) => (
              <li key={file.name}>{file.name}</li>
            ))}
          </ul>
        </div>
      }
    >
      <p className="mb-3 text-sm text-slate-500">{agent}</p>
      <AgentPlan title="Plan" status="running" steps={steps} />
      <div className="mt-4 space-y-2">
        {steps.some((step) => step.status === 'active') ? <ThinkingLoader label="Working through the plan" /> : null}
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
            <button key={item} type="button" role="tab" aria-selected={tab === item} className="rounded-md border px-2 py-1 text-sm" onClick={() => setTab(item)}>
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
  title = 'Prepare the Q3 board update',
  steps = runSteps,
  loading,
  empty,
  workspace,
  user,
  onNavigate,
  className,
}: ScreenBaseProps & { title?: string; steps?: RunStep[] }) {
  if (loading) return <ScreenFrame title={title} workspace={workspace} user={user} onNavigate={onNavigate} className={className}><ScreenLoading /></ScreenFrame>;
  if (empty) return <ScreenFrame title={title} workspace={workspace} user={user} onNavigate={onNavigate} className={className}><ScreenEmpty title="No run selected" /></ScreenFrame>;
  return (
    <ScreenFrame title={title} workspace={workspace} user={user} onNavigate={onNavigate} className={className} active="Runs">
      <p className="mb-3 text-sm">Time, cost and tokens for this run.</p>
      <TraceWaterfall title="Run detail" root={{ id: 'run', name: title, children: steps.map((step) => ({ id: step.id, name: step.title, status: step.status })) }} now={FIXTURE_NOW} />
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
  if (loading) return <ScreenFrame title="Handoffs" workspace={workspace} user={user} onNavigate={onNavigate} className={className}><ScreenLoading /></ScreenFrame>;
  if (empty) return <ScreenFrame title="Handoffs" workspace={workspace} user={user} onNavigate={onNavigate} className={className}><ScreenEmpty title="No handoffs yet" /></ScreenFrame>;
  return (
    <ScreenFrame title="Handoffs" workspace={workspace} user={user} onNavigate={onNavigate} className={className} active="Runs">
      <HandoffSwimlanes
        title="Handoffs"
        lanes={[{ id: 'you', name: 'You' }, { id: 'writer', name: 'Writer' }, { id: 'mail', name: 'Mail' }]}
        tasks={[{ id: 'h1', title: 'Approve the memo', status: 'waiting' }]}
      />
      <div className="mt-4">
        <AgentLanes
          agents={[{ id: 'writer', name: 'Writer' }]}
          tasks={[{ id: 't2', agentId: 'writer', title: 'Draft memo', status: 'waiting', start: FIXTURE_NOW - 18_000, ask: 'Publish?' }]}
          now={FIXTURE_NOW}
        />
      </div>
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
  if (loading) return <ScreenFrame title="Agent run chat" workspace={workspace} user={user} onNavigate={onNavigate} className={className}><ScreenLoading /></ScreenFrame>;
  if (empty) return <ScreenFrame title="Agent run chat" workspace={workspace} user={user} onNavigate={onNavigate} className={className}><ScreenEmpty title="No prompt yet" /></ScreenFrame>;
  return (
    <ScreenFrame title="Agent run chat" workspace={workspace} user={user} onNavigate={onNavigate} className={className} active="Chat">
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
        <ChatColumn messages={messages} onSend={onSend} />
        <AgentLanes
          agents={[{ id: 'research', name: 'Researcher' }, { id: 'writer', name: 'Writer' }]}
          tasks={[
            { id: 't1', agentId: 'research', title: 'Compare pricing', status: 'running', start: FIXTURE_NOW - 20_000 },
            { id: 't2', agentId: 'writer', title: 'Draft memo', status: 'waiting', start: FIXTURE_NOW - 8_000, ask: 'Need a source for the 12% figure' },
          ]}
          now={FIXTURE_NOW}
        />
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
}: {
  messages?: { id: string; role: string; text: string }[];
  onSend?: (message: string) => void;
}) {
  return (
    <div className="space-y-3">
      <ol className="space-y-2">
        {messages.map((message) => (
          <li key={message.id} className="rounded-xl border bg-white p-3 text-sm">{message.text}</li>
        ))}
      </ol>
      <h2 className="text-sm font-semibold">Needs you</h2>
      <ApprovalCard title="Need a source for the 12% figure" description="Writer is stuck." onApprove={() => undefined} />
    </div>
  );
}
