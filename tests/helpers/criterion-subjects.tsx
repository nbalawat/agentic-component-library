import { useState, type ReactElement } from 'react';
import { AgentLanes } from '../../src/components/agents/agent-lanes';
import { AgentSteering } from '../../src/components/agents/agent-steering';
import { AgentTree } from '../../src/components/agents/agent-tree';
import { AgentRecap } from '../../src/components/library/agent-recap';
import { AgentTimeSplit } from '../../src/components/library/agent-time-split';
import { Avatar } from '../../src/components/library/avatar';
import { Badge } from '../../src/components/library/badge';
import { Button } from '../../src/components/library/button';
import { Card } from '../../src/components/library/card';
import { ChatComposer } from '../../src/components/library/chat-composer';
import { CollaborationStream } from '../../src/components/library/collaboration-stream';
import { CompactBreakdown } from '../../src/components/library/compact-breakdown';
import { ComputerUse } from '../../src/components/library/computer-use';
import { ContextWindow } from '../../src/components/library/context-window';
import { Dialog } from '../../src/components/library/dialog';
import { EmptyState } from '../../src/components/library/empty-state';
import { Kbd } from '../../src/components/library/kbd';
import { LatencyRange } from '../../src/components/library/latency-range';
import { ModelUsage } from '../../src/components/library/model-usage';
import { RunTransit } from '../../src/components/library/run-transit';
import { RunWindow } from '../../src/components/library/run-window';
import { Skeleton } from '../../src/components/library/skeleton';
import { StatCard } from '../../src/components/library/stat-card';
import { Switch } from '../../src/components/library/switch';
import { TokenBudget } from '../../src/components/library/token-budget';
import { ToolActivity } from '../../src/components/library/tool-activity';
import { ToolCallCard } from '../../src/components/library/tool-call-card';
import { TraceWaterfall } from '../../src/components/library/trace-waterfall';
import { TrendChart } from '../../src/components/library/trend-chart';
import { WorkflowRunTimeline } from '../../src/components/library/workflow-run-timeline';
import { BLOCK_CASES, NOW, RUN } from './block-fixtures';

const tree = {
  id: 'lead',
  name: 'Orchestrator',
  kind: 'agent' as const,
  status: 'running' as const,
  start: 0,
  task: 'Launch the pricing page',
  children: [
    { id: 'coder', name: 'Coder', kind: 'agent' as const, status: 'failed' as const, start: 1000, end: 4000, task: 'Build the page', error: 'Tests failed' },
    { id: 'writer', name: 'Writer', kind: 'agent' as const, status: 'done' as const, start: 2000, end: 5000, task: 'Draft the copy' },
  ],
};

function DialogHarness() {
  const [open, setOpen] = useState(true);
  return (
    <div>
      <button type="button" onClick={() => setOpen(true)}>Open move task</button>
      <Dialog open={open} title="Move task" description="Choose the next column for this task." onOpenChange={setOpen} onClose={() => setOpen(false)}>
        Move PR-12 to Doing
      </Dialog>
    </div>
  );
}

