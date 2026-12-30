import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { AgentLanes } from '../components/agents/agent-lanes';
import { AgentBoard } from '../components/library/agent-board';
import { AgentOrgChart } from '../components/library/agent-org-chart';
import { AgentRoadmap } from '../components/library/agent-roadmap';
import { AutonomyDial } from '../components/library/autonomy-dial';
import { InlineDiff } from '../components/library/inline-diff';
import { ModelUsage } from '../components/library/model-usage';
import { ScheduledRuns } from '../components/library/scheduled-runs';
import { StatCard } from '../components/library/stat-card';
import { ToolCallCard } from '../components/library/tool-call-card';
import { TraceWaterfall } from '../components/library/trace-waterfall';
import { TrendChart } from '../components/library/trend-chart';
import { Avatar } from '../ui/avatar';
import { Badge, statusTone } from '../ui/badge';
import { Button } from '../ui/button';
import { Switch } from '../ui/switch';
import { cn } from '../lib/cn';
import { formatCost, statusLabel } from '../lib/format';
import { usePrefersReducedMotion } from '../lib/motion';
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
  work,
  actions,
  children,
  defaultWorkOpen,
  nav,
  active = 'Agents',
  workTitle,
}: ScreenBaseProps & { title: string; emptyTitle: string; work?: ReactNode; actions?: ReactNode; defaultWorkOpen?: boolean; nav?: string[]; active?: string; workTitle?: string; children: ReactNode }) {
  if (loading) return <ScreenFrame title={title} workspace={workspace} user={user} onNavigate={onNavigate} className={className} nav={nav} active={active}><ScreenLoading /></ScreenFrame>;
  if (empty) return <ScreenFrame title={title} workspace={workspace} user={user} onNavigate={onNavigate} className={className} nav={nav} active={active}><ScreenEmpty title={emptyTitle} /></ScreenFrame>;
  return <ScreenFrame title={title} workspace={workspace} user={user} onNavigate={onNavigate} className={className} nav={nav} active={active} work={work} workTitle={workTitle} actions={actions} defaultWorkOpen={defaultWorkOpen}>{children}</ScreenFrame>;
}

const ACTIVITY_NAV = ['Thread', 'Inbox 5', 'Tasks', 'Memory', 'Workspace', 'Schedules', 'Activity', 'Usage', 'Permissions', 'Settings'];
const INBOX_NAV = ['Thread', 'Inbox 5', 'Tasks', 'Memory', 'Workspace', 'Settings'];

export function AgentActivityScreen({
  items = activityItems,
  onUndo,
  onOpenTask,
  onSelect,
  defaultSelected = 'a1',
  ...base
}: ScreenBaseProps & { items?: ActivityItem[]; onUndo?: (item: ActivityItem) => void; onOpenTask?: (task: string) => void; onSelect?: (id: string) => void; defaultSelected?: string | null }) {
  const [rows, setRows] = useState(items);
  const [filter, setFilter] = useState<'all' | 'auto' | 'approved' | 'undone'>('all');
  const [query, setQuery] = useState('');
  const [index, setIndex] = useState(0);
  const [opened, setOpened] = useState<ActivityItem | null>(items.find((item) => item.id === defaultSelected) ?? items[0] ?? null);
  const [live, setLive] = useState('');
  const visible = rows.filter((item) => {
    const matchesFilter = filter === 'all' || (filter === 'undone' ? item.undone : item.by === filter);
    const matchesQuery = !query || item.text.toLowerCase().includes(query.toLowerCase());
    return matchesFilter && matchesQuery;
  });
  const filters = ['all', 'auto', 'approved', 'undone'] as const;
  const undo = (item: ActivityItem) => {
    setRows((current) => current.map((row) => (row.id === item.id ? { ...row, undone: true } : row)));
    setOpened((current) => (current?.id === item.id ? { ...current, undone: true } : current));
    setLive(`Undone: ${item.text}`);
    onUndo?.(item);
  };
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const typing = target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable);
      if (event.key === '/' && !typing) {
        event.preventDefault();
        document.getElementById('activity-search')?.focus();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);
  const selected = opened && visible.some((item) => item.id === opened.id) ? opened : visible[index] ?? null;
  const groups = [
    { label: 'Today', items: visible.filter((item) => item.at !== 'Yesterday') },
    { label: 'Yesterday', items: visible.filter((item) => item.at === 'Yesterday') },
  ].filter((group) => group.items.length);
  return (
    <Guard
      title="Activity"
      emptyTitle="Nothing yet"
      nav={ACTIVITY_NAV}
      active="Activity"
      workTitle={selected?.text}
      defaultWorkOpen
      {...base}
      empty={false}
      work={
        selected ? (
          <div className="space-y-3 text-sm">
            <h2 className="font-semibold">{selected.text}</h2>
            <p className="text-slate-500">{selected.app} · alex@fieldwork.co</p>
            <p>When · Today {selected.at}</p>
            {selected.task ? (
              <p>
                Task · {selected.task}{' '}
                <button type="button" className="text-blue-700" onClick={() => { if (onOpenTask) onOpenTask(selected.task!); else base.onNavigate?.('Tasks'); }}>Open task</button>
              </p>
            ) : null}
            {selected.cost ? <p>Cost {selected.cost}</p> : null}
            <section>
              <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500">What happened</h3>
              {selected.preview ? <p className="mt-1">{selected.preview}</p> : <p className="mt-1">{selected.text}</p>}
            </section>
            <section>
              <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500">Why it could</h3>
              <p className="mt-1">{selected.by === 'auto' ? `On its own${selected.rule ? ` · ${selected.rule}` : ', under the Permissions rule for this app.'}` : 'You approved it before it ran.'}</p>
              <button type="button" className="mt-1 text-blue-700" onClick={() => base.onNavigate?.('Permissions')}>Permissions</button>
            </section>
            <section>
              <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500">Taking it back</h3>
              {selected.final ? <p className="mt-1">Final: {selected.final}</p> : selected.undone ? <p className="mt-1">Undone</p> : <p className="mt-1">Possible while the step can still be recalled.</p>}
            </section>
            {selected.final || selected.undone ? null : <Button size="sm" variant="secondary" aria-label={`Undo ${selected.text}`} onClick={() => undo(selected)}>Undo</Button>}
          </div>
        ) : (
          <p className="text-sm text-slate-500">Open a step to see what happened.</p>
        )
      }
    >
      <>
      {base.empty ? (
        <div className="rounded-2xl border bg-white p-6 text-sm">
          <h2 className="font-semibold">Nothing yet</h2>
          <p className="mt-2 text-slate-500">Steps show up here after the agent acts in your apps.</p>
          <Button className="mt-3" size="sm" onClick={() => base.onNavigate?.('Permissions')}>Set permissions</Button>
        </div>
      ) : null}
      {base.empty ? null : (
      <>
      <label className="mb-3 grid gap-1 text-sm">
        Search activity
        <input
          id="activity-search"
          aria-label="Search activity"
          className="h-9 rounded-md border px-3"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === 'Escape') setQuery('');
            if (event.key === 'ArrowDown') {
              event.preventDefault();
              setIndex(0);
              document.getElementById('activity-list')?.focus();
            }
          }}
        />
      </label>
      <div
        className="mb-3 flex flex-wrap gap-2"
        onKeyDown={(event) => {
          const current = filters.indexOf(filter);
          if (event.key === 'ArrowRight') setFilter(filters[(current + 1) % filters.length]);
          if (event.key === 'ArrowLeft') setFilter(filters[(current + filters.length - 1) % filters.length]);
        }}
      >
        {([
          ['all', 'All', rows.length],
          ['auto', 'On its own', rows.filter((item) => item.by === 'auto').length],
          ['approved', 'You approved', rows.filter((item) => item.by === 'approved').length],
          ['undone', 'Undone', rows.filter((item) => item.undone).length],
        ] as const).map(([value, label, count]) => (
          <Button key={value} size="sm" variant={filter === value ? 'primary' : 'secondary'} onClick={() => setFilter(value)}>{label} {count}</Button>
        ))}
      </div>
      <div
        id="activity-list"
        tabIndex={0}
        aria-label="Activity steps"
        className="space-y-4"
        onKeyDown={(event) => {
          if (event.key === 'j' || event.key === 'ArrowDown') {
            event.preventDefault();
            setIndex((value) => Math.min(visible.length - 1, value + 1));
          }
          if (event.key === 'k' || event.key === 'ArrowUp') {
            event.preventDefault();
            setIndex((value) => Math.max(0, value - 1));
          }
          if (event.key === 'Enter' && visible[index]) setOpened(visible[index]);
          if (event.key === 'u' && visible[index] && !visible[index].final && !visible[index].undone) undo(visible[index]);
        }}
      >
        {groups.map((group) => (
          <section key={group.label}>
            <h2 className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">{group.label} {group.items.length}</h2>
            <ol className="space-y-2">
              {group.items.map((item) => {
                const itemIndex = visible.findIndex((entry) => entry.id === item.id);
                return (
                  <li key={item.id} className={cn('grid grid-cols-[minmax(0,1fr)_auto] items-start gap-3 rounded-xl border bg-white px-3 py-2 text-sm', itemIndex === index && 'border-blue-200 bg-blue-50', item.undone && 'opacity-70')}>
                    <button
                      type="button"
                      className="flex min-w-0 items-start gap-2 text-left"
                      aria-current={itemIndex === index ? 'true' : undefined}
                      aria-label={`${item.at} ${item.text} ${item.app} ${item.task ?? ''} ${item.by === 'auto' ? 'On its own' : 'You approved'}${item.undone ? ' Undone' : ''}`}
                      onClick={() => {
                        setIndex(itemIndex);
                        setOpened(item);
                        onSelect?.(item.id);
                      }}
                    >
                      <Avatar name={item.app} size={24} />
                      <span className="min-w-0">
                        <span className={cn('block', item.undone && 'line-through')} title={item.text}>{item.text}{item.undone ? ' · Undone' : ''}</span>
                        <span className="mt-0.5 block text-xs text-slate-500">{item.at} · {item.app} · {item.by === 'auto' ? 'On its own' : 'You approved'}{item.task ? ` · ${item.task}` : ''}</span>
                      </span>
                    </button>
                    <div className="shrink-0 pt-0.5">
                      {item.final ? <Badge>Final</Badge> : item.undone ? <Badge>Undone</Badge> : <Button size="sm" variant="secondary" aria-label={`Undo ${item.text}`} onClick={() => undo(item)}>Undo</Button>}
                    </div>
                  </li>
                );
              })}
            </ol>
          </section>
        ))}
      </div>
      <p className="sr-only" aria-live="polite">{live}</p>
      </>
      )}
      </>
    </Guard>
  );
}

const AGENT_NAV = ['Thread', 'Inbox 2', 'Agents', 'Tasks', 'Memory', 'Skills', 'Workspace', 'Schedules', 'Activity', 'Usage', 'Permissions', 'Settings'];
const AGENT_MODELS = [
  { name: 'Opus 5.5', maker: 'Claude' },
  { name: 'Sonnet 5.5', maker: 'Claude' },
  { name: 'GPT-6 mini', maker: 'GPT' },
  { name: 'Gemini 3.8 Pro', maker: 'Gemini' },
  { name: 'Grok 5', maker: 'Grok' },
] as const;
type AgentCard = {
  id: string;
  name: string;
  role: string;
  color: string;
  model: string;
  status: 'working' | 'idle' | 'paused';
  doing?: string;
  lastRun?: string;
  runs: number;
  cost: number;
  daily?: number[];
  owner?: string;
  instructions?: string;
  skills?: string[];
  apps?: string[];
  recent?: { title: string; state: string; at: string }[];
};
const AGENT_TEAM: AgentCard[] = [
  { id: 'builder', name: 'Builder', role: 'Writes and ships code', color: '#2563eb', model: 'Opus 5.5', status: 'working', doing: 'Checking 48,210 rows', runs: 38, cost: 46.2, daily: [4, 6, 5, 8, 7, 5, 3], owner: 'Alex Morgan', instructions: 'You work in the Fieldwork monorepo. Keep pull requests small, write tests first and never deploy to production without a person approving it. When a migration touches user data, do a dry run on staging first and post the result.', skills: ['Code review', 'Release notes', 'Spreadsheet analysis'], apps: ['GitHub', 'Linear', 'Slack'], recent: [{ title: 'Migrate users table', state: 'now', at: 'now' }, { title: 'Fix flaky checkout test', state: 'done', at: '3 hours ago' }, { title: 'Billing webhooks', state: 'done', at: 'yesterday' }] },
  { id: 'reviewer', name: 'Reviewer', role: 'Reviews pull requests', color: '#7c3aed', model: 'Sonnet 5.5', status: 'working', doing: 'Review PR #482', runs: 64, cost: 22, daily: [8, 9, 7, 10, 11, 9, 10], owner: 'Alex Morgan', instructions: 'Review every pull request for tests, small diffs and a clear title.', skills: ['Code review'], apps: ['GitHub', 'Linear'], recent: [{ title: 'Review PR #482', state: 'now', at: 'now' }] },
  { id: 'writer', name: 'Writer', role: 'Drafts posts, emails and notes', color: '#0f766e', model: 'Sonnet 5.5', status: 'working', doing: 'Draft the memo', runs: 27, cost: 12, daily: [3, 4, 2, 5, 4, 6, 3], owner: 'Alex Morgan', instructions: 'Write in the Fieldwork voice. Keep posts short.', skills: ['Release notes'], apps: ['Slack', 'Notion', 'Linear'], recent: [{ title: 'Draft the memo', state: 'now', at: 'now' }] },
  { id: 'ops', name: 'Ops', role: 'Keeps data and tools tidy', color: '#b45309', model: 'GPT-6 mini', status: 'idle', lastRun: '2 hours ago', runs: 112, cost: 9, daily: [14, 16, 15, 18, 17, 16, 16], owner: 'Alex Morgan', instructions: 'Keep tools and data tidy. Ask before deleting anything.', skills: ['Spreadsheet analysis'], apps: ['GitHub', 'Linear', 'Slack'], recent: [{ title: 'Clean stale branches', state: 'done', at: '2 hours ago' }] },
  { id: 'research', name: 'Researcher', role: 'Reads widely, writes cited briefs', color: '#be185d', model: 'Gemini 3.8 Pro', status: 'idle', lastRun: 'yesterday', runs: 9, cost: 32, daily: [1, 2, 1, 0, 2, 2, 1], owner: 'Alex Morgan', instructions: 'Cite every source. Do not invent numbers.', skills: ['Spreadsheet analysis'], apps: ['Notion', 'Slack'], recent: [{ title: 'Compare competitors', state: 'done', at: 'yesterday' }] },
  { id: 'support', name: 'Support', role: 'Answers customer questions', color: '#334155', model: 'Grok 5', status: 'paused', lastRun: '4 days ago', runs: 0, cost: 0, daily: [0, 0, 0, 0, 0, 0, 0], owner: 'Alex Morgan', instructions: 'Answer from the help center. Escalate billing disputes.', skills: ['Cite sources'], apps: ['Slack', 'Linear'], recent: [] },
];

