import { useState } from 'react';
import { AgentPlan } from '../components/agents/agent-plan';
import { AgentTree } from '../components/agents/agent-tree';
import { ApprovalCard } from '../components/library/approval-card';
import { ChatComposer } from '../components/library/chat-composer';
import { FlowBuilder } from '../components/library/flow-builder';
import { StatCard } from '../components/library/stat-card';
import { ThinkingState } from '../components/library/thinking-state';
import { ToolCallCard } from '../components/library/tool-call-card';
import { TrendChart } from '../components/library/trend-chart';
import { Button } from '../ui/button';
import { ScreenEmpty, ScreenFrame, ScreenLoading } from './frame';
import { chatMessages, runRoot, runSteps } from './fixtures';
import type { ChatMessage, ScreenBaseProps } from './types';

function Thread({
  messages,
  thinking,
}: {
  messages: ChatMessage[];
  thinking?: boolean;
}) {
  return (
    <div className="space-y-3">
      <ol className="space-y-2" aria-label="Messages">
        {messages.map((message) => (
          <li key={message.id} className="rounded-xl border bg-white p-3 text-sm">
            <span className="sr-only">{message.role}: </span>
            {message.text}
          </li>
        ))}
      </ol>
      {thinking ? <ThinkingState steps={[{ title: 'Search competitor pages' }, { title: 'Draft a comparison' }]} stepMs={400} /> : null}
    </div>
  );
}

export function AIChatAgentsScreen({
  messages = chatMessages,
  brief = 'Compare competitor pricing for the board.',
  workspace,
  user,
  loading,
  empty,
  onSend,
  onNavigate,
  className,
}: ScreenBaseProps & { messages?: ChatMessage[]; brief?: string; onSend?: (message: string) => void }) {
  const [drafts, setDrafts] = useState(messages);
  if (loading) return <ScreenFrame title="Agents chat" workspace={workspace} user={user} onNavigate={onNavigate} className={className}><ScreenLoading /></ScreenFrame>;
  if (empty) return <ScreenFrame title="Agents chat" workspace={workspace} user={user} onNavigate={onNavigate} className={className}><ScreenEmpty title="No conversation yet" /></ScreenFrame>;
  return (
    <ScreenFrame title="Agents chat" workspace={workspace} user={user} onNavigate={onNavigate} className={className} active="Chat" work={<p className="text-sm">{brief}</p>}>
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
        <div className="space-y-3">
          <Thread messages={drafts} thinking />
          <h2 className="text-sm font-semibold">Run activity</h2>
          <ToolCallCard name="search_web" status="success" summary="3 pages" args={{ q: 'pricing' }} result={{ hits: 3 }} defaultOpen />
          <ApprovalCard title="Publish the draft" description="The page is ready for review." risk="medium" />
          <ChatComposer
            onSend={(message) => {
              setDrafts((current) => [...current, { id: `local-${current.length}`, role: 'user', text: message }]);
              onSend?.(message);
            }}
          />
        </div>
        <AgentTree root={runRoot} now={1_700_000_094_000} />
      </div>
    </ScreenFrame>
  );
}

export function AgentThreadScreen(props: ScreenBaseProps & { messages?: ChatMessage[]; onSend?: (message: string) => void }) {
  return <AIChatAgentsScreen {...props} brief="One conversation with the orchestrator." />;
}

export function AIChatDoubleSidebarScreen({
  messages = chatMessages,
  chats = [{ id: 'c1', title: 'Pricing comparison' }, { id: 'c2', title: 'Board memo' }],
  findings = ['Competitor A raised enterprise pricing', 'Competitor B kept the starter plan'],
  workspace,
  user,
  loading,
  empty,
  onSend,
  onNavigate,
  className,
}: ScreenBaseProps & { messages?: ChatMessage[]; chats?: { id: string; title: string }[]; findings?: string[]; onSend?: (message: string) => void }) {
  if (loading) return <ScreenFrame title="Assistant" workspace={workspace} user={user} onNavigate={onNavigate} className={className}><ScreenLoading /></ScreenFrame>;
  if (empty) return <ScreenFrame title="Assistant" workspace={workspace} user={user} onNavigate={onNavigate} className={className}><ScreenEmpty title="No chats yet" /></ScreenFrame>;
  return (
    <ScreenFrame title="Assistant" workspace={workspace} user={user} onNavigate={onNavigate} className={className} active="Chat" work={<ul className="space-y-2 text-sm">{findings.map((item) => <li key={item}>{item}</li>)}</ul>}>
      <div className="grid gap-4 md:grid-cols-[180px_1fr]">
        <nav aria-label="Chats">
          <ul className="space-y-1">
            {chats.map((chat) => (
              <li key={chat.id}><button type="button" className="w-full rounded-md px-2 py-1 text-left text-sm hover:bg-slate-100">{chat.title}</button></li>
            ))}
          </ul>
        </nav>
        <div className="space-y-3">
          <Thread messages={messages} />
          <ChatComposer onSend={onSend} />
        </div>
      </div>
    </ScreenFrame>
  );
}