export function renderSubject(name: string): ReactElement {
  const block = BLOCK_CASES.find((item) => item.name === name);
  if (block) return block.render();
  switch (name) {
    case 'Agent Lanes':
      return (
        <AgentLanes
          title="Launch lanes"
          agents={[{ id: 'research', name: 'Researcher' }, { id: 'writer', name: 'Writer' }]}
          tasks={[
            { id: 'prices', agentId: 'research', title: 'Compare prices', status: 'done', start: 0, end: 4000 },
            { id: 'copy', agentId: 'writer', title: 'Draft copy', status: 'running', start: 4000 },
            { id: 'approve', agentId: 'writer', title: 'Approve the price', status: 'waiting', start: 5000, ask: 'Publish the $24 seat price?' },
          ]}
          now={8000}
          startedAt={0}
          onOpen={() => undefined}
          onApprove={() => undefined}
          onReject={() => undefined}
        />
      );
    case 'Agent Recap':
      return (
        <AgentRecap
          replay={0}
          since={0}
          until={10_000}
          onAction={() => undefined}
          onUndo={() => undefined}
          onRedo={() => undefined}
          events={[
            { id: 'refund', at: 1000, kind: 'needs', title: 'Refund $240 to Acme Corp', detail: 'Over the limit', action: 'Approve' },
            { id: 'sync', at: 2000, kind: 'failed', title: 'Contact sync to the CRM', detail: 'Token expired' },
            { id: 'tickets', at: 3000, kind: 'done', title: 'Answered support tickets' },
          ]}
        />
      );
    case 'Agent Steering':
      return (
        <AgentSteering
          title="Draft the launch"
          agent="Writer"
          status="running"
          steps={[{ id: 'outline', title: 'Outline', status: 'done', duration: 1200 }, { id: 'draft', title: 'Draft', status: 'active' }]}
          queue={[{ id: 'q1', text: 'Keep the price in the first line' }]}
          onQueue={() => undefined}
          onInterrupt={() => undefined}
          onRemove={() => undefined}
          onPause={() => undefined}
          onResume={() => undefined}
        />
      );
    case 'Agent Time Split':
      return <AgentTimeSplit title="Agent Time Split" live slices={[{ name: 'Research', value: 40, ms: 40000 }, { name: 'Writing', value: 25, ms: 25000 }]} onAction={() => undefined} />;
    case 'Agent Tree':
      return <AgentTree title="Run tree" root={tree} now={8000} onSelect={() => undefined} onResolve={() => undefined} onCollapsedChange={() => undefined} />;
    case 'Collaboration Stream':
      return (
        <CollaborationStream
          title="Session"
          task="Compare per-seat prices"
          live
          agents={[{ id: 'research', name: 'Researcher' }, { id: 'writer', name: 'Writer' }]}
          messages={[
            { id: 'm1', from: 'research', to: 'writer', text: 'Competitor Team plan is $24 per seat.', at: NOW },
            { id: 'm2', from: 'writer', to: 'research', text: 'I will draft the comparison.', at: NOW + 1000, quote: 'm1' },
          ]}
          onSend={() => undefined}
          onSelectedChange={() => undefined}
          onFocusAgentChange={() => undefined}
        />
      );
    case 'Computer Use':
      return (
        <ComputerUse
          title="Vendor portal"
          agent="Portal agent"
          model="Sonnet"
          url="https://vendors.example/login"
          steps={[{ title: 'Open login' }, { title: 'Submit form' }]}
          current={1}
          status="running"
          control="agent"
          cursor={{ x: 40, y: 30 }}
          onTakeOver={() => undefined}
          onHandBack={() => undefined}
        />
      );
    case 'Context Window':
      return (
        <ContextWindow
          title="Context"
          model="Sonnet"
          limit={128000}
          parts={[{ name: 'Notes', tokens: 12000, items: [{ id: 'n1', name: 'Interview notes', tokens: 4000 }] }, { name: 'Files', tokens: 8000 }]}
          onRemoveItem={() => undefined}
          onCompact={() => undefined}
        />
      );
    case 'Latency Range':
      return <LatencyRange title="Latency Range" target={900} points={[{ name: '09:00', p50: 420, p95: 820, runs: 12 }, { name: '10:00', p50: 510, p95: 1100, runs: 9 }, { name: '11:00', p50: 380, p95: 760, runs: 14 }]} onAction={() => undefined} />;
    case 'Run Transit':
      return <RunTransit title="Run Transit" from="Planner" to="Writer" progress={0.4} eta="2m" status="running" agent="Writer" onAction={() => undefined} />;
    case 'Run Window':
      return <RunWindow title="Run Window" start={9} end={17} now={14} agent="Writer" onChange={() => undefined} onAction={() => undefined} />;
    case 'Token Budget':
      return <TokenBudget title="Token Budget" limit={200000} runs={[{ name: 'Mon', value: 12000 }, { name: 'Tue', value: 18000 }]} models={[{ name: 'Sonnet', value: 20000 }]} onAction={() => undefined} />;
    case 'Tool Activity':
      return <ToolActivity title="Tool Activity" tools={[{ name: 'HubSpot', calls: 12 }, { name: 'Slack', calls: 4 }]} days={[{ name: 'Mon', calls: 6 }, { name: 'Tue', calls: 10 }]} onAction={() => undefined} />;
    case 'Tool Call Card':
      return <ToolCallCard name="run_tests" status="failed" summary="2 of 14 checkout tests fail" args={{ suite: 'checkout' }} error="2 of 14 checkout tests fail" duration={4000} onRetry={() => undefined} onOpenChange={() => undefined} />;
    case 'Trace Waterfall':
      return <TraceWaterfall title="Trace" root={RUN} now={12000} startedAt={0} onCollapsedChange={() => undefined} onOpenChange={() => undefined} />;
    case 'Workflow Run Timeline':
      return (
        <WorkflowRunTimeline
          title="Vendor onboarding"
          runs={[{ id: 'login', title: 'Login', status: 'done' }, { id: 'form', title: 'Vendor form', status: 'running' }]}
          from={NOW - 60_000}
          to={NOW}
          now={NOW}
          onShift={() => undefined}
          onOpen={() => undefined}
        />
      );
    case 'Chat Composer':
      return <ChatComposer onSend={() => undefined} onModelChange={() => undefined} onAttach={() => undefined} onApprovalChange={() => undefined} onLearnMore={() => undefined} onFolderChange={() => undefined} onAppsChange={() => undefined} mentions={[{ id: 'writer', name: 'Writer' }]} />;
    case 'Avatar':
      return <Avatar name="Priya Shah" status="online" working />;
    case 'Badge':
      return <Badge tone="success" live>Running</Badge>;
    case 'Compact Breakdown':
      return <CompactBreakdown title="Channels" items={[{ name: 'Direct', value: 40 }, { name: 'Search', value: 25 }]} periods={[{ id: '7d', label: '7 days' }, { id: '30d', label: '30 days' }]} defaultPeriod="30d" onPeriodChange={() => undefined} delta={0.08} />;
    case 'Model Usage':
      return <ModelUsage title="Plan mix" companies={[{ name: 'Team', value: 46 }, { name: 'Pro', value: 30 }]} onPick={() => undefined} />;
    case 'Stat Card':
      return <StatCard label="Revenue" value={128000} change={0.12} changeLabel="vs last month" onClick={() => undefined} chart={<button type="button">Revenue chart</button>} />;
    case 'Trend Chart':
      return <TrendChart label="Revenue trend" labels={['W1', 'W2', 'W3']} series={[{ name: 'This period', values: [24, 28, 31] }]} onIndexChange={() => undefined} />;
    case 'Card':
      return <Card interactive selected><button type="button">Launch checklist</button></Card>;
    case 'Button':
      return <Button>Approve refund</Button>;
    case 'Switch':
      return <Switch label="Lead qualifier" defaultChecked onCheckedChange={() => undefined} />;
    case 'Dialog':
      return <DialogHarness />;
    case 'Empty State':
      return <EmptyState title="No agents match" description="Clear the search to see the fleet." action={<Button>Clear search</Button>} />;
    case 'Skeleton':
      return <Skeleton className="h-8 w-40" />;
    case 'Kbd':
      return <Kbd>⌘K</Kbd>;
    default:
      throw new Error(`No fixture for ${name}`);
  }
}
