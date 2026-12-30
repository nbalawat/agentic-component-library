import { useMemo, useState, type ReactNode } from 'react';
import { AgentLanes } from '../components/agents/agent-lanes';
import { DelegateBoard } from '../components/agents/delegate-board';
import { AgentActivityLog } from '../components/library/agent-activity-log';
import { AgentBoard } from '../components/library/agent-board';
import { AgentBranches } from '../components/library/agent-branches';
import { AgentFindings } from '../components/library/agent-findings';
import { AgentFleet } from '../components/library/agent-fleet';
import { AgentInbox } from '../components/library/agent-inbox';
import { AgentOrgChart } from '../components/library/agent-org-chart';
import { AgentRoadmap } from '../components/library/agent-roadmap';
import { AgentTaskQueue } from '../components/library/agent-task-queue';
import { ApprovalGates } from '../components/library/approval-gates';
import { AutonomyDial } from '../components/library/autonomy-dial';
import { DecisionInbox } from '../components/library/decision-inbox';
import { ExtractionReview } from '../components/library/extraction-review';
import { GuardrailFunnel } from '../components/library/guardrail-funnel';
import { InlineDiff } from '../components/library/inline-diff';
import { MemoryPanel } from '../components/library/memory-panel';
import { ModelUsage } from '../components/library/model-usage';
import { PermissionRequest } from '../components/library/permission-request';
import { ScheduledRuns } from '../components/library/scheduled-runs';
import { ToolCallCard } from '../components/library/tool-call-card';
import { ToolCallsNetwork } from '../components/library/tool-calls-network';
import { TraceWaterfall } from '../components/library/trace-waterfall';
import { TrendChart } from '../components/library/trend-chart';
import { UsageMeter } from '../components/library/usage-meter';
import { Button } from '../ui/button';
import { Switch } from '../ui/switch';
import { ScreenEmpty, ScreenFrame, ScreenLoading } from './frame';
import { activityItems, agents, laneAgents, laneTasks, runRoot } from './fixtures';
import type { ActivityItem, ScreenBaseProps } from './types';

function Guard({
  title,
  loading,
  empty,
  emptyTitle,
  workspace,
  user,
  onNavigate,
  className,
  children,
}: ScreenBaseProps & { title: string; emptyTitle: string; children: ReactNode }) {
  if (loading) return <ScreenFrame title={title} workspace={workspace} user={user} onNavigate={onNavigate} className={className}><ScreenLoading /></ScreenFrame>;
  if (empty) return <ScreenFrame title={title} workspace={workspace} user={user} onNavigate={onNavigate} className={className}><ScreenEmpty title={emptyTitle} /></ScreenFrame>;
  return <ScreenFrame title={title} workspace={workspace} user={user} onNavigate={onNavigate} className={className} active="Agents">{children}</ScreenFrame>;
}

export function AgentActivityScreen({
  items = activityItems,
  onUndo,
  ...base
}: ScreenBaseProps & { items?: ActivityItem[]; onUndo?: (item: ActivityItem) => void }) {
  const [filter, setFilter] = useState<'all' | 'auto' | 'approved' | 'undone'>('all');
  const visible = items.filter((item) => filter === 'all' || (filter === 'undone' ? item.undone : item.by === filter));
  return (
    <Guard title="Activity" emptyTitle="Nothing yet" {...base}>
      <div className="mb-3 flex gap-2">
        {(['all', 'auto', 'approved', 'undone'] as const).map((item) => (
          <Button key={item} size="sm" variant={filter === item ? 'primary' : 'secondary'} onClick={() => setFilter(item)}>{item}</Button>
        ))}
      </div>
      <ol className="space-y-2">
        {visible.map((item) => (
          <li key={item.id} className="flex items-center justify-between gap-2 rounded-lg border p-2 text-sm">
            <button type="button" className="text-left">{item.at} · {item.text} · {item.app} · {item.by === 'auto' ? 'On its own' : 'You approved'}{item.undone ? ' · Undone' : ''}</button>
            {item.final ? <span>Final: {item.final}</span> : <Button size="sm" variant="secondary" onClick={() => onUndo?.(item)}>Undo {item.text}</Button>}
          </li>
        ))}
      </ol>
      <p className="sr-only" aria-live="polite">{items.find((item) => item.undone) ? `Undone: ${items.find((item) => item.undone)?.text}` : ''}</p>
    </Guard>
  );
}