export function AIChatFixConnectionScreen({
  checks = [
    { id: 'dns', title: 'Resolve host', status: 'done' },
    { id: 'auth', title: 'Check credentials', status: 'failed' },
    { id: 'save', title: 'Save connection', status: 'pending' },
  ],
  workspace,
  user,
  loading,
  empty,
  onNavigate,
  className,
}: ScreenBaseProps & { checks?: { id: string; title: string; status: string }[] }) {
  if (loading) return <ScreenFrame title="Fix connection" workspace={workspace} user={user} onNavigate={onNavigate} className={className}><ScreenLoading /></ScreenFrame>;
  if (empty) return <ScreenFrame title="Fix connection" workspace={workspace} user={user} onNavigate={onNavigate} className={className}><ScreenEmpty title="No connection selected" /></ScreenFrame>;
  return (
    <ScreenFrame title="Fix connection" workspace={workspace} user={user} onNavigate={onNavigate} className={className} active="Chat">
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="space-y-3">
          <Thread messages={[{ id: 'm1', role: 'assistant', text: 'The warehouse login failed. I will retest each step and save nothing until every check passes.' }]} />
          <ChatComposer placeholder="Ask about this connection..." />
        </div>
        <ol className="space-y-2">
          {checks.map((check) => (
            <li key={check.id} className="rounded-lg border p-2 text-sm">{check.title}: {check.status}</li>
          ))}
        </ol>
      </div>
    </ScreenFrame>
  );
}

export function AIChatOverviewScreen({
  workspace,
  user,
  loading,
  empty,
  onSend,
  onNavigate,
  className,
}: ScreenBaseProps & { onSend?: (message: string) => void }) {
  if (loading) return <ScreenFrame title="Overview" workspace={workspace} user={user} onNavigate={onNavigate} className={className}><ScreenLoading /></ScreenFrame>;
  if (empty) return <ScreenFrame title="Overview" workspace={workspace} user={user} onNavigate={onNavigate} className={className}><ScreenEmpty title="No activity yet" /></ScreenFrame>;
  return (
    <ScreenFrame title="Overview" workspace={workspace} user={user} onNavigate={onNavigate} className={className} active="Home">
      <ChatComposer onSend={onSend} placeholder="Ask the workspace..." />
      <div className="mt-4 grid gap-3 md:grid-cols-3">
        <StatCard label="Chats" value={18} />
        <StatCard label="Runs" value={7} />
        <StatCard label="Spend" value="$12.40" />
      </div>
      <TrendChart label="Activity" series={[{ value: 3 }, { value: 5 }, { value: 4 }, { value: 8 }]} />
    </ScreenFrame>
  );
}

export function AIChatProgressScreen({
  messages = chatMessages,
  workspace,
  user,
  loading,
  empty,
  onSend,
  onNavigate,
  className,
}: ScreenBaseProps & { messages?: ChatMessage[]; onSend?: (message: string) => void }) {
  if (loading) return <ScreenFrame title="Chat progress" workspace={workspace} user={user} onNavigate={onNavigate} className={className}><ScreenLoading /></ScreenFrame>;
  if (empty) return <ScreenFrame title="Chat progress" workspace={workspace} user={user} onNavigate={onNavigate} className={className}><ScreenEmpty title="Nothing in progress" /></ScreenFrame>;
  return (
    <ScreenFrame title="Chat progress" workspace={workspace} user={user} onNavigate={onNavigate} className={className} active="Chat">
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="space-y-3">
          <Thread messages={messages} thinking />
          <ChatComposer onSend={onSend} />
        </div>
        <AgentPlan title="Progress" status="running" steps={runSteps} />
      </div>
    </ScreenFrame>
  );
}

export function AIChatRevenueAnalystScreen({
  workspace,
  user,
  loading,
  empty,
  onSend,
  onNavigate,
  className,
}: ScreenBaseProps & { onSend?: (message: string) => void }) {
  if (loading) return <ScreenFrame title="Revenue analyst" workspace={workspace} user={user} onNavigate={onNavigate} className={className}><ScreenLoading /></ScreenFrame>;
  if (empty) return <ScreenFrame title="Revenue analyst" workspace={workspace} user={user} onNavigate={onNavigate} className={className}><ScreenEmpty title="Ask about revenue" /></ScreenFrame>;
  return (
    <ScreenFrame title="Revenue analyst" workspace={workspace} user={user} onNavigate={onNavigate} className={className} active="Chat">
      <Thread messages={[{ id: 'm1', role: 'user', text: 'How did revenue move last week?' }, { id: 'm2', role: 'assistant', text: 'Enterprise led the week, up 12% against last year.' }]} />
      <div className="mt-4 grid gap-3 md:grid-cols-3">
        <StatCard label="Revenue" value="$1.2M" />
        <StatCard label="vs last year" value="+12%" />
        <StatCard label="Forecast" value="$1.3M" />
      </div>
      <TrendChart label="Weekly revenue" series={[{ value: 4 }, { value: 6 }, { value: 5 }, { value: 8 }]} />
      <div className="mt-3"><ChatComposer onSend={onSend} placeholder="Ask about revenue..." /></div>
    </ScreenFrame>
  );
}