function agentStatusLabel(status: AgentCard['status']) {
  return status === 'working' ? 'Working' : status === 'idle' ? 'Idle' : 'Paused';
}

function PixelMark({ name, color, twinkle }: { name: string; color: string; twinkle?: boolean }) {
  const cells = Array.from({ length: 9 }, (_, index) => (name.charCodeAt(index % name.length) + index) % 3 !== 0);
  return (
    <span className={cn('grid h-8 w-8 grid-cols-3 gap-0.5 rounded-md p-1', twinkle && 'motion-safe:animate-pulse')} style={{ background: `${color}22` }} aria-hidden>
      {cells.map((on, index) => <span key={index} className="rounded-[1px]" style={{ background: on ? color : 'transparent' }} />)}
    </span>
  );
}

export function AgentAgentsScreen({
  agents: agentsProp = AGENT_TEAM,
  defaultView = 'grid',
  defaultOpen = 'builder',
  onPause,
  onMessage,
  onCreate,
  loading,
  empty,
  ...base
}: ScreenBaseProps & {
  agents?: AgentCard[];
  defaultView?: 'grid' | 'list';
  defaultOpen?: string | null;
  onPause?: (agent: AgentCard, paused: boolean) => void;
  onMessage?: (agent: AgentCard) => void;
  onCreate?: (agent: AgentCard) => void;
}) {
  const reduced = usePrefersReducedMotion();
  const [roster, setRoster] = useState(empty ? [] : agentsProp);
  const [open, setOpen] = useState<string | null>(defaultOpen);
  const [view, setView] = useState<'grid' | 'list'>(defaultView);
  const [tab, setTab] = useState<'all' | 'working' | 'idle' | 'paused'>('all');
  const [creating, setCreating] = useState(false);
  const [draft, setDraft] = useState('');
  const [model, setModel] = useState<(typeof AGENT_MODELS)[number]['name']>('Sonnet 5.5');
  const [fresh, setFresh] = useState<string | null>(null);
  const newRef = useRef<HTMLButtonElement | null>(null);
  const nameRef = useRef<HTMLInputElement | null>(null);
  const visible = roster.filter((agent) => tab === 'all' || agent.status === tab);
  const current = roster.find((agent) => agent.id === open) ?? null;
  const index = Math.max(0, visible.findIndex((agent) => agent.id === open));
  const counts = {
    working: roster.filter((agent) => agent.status === 'working').length,
    idle: roster.filter((agent) => agent.status === 'idle').length,
    paused: roster.filter((agent) => agent.status === 'paused').length,
  };
  useEffect(() => {
    if (creating) nameRef.current?.focus();
  }, [creating]);
  const create = () => {
    if (!draft.trim()) return;
    const agent: AgentCard = { id: `agent-${roster.length + 1}`, name: draft.trim(), role: 'New agent', color: '#2563eb', model, status: 'idle', lastRun: 'just now', runs: 0, cost: 0, daily: [0, 0, 0, 0, 0, 0, 0], owner: 'Alex Morgan', apps: [], skills: [], recent: [] };
    setRoster((list) => [...list, agent]);
    setOpen(agent.id);
    setFresh(agent.id);
    setDraft('');
    setCreating(false);
    onCreate?.(agent);
    newRef.current?.focus();
  };
  if (loading) {
    return (
      <ScreenFrame title="Agents" workspace={base.workspace} user={base.user} onNavigate={base.onNavigate} className={base.className} nav={AGENT_NAV} active="Agents">
        <div role="status" aria-busy="true" aria-label="Loading agents" className="mx-auto grid max-w-[720px] gap-3 md:grid-cols-2">
          {Array.from({ length: 6 }, (_, item) => <div key={item} className="h-28 rounded-2xl bg-slate-100" />)}
        </div>
      </ScreenFrame>
    );
  }
  if (empty && roster.length === 0 && !creating) {
    return (
      <ScreenFrame title="Agents" workspace={base.workspace} user={base.user} onNavigate={base.onNavigate} className={base.className} nav={AGENT_NAV} active="Agents" actions={<Button size="sm" onClick={() => setCreating(true)}>New agent</Button>}>
        <ScreenEmpty title="No agents yet" description="New agent draws the mark as you type." action={<Button size="sm" onClick={() => setCreating(true)}>New agent</Button>} />
      </ScreenFrame>
    );
  }
  return (
    <Guard
      title="Agents"
      emptyTitle="No agents yet"
      {...base}
      nav={AGENT_NAV}
      active="Agents"
      defaultWorkOpen
      workTitle={current?.name ?? 'Agent'}
      actions={<span ref={(node) => { newRef.current = node?.querySelector('button') ?? null; }}><Button size="sm" aria-label="New agent" onClick={() => setCreating(true)}><span className="sm:hidden" aria-hidden>+</span><span className="hidden sm:inline">New agent</span></Button></span>}
      work={
        current ? (
          <div className="space-y-3 text-sm">
            <div className="flex items-center gap-2">
              <PixelMark name={current.name} color={current.color} twinkle={current.status === 'working' && !reduced} />
              <div>
                <h2 className="font-semibold">{current.name}</h2>
                <p className="text-slate-500">{current.role}</p>
              </div>
              {current.status === 'working' ? <span className={cn('ml-auto h-2.5 w-2.5 rounded-full bg-emerald-500', !reduced && 'motion-safe:animate-pulse')} aria-hidden /> : null}
            </div>
            <p>Status <span>{current.status === 'working' ? current.doing : agentStatusLabel(current.status)}</span></p>
            <p>Model {current.model}</p>
            <p>Reports to AM {current.owner ?? 'Alex Morgan'}</p>
            <p>Runs {current.runs} this week · €{current.cost.toFixed(2)}</p>
            <div className="flex h-16 items-end gap-1" role="img" aria-label="Runs per day">
              {(current.daily ?? []).map((value, day) => (
                <span key={day} className="flex-1 rounded-t bg-blue-400" style={{ height: `${Math.max(8, value * 6)}%` }} />
              ))}
            </div>
            <div>
              <h3 className="font-medium">Instructions</h3>
              <p className="mt-1 text-slate-600">{current.instructions}</p>
            </div>
            <div>
              <h3 className="font-medium">Skills</h3>
              <p className="mt-1">{(current.skills ?? []).join(', ') || 'None yet'}</p>
              <button type="button" className="mt-1 text-accent underline" onClick={() => base.onNavigate?.('Skills')}>Show all</button>
            </div>
            <div>
              <h3 className="font-medium">Can use</h3>
              <p className="mt-1">{(current.apps ?? []).join(' ') || 'No apps yet'}</p>
              <button type="button" className="mt-1 text-accent underline" onClick={() => base.onNavigate?.('Permissions')}>Permissions</button>
            </div>
            <div>
              <h3 className="font-medium">Recent tasks</h3>
              <ul className="mt-1 space-y-1">{(current.recent ?? []).map((task) => <li key={task.title}>{task.title} {task.at}</li>)}</ul>
            </div>
            <div className="flex gap-2">
              <Button size="sm" variant="secondary" onClick={() => {
                const paused = current.status !== 'paused';
                setRoster((list) => list.map((agent) => agent.id === current.id ? { ...agent, status: paused ? 'paused' : 'idle' } : agent));
                onPause?.(current, paused);
              }}>
                {current.status === 'paused' ? 'Resume' : 'Pause'}
              </Button>
              <Button size="sm" variant="secondary" onClick={() => { if (onMessage) onMessage(current); else base.onNavigate?.('Thread'); }}>Message</Button>
            </div>
          </div>
        ) : null
      }
    >
      <div className="mx-auto max-w-[720px]">
        <p className="sr-only" aria-live="polite">{counts.working} working, {counts.idle} idle, {counts.paused} paused</p>
        <div className="mb-3 flex flex-wrap items-center gap-2">
          <div role="tablist" aria-label="Agent status" className="flex flex-wrap gap-1">
            {([['all', `All agents ${roster.length}`], ['working', `Working ${counts.working}`], ['idle', `Idle ${counts.idle}`], ['paused', `Paused ${counts.paused}`]] as const).map(([id, label]) => (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={tab === id}
                className={cn('rounded-md px-2 py-1 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent', tab === id && 'bg-blue-50 text-blue-700')}
                onClick={() => setTab(id)}
                onKeyDown={(event) => {
                  if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return;
                  const order = ['all', 'working', 'idle', 'paused'] as const;
                  const next = order[(order.indexOf(tab) + (event.key === 'ArrowRight' ? 1 : order.length - 1)) % order.length];
                  setTab(next);
                }}
              >
                {label}
              </button>
            ))}
          </div>
          <div role="tablist" aria-label="View" className="ml-auto flex gap-1">
            <button type="button" role="tab" aria-selected={view === 'grid'} aria-label="Grid" title="Grid" className={cn('rounded-md border px-2 py-1 text-sm focus-visible:ring-2 focus-visible:ring-accent', view === 'grid' && 'bg-blue-50')} onClick={() => setView('grid')} onKeyDown={(event) => { if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') setView(view === 'grid' ? 'list' : 'grid'); }}>Grid</button>
            <button type="button" role="tab" aria-selected={view === 'list'} aria-label="List" title="List" className={cn('rounded-md border px-2 py-1 text-sm focus-visible:ring-2 focus-visible:ring-accent', view === 'list' && 'bg-blue-50')} onClick={() => setView('list')} onKeyDown={(event) => { if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') setView(view === 'grid' ? 'list' : 'grid'); }}>List</button>
          </div>
        </div>
        {creating ? (
          <form
            className="mb-4 space-y-2 rounded-2xl border p-3"
            onSubmit={(event) => { event.preventDefault(); create(); }}
            onKeyDown={(event) => {
              if (event.key === 'Escape') { setCreating(false); setDraft(''); newRef.current?.focus(); }
              if ((event.metaKey || event.ctrlKey) && event.key === 'Enter') { event.preventDefault(); create(); }
            }}
          >
            <div className="flex items-center gap-2">
              <PixelMark name={draft || 'A'} color="#2563eb" />
              <input ref={nameRef} aria-label="Agent name" className="h-9 flex-1 rounded-md border px-3 text-sm" value={draft} onChange={(event) => setDraft(event.target.value)} />
            </div>
            <label className="block text-sm">Model
              <select aria-label="Model" className="mt-1 h-9 w-full rounded-md border px-2" value={model} onChange={(event) => setModel(event.target.value as typeof model)}>
                {AGENT_MODELS.map((item) => <option key={item.name} value={item.name}>{item.maker} · {item.name}</option>)}
              </select>
            </label>
            <div className="flex gap-2">
              <Button type="submit" size="sm">Create agent</Button>
              <Button type="button" size="sm" variant="secondary" onClick={() => { setCreating(false); setDraft(''); newRef.current?.focus(); }}>Cancel</Button>
            </div>
          </form>
        ) : null}
        <div
          className={view === 'grid' ? 'grid gap-3 md:grid-cols-2' : 'space-y-2'}
          tabIndex={0}
          aria-label="Agent cards"
          onKeyDown={(event) => {
            if (event.key === 'j' || event.key === 'ArrowRight' || event.key === 'ArrowDown') {
              event.preventDefault();
              setOpen(visible[Math.min(visible.length - 1, index + 1)]?.id ?? open);
            }
            if (event.key === 'k' || event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
              event.preventDefault();
              setOpen(visible[Math.max(0, index - 1)]?.id ?? open);
            }
            if (event.key === 'Enter' && visible[index]) setOpen(visible[index].id);
          }}
        >
          {visible.map((agent) => (
            <button
              key={agent.id}
              type="button"
              aria-current={agent.id === open ? 'true' : undefined}
              aria-label={`${agent.name}, ${agent.role}, ${agentStatusLabel(agent.status)}`}
              className={cn('min-h-9 rounded-2xl border bg-white p-4 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent', agent.id === open && 'border-blue-200 bg-blue-50', fresh === agent.id && !reduced && 'motion-safe:transition-opacity')}
              onClick={() => setOpen(agent.id)}
            >
              <span className="flex items-start gap-2">
                <PixelMark name={agent.name} color={agent.color} twinkle={agent.status === 'working' && !reduced} />
                <span className="min-w-0">
                  <strong className="block">{agent.name}</strong>
                  <Badge tone={agent.status === 'working' ? 'success' : agent.status === 'paused' ? 'warning' : 'neutral'}>{agentStatusLabel(agent.status)}</Badge>
                </span>
              </span>
              <p className="mt-2 text-sm text-slate-500 max-[720px]:hidden">{agent.role}</p>
              <p className="mt-1 text-xs text-slate-500">Access to {agent.apps?.length ?? 0} apps · <span className="max-[720px]:hidden">{agent.model} · </span><span className="max-[560px]:hidden">{agent.runs} runs · €{Math.round(agent.cost)}</span></p>
              {agent.status !== 'working' && agent.lastRun ? <p className="mt-1 text-xs text-slate-500">Last run {agent.lastRun}</p> : null}
            </button>
          ))}
        </div>
        {current ? <p className="sr-only">{current.name}: {current.doing ?? current.role}</p> : null}
      </div>
    </Guard>
  );
}


type CoordTask = {
  id: string;
  title: string;
  description?: string;
  stage: 'planned' | 'building' | 'review' | 'done';
  agent?: string;
  waitsFor?: string[];
  needsYou?: boolean;
  note?: string;
  elapsed?: string;
};
type CoordAgent = { id: string; name: string; color?: string };

const COORD_NAV = ['Thread', 'Inbox', 'Coordination', 'Tasks', 'Memory', 'Skills', 'Workspace', 'Schedules', 'Activity', 'Usage', 'Permissions', 'Settings'];
const COORD_AGENTS: CoordAgent[] = [
  { id: 'builder', name: 'Builder', color: '#2563eb' },
  { id: 'designer', name: 'Designer', color: '#7c3aed' },
  { id: 'writer', name: 'Writer', color: '#0f766e' },
  { id: 'reviewer', name: 'Reviewer', color: '#b45309' },
];
const COORD_TASKS: CoordTask[] = [
  { id: 'refund', title: 'Refund rules', description: 'Ready to hand out', stage: 'planned' },
  { id: 'launch-email', title: 'Launch email', description: 'Waits for Invoice lines +1', stage: 'planned', waitsFor: ['invoice-lines', 'refund'] },
  { id: 'rate-limits', title: 'Rate limits', description: 'Counting calls per key', stage: 'building', agent: 'builder', elapsed: '1s' },
  { id: 'webhooks', title: 'Billing webhooks', description: 'Up next', stage: 'planned', agent: 'builder' },
  { id: 'invoice-lines', title: 'Invoice lines', description: 'Waits for Metering API', stage: 'planned', agent: 'builder', waitsFor: ['metering'] },
  { id: 'spend', title: 'Spend alerts', description: 'Waits for Metering API', stage: 'planned', agent: 'builder', waitsFor: ['metering'] },
  { id: 'usage-export', title: 'Usage export', description: 'Waits for Metering API', stage: 'planned', agent: 'builder', waitsFor: ['metering'] },
  { id: 'builder-done-1', title: 'API keys', description: 'Issued', stage: 'done', agent: 'builder' },
  { id: 'builder-done-2', title: 'Price book', description: 'Published', stage: 'done', agent: 'builder' },
  { id: 'usage-page', title: 'Usage page', description: 'Checking it on a phone', stage: 'building', agent: 'designer', elapsed: '1m 41s' },
  { id: 'empty-states', title: 'Empty states', description: 'Up next', stage: 'planned', agent: 'designer' },
  { id: 'invoice-layout', title: 'Invoice layout', description: 'Up next', stage: 'planned', agent: 'designer' },
  { id: 'plan-picker', title: 'Plan picker', description: 'Waits for Checkout copy', stage: 'planned', agent: 'designer', waitsFor: ['checkout'] },
  { id: 'checkout', title: 'Checkout copy', description: 'Trying it in the checkout', stage: 'building', agent: 'writer', elapsed: '47s' },
  { id: 'faq', title: 'Billing FAQ', description: 'Up next', stage: 'planned', agent: 'writer' },
  { id: 'changelog', title: 'Changelog entry', description: 'Up next', stage: 'planned', agent: 'writer' },
  { id: 'help', title: 'Help article', description: 'Waits for Usage page', stage: 'planned', agent: 'writer', waitsFor: ['usage-page'] },
  { id: 'import', title: 'Import past usage', description: 'OK to write to production?', stage: 'review', agent: 'reviewer', needsYou: true },
  { id: 'tax', title: 'Tax rounding', description: 'Adding up 50 invoices', stage: 'review', agent: 'reviewer', elapsed: '30s' },
  { id: 'budget', title: 'Budget settings', description: 'In line for review', stage: 'review', agent: 'reviewer', elapsed: '18s' },
  { id: 'metering', title: 'Metering API', description: 'In line for review', stage: 'review', agent: 'reviewer', elapsed: '3s' },
];

function coordDoing(task: CoordTask, tasks: CoordTask[]) {
  const waiting = (task.waitsFor ?? []).filter((id) => tasks.find((row) => row.id === id)?.stage !== 'done');
  if (waiting.length) {
    const first = tasks.find((row) => row.id === waiting[0])?.title ?? waiting[0];
    return waiting.length > 1 ? `Waits for ${first} +${waiting.length - 1}` : `Waits for ${first}`;
  }
  return task.description ?? task.stage;
}

export function AgentCoordinationScreen({
  goal: goalProp = 'Launch usage-based billing',
  tasks: tasksProp = COORD_TASKS,
  agents: agentsProp = COORD_AGENTS,
  lead = { id: 'lead', name: 'Orchestrator', color: '#0f172a' },
  defaultOpen = null,
  onGoal,
  onAssign,
  onApprove,
  onSendBack,
  loading,
  empty,
  ...base
}: ScreenBaseProps & {
  goal?: string;
  tasks?: CoordTask[];
  agents?: CoordAgent[];
  lead?: CoordAgent;
  defaultOpen?: string | null;
  onGoal?: (goal: string) => void;
  onAssign?: (task: CoordTask, agentId: string | undefined) => void;
  onApprove?: (task: CoordTask) => void;
  onSendBack?: (task: CoordTask) => void;
}) {
  const reduced = usePrefersReducedMotion();
  const [goal, setGoal] = useState(goalProp);
  const [draftGoal, setDraftGoal] = useState('');
  const [planning, setPlanning] = useState(false);
  const [tasks, setTasks] = useState(empty ? [] : tasksProp);
  const [open, setOpen] = useState<string | null>(defaultOpen);
  const [index, setIndex] = useState(0);
  const [openColumn, setOpenColumn] = useState('none');
  const [compact, setCompact] = useState(false);
  const goalRef = useRef<HTMLInputElement | null>(null);
  const boardRef = useRef<HTMLDivElement | null>(null);
  const columns = [{ id: '', name: 'Unassigned' }, ...agentsProp];
  const current = tasks.find((task) => task.id === open) ?? null;
  const assign = (taskId: string, agentId?: string) => {
    const task = tasks.find((row) => row.id === taskId);
    setTasks((rows) => rows.map((row) => (row.id === taskId ? { ...row, agent: agentId } : row)));
    if (task) onAssign?.(task, agentId);
  };
  const approve = (taskId: string) => {
    const task = tasks.find((row) => row.id === taskId);
    setTasks((rows) => rows.map((row) => (row.id === taskId ? { ...row, stage: 'done', needsYou: false } : row)));
    if (task) onApprove?.(task);
  };
  const sendBack = (taskId: string) => {
    const task = tasks.find((row) => row.id === taskId);
    setTasks((rows) => rows.map((row) => (row.id === taskId ? { ...row, stage: 'building', needsYou: false, note: 'Sent back' } : row)));
    if (task) onSendBack?.(task);
  };
  const ordered = columns.flatMap((column) => tasks.filter((task) => (task.agent ?? '') === column.id && task.stage !== 'done'));
  const doneCount = tasks.filter((task) => task.stage === 'done').length;
  const needsCount = tasks.filter((task) => task.needsYou).length;
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const typing = target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA');
      if (typing && event.key === 'Escape') (target as HTMLElement).blur();
      if (typing) return;
      if (event.key === 'j') setIndex((value) => Math.min(ordered.length - 1, value + 1));
      if (event.key === 'k') setIndex((value) => Math.max(0, value - 1));
      if (event.key === 'Enter' && ordered[index]) setOpen(ordered[index].id);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [index, ordered]);
  useEffect(() => {
    const node = boardRef.current;
    if (!node) return;
    const update = () => setCompact(node.clientWidth > 0 && node.clientWidth < 980);
    update();
    if (typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(update);
    observer.observe(node);
    return () => observer.disconnect();
  }, [loading, empty]);
  if (loading) {
    return (
      <ScreenFrame title="Coordination" workspace={base.workspace} user={base.user} onNavigate={base.onNavigate} className={base.className} nav={COORD_NAV} active="Coordination">
        <div role="status" aria-busy="true" aria-label="Loading coordination" className="flex gap-3 overflow-x-auto">
          {columns.map((column) => <div key={column.id || 'none'} className="h-48 min-w-[186px] flex-1 rounded-2xl bg-slate-100" />)}
        </div>
      </ScreenFrame>
    );
  }
  if (empty && tasks.length === 0) {
    return (
      <ScreenFrame title="Coordination" workspace={base.workspace} user={base.user} onNavigate={base.onNavigate} className={base.className} nav={COORD_NAV} active="Coordination">
        <form
          className="mx-auto mt-16 max-w-md"
          onSubmit={(event) => {
            event.preventDefault();
            if (!draftGoal.trim()) return;
            setGoal(draftGoal.trim());
            onGoal?.(draftGoal.trim());
            setPlanning(true);
          }}
        >
          <label className="block text-sm font-medium">No goal yet
            <input ref={goalRef} aria-label="New goal" className="mt-2 h-10 w-full rounded-md border px-3" value={draftGoal} onChange={(event) => setDraftGoal(event.target.value)} placeholder="Give the team a goal" />
          </label>
        </form>
      </ScreenFrame>
    );
  }
  return (
    <Guard
      title="Coordination"
      emptyTitle="No goal yet"
      {...base}
      nav={COORD_NAV}
      active="Coordination"
      defaultWorkOpen
      workTitle={current?.title ?? 'Task'}
      work={
        current ? (
          <div className="space-y-3 text-sm">
            <h2 className="font-semibold">{current.title}</h2>
            <p>{coordDoing(current, tasks)}</p>
            <p className="text-slate-500">{current.agent ? agentsProp.find((agent) => agent.id === current.agent)?.name : 'Unassigned'} · {current.stage}{current.elapsed ? ` · ${current.elapsed}` : ''}</p>
            {(current.waitsFor ?? []).length ? <p>Waits for {(current.waitsFor ?? []).map((id) => tasks.find((task) => task.id === id)?.title ?? id).join(', ')}</p> : null}
            <p>After this: {tasks.filter((task) => (task.waitsFor ?? []).includes(current.id)).map((task) => task.title).join(', ') || 'Nothing yet'}</p>
            <label className="grid gap-1">
              Agent
              <select aria-label="Agent" className="h-9 rounded-md border px-2" value={current.agent ?? ''} onChange={(event) => assign(current.id, event.target.value || undefined)}>
                <option value="">Unassigned</option>
                {agentsProp.map((agent) => <option key={agent.id} value={agent.id}>{agent.name}</option>)}
              </select>
            </label>
            {current.needsYou ? (
              <div className="flex gap-2">
                <Button size="sm" onClick={() => approve(current.id)}>Approve</Button>
                <Button size="sm" variant="secondary" onClick={() => sendBack(current.id)}>Send back</Button>
              </div>
            ) : null}
          </div>
        ) : (
          <div className="text-sm text-slate-500">
            <h2 className="font-semibold text-slate-900">Nothing open</h2>
            <p className="mt-2">Pick a task to see who had it, what it waits for and what comes after it.</p>
          </div>
        )
      }
    >
      <div className="mb-3 flex flex-wrap items-center gap-2">
        <h2 className="text-sm font-semibold">{goal}</h2>
        <span className="text-sm text-slate-500">{doneCount}/{tasks.length} done</span>
        <span className="text-xs text-slate-500">{lead.name} splits the goal</span>
      </div>
      <form
        className="mb-4 flex gap-2"
        onSubmit={(event) => {
          event.preventDefault();
          if (!draftGoal.trim()) return;
          setPlanning(true);
          setGoal(draftGoal.trim());
          onGoal?.(draftGoal.trim());
          setDraftGoal('');
          window.setTimeout(() => setPlanning(false), reduced ? 0 : 400);
        }}
      >
        <input
          ref={goalRef}
          aria-label="New goal"
          className="h-9 flex-1 rounded-md border px-3 text-sm"
          value={draftGoal}
          onChange={(event) => setDraftGoal(event.target.value)}
          placeholder="New goal"
          onKeyDown={(event) => {
            if (event.key === 'Escape') {
              setDraftGoal('');
              event.currentTarget.blur();
            }
          }}
        />
        <Button type="submit" size="sm" className="whitespace-nowrap">New goal</Button>
      </form>
      {planning ? <p className="mb-3 text-sm" role="status">Planning the new goal…</p> : null}
      <p className="sr-only" aria-live="polite">{doneCount} of {tasks.length} tasks done, {needsCount} needs your OK</p>
      <div ref={boardRef} className="pb-2">
        {compact ? (
          <div className="mb-2 flex flex-wrap gap-1">
            {columns.map((column) => {
              const count = tasks.filter((task) => (task.agent ?? '') === column.id && task.stage !== 'done').length;
              return (
                <button
                  key={column.id || 'none'}
                  type="button"
                  className={cn('rounded-md border px-2 py-1 text-xs', openColumn === (column.id || 'none') && 'bg-blue-50 text-blue-700')}
                  onClick={() => setOpenColumn(column.id || 'none')}
                  onDragOver={(event) => event.preventDefault()}
                  onDrop={(event) => {
                    event.preventDefault();
                    const id = event.dataTransfer.getData('text/plain');
                    if (id) assign(id, column.id || undefined);
                  }}
                >
                  {column.name} {count}
                </button>
              );
            })}
          </div>
        ) : null}
        <div className={cn('flex gap-3', compact ? 'flex-col' : 'overflow-x-auto max-[560px]:flex-col')}>
          {columns.filter((column) => !compact || openColumn === (column.id || 'none')).map((column) => {
            const cards = tasks.filter((task) => (task.agent ?? '') === column.id);
            const openCards = cards.filter((task) => task.stage !== 'done');
            const doneCards = cards.filter((task) => task.stage === 'done');
            return (
              <section
                key={column.id || 'none'}
                className="min-w-[186px] flex-1 rounded-2xl border bg-slate-50 p-3"
                onDragOver={(event) => event.preventDefault()}
                onDrop={(event) => {
                  event.preventDefault();
                  const id = event.dataTransfer.getData('text/plain');
                  if (id) assign(id, column.id || undefined);
                }}
              >
                <h2 className="mb-2 text-sm font-semibold">{column.name}{column.id ? ` Working ${openCards.length}` : ` ${openCards.length}`}</h2>
                {openCards.map((task) => (
                  <button
                    key={task.id}
                    type="button"
                    draggable
                    aria-current={task.id === open ? 'true' : undefined}
                    aria-label={`${task.title}, ${coordDoing(task, tasks)}, ${column.name}`}
                    className={cn('mb-2 w-full rounded-xl border bg-white p-3 text-left text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent', task.id === open && 'border-blue-200 bg-blue-50', ordered[index]?.id === task.id && 'ring-2 ring-accent', !reduced && 'transition-transform')}
                    onClick={() => { setOpen(task.id); setOpenColumn(column.id || 'none'); }}
                    onDragStart={(event) => event.dataTransfer.setData('text/plain', task.id)}
                  >
                    <span className="font-medium">{task.title}</span>
                    <span className="mt-1 block text-xs text-slate-500">{coordDoing(task, tasks)}{task.elapsed ? ` · ${task.elapsed}` : ''}</span>
                    <span className="mt-1 block text-xs capitalize">{task.needsYou ? 'Needs you' : task.stage === 'building' ? 'Building' : task.stage === 'review' ? 'Review' : 'Planned'}</span>
                    {task.needsYou ? <span className="mt-2 inline-block text-xs font-medium text-blue-700">Approve</span> : null}
                  </button>
                ))}
                {doneCards.length ? <p className="text-xs text-slate-500">{doneCards.length} done</p> : null}
              </section>
            );
          })}
        </div>
      </div>
    </Guard>
  );
}

export function AgentDecisionsScreen(base: ScreenBaseProps) {
  const items = [
    {
      id: 'd1',
      question: 'Send this reply to Dana about the outage?',
      context: 'She asked for a refund. One month of credit is inside the policy.',
      agent: 'Support',
      kind: 'email' as const,
      to: 'Dana Whitfield · dana@northwind.example',
      subject: 'Re: Two hours without exports',
      body: 'Hi Dana, one month of credit is inside the policy. I can apply it today.',
      primary: 'Send email',
      secondary: "Don't send",
      donePrimary: 'Email sent',
      doneSecondary: 'Not sent',
    },
    {
      id: 'd2',
      question: 'Merge the fix for the double charge at checkout?',
      context: 'The same card was billed twice.',
      agent: 'Writer',
      kind: 'code' as const,
      to: '',
      subject: 'pricing.ts',
      body: '- starter: $29\n+ starter: $39',
      primary: 'Publish',
      secondary: 'Hold',
      donePrimary: 'Published',
      doneSecondary: 'Held',
    },
    {
      id: 'd3',
      question: 'Keep this contract clause?',
      context: 'Legal asked whether the 30-day notice stays.',
      agent: 'Support',
      kind: 'document' as const,
      to: '',
      subject: 'Notice period',
      body: 'Either party may end this agreement with 30 days’ notice.',
      primary: 'Keep clause',
      secondary: 'Ask for changes',
      donePrimary: 'Clause kept',
      doneSecondary: 'Changes asked',
    },
  ];
  const [index, setIndex] = useState(0);
  const [query, setQuery] = useState('');
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [note, setNote] = useState('');
  const [last, setLast] = useState<string | null>(null);
  const visible = items.filter((item) => item.question.toLowerCase().includes(query.toLowerCase()));
  const current = visible[Math.min(index, Math.max(0, visible.length - 1))];
  const decide = (label: string) => {
    if (!current) return;
    setAnswers((value) => ({ ...value, [current.id]: label }));
    setLast(current.id);
    setIndex((value) => Math.min(visible.length - 1, value + 1));
    setNote('');
  };
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const typing = target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA');
      if (event.key === '/' && !typing) {
        event.preventDefault();
        document.getElementById('decision-search')?.focus();
      }
      if (typing) return;
      if (event.key === 'j') setIndex((value) => Math.min(visible.length - 1, value + 1));
      if (event.key === 'k') setIndex((value) => Math.max(0, value - 1));
      if (event.key === 'a' && current) decide(current.donePrimary);
      if (event.key === 'd' && current) decide(note.trim() ? 'Changes asked' : current.doneSecondary);
      if (event.key === 'r') document.getElementById('decision-note')?.focus();
      if (event.key === 'z' && last) {
        setAnswers((value) => {
          const next = { ...value };
          delete next[last];
          return next;
        });
        setIndex(items.findIndex((item) => item.id === last));
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [current, last, note, visible.length]);
  return (
    <Guard title="Decisions" emptyTitle="Nothing to decide" {...base}>
      <input id="decision-search" aria-label="Search decisions" className="mb-3 h-9 w-full rounded-md border px-3 text-sm" value={query} onChange={(event) => { setQuery(event.target.value); setIndex(0); }} />
      <div className="grid gap-4 lg:grid-cols-[280px_1fr]">
        <nav aria-label="Decisions">
          <ul className="space-y-1">
            {visible.map((item, itemIndex) => (
              <li key={item.id}>
                <button type="button" aria-current={itemIndex === index ? 'true' : undefined} className={cn('w-full rounded-lg px-2 py-2 text-left text-sm', itemIndex === index && 'bg-blue-50')} onClick={() => setIndex(itemIndex)}>
                  {item.question}
                  {answers[item.id] ? <span className="mt-1 block text-xs text-slate-500">{answers[item.id]}</span> : null}
                </button>
              </li>
            ))}
          </ul>
        </nav>
        {current ? (
          <section className="rounded-2xl border bg-white p-4" aria-labelledby="decision-question">
            <p className="text-xs text-slate-500">{current.agent} · {current.kind}</p>
            <h2 id="decision-question" className="mt-1 font-semibold">{current.question}</h2>
            <p className="mt-2 text-sm text-slate-500">{current.context}</p>
            {current.kind === 'email' ? (
              <div className="mt-3 rounded-xl bg-slate-50 p-3 text-sm">
                <p>To {current.to}</p>
                <p className="font-medium">{current.subject}</p>
                <p className="mt-2">{current.body}</p>
              </div>
            ) : (
              <pre className="mt-3 whitespace-pre-wrap rounded-xl bg-slate-50 p-3 text-sm">{current.body}</pre>
            )}
            <label className="mt-3 grid gap-1 text-sm">
              Your own words
              <textarea id="decision-note" className="min-h-16 rounded-md border p-2" value={note} onChange={(event) => setNote(event.target.value)} />
            </label>
            {answers[current.id] ? (
              <p className="mt-3 text-sm" role="status">{answers[current.id]}</p>
            ) : (
              <div className="mt-3 flex flex-wrap gap-2">
                <Button onClick={() => decide(current.donePrimary)}>{current.primary}</Button>
                <Button variant="secondary" onClick={() => decide(note.trim() ? 'Changes asked' : current.doneSecondary)}>{note.trim() ? 'Ask for changes' : current.secondary}</Button>
              </div>
            )}
          </section>
        ) : <p className="text-sm text-slate-500">No decisions match that search.</p>}
      </div>
    </Guard>
  );
}

export function AgentExecutionsScreen(base: ScreenBaseProps) {
  const [runs, setRuns] = useState([
    { id: 'r1', title: 'Weekly support digest', agent: 'Support', status: 'done', start: 4, end: 40, cost: 0.29 },
    { id: 'r2', title: 'Ticket #4821', agent: 'Writer', status: 'waiting', start: 12, end: 70, cost: 0.18, ask: 'Publish the draft?' },
    { id: 'r3', title: 'Retry webhooks', agent: 'Support', status: 'failed', start: 20, end: 55, cost: 0.11, error: '401 from the billing host' },
    { id: 'r4', title: 'Collect sources', agent: 'Researcher', status: 'running', start: 48, end: 94, cost: 0.08 },
  ]);
  const [open, setOpen] = useState('r2');
  const current = runs.find((run) => run.id === open) ?? runs[0];
  const setStatus = (id: string, status: string) => setRuns((rows) => rows.map((row) => (row.id === id ? { ...row, status } : row)));
  return (
    <Guard
      title="Executions"
      emptyTitle="No runs yet"
      {...base}
      actions={<Button size="sm" onClick={() => setRuns((rows) => [...rows, { id: `r${rows.length + 1}`, title: 'Run now', agent: 'Orchestrator', status: 'running', start: 80, end: 94, cost: 0.02 }])}>Run now</Button>}
      work={
        current ? (
          <div className="space-y-2 text-sm">
            <h2 className="font-semibold">{current.title}</h2>
            <p>{current.agent} · {current.status} · {formatCost(current.cost)}</p>
            {current.ask ? <p>{current.ask}</p> : null}
            {current.error ? <p>{current.error}</p> : null}
            {current.status === 'waiting' ? (
              <div className="flex gap-2">
                <Button size="sm" onClick={() => setStatus(current.id, 'running')}>Approve waiting run</Button>
                <Button size="sm" variant="secondary" onClick={() => setStatus(current.id, 'done')}>Reject</Button>
              </div>
            ) : null}
            {current.status === 'failed' ? <Button size="sm" onClick={() => setStatus(current.id, 'running')}>Retry failed run</Button> : null}
          </div>
        ) : null
      }
    >
      <ol
        className="space-y-2"
        tabIndex={0}
        aria-label="Runs"
        onKeyDown={(event) => {
          const at = runs.findIndex((run) => run.id === open);
          if (event.key === 'ArrowDown') setOpen(runs[Math.min(runs.length - 1, at + 1)]?.id);
          if (event.key === 'ArrowUp') setOpen(runs[Math.max(0, at - 1)]?.id);
          if (event.key === 'Home') setOpen(runs[0].id);
          if (event.key === 'End') setOpen(runs[runs.length - 1].id);
        }}
      >
        {runs.map((run) => (
          <li key={run.id}>
            <button type="button" aria-current={run.id === open ? 'true' : undefined} className={cn('grid w-full grid-cols-[10rem_1fr] items-center gap-3 rounded-xl border bg-white px-3 py-2 text-left text-sm', run.id === open && 'bg-blue-50')} onClick={() => setOpen(run.id)}>
              <span>
                <span className="block font-medium">{run.title}</span>
                <span className="block text-xs text-slate-500">{run.agent} · {run.status}</span>
              </span>
              <span className="relative h-3 rounded-full bg-slate-100">
                <span className={cn('absolute h-3 rounded-full', run.status === 'failed' ? 'bg-red-400' : run.status === 'waiting' ? 'bg-amber-400' : 'bg-blue-400')} style={{ left: `${run.start}%`, width: `${Math.max(8, run.end - run.start)}%` }} />
              </span>
            </button>
          </li>
        ))}
      </ol>
      <div className="mt-4"><TraceWaterfall title="Executions" root={runRoot} now={1_700_000_094_000} /></div>
    </Guard>
  );
}

export function AgentGuardrailsScreen(base: ScreenBaseProps) {
  const [rules, setRules] = useState([
    { id: 'pii', name: 'Card numbers', action: 'ask', mode: 'enforce' as const, on: true, catches: 4 },
    { id: 'secret', name: 'Secret in a tool result', action: 'redact', mode: 'enforce' as const, on: true, catches: 11 },
    { id: 'refund', name: 'Refund limit', action: 'ask', mode: 'monitor' as const, on: true, catches: 1 },
  ]);
  const [open, setOpen] = useState('pii');
  const [sample, setSample] = useState('Please include the customer email in the draft.');
  const [held, setHeld] = useState(true);
  const current = rules.find((rule) => rule.id === open) ?? rules[0];
  const hit = /email|@/.test(sample);
  return (
    <Guard
      title="Guardrails"
      emptyTitle="No catches yet"
      {...base}
      actions={<Button size="sm" onClick={() => setRules((rows) => [...rows, { id: `rule-${rows.length}`, name: 'New rule', action: 'warn', mode: 'monitor', on: true, catches: 0 }])}>New rule</Button>}
      work={
        <div className="space-y-3 text-sm">
          <h2 className="font-semibold">{current.name}</h2>
          <p>{current.action} · {current.mode === 'enforce' ? 'Enforce' : 'Monitor only'} · {current.catches} catches</p>
          <div className="flex gap-2">
            <Button size="sm" variant={current.mode === 'enforce' ? 'primary' : 'secondary'} onClick={() => setRules((rows) => rows.map((row) => row.id === current.id ? { ...row, mode: 'enforce' } : row))}>Enforce</Button>
            <Button size="sm" variant={current.mode === 'monitor' ? 'primary' : 'secondary'} onClick={() => setRules((rows) => rows.map((row) => row.id === current.id ? { ...row, mode: 'monitor' } : row))}>Monitor only</Button>
          </div>
          <label className="grid gap-1">
            Test this rule
            <textarea className="min-h-20 rounded-md border p-3" value={sample} onChange={(event) => setSample(event.target.value)} />
          </label>
          <p role="status">{hit ? `This text would set off ${current.name}.` : 'This text would pass.'}</p>
          {held ? <Button size="sm" onClick={() => setHeld(false)}>Approve held catch</Button> : <p>Catch approved.</p>}
        </div>
      }
    >
      <div className="mb-4 grid gap-3 md:grid-cols-3">
        <StatCard label="Blocked" value="4" />
        <StatCard label="Masked" value="11" />
        <StatCard label="Held for you" value={held ? '1' : '0'} />
      </div>
      <ul
        className="space-y-2"
        tabIndex={0}
        aria-label="Rules"
        onKeyDown={(event) => {
          const at = rules.findIndex((rule) => rule.id === open);
          if (event.key === 'ArrowDown') setOpen(rules[Math.min(rules.length - 1, at + 1)]?.id);
          if (event.key === 'ArrowUp') setOpen(rules[Math.max(0, at - 1)]?.id);
        }}
      >
        {rules.map((rule) => (
          <li key={rule.id} className={cn('flex items-center justify-between gap-3 rounded-xl border bg-white px-3 py-2 text-sm', rule.id === open && 'bg-blue-50')}>
            <button type="button" className="min-w-0 flex-1 text-left" onClick={() => setOpen(rule.id)}>
              <span className="font-medium">{rule.name}</span>
              <span className="mt-0.5 block text-xs text-slate-500">{rule.action} · {rule.catches} catches · {rule.on ? 'On' : 'Off'}</span>
            </button>
            <Switch label={`Enable ${rule.name}`} checked={rule.on} onCheckedChange={(checked) => setRules((rows) => rows.map((row) => row.id === rule.id ? { ...row, on: checked } : row))} />
          </li>
        ))}
      </ul>
    </Guard>
  );
}

export function AgentHQScreen(base: ScreenBaseProps) {
  const [open, setOpen] = useState<string | null>(null);
  const [decision, setDecision] = useState('');
  const [live, setLive] = useState(true);
  return (
    <Guard title="HQ" emptyTitle="No agents on the board" {...base} actions={<Button size="sm" onClick={() => setOpen('New agent')}>New agent</Button>}>
      <div className="mb-4 grid gap-3 md:grid-cols-4">
        <StatCard label="Working now" value="2" />
        <StatCard label="Waiting for you" value={decision ? '0' : '1'} />
        <StatCard label="Updates today" value={live ? '8' : '7'} />
        <StatCard label="Spend" value="$4.20" />
      </div>
      <AgentBoard
        title="HQ"
        agents={agents}
        projects={[{ id: 'p1', name: 'Board prep', needs: decision ? 'Signed off' : 'Publish the draft?' }, { id: 'p2', name: 'Pricing page' }]}
        outputs={[{ id: 'o1', name: 'board-memo.md' }, { id: 'o2', name: 'pricing.csv' }]}
        onOpen={(card) => setOpen(String((card as { name?: string }).name ?? 'Card'))}
      />
      <ol className="mt-4 space-y-2 text-sm">
        {live ? <li className="rounded-xl border px-3 py-2">09:18 · Support drafted the outage reply</li> : null}
        <li className="rounded-xl border px-3 py-2">09:14 · Writer asked to publish the draft</li>
        <li className="rounded-xl border px-3 py-2">09:02 · Researcher finished the pricing comparison</li>
      </ol>
      <Button className="mt-3" size="sm" variant="secondary" onClick={() => setLive((value) => !value)}>{live ? 'Hold the board still' : 'Let updates keep coming'}</Button>
      {open ? (
        <section className="mt-4 rounded-2xl border bg-white p-4" role="dialog" aria-label={open}>
          <div className="flex items-center justify-between">
            <h2 className="font-semibold">{open}</h2>
            <Button size="sm" variant="ghost" onClick={() => setOpen(null)}>Close</Button>
          </div>
          <p className="mt-2 text-sm">Board prep is waiting for a sign-off.</p>
          <div className="mt-3 flex gap-2">
            <Button size="sm" onClick={() => setDecision('Approved Board prep')}>Approve</Button>
            <Button size="sm" variant="secondary" onClick={() => setDecision('Declined Board prep')}>Decline</Button>
          </div>
          {decision ? <p className="mt-2 text-sm" role="status">{decision}</p> : null}
        </section>
      ) : null}
    </Guard>
  );
}

export function AgentInboxScreen(base: ScreenBaseProps) {
  const questions = useMemo(() => [
    {
      id: 'q1',
      kind: 'question',
      title: 'Which queue should the ingest service use?',
      body: 'Events arrive in bursts of up to 20k a minute. The service needs retries, and a way to replay a day of events after a bad deploy.',
      options: [
        { name: 'Kafka', note: 'Recommended · A durable log – replay is built in', pros: ['Replays any day after a bad deploy', 'Takes the bursts with room to spare'], cons: ['One more cluster to run', 'Overkill below a thousand events a minute'] },
        { name: 'SQS', note: 'Managed, nothing to operate', pros: ['No servers, pay per message', 'Retries and dead letters built in'], cons: ['No replay – a message is gone once read', 'Ordering only in FIFO queues'] },
        { name: 'Postgres queue', note: 'Use the database you already have', pros: ['Nothing new to deploy', 'Jobs and data in one transaction'], cons: ['Won’t keep up with the bursts', 'Replay means writing it yourself'] },
      ],
      task: 'Ingest pipeline',
      age: '4m',
      files: ['ingest-design.md', 'load-test-results.csv'],
    },
    {
      id: 'q2',
      kind: 'decision',
      title: 'Which empty state for the dashboard?',
      body: 'The client dashboard is empty until the first sync finishes.',
      options: [
        { name: 'Show a sample', note: 'Lets people see the layout', pros: ['Clear first look'], cons: ['Can be mistaken for real data'] },
        { name: 'Ask them to connect', note: 'Starts the real sync', pros: ['No fake numbers'], cons: ['Empty until they act'] },
      ],
      task: 'Client dashboard',
      age: '18m',
      files: ['dashboard-empty.md'],
    },
    {
      id: 'q3',
      kind: 'approval',
      title: 'Send the weekly update to Northwind?',
      body: 'The weekly note is ready for Priya Shah.',
      options: [
        { name: 'Send now', note: 'Goes out this afternoon', pros: ['Keeps the Friday cadence'], cons: ['Priya may still be in meetings'] },
        { name: 'Wait until Monday', note: 'Gives the team a last read', pros: ['One more review'], cons: ['Misses the Friday slot'] },
      ],
      task: 'Weekly update',
      age: '42m',
      files: ['northwind-week-46.md'],
    },
    {
      id: 'q4',
      kind: 'decision',
      title: 'What tone should the launch post have?',
      body: 'The launch post is drafted and waiting on a voice.',
      options: [
        { name: 'Direct', note: 'Lead with the decision', pros: ['Short and clear'], cons: ['Less warmth'] },
        { name: 'Warm', note: 'Open with the customer', pros: ['Sounds like the brand'], cons: ['Takes longer to get to the point'] },
      ],
      task: 'Launch post',
      age: '1h',
      files: ['launch-post.md'],
    },
    {
      id: 'q5',
      kind: 'decision',
      title: 'Keep the old API until March or drop it now?',
      body: 'Two clients still call v1.',
      options: [
        { name: 'Keep until March', note: 'Gives clients a window', pros: ['Fewer support tickets'], cons: ['Two APIs to run'] },
        { name: 'Drop it now', note: 'Finish the migration', pros: ['One API to support'], cons: ['Breaks the remaining clients'] },
      ],
      task: 'API migration',
      age: '3h',
      files: ['api-migration.md'],
    },
  ], []);
  const [index, setIndex] = useState(0);
  const [tab, setTab] = useState<'open' | 'done'>('open');
  const [done, setDone] = useState<string[]>([]);
  const [later, setLater] = useState<string[]>([]);
  const openItems = questions.filter((item) => !done.includes(item.id));
  const current = openItems[Math.min(index, Math.max(0, openItems.length - 1))];
  const [picked, setPicked] = useState<string | null>(null);
  const [live, setLive] = useState('');
  const send = (id?: string) => {
    const target = id ?? current?.id;
    if (!target) return;
    setDone((items) => (items.includes(target) ? items : [...items, target]));
    setIndex((value) => Math.min(value, Math.max(0, openItems.length - 2)));
    setPicked(null);
    setLive(`Sent. ${Math.max(0, openItems.length - 1)} left.`);
  };
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const typing = target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA');
      if (typing) return;
      if (event.key === 'j') setIndex((value) => Math.min(openItems.length, value + 1));
      if (event.key === 'k') setIndex((value) => Math.max(0, value - 1));
      if (event.key === 'Enter' && current) send(current.id);
      if (event.key === 'l' && current) {
        setLater((items) => [...items, current.id]);
        setIndex((value) => value + 1);
        setLive(`Later. Next: ${openItems[index + 1]?.title ?? 'none'}`);
      }
      if (['1', '2', '3'].includes(event.key) && current?.options[Number(event.key) - 1]) {
        setPicked(current.options[Number(event.key) - 1].name);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [current, openItems.length]);
  return (
    <Guard
      title="Inbox"
      emptyTitle="Inbox zero"
      nav={INBOX_NAV}
      active="Inbox 5"
      workTitle={current?.task}
      defaultWorkOpen
      {...base}
      work={
        current ? (
          <div className="space-y-2 text-sm">
            <h2 className="font-semibold">{current.task}</h2>
            <p className="text-slate-500">{current.body}</p>
            <p>Status · Waiting on you</p>
            <p>Project · Northwind</p>
            <ul className="space-y-1">
              {current.files.map((file) => <li key={file}>{file}</li>)}
            </ul>
          </div>
        ) : (
          <p className="text-sm">No task is open.</p>
        )
      }
    >
      <div className="mb-3 flex items-center gap-2">
        <p className="mr-auto text-sm text-slate-500">Inbox {openItems.length}</p>
        <Button size="sm" variant={tab === 'open' ? 'primary' : 'secondary'} onClick={() => setTab('open')}>Open</Button>
        <Button size="sm" variant={tab === 'done' ? 'primary' : 'secondary'} onClick={() => setTab('done')}>Done</Button>
      </div>
      {tab === 'done' ? (
        <ul className="space-y-2 text-sm">
          {done.map((id) => (
            <li key={id} className="flex items-center justify-between rounded-xl border px-3 py-2">
              {questions.find((item) => item.id === id)?.title}
              <Button size="sm" variant="ghost" onClick={() => setDone((items) => items.filter((value) => value !== id))}>Reopen</Button>
            </li>
          ))}
        </ul>
      ) : current ? (
        <div className="grid gap-4">
          <div className="space-y-1" role="listbox" aria-label="Inbox items">
            {openItems.map((item, itemIndex) => (
              <button
                key={item.id}
                type="button"
                role="option"
                aria-selected={itemIndex === Math.min(index, openItems.length - 1)}
                tabIndex={itemIndex === Math.min(index, openItems.length - 1) ? 0 : -1}
                aria-label={`${item.kind} ${item.title} ${item.task} ${item.age}`}
                className={cn('w-full rounded-lg px-2 py-2 text-left text-sm', itemIndex === Math.min(index, openItems.length - 1) && 'bg-blue-50')}
                onClick={() => setIndex(itemIndex)}
              >
                <span className="block">{item.title}</span>
                <span className="block text-xs text-slate-500">{item.task} · {item.age}</span>
              </button>
            ))}
          </div>
          <div className="space-y-3">
            <p className="text-xs text-slate-500">{current.task} · {current.age} ago</p>
            <p className="text-sm font-medium">{current.title}</p>
            <p className="text-sm text-slate-600">{current.body}</p>
            <div className="space-y-2" role="radiogroup" aria-label="Options">
              {current.options.map((option, optionIndex) => (
                <button
                  key={option.name}
                  type="button"
                  role="radio"
                  aria-checked={picked === option.name}
                  className={cn('w-full rounded-xl border px-3 py-2 text-left text-sm hover:bg-slate-50', picked === option.name && 'border-blue-400 bg-blue-50')}
                  onClick={() => setPicked(option.name)}
                >
                  <span className="font-medium">{optionIndex + 1}. {option.name}</span>
                  <span className="mt-0.5 block text-xs text-slate-500">{option.note}</span>
                  {picked === option.name ? (
                    <>
                      <span className="mt-1 block text-xs text-emerald-700">{option.pros.map((item) => `+ ${item}`).join(' · ')}</span>
                      <span className="mt-0.5 block text-xs text-red-700">{option.cons.map((item) => `– ${item}`).join(' · ')}</span>
                    </>
                  ) : null}
                </button>
              ))}
            </div>
            <div className="flex gap-2">
              <Button onClick={() => send(current.id)}>Send</Button>
              <Button variant="secondary" onClick={() => { setLater((items) => [...items, current.id]); setIndex((value) => Math.min(value + 1, Math.max(0, openItems.length - 1))); }}>Later</Button>
            </div>
          </div>
        </div>
      ) : <ScreenEmpty title="You're all caught up" description="Go to Thread when a question arrives." />}
      <p className="sr-only" aria-live="polite">{live}</p>
    </Guard>
  );
}

export function AgentInboxBoardScreen(base: ScreenBaseProps) {
  const [tasks, setTasks] = useState([
    { id: 't1', title: 'Migrate users table', status: 'waiting', agent: 'Writer', steps: ['Collect sources', 'Write the memo'] },
    { id: 't2', title: 'Compare pricing', status: 'running', agent: 'Researcher', steps: ['Open three pages', 'Write pricing.csv'] },
    { id: 't3', title: 'Collect sources', status: 'done', agent: 'Researcher', steps: ['Search', 'Save notes'] },
    { id: 't4', title: 'Retry webhooks', status: 'failed', agent: 'Support', steps: ['Read the 401', 'Retry'] },
  ]);
  const [view, setView] = useState<'board' | 'list'>('board');
  const [open, setOpen] = useState(tasks[0]);
  const [creating, setCreating] = useState(false);
  const [draft, setDraft] = useState('');
  const columnOf = (status: string) => (status === 'waiting' || status === 'failed' ? 'waiting' : status);
  const update = (id: string, status: string) => {
    setTasks((rows) => rows.map((row) => (row.id === id ? { ...row, status } : row)));
    setOpen((row) => (row.id === id ? { ...row, status } : row));
  };
  return (
    <Guard
      title="Inbox board"
      emptyTitle="No background tasks"
      {...base}
      actions={<Button size="sm" onClick={() => setCreating(true)}>New task</Button>}
      work={
        <div className="text-sm">
          <h2 className="font-semibold">{open.title}</h2>
          <p className="mt-2">{open.agent} · {statusLabel(open.status)}</p>
          <ol className="mt-2 list-decimal pl-4">{open.steps.map((step) => <li key={step}>{step}</li>)}</ol>
          {open.status === 'waiting' || open.status === 'failed' ? (
            <div className="mt-3 flex gap-2">
              <Button size="sm" onClick={() => update(open.id, 'done')}>Approve</Button>
              <Button size="sm" variant="secondary" onClick={() => update(open.id, 'stopped')}>Reject</Button>
              {open.status === 'failed' ? <Button size="sm" variant="secondary" onClick={() => update(open.id, 'running')}>Retry</Button> : null}
            </div>
          ) : (
            <Button className="mt-3" size="sm" variant="secondary" onClick={() => base.onNavigate?.('Runs')}>Open</Button>
          )}
        </div>
      }
    >
      <div className="mb-3 flex gap-2">
        <Button size="sm" variant={view === 'board' ? 'primary' : 'secondary'} onClick={() => setView('board')}>Board</Button>
        <Button size="sm" variant={view === 'list' ? 'primary' : 'secondary'} onClick={() => setView('list')}>List</Button>
      </div>
      {creating ? (
        <form
          className="mb-3 flex gap-2"
          onSubmit={(event) => {
            event.preventDefault();
            if (!draft.trim()) return;
            const task = { id: `t${tasks.length + 1}`, title: draft.trim(), status: 'running', agent: 'Orchestrator', steps: ['Start'] };
            setTasks((rows) => [...rows, task]);
            setOpen(task);
            setDraft('');
            setCreating(false);
          }}
        >
          <input aria-label="New task" className="h-9 flex-1 rounded-md border px-3 text-sm" value={draft} onChange={(event) => setDraft(event.target.value)} />
          <Button type="submit" size="sm">Start task</Button>
        </form>
      ) : null}
      {view === 'list' ? (
        <ul className="space-y-2 text-sm">{tasks.map((task) => <li key={task.id}><button type="button" className="w-full rounded-xl border px-3 py-2 text-left" onClick={() => setOpen(task)}>{task.title} · {task.agent} · {statusLabel(task.status)}</button></li>)}</ul>
      ) : (
        <div className="grid gap-3 md:grid-cols-3">
          {['waiting', 'running', 'done'].map((column) => (
            <section key={column} className="rounded-2xl border bg-slate-50 p-3">
              <h2 className="mb-2 text-sm font-semibold">{column === 'waiting' ? 'Needs you' : statusLabel(column)}</h2>
              {tasks.filter((task) => columnOf(task.status) === column || (column === 'done' && task.status === 'stopped')).map((task) => (
                <button key={task.id} type="button" aria-current={open.id === task.id ? 'true' : undefined} className="mb-2 w-full rounded-xl border bg-white p-3 text-left text-sm" onClick={() => setOpen(task)}>
                  {task.title}
                  <span className="mt-1 block text-xs text-slate-500">{task.agent} · {statusLabel(task.status)}</span>
                </button>
              ))}
            </section>
          ))}
        </div>
      )}
    </Guard>
  );
}

export function AgentInvestigationScreen(base: ScreenBaseProps) {
  const steps = [
    { id: 's1', agent: 'Lead', label: 'Latency spike', start: 0, end: 8, failed: false, input: 'Run 4291', output: 'Three branches started' },
    { id: 's2', agent: 'Researcher', label: 'Read the coupon logs', start: 8, end: 22, failed: true, input: 'coupon=SAVE', output: 'Timeout after 4s' },
    { id: 's3', agent: 'Writer', label: 'Draft the fix', start: 22, end: 36, failed: false, input: 'Timeout on coupon service', output: 'Retry with backoff' },
    { id: 's4', agent: 'Lead', label: 'Join the findings', start: 36, end: 44, failed: false, input: 'Two branches', output: 'Fix ready for you' },
  ];
  const [index, setIndex] = useState(1);
  const [fix, setFix] = useState('');
  const [replay, setReplay] = useState(0);
  const current = steps[index];
  return (
    <Guard
      title="Investigation"
      emptyTitle="No incident open"
      {...base}
      actions={<Button size="sm" variant="secondary" onClick={() => { setReplay((value) => value + 1); setIndex(0); }}>Replay</Button>}
      work={
        <div className="space-y-2 text-sm">
          <h2 className="font-semibold">{current.label}</h2>
          <p>{current.agent} · {current.start}s–{current.end}s{current.failed ? ' · Failed' : ''}</p>
          <p>Came in · {current.input}</p>
          <p>Went out · {current.output}</p>
        </div>
      }
    >
      <p className="mb-3 text-sm text-slate-500">Latency spike · Run 4291 · Today, 14:02{replay ? ` · replay ${replay}` : ''}</p>
      <ol className="mb-4 grid gap-2 md:grid-cols-4">
        {['Lead', 'Researcher', 'Writer', 'Lead'].map((name, stepIndex) => (
          <li key={`${name}-${stepIndex}`} className={cn('rounded-xl border p-3 text-sm', stepIndex === index && 'bg-blue-50')}>{name}</li>
        ))}
      </ol>
      <ol
        className="space-y-2"
        tabIndex={0}
        aria-label="Investigation steps"
        onKeyDown={(event) => {
          if (event.key === 'ArrowDown') setIndex((value) => Math.min(steps.length - 1, value + 1));
          if (event.key === 'ArrowUp') setIndex((value) => Math.max(0, value - 1));
          if (event.key === 'Home') setIndex(0);
          if (event.key === 'End') setIndex(steps.length - 1);
        }}
      >
        {steps.map((step, stepIndex) => (
          <li key={step.id}>
            <button type="button" aria-current={stepIndex === index ? 'true' : undefined} className={cn('w-full rounded-xl border px-3 py-2 text-left text-sm', stepIndex === index && 'bg-blue-50')} onClick={() => setIndex(stepIndex)}>
              {step.label} · {step.agent} · {step.end - step.start}s{step.failed ? ' · Failed' : ''}
            </button>
          </li>
        ))}
      </ol>
      <section className="mt-4 rounded-2xl border bg-white p-4 text-sm">
        <h2 className="font-semibold">Finding</h2>
        <p className="mt-2">The coupon service timed out, so checkout kept the original total.</p>
        <p className="mt-1">Fix · Retry the coupon call with backoff, then apply SAVE.</p>
        <div className="mt-3 flex gap-2">
          <Button size="sm" onClick={() => setFix('Fix approved')}>Approve fix</Button>
          <Button size="sm" variant="secondary" onClick={() => setFix('Fix denied')}>Deny fix</Button>
        </div>
        {fix ? <p className="mt-2" role="status">{fix}</p> : null}
      </section>
    </Guard>
  );
}

export function AgentMemoryScreen(base: ScreenBaseProps) {
  const [tab, setTab] = useState<'saved' | 'review'>('saved');
  const [query, setQuery] = useState('');
  const [memories, setMemories] = useState([
    { id: 'm1', text: 'Lead with the decision', project: '', source: 'thread', quote: 'Keep the memo to one page.', uses: 12 },
    { id: 'm2', text: 'Works from Vienna', project: 'Board prep', source: 'told', quote: 'Priya signs off pricing.', uses: 4 },
    { id: 'm3', text: 'Prefers Friday reviews', project: '', source: 'thread', quote: 'Friday is better.', uses: 1, review: true },
  ]);
  const [open, setOpen] = useState('m1');
  const [draft, setDraft] = useState('');
  const saved = memories.filter((item) => !item.review && item.text.toLowerCase().includes(query.toLowerCase()));
  const review = memories.filter((item) => item.review);
  const current = memories.find((item) => item.id === open);
  const groups = [
    { label: 'About you', items: saved.filter((item) => !item.project) },
    { label: 'Board prep', items: saved.filter((item) => item.project === 'Board prep') },
  ];
  return (
    <Guard
      title="Memory"
      emptyTitle="No memories yet"
      {...base}
      work={
        current ? (
          <div className="space-y-2 text-sm">
            <h2 className="font-semibold">{current.text}</h2>
            <p>{current.project || 'Everywhere'} · from a {current.source}</p>
            <p className="text-slate-500">“{current.quote}”</p>
            <p>Used {current.uses}×</p>
            {current.review ? (
              <div className="flex gap-2">
                <Button size="sm" onClick={() => setMemories((rows) => rows.map((row) => row.id === current.id ? { ...row, review: false } : row))}>Keep</Button>
                <Button size="sm" variant="secondary" onClick={() => setMemories((rows) => rows.filter((row) => row.id !== current.id))}>Don’t keep</Button>
              </div>
            ) : (
              <Button size="sm" variant="secondary" onClick={() => setMemories((rows) => rows.filter((row) => row.id !== current.id))}>Forget</Button>
            )}
          </div>
        ) : <p className="text-sm text-slate-500">Open a memory to see where it came from.</p>
      }
    >
      <div className="mb-3 flex flex-wrap gap-2">
        <Button size="sm" variant={tab === 'saved' ? 'primary' : 'secondary'} onClick={() => setTab('saved')}>Saved</Button>
        <Button size="sm" variant={tab === 'review' ? 'primary' : 'secondary'} onClick={() => setTab('review')}>To review {review.length}</Button>
        <input aria-label="Search memories" className="h-8 rounded-md border px-2 text-sm" value={query} onChange={(event) => setQuery(event.target.value)} />
      </div>
      <form
        className="mb-3 flex gap-2"
        onSubmit={(event) => {
          event.preventDefault();
          if (!draft.trim()) return;
          const memory = { id: `m${memories.length + 1}`, text: draft.trim(), project: '', source: 'told', quote: draft.trim(), uses: 0 };
          setMemories((rows) => [memory, ...rows]);
          setOpen(memory.id);
          setDraft('');
        }}
      >
        <input aria-label="Remember" className="h-9 flex-1 rounded-md border px-3 text-sm" value={draft} onChange={(event) => setDraft(event.target.value)} placeholder="Remember something" />
        <Button type="submit" size="sm">Remember</Button>
      </form>
      {tab === 'review' ? (
        <ul className="space-y-2">
          {review.map((item) => (
            <li key={item.id} className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm">
              <button type="button" className="text-left" onClick={() => setOpen(item.id)}>{item.text}</button>
              <div className="mt-2 flex gap-2">
                <Button size="sm" onClick={() => setMemories((rows) => rows.map((row) => row.id === item.id ? { ...row, review: false } : row))}>Keep</Button>
                <Button size="sm" variant="secondary" onClick={() => setMemories((rows) => rows.filter((row) => row.id !== item.id))}>Forget</Button>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        groups.map((group) => (
          <section key={group.label} className="mb-3">
            <h2 className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">{group.label} {group.items.length}</h2>
            <ul className="space-y-1">
              {group.items.map((item) => (
                <li key={item.id}>
                  <button type="button" aria-current={open === item.id ? 'true' : undefined} className={cn('w-full rounded-xl border px-3 py-2 text-left text-sm', open === item.id && 'bg-blue-50')} onClick={() => setOpen(item.id)}>
                    {item.text}
                    <span className="mt-0.5 block text-xs text-slate-500">{item.source} · {item.uses}×</span>
                  </button>
                </li>
              ))}
            </ul>
          </section>
        ))
      )}
    </Guard>
  );
}

export function AgentModelUsageScreen(base: ScreenBaseProps) {
  const [open, setOpen] = useState('Opus');
  return (
    <Guard title="Model usage" emptyTitle="No model usage yet" {...base} work={<div className="text-sm"><h2 className="font-semibold">{open}</h2><p className="mt-2">{open === 'Opus' ? '62% of tokens · $8.20 · last run 12 min ago' : '38% of tokens · $3.10 · last run 4 min ago'}</p></div>}>
      <div className="mb-4 grid gap-3 md:grid-cols-3">
        <StatCard label="Runs" value="48" />
        <StatCard label="Success" value="94%" />
        <StatCard label="Tokens" value="1.2M" />
      </div>
      <ModelUsage title="Model usage" companies={[{ id: 'opus', name: 'Opus', cost: 8.2 }, { id: 'sonnet', name: 'Sonnet', cost: 3.1 }]} />
      <div className="mt-4"><TrendChart label="Tokens by model" series={[{ value: 4 }, { value: 6 }, { value: 5 }, { value: 8 }]} /></div>
      <table className="mt-4 w-full text-left text-sm">
        <caption className="sr-only">Models</caption>
        <thead><tr><th>Model</th><th>Share</th><th>Cost</th><th>Last run</th></tr></thead>
        <tbody>
          {[['Opus', '62%', '$8.20', '12 min ago'], ['Sonnet', '38%', '$3.10', '4 min ago']].map((row) => (
            <tr key={row[0]} className="border-t">
              <td className="py-2"><button type="button" className="underline" onClick={() => setOpen(row[0])}>{row[0]}</button></td>
              <td>{row[1]}</td><td>{row[2]}</td><td>{row[3]}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </Guard>
  );
}

export function AgentPermissionsScreen(base: ScreenBaseProps) {
  const [preset, setPreset] = useState('Balanced');
  const permissionCopy = 'What the agent may do without asking.';
  const [open, setOpen] = useState('mail');
  const [rules, setRules] = useState([
    { id: 'mail-read', app: 'mail', action: 'Read mail', level: 'allow', locked: false },
    { id: 'mail-send', app: 'mail', action: 'Send mail to a customer', level: 'ask', locked: true },
    { id: 'docs-write', app: 'docs', action: 'Write a doc', level: 'ask', locked: false },
    { id: 'pay', app: 'billing', action: 'Pay an invoice', level: 'never', locked: true },
  ]);
  const applyPreset = (value: string) => {
    setPreset(value);
    setRules((rows) => rows.map((row) => {
      if (row.locked) return row;
      if (value === 'Careful') return { ...row, level: 'ask' };
      if (value === 'Hands-off') return { ...row, level: row.action.startsWith('Read') ? 'allow' : 'allow' };
      return { ...row, level: row.action.startsWith('Read') ? 'allow' : 'ask' };
    }));
  };
  const apps = [
    { id: 'mail', name: 'Mail' },
    { id: 'docs', name: 'Docs' },
    { id: 'billing', name: 'Billing' },
  ];
  return (
    <Guard
      title="Permissions"
      emptyTitle="No apps connected"
      {...base}
      work={
        <div className="space-y-2 text-sm">
          <h2 className="font-semibold">{apps.find((app) => app.id === open)?.name}</h2>
          {rules.filter((rule) => rule.app === open).map((rule) => (
            <label key={rule.id} className="grid gap-1">
              {rule.action}{rule.locked ? ' · Red line' : ''}
              <select
                className="h-8 rounded-md border px-2"
                value={rule.level}
                disabled={rule.locked}
                onChange={(event) => setRules((rows) => rows.map((row) => row.id === rule.id ? { ...row, level: event.target.value } : row))}
              >
                {rule.locked ? null : <option value="allow">On its own</option>}
                <option value="ask">Asks first</option>
                <option value="never">Never</option>
              </select>
            </label>
          ))}
        </div>
      }
    >
      <p className="mb-3 text-sm text-slate-500">{permissionCopy}</p>
      <AutonomyDial title="Autonomy" defaultLevel={preset} onLevelChange={applyPreset} />
      <section className="mt-4 rounded-2xl border p-4">
        <h2 className="text-sm font-semibold">Red lines</h2>
        <ul className="mt-2 space-y-1 text-sm">
          {rules.filter((rule) => rule.locked).map((rule) => <li key={rule.id}>{rule.action} · always asks or never</li>)}
        </ul>
      </section>
      <ul className="mt-4 space-y-2">
        {apps.map((app) => {
          const mine = rules.filter((rule) => rule.app === app.id);
          return (
            <li key={app.id}>
              <button type="button" aria-current={open === app.id ? 'true' : undefined} className={cn('w-full rounded-xl border px-3 py-2 text-left text-sm', open === app.id && 'bg-blue-50')} onClick={() => setOpen(app.id)}>
                {app.name}: {mine.filter((rule) => rule.level === 'allow').length} on its own · asks before {mine.filter((rule) => rule.level === 'ask').length} · never {mine.filter((rule) => rule.level === 'never').length}
              </button>
            </li>
          );
        })}
      </ul>
    </Guard>
  );
}

export function AgentReleasesScreen(base: ScreenBaseProps) {
  const stages = [5, 25, 50, 100];
  const [share, setShare] = useState(10);
  const [paused, setPaused] = useState(false);
  const [status, setStatus] = useState('canary');
  const next = stages.find((stage) => stage > share) ?? 100;
  return (
    <Guard
      title="Releases"
      emptyTitle="No releases yet"
      {...base}
      work={
        <div className="space-y-2 text-sm">
          <h2 className="font-semibold">v13 · {paused ? 'paused' : 'rolling out'}</h2>
          <p>Cite the source in every answer.</p>
          <InlineDiff original="Answer briefly." suggested="Answer briefly and cite the source." label="Prompt diff" />
        </div>
      }
    >
      <div className="mb-4 grid gap-3 md:grid-cols-2">
        <StatCard label="Live success" value="96%" />
        <StatCard label="Candidate success" value="94%" />
      </div>
      <p className="mb-2 text-sm" role="status">{share}% of runs on the new version · {paused ? 'Paused' : `Next step ${next}%`}</p>
      <div className="mb-3 h-3 rounded-full bg-slate-100"><div className="h-3 rounded-full bg-accent" style={{ width: `${share}%` }} /></div>
      <div className="mb-4 flex flex-wrap gap-2">
        <Button size="sm" disabled={paused || share >= 100} onClick={() => { setShare(next); setStatus(next === 100 ? 'live' : 'canary'); }}>{share >= 50 ? 'Finish' : 'Promote'}</Button>
        <Button size="sm" variant="secondary" onClick={() => setPaused((value) => !value)}>{paused ? 'Resume' : 'Pause'}</Button>
        <Button size="sm" variant="secondary" onClick={() => { setShare(0); setStatus('rolled-back'); }}>Roll back</Button>
      </div>
      <ol className="space-y-2 text-sm">
        <li className="rounded-xl border px-3 py-2">v13 · Cite sources · {status} · {share}%</li>
        <li className="rounded-xl border px-3 py-2">v12 · Live · everyone</li>
      </ol>
    </Guard>
  );
}

export function AgentRoadmapScreen(base: ScreenBaseProps) {
  const [filter, setFilter] = useState('all');
  const [open, setOpen] = useState<string | null>(null);
  const lanes = [
    { id: 'r1', name: 'Migrate 1,284 repos to Node 22', status: 'running', agent: 'Build', progress: 0.62, target: 'Aug 14', health: 'on-track' },
    { id: 'r2', name: 'Translate the docs into 6 languages', status: 'waiting', agent: 'Writer', progress: 0.28, target: 'Sep 2', health: 'waiting', needs: 'Pick the glossary' },
    { id: 'r3', name: 'Write the v4 release notes', status: 'running', agent: 'Writer', progress: 0.18, target: 'Aug 1', health: 'off-track' },
    { id: 'r4', name: 'Churn analysis for Q2', status: 'done', agent: 'Analyst', progress: 1, target: 'Jun 2', health: 'done' },
  ].filter((lane) => filter === 'all' || lane.status === filter || lane.health === filter);
  return (
    <Guard title="Roadmap" emptyTitle="Nothing scheduled" {...base} work={open ? <p className="text-sm">{open} · opens the lane card with progress and what it waits on.</p> : <p className="text-sm text-slate-500">Open a lane to see when it lands.</p>}>
      <div className="mb-3 flex flex-wrap gap-2">
        {['all', 'running', 'waiting', 'done'].map((item) => (
          <Button key={item} size="sm" variant={filter === item ? 'primary' : 'secondary'} onClick={() => setFilter(item)}>{item === 'all' ? 'All' : statusLabel(item)}</Button>
        ))}
      </div>
      {lanes.length ? <AgentRoadmap title="Roadmap" lanes={lanes} onOpen={(lane) => setOpen(lane.name)} /> : <p className="text-sm">Nothing matches that filter. <button type="button" className="underline" onClick={() => setFilter('all')}>Clear</button></p>}
    </Guard>
  );
}

export function AgentSchedulesScreen(base: ScreenBaseProps) {
  const [schedules, setSchedules] = useState([
    { id: 's1', name: 'Inbox triage', cadence: 'Every Monday 09:00', paused: false, next: 'Monday 09:00', last: 'Done', cost: 0.12 },
    { id: 's2', name: 'Competitor scan', cadence: 'Every two hours', paused: false, next: '11:00', last: 'Needs you', cost: 0.08 },
  ]);
  const [open, setOpen] = useState('s1');
  const [running, setRunning] = useState<string | null>(null);
  const current = schedules.find((item) => item.id === open) ?? schedules[0];
  return (
    <Guard
      title="Schedules"
      emptyTitle="No schedules yet"
      {...base}
      work={
        <div className="space-y-2 text-sm">
          <h2 className="font-semibold">{current.name}</h2>
          <p>{current.cadence} · next {current.next}</p>
          <p>Last outcome · {current.last} · {formatCost(current.cost)}</p>
          <div className="flex gap-2">
            <Button size="sm" onClick={() => setRunning(current.id)}>Run now</Button>
            <Button size="sm" variant="secondary" onClick={() => setSchedules((rows) => rows.map((row) => row.id === current.id ? { ...row, next: 'Skipped' } : row))}>Skip next</Button>
          </div>
        </div>
      }
    >
      <div className="mb-4 flex h-16 items-end gap-1" role="group" aria-label="Hours around now">
        {[2, 1, 3, 6, 4, 2, 5, 3].map((value, index) => (
          <button key={index} type="button" className={cn('flex-1 rounded-t', index === 4 ? 'bg-accent' : 'bg-slate-200')} style={{ height: `${value * 10}%` }} aria-label={`Hour ${index - 4} from now, ${value} runs`} onClick={() => setOpen(index === 4 ? 's2' : 's1')} />
        ))}
      </div>
      <p className="mb-3 text-sm" role="status">{running ? `Running now: ${schedules.find((item) => item.id === running)?.name}` : 'Next: Competitor scan · 11:00'}</p>
      <ScheduledRuns title="Schedules" tasks={schedules.map((item) => ({ id: item.id, title: item.name, status: item.paused ? 'waiting' : 'running', cadence: item.cadence, next: item.next, last: item.last }))} />
      <ul className="mt-3 space-y-2">
        {schedules.map((item) => (
          <li key={item.id} className="flex items-center justify-between rounded-xl border p-3 text-sm">
            <button type="button" className="text-left" onClick={() => setOpen(item.id)}>{item.name} · {item.cadence} · {item.next}</button>
            <Switch label={`Pause ${item.name}`} checked={!item.paused} onCheckedChange={(checked) => setSchedules((rows) => rows.map((row) => row.id === item.id ? { ...row, paused: !checked } : row))} />
          </li>
        ))}
      </ul>
    </Guard>
  );
}

export function AgentSkillsScreen(base: ScreenBaseProps) {
  const [skills, setSkills] = useState([
    { id: 'cite', name: 'Cite sources', description: 'Adds citations to research answers.', category: 'Research', installed: true, enabled: true, uses: 18, source: 'builtin', triggers: ['cite this', 'where did that come from'], steps: ['Find the source', 'Add the citation'], needs: ['Docs'] },
    { id: 'voice', name: 'Brand voice', description: 'Keeps drafts in the house voice.', category: 'Writing', installed: true, enabled: true, uses: 9, source: 'yours', triggers: ['match the brand'], steps: ['Read the guide', 'Rewrite'], needs: ['Docs'] },
    { id: 'meet', name: 'Summarize meetings', description: 'Turns a call into notes.', category: 'Meetings', installed: false, enabled: false, uses: 0, source: 'community', triggers: ['summarize the call'], steps: ['Read the transcript', 'Write notes'], needs: ['Calendar'] },
    { id: 'deck', name: 'Slide deck', description: 'Builds a short deck from a brief.', category: 'Writing', installed: false, enabled: false, uses: 0, source: 'yours', triggers: ['make a deck'], steps: ['Outline', 'Write slides'], needs: ['Docs'] },
  ]);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All');
  const [open, setOpen] = useState('cite');
  const [installing, setInstalling] = useState<string | null>(null);
  const visible = skills.filter((skill) => (category === 'All' || skill.category === category) && skill.name.toLowerCase().includes(query.toLowerCase()));
  const current = skills.find((skill) => skill.id === open);
  const install = (id: string) => {
    setInstalling(id);
    window.setTimeout(() => {
      setSkills((rows) => rows.map((row) => row.id === id ? { ...row, installed: true, enabled: true } : row));
      setInstalling(null);
      setOpen(id);
    }, 400);
  };
  return (
    <Guard
      title="Skills"
      emptyTitle="No skills yet"
      {...base}
      work={
        current ? (
          <div className="space-y-2 text-sm">
            <h2 className="font-semibold">{current.name}</h2>
            <p>{current.description}</p>
            <p>Steps in when you say {current.triggers.join(', ')}</p>
            <p>Needs {current.needs.join(', ')}</p>
            <p>{current.uses} runs this week</p>
            {current.installed && current.source !== 'builtin' ? <Button size="sm" variant="secondary" onClick={() => setSkills((rows) => rows.map((row) => row.id === current.id ? { ...row, installed: false, enabled: false } : row))}>Remove</Button> : null}
          </div>
        ) : null
      }
    >
      <div className="mb-3 flex flex-wrap gap-2">
        <input aria-label="Search skills" className="h-8 rounded-md border px-2 text-sm" value={query} onChange={(event) => setQuery(event.target.value)} />
        {['All', 'Research', 'Meetings', 'Writing'].map((item) => (
          <Button key={item} size="sm" variant={category === item ? 'primary' : 'secondary'} onClick={() => setCategory(item)}>{item}</Button>
        ))}
      </div>
      <h2 className="mb-2 text-sm font-semibold">Installed</h2>
      <div className="mb-4 grid gap-3 md:grid-cols-2">
        {visible.filter((skill) => skill.installed).map((skill) => (
          <div key={skill.id} className="flex items-center justify-between rounded-xl border p-3">
            <button type="button" className="text-left" onClick={() => setOpen(skill.id)}>
              <strong>{skill.name}</strong>
              <p className="text-sm text-slate-500">{skill.description} {skill.uses} runs this week.</p>
            </button>
            <Switch label={`Enable ${skill.name}`} checked={skill.enabled} onCheckedChange={(checked) => setSkills((rows) => rows.map((row) => row.id === skill.id ? { ...row, enabled: checked } : row))} />
          </div>
        ))}
      </div>
      <h2 className="mb-2 text-sm font-semibold">Discover</h2>
      <div className="grid gap-3 md:grid-cols-2">
        {visible.filter((skill) => !skill.installed).map((skill) => (
          <div key={skill.id} className="flex items-center justify-between rounded-xl border p-3 text-sm">
            <button type="button" className="text-left" onClick={() => setOpen(skill.id)}>{skill.name}<span className="mt-0.5 block text-slate-500">{skill.description}</span></button>
            <Button size="sm" variant="secondary" onClick={() => install(skill.id)}>{installing === skill.id ? 'Installing' : 'Install'}</Button>
          </div>
        ))}
      </div>
    </Guard>
  );
}

export function AgentStepInspectorScreen(base: ScreenBaseProps) {
  const steps = ['Read content ideas', 'Write post', 'Schedule'];
  const items = [
    { id: 'i1', name: 'Weekly content posts', input: 'coupon=SAVE, total=120', did: 'Skipped the coupon path after a timeout.', output: 'total=120, discount=0', fix: true },
    { id: 'i2', name: 'Northwind', input: 'coupon=, total=80', did: 'Kept the original total.', output: 'total=80, discount=0', fix: false },
    { id: 'i3', name: 'Lumen Labs', input: 'coupon=SAVE, total=200', did: 'Applied SAVE.', output: 'total=176, discount=24', fix: false },
  ];
  const [step, setStep] = useState('Write post');
  const [index, setIndex] = useState(0);
  const [why, setWhy] = useState('');
  const [compare, setCompare] = useState(false);
  const current = items[index];
  return (
    <Guard title="Step inspector" emptyTitle="No step selected" {...base}>
      <div role="tablist" aria-label="Run steps" className="mb-3 flex gap-2">
        {steps.map((item) => (
          <button key={item} type="button" role="tab" aria-selected={step === item} className={cn('rounded-md border px-2 py-1 text-sm', step === item && 'bg-blue-50')} onClick={() => setStep(item)}>{item}</button>
        ))}
      </div>
      <div className="grid gap-4 lg:grid-cols-[220px_1fr]">
        <ul
          className="space-y-1"
          tabIndex={0}
          aria-label="Items"
          onKeyDown={(event) => {
            if (event.key === 'ArrowDown') setIndex((value) => Math.min(items.length - 1, value + 1));
            if (event.key === 'ArrowUp') setIndex((value) => Math.max(0, value - 1));
          }}
        >
          {items.map((item, itemIndex) => (
            <li key={item.id}>
              <button type="button" aria-current={itemIndex === index ? 'true' : undefined} className={cn('w-full rounded-lg border px-2 py-2 text-left text-sm', itemIndex === index && 'bg-blue-50')} onClick={() => setIndex(itemIndex)}>
                {item.name}{item.fix ? ' · Needs a fix' : ''}
              </button>
            </li>
          ))}
        </ul>
        <div>
          <div className="grid gap-3 md:grid-cols-3">
            <section className="rounded-2xl border p-3 text-sm"><h2 className="font-semibold">Came in</h2><p className="mt-2">{current.input}</p></section>
            <section className="rounded-2xl border p-3 text-sm"><h2 className="font-semibold">Agent did</h2><p className="mt-2">{step}: {current.did}</p></section>
            <section className="rounded-2xl border p-3 text-sm"><h2 className="font-semibold">Went out</h2><p className="mt-2">{current.output}</p></section>
          </div>
          {compare ? <p className="mt-2 text-sm">Before total=120 · Now {current.output}</p> : null}
          {current.fix ? <p className="mt-2 text-sm text-amber-800">This item needs a fix: the coupon call timed out.</p> : null}
          <div className="mt-3 flex flex-wrap gap-2">
            <Button size="sm" variant="secondary" onClick={() => setWhy('The coupon service timed out, so the step kept the original total.')}>Ask why</Button>
            <Button size="sm" onClick={() => setWhy('Re-ran the coupon row. Discount is now 12.')}>Re-run item</Button>
            <Button size="sm" variant="ghost" aria-pressed={compare} onClick={() => setCompare((value) => !value)}>Compare</Button>
          </div>
          {why ? <p className="mt-2 text-sm" role="status">{why}</p> : null}
        </div>
      </div>
    </Guard>
  );
}

export function AgentTasksScreen(base: ScreenBaseProps) {
  const [tab, setTab] = useState<'active' | 'done'>('active');
  const [tasks, setTasks] = useState([
    { id: 't1', title: 'Ingest pipeline', project: 'Board prep', status: 'Writing the draft', steps: '2/4', needs: 0, history: 'Researcher compared three public pages and wrote pricing.csv.' },
    { id: 't2', title: 'Client dashboard', project: 'Board prep', status: 'Needs you', steps: '1/3', needs: 1, history: 'Writer stopped at Publish the draft?' },
    { id: 't3', title: 'Retry webhooks', project: 'Support', status: 'Running', steps: '1/2', needs: 0, history: 'Support is retrying the 401.' },
    { id: 't4', title: 'Weekly digest', project: 'Support', status: 'Done · Tue', steps: '3/3', needs: 0, history: 'The digest went out.', done: true },
  ]);
  const [open, setOpen] = useState('t1');
  const [draft, setDraft] = useState('');
  const visible = tasks.filter((task) => (tab === 'done' ? task.done : !task.done));
  const current = tasks.find((task) => task.id === open) ?? visible[0];
  const projects = Array.from(new Set(visible.map((task) => task.project)));
  return (
    <Guard
      title="Tasks"
      emptyTitle="No tasks yet"
      {...base}
      work={
        current ? (
          <div className="space-y-2 text-sm">
            <h2 className="font-semibold">{current.title}</h2>
            <p>{current.status} · {current.steps}</p>
            <p>{current.history}</p>
            {current.needs ? <Button size="sm" onClick={() => base.onNavigate?.('Inbox')}>Decide</Button> : null}
            <Button size="sm" variant="secondary" onClick={() => base.onNavigate?.('Runs')}>Show agents</Button>
          </div>
        ) : null
      }
    >
      <div className="mb-3 flex gap-2">
        <Button size="sm" variant={tab === 'active' ? 'primary' : 'secondary'} onClick={() => setTab('active')}>Active</Button>
        <Button size="sm" variant={tab === 'done' ? 'primary' : 'secondary'} onClick={() => setTab('done')}>Done</Button>
      </div>
      <form
        className="mb-3 flex gap-2"
        onSubmit={(event) => {
          event.preventDefault();
          if (!draft.trim()) return;
          const task = { id: `t${tasks.length + 1}`, title: draft.trim(), project: 'Board prep', status: 'Planning', steps: '0/3', needs: 0, history: 'Just created.' };
          setTasks((rows) => [task, ...rows]);
          setOpen(task.id);
          setDraft('');
        }}
      >
        <input aria-label="New task" className="h-9 flex-1 rounded-md border px-3 text-sm" value={draft} onChange={(event) => setDraft(event.target.value)} />
        <Button type="submit" size="sm">New task</Button>
      </form>
      {projects.map((project) => (
        <section key={project} className="mb-3">
          <h2 className="mb-2 text-sm font-semibold">{project}</h2>
          <ul className="space-y-1">
            {visible.filter((task) => task.project === project).map((task) => (
              <li key={task.id}>
                <button type="button" aria-current={open === task.id ? 'true' : undefined} className={cn('flex w-full items-center justify-between rounded-xl border px-3 py-2 text-left text-sm', open === task.id && 'bg-blue-50')} onClick={() => setOpen(task.id)}>
                  <span>{task.title}<span className="mt-0.5 block text-xs text-slate-500">{task.status} · {task.steps}</span></span>
                  {task.needs ? <Badge>Needs you</Badge> : null}
                </button>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </Guard>
  );
}

export function AgentToolCallsScreen(base: ScreenBaseProps) {
  const [tools, setTools] = useState([
    { id: 'search', name: 'search_web', mode: 'auto', source: 'Built-in' },
    { id: 'write', name: 'write_doc', mode: 'ask', source: 'Docs' },
    { id: 'mail', name: 'send_mail', mode: 'ask', source: 'Mail' },
  ]);
  const [calls, setCalls] = useState([
    { id: 'c1', tool: 'search_web', status: 'done', input: '{ q: "pricing" }', output: '3 pages', ms: 820 },
    { id: 'c2', tool: 'write_doc', status: 'running', input: '{ file: "board-memo.md" }', output: '', ms: 1400 },
    { id: 'c3', tool: 'send_mail', status: 'waiting', input: '{ to: "Dana" }', output: '', ms: 0 },
    { id: 'c4', tool: 'search_web', status: 'failed', input: '{ q: "status" }', output: 'Timeout', ms: 4000 },
  ]);
  const [open, setOpen] = useState<{ kind: 'tool' | 'call'; id: string } | null>({ kind: 'call', id: 'c3' });
  const [paused, setPaused] = useState(false);
  const tool = open?.kind === 'tool' ? tools.find((item) => item.id === open.id) : null;
  const call = open?.kind === 'call' ? calls.find((item) => item.id === open.id) : null;
  return (
    <Guard
      title="Tool calls"
      emptyTitle="No tools connected"
      {...base}
      actions={
        <div className="flex gap-2">
          <Button size="sm">Connect tool</Button>
          <Button size="sm" variant="secondary" onClick={() => setPaused((value) => !value)}>{paused ? 'Resume' : 'Pause agent'}</Button>
        </div>
      }
      work={
        tool ? (
          <div className="space-y-2 text-sm">
            <h2 className="font-semibold">{tool.name}</h2>
            <p>{tool.source}</p>
            <label className="grid gap-1">
              Access
              <select className="h-8 rounded-md border px-2" value={tool.mode} onChange={(event) => setTools((rows) => rows.map((row) => row.id === tool.id ? { ...row, mode: event.target.value } : row))}>
                <option value="auto">Allowed</option>
                <option value="ask">Ask first</option>
                <option value="off">Paused</option>
              </select>
            </label>
            <Button size="sm" variant="secondary" onClick={() => setTools((rows) => rows.filter((row) => row.id !== tool.id))}>Disconnect</Button>
          </div>
        ) : call ? (
          <div className="space-y-2 text-sm">
            <h2 className="font-semibold">{call.tool}</h2>
            <p>{call.status} · {call.ms}ms</p>
            <pre className="rounded-lg bg-slate-50 p-2 text-xs">{call.input}</pre>
            <pre className="rounded-lg bg-slate-50 p-2 text-xs">{call.output || 'Waiting'}</pre>
            {call.status === 'waiting' ? (
              <div className="flex gap-2">
                <Button size="sm" onClick={() => setCalls((rows) => rows.map((row) => row.id === call.id ? { ...row, status: 'done', output: 'Sent' } : row))}>Approve</Button>
                <Button size="sm" variant="secondary" onClick={() => setCalls((rows) => rows.map((row) => row.id === call.id ? { ...row, status: 'rejected' } : row))}>Reject</Button>
              </div>
            ) : null}
          </div>
        ) : <p className="text-sm text-slate-500">Open a tool or a call.</p>
      }
    >
      <p className="mb-3 text-sm text-slate-500">Ops agent · {paused ? 'Paused' : 'Calling write_doc'}</p>
      <AgentOrgChart title="Tools" nodes={[{ id: 'writer', name: 'Writer' }, ...tools.map((item) => ({ id: item.id, name: item.name, mode: item.mode }))]} />
      <div className="mt-3 flex flex-wrap gap-2">
        {tools.map((item) => <Button key={item.id} size="sm" variant="secondary" onClick={() => setOpen({ kind: 'tool', id: item.id })}>{item.name}</Button>)}
      </div>
      <table className="mt-4 w-full text-left text-sm">
        <caption className="sr-only">Calls</caption>
        <thead><tr><th>Tool</th><th>Status</th><th>Time</th></tr></thead>
        <tbody>
          {calls.map((item) => (
            <tr key={item.id} className="border-t">
              <td className="py-2"><button type="button" className="underline" onClick={() => setOpen({ kind: 'call', id: item.id })}>{item.tool}</button></td>
              <td>{item.status}</td>
              <td>{item.ms}ms</td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="mt-4"><ToolCallCard name="search_web" status="success" summary="3 pages" defaultOpen /></div>
    </Guard>
  );
}

export function AgentUsageScreen(base: ScreenBaseProps) {
  const days = [1.2, 1.8, 1.1, 2.4, 2.0, 3.1, 2.6, 2.2, 2.8];
  const spent = days.reduce((sum, value) => sum + value, 0);
  const [view, setView] = useState<'projects' | 'models'>('projects');
  const [day, setDay] = useState(days.length - 1);
  const [open, setOpen] = useState('Board prep');
  const rows = view === 'projects'
    ? [{ name: 'Board prep', amount: 12.4, last: '+8%' }, { name: 'Support', amount: 7.1, last: '-3%' }]
    : [{ name: 'Opus', amount: 11.2, last: '+4%' }, { name: 'Sonnet', amount: 8.3, last: '+1%' }];
  return (
    <Guard title="Usage" emptyTitle="No usage yet" {...base} work={<div className="text-sm"><h2 className="font-semibold">{open}</h2><p className="mt-2">{rows.find((row) => row.name === open)?.amount ?? 12.4} this month</p></div>}>
      <p className="text-2xl font-semibold">Spent in November · ${spent.toFixed(2)}</p>
      <p className="mt-1 text-sm">At this pace the month lands near $36, under the $40 budget.</p>
      <div
        className="mt-4 flex h-28 items-end gap-1"
        tabIndex={0}
        aria-label={`Spend so far $${spent.toFixed(2)} of $40`}
        onKeyDown={(event) => {
          if (event.key === 'ArrowRight') setDay((value) => Math.min(days.length - 1, value + 1));
          if (event.key === 'ArrowLeft') setDay((value) => Math.max(0, value - 1));
          if (event.key === 'Home') setDay(0);
          if (event.key === 'End') setDay(days.length - 1);
        }}
      >
        {days.map((value, index) => (
          <button key={index} type="button" className={cn('flex-1 rounded-t bg-blue-200', index === day && 'bg-blue-500')} style={{ height: `${value * 28}%` }} aria-label={`Day ${index + 1}, $${value.toFixed(2)}`} onClick={() => setDay(index)} />
        ))}
      </div>
      <p className="mt-2 text-xs text-slate-500">Day {day + 1} · ${days[day].toFixed(2)} · sum ${days.slice(0, day + 1).reduce((sum, value) => sum + value, 0).toFixed(2)}</p>
      <div className="mt-4 flex gap-2">
        <Button size="sm" variant={view === 'projects' ? 'primary' : 'secondary'} onClick={() => setView('projects')}>Projects</Button>
        <Button size="sm" variant={view === 'models' ? 'primary' : 'secondary'} onClick={() => setView('models')}>Models</Button>
      </div>
      <ul className="mt-3 space-y-2">
        {rows.map((row) => (
          <li key={row.name}>
            <button type="button" className="flex w-full items-center justify-between rounded-xl border px-3 py-2 text-left text-sm" onClick={() => setOpen(row.name)}>
              <span>{row.name}</span>
              <span>${row.amount.toFixed(2)} · {row.last}</span>
            </button>
          </li>
        ))}
      </ul>
      <p className="mt-3 text-sm">Worth a look · Tuesday jumped after the pricing rerun. <button type="button" className="underline" onClick={() => base.onNavigate?.('Runs')}>Open</button></p>
      <div className="mt-4"><TrendChart label="Spend by day" series={days.map((value) => ({ value }))} /></div>
    </Guard>
  );
}

export function AgentWorkloadScreen(base: ScreenBaseProps) {
  const hours = [1, 2, 4, 3, 5, 2, 1, 3, 4, 2, 1, 2];
  const [agent, setAgent] = useState(agents[0].id);
  const [cell, setCell] = useState({ row: 0, col: 4 });
  const current = agents.find((item) => item.id === agent) ?? agents[0];
  return (
    <Guard
      title="Workload"
      emptyTitle="No agents running"
      {...base}
      work={<div className="text-sm"><h2 className="font-semibold">{current.name}</h2><p className="mt-2">Load now {hours[cell.col]}/5 · longest wait 4 min · {current.runs} runs today</p></div>}
    >
      <div className="mb-4 grid gap-3 md:grid-cols-3">
        <StatCard label="Busiest hour" value="14:00" />
        <StatCard label="Longest wait" value="4 min" />
        <StatCard label="At the limit" value="1 agent" />
      </div>
      <div
        className="mb-4 grid gap-2"
        tabIndex={0}
        aria-label="Workload map"
        onKeyDown={(event) => {
          if (event.key === 'ArrowRight') setCell((value) => ({ ...value, col: Math.min(hours.length - 1, value.col + 1) }));
          if (event.key === 'ArrowLeft') setCell((value) => ({ ...value, col: Math.max(0, value.col - 1) }));
          if (event.key === 'ArrowDown') setCell((value) => ({ ...value, row: Math.min(agents.length - 1, value.row + 1) }));
          if (event.key === 'ArrowUp') setCell((value) => ({ ...value, row: Math.max(0, value.row - 1) }));
        }}
      >
        {agents.map((item, row) => (
          <div key={item.id} className="grid grid-cols-[8rem_1fr] items-center gap-2 text-sm">
            <button type="button" className="text-left" onClick={() => setAgent(item.id)}>{item.name}</button>
            <span className="flex h-6 gap-0.5">
              {hours.map((value, col) => (
                <button
                  key={col}
                  type="button"
                  className={cn('flex-1 rounded-sm bg-blue-500', cell.row === row && cell.col === col && 'ring-2 ring-accent')}
                  style={{ opacity: value / 5 }}
                  aria-label={`${item.name}, hour ${col}, load ${value} of 5`}
                  onClick={() => { setAgent(item.id); setCell({ row, col }); }}
                />
              ))}
            </span>
          </div>
        ))}
      </div>
      <p className="mb-3 text-sm">{agents[cell.row]?.name} · hour {cell.col} · load {hours[cell.col]} of 5</p>
      <AgentLanes agents={laneAgents} tasks={laneTasks} now={1_700_000_094_000} />
    </Guard>
  );
}
