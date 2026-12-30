import { useEffect, useMemo, useState } from 'react';
import { AgentPlan } from '../components/agents/agent-plan';
import { AgentTree } from '../components/agents/agent-tree';
import { ApprovalCard } from '../components/library/approval-card';
import { ChatComposer } from '../components/library/chat-composer';
import { FlowBuilder } from '../components/library/flow-builder';
import { ModelUsage } from '../components/library/model-usage';
import { StatCard } from '../components/library/stat-card';
import { ThinkingState } from '../components/library/thinking-state';
import { ToolCallCard } from '../components/library/tool-call-card';
import { TrendChart } from '../components/library/trend-chart';
import { Button } from '../ui/button';
import { cn } from '../lib/cn';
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
          <li key={message.id} className={`rounded-2xl border p-3 text-sm ${message.role === 'user' ? 'ml-8 bg-blue-50' : 'mr-8 bg-white'}`}>
            <span className="mb-1 block text-xs font-medium text-slate-500">{message.role === 'user' ? 'You' : 'Assistant'}</span>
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
  const [tab, setTab] = useState('Brief');
  const files = [
    { name: 'brand-guide.md', body: 'Voice: short, specific, cite the source.' },
    { name: 'launch-budget.csv', body: 'item,amount\nads,12000\nevents,8000' },
    { name: 'product-photos', body: 'hero.png, detail.png, packshot.png' },
  ];
  if (loading) return <ScreenFrame title="Agents chat" workspace={workspace} user={user} onNavigate={onNavigate} className={className}><ScreenLoading /></ScreenFrame>;
  if (empty) {
    return (
      <ScreenFrame title="Agents chat" workspace={workspace} user={user} onNavigate={onNavigate} className={className}>
        <ScreenEmpty title="No chats yet" description="Start a chat and the brief fills in beside it." action={<Button onClick={() => onNavigate?.('New chat')}>Start a chat</Button>} />
      </ScreenFrame>
    );
  }
  return (
    <ScreenFrame
      title="Generate on-brand creative"
      workspace={workspace}
      user={user}
      onNavigate={onNavigate}
      className={className}
      active="Chat"
      work={
        <div className="space-y-3 text-sm">
          <div role="tablist" aria-label="Brief files" className="flex flex-wrap gap-1">
            {['Brief', ...files.map((file) => file.name)].map((item) => (
              <button key={item} type="button" role="tab" aria-selected={tab === item} className={cn('rounded-md border px-2 py-1 text-xs', tab === item && 'bg-blue-50 text-blue-700')} onClick={() => setTab(item)}>
                {item}
              </button>
            ))}
          </div>
          {tab === 'Brief' ? (
            <div>
              <h2 className="font-semibold">Brief</h2>
              <p className="mt-2">Generate on-brand creative. {brief}</p>
              <h3 className="mt-3 text-xs font-semibold uppercase tracking-wide text-slate-500">Assets</h3>
              <p className="mt-1">brand-guide.md, launch-budget.csv, product-photos</p>
              <h3 className="mt-3 text-xs font-semibold uppercase tracking-wide text-slate-500">Activity</h3>
              <p className="mt-1">Researcher compared three public pages.</p>
            </div>
          ) : (
            <pre className="overflow-auto rounded-lg bg-slate-50 p-2 text-xs">{files.find((file) => file.name === tab)?.body}</pre>
          )}
        </div>
      }
    >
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

export function AgentThreadScreen({
  messages,
  workspace,
  user,
  loading,
  empty,
  onSend,
  onNavigate,
  className,
}: ScreenBaseProps & { messages?: ChatMessage[]; onSend?: (message: string) => void }) {
  const [toolsOpen, setToolsOpen] = useState(false);
  const [decision, setDecision] = useState(0);
  const [folded, setFolded] = useState(false);
  const [answers, setAnswers] = useState<string[]>([]);
  const [offline, setOffline] = useState(false);
  const [task, setTask] = useState<string | null>(null);
  const decisions = [
    { id: 'd1', question: 'Which queue should the retry use?', options: ['Kafka', 'SQS', 'Keep the current queue'] },
    { id: 'd2', question: 'Publish the draft after the retry?', options: ['Publish', 'Hold for Priya'] },
  ];
  const current = decisions[decision];
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const typing = target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA');
      if (event.key === '/' && !typing) {
        event.preventDefault();
        document.querySelector<HTMLTextAreaElement>('[data-screen-thread] textarea')?.focus();
      }
      if (!typing && current && !folded && /^[1-5]$/.test(event.key)) {
        const option = current.options[Number(event.key) - 1];
        if (option) {
          setAnswers((rows) => [...rows, option]);
          setDecision((value) => value + 1);
        }
      }
      if (event.key === 'Escape' && current && !folded) setFolded(true);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [current, folded]);
  if (loading) return <ScreenFrame title="Today" workspace={workspace} user={user} onNavigate={onNavigate} className={className}><ScreenLoading label="Loading thread" /></ScreenFrame>;
  if (empty) {
    return (
      <ScreenFrame title="Today" workspace={workspace} user={user} onNavigate={onNavigate} className={className}>
        <ScreenEmpty title="No chats yet" description="Ask the orchestrator and the thread fills in here." action={<Button onClick={() => onNavigate?.('New chat')}>Start a chat</Button>} />
      </ScreenFrame>
    );
  }
  return (
    <ScreenFrame
      title="Today"
      workspace={workspace}
      user={user}
      onNavigate={onNavigate}
      className={className}
      active="Chat"
      actions={
        <p className="text-xs text-slate-500">
          <button type="button" className="underline" onClick={() => onNavigate?.('Tasks')}>9 running</button>
          {' · '}
          <button type="button" onClick={() => { setFolded(false); onNavigate?.('Inbox'); }}>{Math.max(0, decisions.length - decision)} need you</button>
        </p>
      }
      work={task ? <div className="text-sm"><h2 className="font-semibold">{task}</h2><p className="mt-2">Researcher compared three pages and wrote pricing.csv.</p><Button className="mt-3" size="sm" variant="secondary" onClick={() => onNavigate?.('Tasks')}>Show in Tasks</Button></div> : <p className="text-sm text-slate-500">Open a task card to see what happened.</p>}
    >
      <div data-screen-thread className="mx-auto max-w-[680px] space-y-3">
        {offline ? (
          <p role="status" className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm">Offline · Waiting to send. Retry in 5s.</p>
        ) : (
          <p className="text-xs text-slate-500">While you were away · 2 tasks finished · 1 needs you</p>
        )}
        <div role="log" aria-live="polite" className="space-y-3">
          <p className="ml-auto max-w-[80%] rounded-2xl bg-blue-50 px-3 py-2 text-sm">Northwind first this week. Retry the failed billing webhooks and draft the board note.</p>
          <div className="space-y-2 text-sm">
            <p>I started the retry and asked Researcher to check the public status page.</p>
            <button type="button" aria-expanded={toolsOpen} className="rounded-lg border px-3 py-2 text-left" onClick={() => setToolsOpen((value) => !value)}>
              {toolsOpen ? 'Hide tools' : 'Ran 3 tools · 4.2s'}
            </button>
            {toolsOpen ? (
              <ul className="space-y-1 pl-3 text-xs text-slate-600">
                <li>search_web · done</li>
                <li>read_logs · done</li>
                <li>write_doc · done</li>
              </ul>
            ) : null}
            <article className="rounded-xl border p-3">
              <p className="font-medium">Retry failed billing webhooks · 2 of 4</p>
              <Button className="mt-2" size="sm" variant="secondary" onClick={() => setTask('Retry failed billing webhooks')}>Open Retry failed billing webhooks</Button>
            </article>
            {answers.map((answer) => (
              <p key={answer} className="ml-auto max-w-[80%] rounded-2xl bg-blue-50 px-3 py-2">Answered: {answer}</p>
            ))}
          </div>
        </div>
        {current && !folded ? (
          <section role="group" aria-labelledby="thread-decision" className="rounded-2xl border bg-white p-3">
            <div className="mb-2 flex items-center justify-between text-xs text-slate-500">
              <span>{decision + 1} of {decisions.length}</span>
              <Button size="sm" variant="ghost" onClick={() => setFolded(true)}>Later</Button>
            </div>
            <h2 id="thread-decision" className="text-sm font-semibold">{current.question}</h2>
            <ul className="mt-2 space-y-1">
              {current.options.map((option, index) => (
                <li key={option}>
                  <button
                    type="button"
                    aria-keyshortcuts={String(index + 1)}
                    className="w-full rounded-lg border px-3 py-2 text-left text-sm"
                    onClick={() => {
                      setAnswers((rows) => [...rows, option]);
                      setDecision((value) => value + 1);
                    }}
                  >
                    {index + 1}. {option}
                  </button>
                </li>
              ))}
            </ul>
            <label className="mt-2 grid gap-1 text-sm">
              Something else…
              <input
                className="h-9 rounded-md border px-2"
                onKeyDown={(event) => {
                  if (event.key === 'Enter' && event.currentTarget.value.trim()) {
                    setAnswers((rows) => [...rows, event.currentTarget.value.trim()]);
                    setDecision((value) => value + 1);
                  }
                }}
              />
            </label>
          </section>
        ) : current && folded ? (
          <button type="button" className="text-sm underline" onClick={() => setFolded(false)}>1 decision waiting · Show</button>
        ) : null}
        <ChatComposer
          models={[]}
          placeholder="Ask the orchestrator..."
          onSend={(message) => {
            onSend?.(message);
            setOffline(false);
          }}
        />
        <Button size="sm" variant="ghost" onClick={() => setOffline((value) => !value)}>{offline ? 'Mark back online' : 'Simulate dropped connection'}</Button>
        {messages?.length ? <p className="sr-only">{messages.map((item) => item.text).join(' ')}</p> : null}
      </div>
    </ScreenFrame>
  );
}