export function AgentAgentsScreen(base: ScreenBaseProps) {
  const [open, setOpen] = useState(agents[0]?.id);
  const current = agents.find((agent) => agent.id === open);
  return (
    <Guard title="Agents" emptyTitle="No agents yet" {...base}>
      <div className="grid gap-3 md:grid-cols-3">
        {agents.map((agent) => (
          <button key={agent.id} type="button" className="rounded-xl border p-3 text-left" onClick={() => setOpen(agent.id)}>
            <strong>{agent.name}</strong>
            <p className="text-sm text-slate-500">{agent.role} · {agent.status}</p>
          </button>
        ))}
      </div>
      {current ? <p className="mt-4 text-sm">{current.name}: {current.task}</p> : null}
      <div className="mt-4"><AgentFleet title="Fleet" agents={agents} /></div>
    </Guard>
  );
}

export function AgentCoordinationScreen(base: ScreenBaseProps) {
  return (
    <Guard title="Coordination" emptyTitle="No tasks to coordinate" {...base}>
      <DelegateBoard
        agents={[{ id: 'research', name: 'Researcher' }, { id: 'writer', name: 'Writer' }]}
        tasks={[{ id: 't1', title: 'Compare pricing', estimate: 12, agentId: 'research' }, { id: 't2', title: 'Draft memo', estimate: 20 }]}
      />
    </Guard>
  );
}

export function AgentDecisionsScreen(base: ScreenBaseProps) {
  return (
    <Guard title="Decisions" emptyTitle="Nothing to decide" {...base}>
      <DecisionInbox decisions={[{ id: 'd1', title: 'Send the board memo' }, { id: 'd2', title: 'Publish the pricing page' }]} />
    </Guard>
  );
}

export function AgentExecutionsScreen(base: ScreenBaseProps) {
  return (
    <Guard title="Executions" emptyTitle="No runs yet" {...base}>
      <TraceWaterfall title="Executions" root={runRoot} now={1_700_000_094_000} />
    </Guard>
  );
}

export function AgentGuardrailsScreen(base: ScreenBaseProps) {
  return (
    <Guard title="Guardrails" emptyTitle="No catches yet" {...base}>
      <GuardrailFunnel title="Guardrails" stages={[{ id: 'g1', title: 'PII in a draft', status: 'waiting' }]} />
    </Guard>
  );
}

export function AgentHQScreen(base: ScreenBaseProps) {
  return (
    <Guard title="HQ" emptyTitle="No agents on the board" {...base}>
      <AgentBoard title="HQ" agents={agents} projects={[{ id: 'p1', name: 'Board prep' }]} />
    </Guard>
  );
}

export function AgentInboxScreen(base: ScreenBaseProps) {
  const questions = useMemo(() => [{ id: 'q1', title: 'Publish the draft?' }, { id: 'q2', title: 'Use last year’s figures?' }], []);
  const [index, setIndex] = useState(0);
  const current = questions[index];
  return (
    <Guard title="Inbox" emptyTitle="Inbox zero" {...base}>
      {current ? (
        <div className="space-y-3">
          <p className="text-sm">{current.title}</p>
          <Button onClick={() => setIndex((value) => value + 1)}>Approve</Button>
          <AgentInbox title="Inbox" tasks={questions} />
        </div>
      ) : <ScreenEmpty title="Inbox zero" />}
    </Guard>
  );
}

export function AgentInboxBoardScreen(base: ScreenBaseProps) {
  return (
    <Guard title="Inbox board" emptyTitle="No background tasks" {...base}>
      <AgentInbox title="Inbox board" tasks={[{ id: 't1', title: 'Draft memo', status: 'waiting' }, { id: 't2', title: 'Compare pricing', status: 'running' }, { id: 't3', title: 'Collect sources', status: 'done' }]} />
    </Guard>
  );
}

export function AgentInvestigationScreen(base: ScreenBaseProps) {
  return (
    <Guard title="Investigation" emptyTitle="No incident open" {...base}>
      <AgentBranches title="Investigation" agents={agents} tasks={[{ id: 'f1', title: 'Checkout coupon path skipped', status: 'waiting' }]} />
      <div className="mt-4"><AgentFindings title="Findings" findings={[{ id: 'f1', title: 'Checkout coupon path skipped', status: 'waiting' }]} /></div>
    </Guard>
  );
}

export function AgentMemoryScreen(base: ScreenBaseProps) {
  return (
    <Guard title="Memory" emptyTitle="No memories yet" {...base}>
      <MemoryPanel title="Memory" memories={[{ id: 'm1', title: 'Prefers short board memos' }, { id: 'm2', title: 'Priya reviews pricing' }]} />
    </Guard>
  );
}