export function AIChatSpendPlannerScreen({
  workspace,
  user,
  loading,
  empty,
  onSend,
  onNavigate,
  className,
}: ScreenBaseProps & { onSend?: (message: string) => void }) {
  const [cache, setCache] = useState(40);
  if (loading) return <ScreenFrame title="Spend planner" workspace={workspace} user={user} onNavigate={onNavigate} className={className}><ScreenLoading /></ScreenFrame>;
  if (empty) return <ScreenFrame title="Spend planner" workspace={workspace} user={user} onNavigate={onNavigate} className={className}><ScreenEmpty title="No spend yet" /></ScreenFrame>;
  return (
    <ScreenFrame title="Spend planner" workspace={workspace} user={user} onNavigate={onNavigate} className={className} active="Chat">
      <Thread messages={[{ id: 'm1', role: 'assistant', text: 'Move cache, batching and model mix to see the forecast follow.' }]} />
      <label className="mt-3 block text-sm">
        Cache hits
        <input aria-label="Cache hits" type="range" min={0} max={100} value={cache} onChange={(event) => setCache(Number(event.target.value))} />
      </label>
      <p className="text-sm">Forecast savings {cache}%</p>
      <TrendChart label="Weekly spend" series={[{ value: 8 }, { value: 7 }, { value: 6 }, { value: 5 }]} />
      <div className="mt-3"><ChatComposer onSend={onSend} placeholder="Ask about spend..." /></div>
    </ScreenFrame>
  );
}

export function AIChatStartScreen({
  greeting = 'Good morning, Alex',
  suggestions = ['Compare pricing pages', 'Draft the board memo', 'Review yesterday’s runs'],
  workspace,
  user,
  loading,
  empty,
  onSend,
  onNavigate,
  className,
}: ScreenBaseProps & { greeting?: string; suggestions?: string[]; onSend?: (message: string) => void }) {
  if (loading) return <ScreenFrame title="Start" workspace={workspace} user={user} onNavigate={onNavigate} className={className}><ScreenLoading /></ScreenFrame>;
  if (empty) return <ScreenFrame title="Start" workspace={workspace} user={user} onNavigate={onNavigate} className={className}><ScreenEmpty title="Connect an app to begin" /></ScreenFrame>;
  return (
    <ScreenFrame title="Start" workspace={workspace} user={user} onNavigate={onNavigate} className={className} active="Chat">
      <h2 className="mb-3 text-2xl font-semibold">{greeting}</h2>
      <ChatComposer onSend={onSend} />
      <ul className="mt-4 flex flex-wrap gap-2">
        {suggestions.map((item) => (
          <li key={item}><Button variant="secondary" size="sm" onClick={() => onSend?.(item)}>{item}</Button></li>
        ))}
      </ul>
    </ScreenFrame>
  );
}

export function AIChatWorkflowBuilderScreen({
  workspace,
  user,
  loading,
  empty,
  onSend,
  onNavigate,
  className,
}: ScreenBaseProps & { onSend?: (message: string) => void }) {
  if (loading) return <ScreenFrame title="Workflow chat" workspace={workspace} user={user} onNavigate={onNavigate} className={className}><ScreenLoading /></ScreenFrame>;
  if (empty) return <ScreenFrame title="Workflow chat" workspace={workspace} user={user} onNavigate={onNavigate} className={className}><ScreenEmpty title="No workflow yet" /></ScreenFrame>;
  return (
    <ScreenFrame title="Workflow chat" workspace={workspace} user={user} onNavigate={onNavigate} className={className} active="Chat">
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="space-y-3">
          <Thread messages={[{ id: 'm1', role: 'assistant', text: 'I tested the sample rows. Saving still needs your OK before it touches real data.' }]} />
          <h2 className="text-sm font-semibold">Approval</h2>
          <ApprovalCard title="Write to the live table" risk="high" />
          <ChatComposer onSend={onSend} />
        </div>
        <FlowBuilder name="Lead sync" steps={[{ id: 's1', title: 'Read sheet' }, { id: 's2', title: 'Enrich' }, { id: 's3', title: 'Write table' }]} />
      </div>
    </ScreenFrame>
  );
}