export function AIChatDoubleSidebarScreen({
  messages = chatMessages,
  chats = [
    { id: 'c1', title: 'Tone of voice, in five rules', project: 'Board prep' },
    { id: 'c2', title: 'Best fabric for a summer overshirt', project: 'Board prep' },
    { id: 'c3', title: 'Board report', project: 'Support' },
  ],
  findings = ['Competitor A raised enterprise pricing', 'Competitor B kept the starter plan'],
  workspace,
  user,
  loading,
  empty,
  onSend,
  onNavigate,
  className,
}: ScreenBaseProps & { messages?: ChatMessage[]; chats?: { id: string; title: string; project?: string }[]; findings?: string[]; onSend?: (message: string) => void }) {
  const [chatQuery, setChatQuery] = useState('');
  const [project, setProject] = useState('All projects');
  const [openChat, setOpenChat] = useState(chats[0]?.id);
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        document.getElementById('chat-search')?.focus();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);
  const visible = chats.filter((chat) => (project === 'All projects' || chat.project === project) && chat.title.toLowerCase().includes(chatQuery.toLowerCase()));
  if (loading) return <ScreenFrame title="Assistant" workspace={workspace} user={user} onNavigate={onNavigate} className={className}><ScreenLoading /></ScreenFrame>;
  if (empty) return <ScreenFrame title="Assistant" workspace={workspace} user={user} onNavigate={onNavigate} className={className}><ScreenEmpty title="No chats yet" /></ScreenFrame>;
  return (
    <ScreenFrame title="Assistant" workspace={workspace} user={user} onNavigate={onNavigate} className={className} active="Chat" work={<ul className="space-y-2 text-sm">{findings.map((item) => <li key={item}>{item}</li>)}</ul>}>
      <div className="grid gap-4 md:grid-cols-[56px_180px_1fr]">
        <nav aria-label="Sections" className="flex flex-row gap-1 md:flex-col">
          {['Chat', 'Tasks', 'Runs', 'Files'].map((item) => (
            <button key={item} type="button" aria-current={item === 'Chat' ? 'page' : undefined} aria-label={item} className="rounded-md border px-2 py-1 text-xs" onClick={() => onNavigate?.(item)}>{item.slice(0, 1)}</button>
          ))}
        </nav>
        <nav aria-label="Chats">
          <label className="mb-2 grid gap-1 text-xs">
            Project
            <select className="h-8 rounded-md border px-2 text-sm" value={project} onChange={(event) => setProject(event.target.value)}>
              {['All projects', 'Board prep', 'Support'].map((item) => <option key={item}>{item}</option>)}
            </select>
          </label>
          <input id="chat-search" aria-label="Search chats" className="mb-2 h-8 w-full rounded-md border px-2 text-sm" value={chatQuery} onChange={(event) => setChatQuery(event.target.value)} />
          <ul className="space-y-1">
            {visible.map((chat) => (
              <li key={chat.id}>
                <button type="button" aria-current={openChat === chat.id ? 'true' : undefined} className={cn('w-full rounded-md px-2 py-1 text-left text-sm hover:bg-slate-100', openChat === chat.id && 'bg-blue-50')} onClick={() => setOpenChat(chat.id)}>
                  {chat.title}
                </button>
              </li>
            ))}
          </ul>
        </nav>
        <div className="space-y-3">
          <Thread messages={messages} />
          <p className="text-xs text-slate-500">Searched the web · 2 sources</p>
          <ChatComposer onSend={onSend} />
        </div>
      </div>
    </ScreenFrame>
  );
}