export function AgentModelUsageScreen(base: ScreenBaseProps) {
  return (
    <Guard title="Model usage" emptyTitle="No model usage yet" {...base}>
      <ModelUsage title="Model usage" companies={[{ id: 'opus', name: 'Opus', cost: 8.2 }, { id: 'sonnet', name: 'Sonnet', cost: 3.1 }]} />
      <TrendChart label="Tokens by model" series={[{ value: 4 }, { value: 6 }, { value: 5 }]} />
    </Guard>
  );
}

export function AgentPermissionsScreen(base: ScreenBaseProps) {
  return (
    <Guard title="Permissions" emptyTitle="No apps connected" {...base}>
      <AutonomyDial title="Autonomy" />
      <div className="mt-4"><PermissionRequest action="Send mail" reason="Weekly update" /></div>
    </Guard>
  );
}

export function AgentReleasesScreen(base: ScreenBaseProps) {
  return (
    <Guard title="Releases" emptyTitle="No releases yet" {...base}>
      <ApprovalGates title="Release gates" gates={[{ id: 'eval', title: 'Eval pass rate', status: 'done' }, { id: 'hold', title: 'Hold for review', status: 'waiting' }]} />
      <div className="mt-4"><InlineDiff original="Answer briefly." suggested="Answer briefly and cite the source." label="Prompt diff" /></div>
    </Guard>
  );
}

export function AgentRoadmapScreen(base: ScreenBaseProps) {
  return (
    <Guard title="Roadmap" emptyTitle="Nothing scheduled" {...base}>
      <AgentRoadmap title="Roadmap" lanes={[{ id: 'r1', title: 'Board memo', status: 'running' }, { id: 'r2', title: 'Pricing page', status: 'waiting' }]} />
    </Guard>
  );
}

export function AgentSchedulesScreen(base: ScreenBaseProps) {
  return (
    <Guard title="Schedules" emptyTitle="No schedules yet" {...base}>
      <ScheduledRuns title="Schedules" tasks={[{ id: 's1', title: 'Weekly digest', status: 'running' }]} />
    </Guard>
  );
}

export function AgentSkillsScreen(base: ScreenBaseProps) {
  const [on, setOn] = useState(true);
  return (
    <Guard title="Skills" emptyTitle="No skills yet" {...base}>
      <div className="flex items-center justify-between rounded-xl border p-3">
        <div>
          <strong>Cite sources</strong>
          <p className="text-sm text-slate-500">Adds citations to research answers.</p>
        </div>
        <Switch label="Enable Cite sources" checked={on} onCheckedChange={setOn} />
      </div>
    </Guard>
  );
}

export function AgentStepInspectorScreen(base: ScreenBaseProps) {
  return (
    <Guard title="Step inspector" emptyTitle="No step selected" {...base}>
      <ExtractionReview docs={[{ id: 'i1', title: 'Coupon row', status: 'failed' }]} />
    </Guard>
  );
}

export function AgentTasksScreen(base: ScreenBaseProps) {
  return (
    <Guard title="Tasks" emptyTitle="No tasks yet" {...base}>
      <AgentTaskQueue label="Tasks" jobs={[{ id: 't1', title: 'Compare pricing', status: 'running' }, { id: 't2', title: 'Draft memo', status: 'waiting' }]} />
    </Guard>
  );
}

export function AgentToolCallsScreen(base: ScreenBaseProps) {
  return (
    <Guard title="Tool calls" emptyTitle="No tools connected" {...base}>
      <AgentOrgChart title="Tools" nodes={[{ id: 'writer', name: 'Writer' }, { id: 'search', name: 'search_web' }, { id: 'write', name: 'write_doc' }]} />
      <div className="mt-4 space-y-2">
        <ToolCallsNetwork title="Calls" />
        <ToolCallCard name="search_web" status="success" summary="3 pages" defaultOpen />
      </div>
    </Guard>
  );
}

export function AgentUsageScreen(base: ScreenBaseProps) {
  return (
    <Guard title="Usage" emptyTitle="No usage yet" {...base}>
      <UsageMeter title="Usage" used={[{ name: 'Board prep', value: 12 }]} total={40} />
      <p className="mt-3 text-sm">At this pace the month lands near $36.</p>
    </Guard>
  );
}

export function AgentWorkloadScreen(base: ScreenBaseProps) {
  return (
    <Guard title="Workload" emptyTitle="No agents running" {...base}>
      <AgentLanes agents={laneAgents} tasks={laneTasks} now={1_700_000_094_000} />
      <div className="mt-4"><AgentActivityLog title="Load" entries={[{ id: 'l1', title: 'Researcher 4 runs this hour' }]} /></div>
    </Guard>
  );
}
