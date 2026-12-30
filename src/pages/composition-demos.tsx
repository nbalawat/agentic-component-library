import { useMemo, useState } from 'react';
import { AgentTree } from '../components/agents/agent-tree';
import { ChatComposer } from '../components/library/chat-composer';
import { ThinkingState } from '../components/library/thinking-state';
import { ToolCallCard } from '../components/library/tool-call-card';
import { ApprovalCard } from '../components/library/approval-card';
import { nestAgents, type FlatSpan, type TreeAgent } from '../lib/tree';
import { CostWaterfall } from '../components/library/cost-waterfall';
import { TraceWaterfall } from '../components/library/trace-waterfall';

const spans: FlatSpan[] = [
  { id: 'lead', name: 'Orchestrator', task: 'Ship the pricing page', status: 'running', cost: 0.42, started: Date.now() - 90_000 },
  { id: 'research', parentId: 'lead', name: 'Researcher', task: 'Compare competitors', status: 'done', cost: 0.29, started: Date.now() - 80_000, ended: Date.now() - 20_000 },
  { id: 'code', parentId: 'lead', name: 'Coder', task: 'Build the page', status: 'waiting', ask: 'Publish?', cost: 0.18, started: Date.now() - 70_000 },
];

export function RunDemo() {
  const [root, setRoot] = useState<TreeAgent>(() => nestAgents(spans)!);
  return (
    <div className="space-y-4 p-4">
      <h1 className="text-xl font-semibold">Multi-agent run</h1>
      <AgentTree
        root={root}
        onResolve={(agent, action) => {
          if (action !== 'retry') return;
          setRoot((current) => ({
            ...current,
            children: [...(current.children ?? []), { id: `${agent.id}-retry`, name: agent.name, task: agent.task, status: 'queued' }],
          }));
        }}
      />
      <CostWaterfall title="Cost Waterfall" steps={spans.map((span) => ({ id: span.id, title: span.name, cost: span.cost, status: span.status }))} />
      <TraceWaterfall title="Trace Waterfall" root={{ id: 'lead', name: 'Orchestrator', children: spans.filter((span) => span.parentId).map((span) => ({ id: span.id, name: span.name, status: span.status })) }} />
    </div>
  );
}

export function ChatDemo() {
  const [messages, setMessages] = useState<string[]>(['Compare the three pricing pages.']);
  return (
    <div className="mx-auto max-w-2xl space-y-4 p-4">
      <h1 className="text-xl font-semibold">Chat thread</h1>
      <ol className="space-y-2">
        {messages.map((message, index) => <li key={index} className="rounded-xl border bg-white p-3 text-sm">{message}</li>)}
      </ol>
      <ThinkingState steps={[{ title: 'Search competitor pages' }, { title: 'Draft a comparison' }]} stepMs={400} />
      <ToolCallCard name="search_web" status="success" summary="3 pages" args={{ q: 'pricing' }} result={{ hits: 3 }} defaultOpen />
      <ApprovalCard title="Publish the draft" description="The page is ready for review." risk="medium" />
      <ChatComposer onSend={(message) => setMessages((current) => [...current, message])} />
    </div>
  );
}

export function ControlRoomDemo() {
  const running = useMemo(() => spans.filter((span) => span.status === 'running').length, []);
  return (
    <div className="space-y-4 p-4">
      <h1 className="text-xl font-semibold">Control room</h1>
      <p aria-live="polite">{running} agent running</p>
      <AgentTree root={nestAgents(spans)!} now={Date.now()} />
    </div>
  );
}