export function AIChatFixConnectionScreen({
  checks: initialChecks = [
    { id: 'dns', title: 'Resolve host', status: 'done', detail: 'api.openai.com answered' },
    { id: 'auth', title: 'Check credentials', status: 'failed', detail: '401 from the stored key' },
    { id: 'save', title: 'Save connection', status: 'pending', detail: 'Waiting for the other checks' },
  ],
  workspace,
  user,
  loading,
  empty,
  onNavigate,
  className,
}: ScreenBaseProps & { checks?: { id: string; title: string; status: string; detail?: string }[] }) {
  const [checks, setChecks] = useState(initialChecks);
  const [keyValue, setKeyValue] = useState('sk-old');
  const [applied, setApplied] = useState(false);
  const [saved, setSaved] = useState(false);
  const allPassed = checks.every((check) => check.status === 'done');
  const test = () => {
    setChecks((rows) => rows.map((row) => (row.id === 'auth' && applied ? { ...row, status: 'done', detail: 'The new key was accepted' } : row.id === 'save' && applied ? { ...row, status: 'done', detail: 'Ready to save' } : row)));
  };
  if (loading) return <ScreenFrame title="Fix connection" workspace={workspace} user={user} onNavigate={onNavigate} className={className}><ScreenLoading /></ScreenFrame>;
  if (empty) return <ScreenFrame title="Fix connection" workspace={workspace} user={user} onNavigate={onNavigate} className={className}><ScreenEmpty title="No connection selected" /></ScreenFrame>;
  return (
    <ScreenFrame title="Fix connection" workspace={workspace} user={user} onNavigate={onNavigate} className={className} active="Chat">
      <div className="grid gap-4 lg:grid-cols-[minmax(0,380px)_1fr]">
        <div className="space-y-3">
          <Thread messages={[{ id: 'm1', role: 'user', text: 'Write post fails with a 401.' }, { id: 'm2', role: 'assistant', text: applied ? 'The new key passed. Save only after every check is green.' : 'The stored key is rejected. I can put a new key in the field; nothing is saved until every check passes.' }]} />
          {!applied ? <Button size="sm" onClick={() => { setApplied(true); setKeyValue('sk-live'); }}>Use the new key</Button> : null}
          <ChatComposer placeholder="Ask about this connection..." />
        </div>
        <section className="space-y-3 rounded-2xl border bg-white p-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold">Fix the OpenAI connection</h2>
            <Button size="sm" variant="secondary" onClick={test}>Test connection</Button>
          </div>
          <label className="grid gap-1 text-sm">
            API key
            {applied ? <span className="text-xs text-slate-500">Before <s>sk-old</s> · Now {keyValue}</span> : null}
            <input aria-label="API key" className="h-9 rounded-md border px-2" value={keyValue} onChange={(event) => setKeyValue(event.target.value)} />
          </label>
          <ol className="space-y-2">
            {checks.map((check) => (
              <li key={check.id} className="rounded-lg border p-2 text-sm">
                <span className="font-medium">{check.title}</span> · {check.status}
                <span className="mt-1 block text-xs text-slate-500">{check.detail}</span>
              </li>
            ))}
          </ol>
          <Button disabled={!allPassed || saved} onClick={() => setSaved(true)}>{saved ? 'Saved' : 'Save connection'}</Button>
        </section>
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
  const days = useMemo(() => Array.from({ length: 28 }, (_, index) => ({ day: index + 1, chats: (index * 3) % 7 })), []);
  const [tip, setTip] = useState(days[days.length - 1]);
  if (loading) return <ScreenFrame title="Overview" workspace={workspace} user={user} onNavigate={onNavigate} className={className}><ScreenLoading /></ScreenFrame>;
  if (empty) {
    return (
      <ScreenFrame title="Overview" workspace={workspace} user={user} onNavigate={onNavigate} className={className}>
        <ChatComposer onSend={onSend} placeholder="Ask the workspace..." />
        <ScreenEmpty title="Nothing here yet" description="Chats, files and usage show up under the composer." action={<Button onClick={() => document.querySelector<HTMLTextAreaElement>('textarea')?.focus()}>Start a chat</Button>} />
      </ScreenFrame>
    );
  }
  return (
    <ScreenFrame title="Overview" workspace={workspace} user={user} onNavigate={onNavigate} className={className} active="Home">
      <ChatComposer onSend={onSend} placeholder="Ask the workspace..." />
      <div className="mt-4 grid gap-3 md:grid-cols-2 xl:grid-cols-4">
        <section className="rounded-2xl border bg-white p-4 md:col-span-2">
          <h2 className="text-sm font-semibold">Onboarding email draft</h2>
          <div
            aria-label={`Activity, ${days.reduce((sum, item) => sum + item.chats, 0)} chats in 28 days`}
            className="mt-3 grid grid-cols-7 gap-1"
            onKeyDown={(event) => {
              const index = days.findIndex((item) => item.day === tip.day);
              if (event.key === 'ArrowRight') setTip(days[Math.min(days.length - 1, index + 7)] ?? tip);
              if (event.key === 'ArrowLeft') setTip(days[Math.max(0, index - 7)] ?? tip);
              if (event.key === 'ArrowDown') setTip(days[Math.min(days.length - 1, index + 1)] ?? tip);
              if (event.key === 'ArrowUp') setTip(days[Math.max(0, index - 1)] ?? tip);
              if (event.key === 'Home') setTip(days[0]);
              if (event.key === 'End') setTip(days[days.length - 1]);
              if (event.key === 'Escape') setTip(days[days.length - 1]);
            }}
          >
            {days.map((item) => (
              <button key={item.day} type="button" className="h-6 rounded-sm bg-blue-200" style={{ opacity: 0.25 + item.chats / 8 }} aria-label={`Day ${item.day}, ${item.chats} chats`} onClick={() => setTip(item)} />
            ))}
          </div>
          <p className="mt-2 text-xs text-slate-500">Day {tip.day} · {tip.chats} chats</p>
        </section>
        <section className="rounded-2xl border bg-white p-4">
          <h2 className="text-sm font-semibold">Recent chats</h2>
          <ul className="mt-2 space-y-1 text-sm">
            {['Pricing comparison', 'Board memo', 'Outage reply'].map((item) => (
              <li key={item}><button type="button" className="text-left underline" onClick={() => onNavigate?.('Chat')}>{item}</button></li>
            ))}
          </ul>
          <button type="button" className="mt-2 text-xs underline" onClick={() => onNavigate?.('Chat')}>4 more</button>
        </section>
        <section className="rounded-2xl border bg-white p-4">
          <h2 className="text-sm font-semibold">Usage</h2>
          <div role="meter" aria-valuemin={0} aria-valuemax={100} aria-valuenow={62} aria-label="Plan usage" className="mt-3 h-2 rounded-full bg-slate-100">
            <div className="h-2 rounded-full bg-accent" style={{ width: '62%' }} />
          </div>
          <p className="mt-2 text-xs text-slate-500">62% of this month</p>
        </section>
        <section className="rounded-2xl border bg-white p-4">
          <h2 className="text-sm font-semibold">Files it made</h2>
          <ul className="mt-2 space-y-1 text-sm">
            {['board-memo.md', 'pricing.csv'].map((item) => (
              <li key={item}><button type="button" className="text-left underline" onClick={() => onNavigate?.('Folders')}>{item}</button></li>
            ))}
          </ul>
        </section>
        <StatCard label="This month" value="$12.40" change={12} changeLabel="on last month" />
      </div>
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
  const [panel, setPanel] = useState(true);
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setPanel(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);
  if (loading) return <ScreenFrame title="Chat progress" workspace={workspace} user={user} onNavigate={onNavigate} className={className}><ScreenLoading /></ScreenFrame>;
  if (empty) return <ScreenFrame title="Chat progress" workspace={workspace} user={user} onNavigate={onNavigate} className={className}><ScreenEmpty title="Nothing in progress" /></ScreenFrame>;
  return (
    <ScreenFrame
      title="Follow-up after sales calls"
      workspace={workspace}
      user={user}
      onNavigate={onNavigate}
      className={className}
      active="Chat"
      actions={<Button size="sm" variant="secondary" aria-expanded={panel} onClick={() => setPanel((value) => !value)}>{panel ? 'Hide progress, 2 outputs' : 'Show progress, 2 outputs'}</Button>}
    >
      <div className={cn('grid gap-4', panel ? 'lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]' : '')}>
        <div className="space-y-3">
          <Thread messages={messages} thinking />
          <ToolCallCard name="search_web" status="success" summary="3 pages" args={{ q: 'pricing' }} result={{ hits: 3 }} />
          <ChatComposer onSend={onSend} />
        </div>
        {panel ? (
          <aside aria-label="Progress" className="space-y-3 rounded-2xl border bg-white p-4">
            <AgentPlan title="Progress" status="running" steps={runSteps} />
            <section>
              <h2 className="text-sm font-semibold">Outputs</h2>
              <ul className="mt-2 space-y-1 text-sm">
                <li><button type="button" onClick={() => onNavigate?.('Folders')}>board-memo.md</button></li>
                <li><button type="button" onClick={() => onNavigate?.('Folders')}>pricing.csv</button></li>
              </ul>
            </section>
            <section>
              <h2 className="text-sm font-semibold">Used in this session</h2>
              <p className="mt-1 text-sm text-slate-500">Uploads: brief.pdf · Apps: Docs, Mail · Web search · Skill: Cite sources</p>
            </section>
          </aside>
        ) : null}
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
  const weeks = [4, 6, 5, 8, 7, 9];
  const [from, setFrom] = useState<number | null>(null);
  const [to, setTo] = useState<number | null>(null);
  const [turns, setTurns] = useState([
    { id: 'm1', role: 'user' as const, text: 'Q3 revenue review' },
    { id: 'm2', role: 'assistant' as const, text: 'Enterprise led the week, up 12% against last year.' },
  ]);
  if (loading) return <ScreenFrame title="Revenue analyst" workspace={workspace} user={user} onNavigate={onNavigate} className={className}><ScreenLoading /></ScreenFrame>;
  if (empty) return <ScreenFrame title="Revenue analyst" workspace={workspace} user={user} onNavigate={onNavigate} className={className}><ScreenEmpty title="Ask about revenue" /></ScreenFrame>;
  const picked = from != null && to != null ? `W${Math.min(from, to) + 1} – W${Math.max(from, to) + 1}` : null;
  return (
    <ScreenFrame title="Revenue analyst" workspace={workspace} user={user} onNavigate={onNavigate} className={className} active="Chat">
      <div className="mx-auto max-w-[760px] space-y-4">
        <Thread messages={turns} />
        <div className="grid gap-3 md:grid-cols-3">
          <StatCard label="Revenue" value="$1.2M" change={12} changeLabel="on last year" />
          <StatCard label="vs last year" value="+12%" />
          <StatCard label="Forecast" value="$1.3M" />
        </div>
        <section className="rounded-2xl border bg-white p-4">
          <h2 className="text-sm font-semibold">Weekly revenue against last year</h2>
          <div className="mt-3 flex h-28 items-end gap-2" aria-label="Weekly revenue">
            {weeks.map((value, index) => {
              const selected = from != null && to != null && index >= Math.min(from, to) && index <= Math.max(from, to);
              return (
                <button
                  key={index}
                  type="button"
                  className={cn('flex-1 rounded-t bg-blue-200', selected && 'bg-blue-500')}
                  style={{ height: `${value * 10}%` }}
                  aria-label={`Week ${index + 1}, $${value * 40}k`}
                  onClick={() => {
                    if (from == null) setFrom(index);
                    else {
                      setTo(index);
                    }
                  }}
                />
              );
            })}
          </div>
          {picked ? (
            <form
              className="mt-3 flex gap-2"
              onSubmit={(event) => {
                event.preventDefault();
                const field = event.currentTarget.elements.namedItem('ask') as HTMLInputElement;
                setTurns((rows) => [...rows, { id: `q-${rows.length}`, role: 'user', text: `${picked}: ${field.value}` }, { id: `a-${rows.length}`, role: 'assistant', text: `${picked} brought in more than the weeks around it.` }]);
                setFrom(null);
                setTo(null);
              }}
            >
              <input name="ask" aria-label={`Ask about ${picked}`} className="h-9 flex-1 rounded-md border px-2 text-sm" placeholder={`Ask about ${picked}`} />
              <Button type="submit" size="sm">Ask</Button>
              <Button type="button" size="sm" variant="ghost" onClick={() => { setFrom(null); setTo(null); }}>Cancel</Button>
            </form>
          ) : (
            <p className="mt-2 text-xs text-slate-500">Click two weeks to ask about that stretch.</p>
          )}
        </section>
        <TrendChart label="Weekly revenue" series={weeks.map((value) => ({ value }))} />
        <ChatComposer
          onSend={(message) => {
            setTurns((rows) => [...rows, { id: `local-${rows.length}`, role: 'user', text: message }]);
            onSend?.(message);
          }}
          placeholder="Ask about revenue..."
        />
      </div>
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
  const [batch, setBatch] = useState(false);
  const [mix, setMix] = useState(20);
  const savings = Math.round(cache * 1.2 + (batch ? 180 : 0) + mix * 4);
  if (loading) return <ScreenFrame title="Spend planner" workspace={workspace} user={user} onNavigate={onNavigate} className={className}><ScreenLoading /></ScreenFrame>;
  if (empty) return <ScreenFrame title="Spend planner" workspace={workspace} user={user} onNavigate={onNavigate} className={className}><ScreenEmpty title="No spend yet" /></ScreenFrame>;
  return (
    <ScreenFrame title="Spend planner" workspace={workspace} user={user} onNavigate={onNavigate} className={className} active="Chat">
      <div className="mx-auto max-w-[760px] space-y-4">
        <Thread messages={[{ id: 'm1', role: 'assistant', text: 'AI spend in November. Move cache, batching and model mix to see the forecast follow.' }]} />
        <div className="grid gap-3 md:grid-cols-3">
          <StatCard label="This month" value="$4,820" />
          <StatCard label="Forecast" value={`$${4820 - savings}`} change={-savings} changeLabel="if the plan holds" />
          <StatCard label="Savings" value={`$${savings}`} />
        </div>
        <ModelUsage title="Spend by provider" companies={[{ id: 'openai', name: 'OpenAI', cost: 2.4 }, { id: 'anthropic', name: 'Anthropic', cost: 1.8 }, { id: 'google', name: 'Google', cost: 0.6 }]} />
        <label className="block text-sm">
          Cache hits · saves ${Math.round(cache * 1.2)}
          <input aria-label="Cache hits" className="mt-1 w-full" type="range" min={0} max={100} value={cache} onChange={(event) => setCache(Number(event.target.value))} />
        </label>
        <div className="flex items-center justify-between rounded-xl border p-3 text-sm">
          <span>Batch overnight jobs · saves $180</span>
          <button type="button" role="switch" aria-checked={batch} aria-label="Batch overnight jobs" className={cn('h-6 w-10 rounded-full', batch ? 'bg-accent' : 'bg-slate-300')} onClick={() => setBatch((value) => !value)} />
        </div>
        <label className="block text-sm">
          Move work to the smaller model · {mix}%
          <input aria-label="Model mix" className="mt-1 w-full" type="range" min={0} max={100} step={5} value={mix} onChange={(event) => setMix(Number(event.target.value))} />
        </label>
        <TrendChart label="Weekly spend" series={[{ value: 8 }, { value: 7 }, { value: 6 }, { value: Math.max(3, 6 - savings / 200) }]} />
        <ChatComposer onSend={onSend} placeholder="Ask about spend..." />
      </div>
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
  const [apps, setApps] = useState(['Mail', 'Docs']);
  if (loading) return <ScreenFrame title="Start" workspace={workspace} user={user} onNavigate={onNavigate} className={className}><ScreenLoading /></ScreenFrame>;
  if (empty) return <ScreenFrame title="Start" workspace={workspace} user={user} onNavigate={onNavigate} className={className}><ScreenEmpty title="Connect an app to begin" /></ScreenFrame>;
  return (
    <ScreenFrame
      title="Start"
      workspace={workspace}
      user={user}
      onNavigate={onNavigate}
      className={className}
      active="Chat"
      work={
        <div className="space-y-2 text-sm">
          <h2 className="font-semibold">New tab</h2>
          <p>Tools · Mail, Docs, Calendar</p>
          <p>Suggested · launch checklist, naming guide, launch budget</p>
        </div>
      }
    >
      <div className="mb-3 flex items-center justify-between gap-2">
        <h2 className="text-2xl font-semibold">{greeting}</h2>
        <Button size="sm" onClick={() => onNavigate?.('New chat')}>New chat</Button>
      </div>
      <ChatComposer onSend={onSend} />
      <div className="mt-4">
        <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">Connected apps</p>
        <div className="flex flex-wrap gap-2">
          {['Mail', 'Docs', 'Calendar'].map((app) => (
            <Button key={app} size="sm" variant={apps.includes(app) ? 'primary' : 'secondary'} onClick={() => setApps((rows) => (rows.includes(app) ? rows.filter((item) => item !== app) : [...rows, app]))}>
              {apps.includes(app) ? `${app} connected` : `Connect ${app}`}
            </Button>
          ))}
        </div>
      </div>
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
  const [mode, setMode] = useState<'idle' | 'sample' | 'live'>('idle');
  const [asked, setAsked] = useState(true);
  const [published, setPublished] = useState(false);
  if (loading) return <ScreenFrame title="Workflow chat" workspace={workspace} user={user} onNavigate={onNavigate} className={className}><ScreenLoading /></ScreenFrame>;
  if (empty) return <ScreenFrame title="Workflow chat" workspace={workspace} user={user} onNavigate={onNavigate} className={className}><ScreenEmpty title="No workflow yet" /></ScreenFrame>;
  return (
    <ScreenFrame title="Workflow chat" workspace={workspace} user={user} onNavigate={onNavigate} className={className} active="Chat">
      <div className="grid gap-4 lg:grid-cols-[minmax(0,380px)_1fr]">
        <div className="space-y-3">
          <Thread messages={[{ id: 'm1', role: 'user', text: 'Every Monday, turn the ideas sheet into briefs.' }, { id: 'm2', role: 'assistant', text: mode === 'sample' ? 'Sample rows passed. Saving still needs your OK before it touches real data.' : 'I tested the sample rows. Saving still needs your OK before it touches real data.' }]} />
          {asked ? (
            <div>
              <h2 className="text-sm font-semibold">Approval</h2>
              <ApprovalCard title="Write to the live table" risk="high" onApprove={() => { setAsked(false); setMode('live'); }} onDeny={() => setAsked(false)} />
            </div>
          ) : (
            <p className="text-sm" role="status">{mode === 'live' ? 'Live write approved.' : 'Live write held.'}</p>
          )}
          <ChatComposer onSend={onSend} />
        </div>
        <div className="space-y-3">
          <div className="flex flex-wrap gap-2">
            <Button size="sm" variant="secondary" onClick={() => setMode('sample')}>Test workflow</Button>
            <Button size="sm" disabled={asked} onClick={() => setPublished(true)}>{published ? 'Published' : 'Publish'}</Button>
          </div>
          <FlowBuilder
            name="Weekly content posts"
            steps={[
              { id: 'ingest', kind: 'trigger', title: 'Every Monday 9:00', detail: 'Schedule' },
              { id: 'read', kind: 'action', title: 'Read content ideas', detail: 'Google Sheets' },
              { id: 'brief', kind: 'branch', title: 'Has a brief?', detail: 'brief / no brief', paths: [
                { id: 'with', name: 'With brief', steps: [
                  { id: 'write', kind: 'agent', title: 'Write post', detail: 'Sonnet 5.5' },
                  { id: 'check', kind: 'action', title: 'Check post', detail: 'Code' },
                ] },
                { id: 'without', name: 'No brief', steps: [
                  { id: 'ask', kind: 'action', title: 'Ask for a brief', detail: 'Gmail' },
                ] },
              ] },
            ]}
            onRun={() => setMode('sample')}
          />
          <section className="rounded-2xl border bg-white p-3 text-sm">
            <h2 className="font-semibold">Logs</h2>
            <p className="mt-2">{mode === 'idle' ? 'No test run yet.' : mode === 'sample' ? 'Sample · 12 rows in, 12 briefs out.' : 'Live · waiting on the approval.'}</p>
          </section>
        </div>
      </div>
    </ScreenFrame>
  );
}
