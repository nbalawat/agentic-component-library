import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { AgentLanes } from '../components/agents/agent-lanes';
import { AgentOrgChart } from '../components/library/agent-org-chart';
import { ScheduledRuns } from '../components/library/scheduled-runs';
import { StatCard } from '../components/library/stat-card';
import { ToolCallCard } from '../components/library/tool-call-card';
import { TrendChart } from '../components/library/trend-chart';
import { Avatar } from '../ui/avatar';
import { Badge, statusTone } from '../ui/badge';
import { Button } from '../ui/button';
import { Switch } from '../ui/switch';
import { cn } from '../lib/cn';
import { formatCost, statusLabel } from '../lib/format';
import { usePrefersReducedMotion } from '../lib/motion';
import { ScreenEmpty, ScreenFrame, ScreenLoading } from './frame';
import { activityItems, agents, laneAgents, laneTasks } from './fixtures';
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
  panelWidth,
  sidebarWidth,
}: ScreenBaseProps & { title: string; emptyTitle: string; work?: ReactNode; actions?: ReactNode; defaultWorkOpen?: boolean; nav?: string[]; active?: string; workTitle?: string; panelWidth?: { min?: number; max?: number; default?: number }; sidebarWidth?: { min?: number; max?: number; default?: number }; children: ReactNode }) {
  if (loading) return <ScreenFrame title={title} workspace={workspace} user={user} onNavigate={onNavigate} className={className} nav={nav} active={active}><ScreenLoading /></ScreenFrame>;
  if (empty) return <ScreenFrame title={title} workspace={workspace} user={user} onNavigate={onNavigate} className={className} nav={nav} active={active}><ScreenEmpty title={emptyTitle} /></ScreenFrame>;
  return <ScreenFrame title={title} workspace={workspace} user={user} onNavigate={onNavigate} className={className} nav={nav} active={active} work={work} workTitle={workTitle} actions={actions} defaultWorkOpen={defaultWorkOpen} panelWidth={panelWidth} sidebarWidth={sidebarWidth}>{children}</ScreenFrame>;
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

const DECISION_NAV = ['Home', 'Decisions 5', 'Tasks', 'Memory', 'Workspace', 'Settings'];
const DECISION_EMAIL = `Hi Dana,

You're right to be annoyed. Exports were down from 9:10 to 11:25 on Tuesday, and your month-end report was due in the middle of it. That's on us. I've added a full month of credit to your account. It comes off your January invoice on its own, there's nothing you need to do.

The cause was a full queue on our side. We now get an alert long before it fills up, and exports retry by themselves. If the report is still giving you trouble, send it to me and I'll run it for you today.

Best,
Alex`;
type DecisionItem = {
  id: string;
  question: string;
  context: string;
  agent: string;
  age: string;
  kind: 'email' | 'code' | 'images' | 'document' | 'custom';
  primary: string;
  secondary: string;
  donePrimary: string;
  doneSecondary: string;
  email?: { to: string; subject: string; body: string; reply?: string };
  code?: { path: string; diff: string };
  images?: { id: string; label: string; note: string }[];
  document?: { title: string; text: string; change: string };
  custom?: string;
};
const DECISION_ITEMS: DecisionItem[] = [
  { id: 'dana', question: 'Send this reply to Dana about the outage?', context: "She asked for a refund. One month of credit is inside the policy, a refund isn't, so I'd like you to read it first.", agent: 'Support agent', age: '4m', kind: 'email', primary: 'Send email', secondary: "Don't send", donePrimary: 'Email sent', doneSecondary: 'Not sent', email: { to: 'Dana Whitfield · dana@northwind.co', subject: 'Re: Two hours without exports', body: DECISION_EMAIL, reply: 'Exports were dead for two hours on the one morning I needed them. I had to explain to our board why the numbers were missing. I\'d like a refund for this month.' } },
  { id: 'charge', question: 'Merge the fix for the double charge at checkout?', context: 'The same card was billed twice.', agent: 'Code agent', age: '18m', kind: 'code', primary: 'Merge', secondary: 'Hold', donePrimary: 'Merged', doneSecondary: 'Held', code: { path: 'checkout.ts', diff: '- charge(card, total)\n+ if (!alreadyCharged(card, order)) charge(card, total)' } },
  { id: 'hero', question: 'Which hero goes live on the home page?', context: 'Two crops of the same shot.', agent: 'Design agent', age: '46m', kind: 'images', primary: 'Ship hero', secondary: 'Keep current', donePrimary: 'Hero shipped', doneSecondary: 'Kept current', images: [{ id: 'wide', label: 'Wide desk', note: 'Recommended' }, { id: 'close', label: 'Close crop', note: 'Tighter type' }] },
  { id: 'contract', question: "Accept Northwind's changes to the contract?", context: 'Legal marked the notice period.', agent: 'Legal agent', age: '2h', kind: 'document', primary: 'Accept changes', secondary: 'Ask for changes', donePrimary: 'Changes accepted', doneSecondary: 'Changes asked', document: { title: 'Northwind MSA', text: 'Either party may end this agreement with', change: '30 days’ notice' } },
  { id: 'budget', question: 'Raise the search budget to $6,000 for December?', context: 'December campaigns are already booked.', agent: 'Ads agent', age: '5h', kind: 'custom', primary: 'Raise budget', secondary: 'Keep $4,000', donePrimary: 'Budget raised', doneSecondary: 'Budget kept', custom: 'December search spend is tracking $5,840 against a $4,000 cap.' },
];

export function AgentDecisionsScreen({
  items = DECISION_ITEMS,
  defaultSelected = 'dana',
  onDecide,
  onUndo,
  loading,
  empty,
  ...base
}: ScreenBaseProps & {
  items?: DecisionItem[];
  defaultSelected?: string;
  onDecide?: (item: DecisionItem, answer: { verdict: 'primary' | 'secondary' | 'changes'; note?: string; image?: string }) => void;
  onUndo?: (item: DecisionItem) => void;
}) {
  const [selected, setSelected] = useState(defaultSelected);
  const [query, setQuery] = useState('');
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [note, setNote] = useState('');
  const [picked, setPicked] = useState('wide');
  const [kept, setKept] = useState(true);
  const [live, setLive] = useState('');
  const [last, setLast] = useState<string | null>(null);
  const headingRef = useRef<HTMLHeadingElement | null>(null);
  const visible = items.filter((item) => item.question.toLowerCase().includes(query.toLowerCase()) || item.agent.toLowerCase().includes(query.toLowerCase()));
  const waiting = visible.filter((item) => !answers[item.id]);
  const decided = visible.filter((item) => answers[item.id]);
  const current = items.find((item) => item.id === selected) ?? waiting[0] ?? items[0];
  const left = items.filter((item) => !answers[item.id]).length;
  const decide = (verdict: 'primary' | 'secondary' | 'changes') => {
    if (!current || answers[current.id]) return;
    const label = verdict === 'primary' ? current.donePrimary : verdict === 'changes' ? 'Changes asked' : current.doneSecondary;
    setAnswers((value) => ({ ...value, [current.id]: label }));
    setLast(current.id);
    onDecide?.(current, { verdict, note: note.trim() || undefined, image: current.kind === 'images' ? picked : undefined });
    const next = items.find((item) => item.id !== current.id && !answers[item.id]);
    setLive(`${label}. ${Math.max(0, left - 1)} left.`);
    setNote('');
    if (next) setSelected(next.id);
    window.setTimeout(() => headingRef.current?.focus(), 0);
  };
  const undo = () => {
    if (!last) return;
    const item = items.find((row) => row.id === last);
    setAnswers((value) => {
      const next = { ...value };
      delete next[last];
      return next;
    });
    setSelected(last);
    setLive(`Taken back: ${item?.question ?? last}`);
    if (item) onUndo?.(item);
    setLast(null);
    window.setTimeout(() => headingRef.current?.focus(), 0);
  };
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const typing = target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA');
      if (event.key === '/' && !typing) {
        event.preventDefault();
        document.getElementById('decision-search')?.focus();
      }
      if (typing) {
        if (event.key === 'Escape') (target as HTMLElement).blur();
        return;
      }
      const order = waiting.length ? waiting : visible;
      const index = Math.max(0, order.findIndex((item) => item.id === current?.id));
      if (event.key === 'j' || event.key === 'ArrowDown') setSelected(order[Math.min(order.length - 1, index + 1)]?.id ?? selected);
      if (event.key === 'k' || event.key === 'ArrowUp') setSelected(order[Math.max(0, index - 1)]?.id ?? selected);
      if (event.key === 'Home') setSelected(order[0]?.id ?? selected);
      if (event.key === 'End') setSelected(order[order.length - 1]?.id ?? selected);
      if (event.key === 'a') decide('primary');
      if (event.key === 'd') decide(note.trim() ? 'changes' : 'secondary');
      if (event.key === 'r') document.getElementById('decision-note')?.focus();
      if (event.key === 'z') undo();
      if (current?.kind === 'images' && /^[1-9]$/.test(event.key)) setPicked(current.images?.[Number(event.key) - 1]?.id ?? picked);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });
  if (loading) {
    return (
      <ScreenFrame title="Decisions" workspace={base.workspace} user={base.user} onNavigate={base.onNavigate} className={base.className} nav={DECISION_NAV} active="Decisions 5">
        <div role="status" aria-busy="true" aria-label="Loading decisions" className="grid gap-4 lg:grid-cols-[320px_1fr]">
          <div className="space-y-2">{[0, 1, 2, 3, 4].map((item) => <div key={item} className="h-14 rounded-xl bg-slate-100" />)}</div>
          <div className="h-64 rounded-2xl bg-slate-100" />
        </div>
      </ScreenFrame>
    );
  }
  if (empty) {
    return (
      <ScreenFrame title="Decisions" workspace={base.workspace} user={base.user} onNavigate={base.onNavigate} className={base.className} nav={DECISION_NAV} active="Decisions 5">
        <ScreenEmpty title="Nothing asked yet" description="Finished work from your agents will land here for a decision." />
      </ScreenFrame>
    );
  }
  return (
    <Guard title="Decisions" emptyTitle="Nothing to decide" {...base} nav={DECISION_NAV} active="Decisions 5">
      <div className="mb-3 flex items-center gap-2">
        <h2 className="text-sm font-semibold">Decisions</h2>
        <input id="decision-search" aria-label="Filter" placeholder="Filter" className="h-9 flex-1 rounded-md border px-3 text-sm" value={query} onChange={(event) => setQuery(event.target.value)} />
      </div>
      <p className="sr-only" aria-live="polite">{live}</p>
      <div className="grid min-h-[32rem] gap-4 lg:grid-cols-[320px_minmax(0,900px)]">
        <nav aria-label="Decisions" className="max-h-[70vh] overflow-auto">
          <ul className="space-y-1">
            {waiting.map((item) => (
              <li key={item.id}>
                <button type="button" aria-current={item.id === current?.id ? 'true' : undefined} className={cn('w-full rounded-lg px-2 py-2 text-left text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent', item.id === current?.id && 'bg-blue-50')} onClick={() => setSelected(item.id)}>
                  {item.question}
                  <span className="mt-1 block text-xs text-slate-500">{item.agent} · {item.age}</span>
                </button>
              </li>
            ))}
          </ul>
          {decided.length ? (
            <div className="mt-3">
              <p className="px-2 text-xs font-medium text-slate-500">Decided</p>
              <ul className="mt-1 space-y-1">
                {decided.map((item) => (
                  <li key={item.id}>
                    <button type="button" className="w-full rounded-lg px-2 py-2 text-left text-sm" onClick={() => setSelected(item.id)}>
                      {item.question}
                      <span className="mt-1 block text-xs text-slate-500">{answers[item.id]}</span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </nav>
        {current ? (
          <section className="rounded-2xl border bg-white p-4" aria-labelledby="decision-question" role="region">
            <p className="text-xs text-slate-500">{current.agent} waiting {current.age} · {Math.max(1, waiting.findIndex((item) => item.id === current.id) + 1)} / {items.length}</p>
            <h2 id="decision-question" ref={headingRef} tabIndex={-1} className="mt-1 font-semibold outline-none">{current.question}</h2>
            <p className="mt-2 text-sm text-slate-500">{current.context}</p>
            {current.email ? (
              <div className="mt-3 space-y-3 text-sm">
                <div className="rounded-xl bg-slate-50 p-3">
                  <p>To {current.email.to}</p>
                  <p className="font-medium">Subject {current.email.subject}</p>
                  <p className="mt-2 whitespace-pre-wrap">{current.email.body}</p>
                </div>
                {current.email.reply ? <div className="rounded-xl border p-3"><p className="text-xs text-slate-500">Dana Whitfield · Today, 9:42</p><p className="mt-1">{current.email.reply}</p></div> : null}
              </div>
            ) : null}
            {current.code ? <pre className="mt-3 whitespace-pre-wrap rounded-xl bg-slate-50 p-3 text-sm" dir="ltr">{current.code.path}{'\n'}{current.code.diff}</pre> : null}
            {current.images ? (
              <div role="radiogroup" aria-label="Hero images" className="mt-3 grid gap-2 sm:grid-cols-2">
                {current.images.map((image) => (
                  <button key={image.id} type="button" role="radio" aria-checked={picked === image.id} className={cn('rounded-xl border p-3 text-left text-sm', picked === image.id && 'border-blue-300 bg-blue-50')} onClick={() => setPicked(image.id)}>
                    {image.label}
                    <span className="mt-1 block text-xs text-slate-500">{image.note}</span>
                  </button>
                ))}
              </div>
            ) : null}
            {current.document ? (
              <div className="mt-3 rounded-xl border p-3 text-sm">
                <p className="font-medium">{current.document.title}</p>
                <p className="mt-2">{current.document.text}{' '}
                  <button type="button" aria-pressed={kept} onClick={() => setKept((value) => !value)}>
                    {kept ? <ins>{current.document.change}</ins> : <del>{current.document.change}</del>}
                  </button>
                </p>
              </div>
            ) : null}
            {current.custom ? <p className="mt-3 rounded-xl bg-slate-50 p-3 text-sm">{current.custom}</p> : null}
            <label className="mt-3 grid gap-1 text-sm">
              Your own words
              <textarea
                id="decision-note"
                className="max-h-40 min-h-16 rounded-md border p-2"
                value={note}
                onChange={(event) => setNote(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === 'Enter' && !event.shiftKey) {
                    event.preventDefault();
                    decide('changes');
                  }
                }}
              />
            </label>
            {answers[current.id] ? (
              <div className="mt-3 flex items-center gap-2">
                <p className="text-sm">{answers[current.id]}</p>
                <Button size="sm" variant="secondary" aria-keyshortcuts="Z" title="Undo Z" onClick={undo}>Undo</Button>
              </div>
            ) : (
              <div className="mt-3 flex flex-wrap gap-2">
                <Button className="min-w-[8.5rem]" aria-keyshortcuts="A" title={`${current.primary} A`} onClick={() => decide('primary')}>{current.primary}</Button>
                <Button className="min-w-[8.5rem]" variant="secondary" aria-keyshortcuts="D" title={`${note.trim() ? 'Ask for changes' : current.secondary} D`} onClick={() => decide(note.trim() ? 'changes' : 'secondary')}>{note.trim() ? 'Ask for changes' : current.secondary}</Button>
              </div>
            )}
          </section>
        ) : <p className="text-sm text-slate-500">No decisions match that search.</p>}
        {left === 0 ? <p className="text-sm" tabIndex={-1}>Nothing left to decide.</p> : null}
      </div>
    </Guard>
  );
}

const EXEC_NAV = ['Overview', 'Agents', 'Executions', 'Workflows', 'Tools'];
const EXEC_AGENTS = [
  { id: 'support', name: 'Support agent', color: '#2563eb', model: 'Claude Sonnet' },
  { id: 'research', name: 'Research agent', color: '#7c3aed', model: 'Claude Sonnet' },
  { id: 'billing', name: 'Billing agent', color: '#0f766e', model: 'Claude Sonnet' },
  { id: 'ops', name: 'Ops agent', color: '#b45309', model: 'Claude Sonnet' },
  { id: 'writer', name: 'Writer', color: '#be123c', model: 'Claude Sonnet' },
];
type ExecRun = {
  id: string;
  title: string;
  agent: string;
  trigger: string;
  start: number;
  end: number;
  status: 'done' | 'running' | 'waiting' | 'failed' | 'queued' | 'blocked' | 'canceled';
  progress: number;
  dependsOn?: string[];
  cost: number;
  tokens: string;
  steps: { name: string; status: string }[];
  error?: string;
  ask?: string;
  blockedBy?: string;
  started: string;
};
const EXEC_SPAN_START = Date.parse('2026-12-30T13:09:10Z');
const EXEC_SPAN_END = Date.parse('2026-12-30T13:10:00Z');
const EXEC_RUNS: ExecRun[] = [
  { id: 'digest', title: 'Weekly support digest', agent: 'support', trigger: 'Schedule', start: EXEC_SPAN_START, end: EXEC_SPAN_START + 42000, status: 'running', progress: 0.81, cost: 0.29, tokens: '4.2k', steps: [{ name: 'Collect tickets', status: 'done' }, { name: 'Write digest', status: 'running' }], started: '13:09:10' },
  { id: 'ticket', title: 'Ticket #4821 · Refund request', agent: 'billing', trigger: 'Handoff', start: EXEC_SPAN_START + 8000, end: EXEC_SPAN_START + 36000, status: 'waiting', progress: 0.4, dependsOn: ['digest'], cost: 0.18, tokens: '1.1k', steps: [{ name: 'Read ticket', status: 'done' }, { name: 'Wait for approval', status: 'waiting' }], ask: 'Approve the refund for order #1043?', started: '13:09:18' },
  { id: 'lookup', title: 'Look up order #1043', agent: 'research', trigger: 'Handoff', start: EXEC_SPAN_START + 34000, end: EXEC_SPAN_START + 50000, status: 'running', progress: 0.07, dependsOn: ['ticket'], cost: 0.01, tokens: '1.8k', steps: [{ name: 'Plan search', status: 'running' }, { name: 'Call tools', status: 'queued' }, { name: 'Summarize', status: 'queued' }], started: '13:09:44' },
  { id: 'review', title: 'Review digest', agent: 'writer', trigger: 'Handoff', start: EXEC_SPAN_START + 46000, end: EXEC_SPAN_START + 50000, status: 'blocked', progress: 0, dependsOn: ['lookup'], cost: 0, tokens: '0', steps: [{ name: 'Read digest', status: 'queued' }], blockedBy: 'Look up order #1043', started: '13:09:56' },
  { id: 'retry', title: 'Retry failed webhooks', agent: 'ops', trigger: 'Retry', start: EXEC_SPAN_START + 12000, end: EXEC_SPAN_START + 28000, status: 'failed', progress: 0.3, cost: 0.11, tokens: '0.6k', steps: [{ name: 'Post webhook', status: 'failed' }], error: '401 from the billing host', started: '13:09:22' },
];

export function AgentExecutionsScreen({
  title = 'Support Ops',
  agents = EXEC_AGENTS,
  runs: runsProp,
  now = EXEC_SPAN_START + 49000,
  defaultOpen = 'lookup',
  onApprove,
  onReject,
  onRetry,
  onRunNow,
  loading,
  empty,
  ...base
}: ScreenBaseProps & {
  title?: string;
  agents?: typeof EXEC_AGENTS;
  runs?: ExecRun[];
  now?: number;
  defaultOpen?: string | null;
  onApprove?: (run: ExecRun) => void;
  onReject?: (run: ExecRun) => void;
  onRetry?: (run: ExecRun) => void;
  onRunNow?: () => void;
}) {
  const reduced = usePrefersReducedMotion();
  const [runs, setRuns] = useState(runsProp ?? EXEC_RUNS);
  const [open, setOpen] = useState<string | null>(defaultOpen);
  const [focusId, setFocusId] = useState(defaultOpen ?? (runsProp ?? EXEC_RUNS)[0]?.id ?? '');
  const [liveOn, setLiveOn] = useState(true);
  const [clock, setClock] = useState(now);
  const [live, setLive] = useState('');
  const rowRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const current = runs.find((run) => run.id === open) ?? null;
  const focused = runs.find((run) => run.id === focusId) ?? runs[0];
  const agentOf = (id: string) => agents.find((agent) => agent.id === id);
  const span = Math.max(1, EXEC_SPAN_END - EXEC_SPAN_START);
  const place = (run: ExecRun) => {
    const left = Math.min(100, Math.max(0, ((run.start - EXEC_SPAN_START) / span) * 100));
    const right = Math.min(100, Math.max(left + 4, ((Math.max(run.end, clock) - EXEC_SPAN_START) / span) * 100));
    return { left, width: Math.max(4, right - left) };
  };
  useEffect(() => {
    if (!liveOn || reduced) return;
    const timer = window.setInterval(() => setClock((value) => value + 1000), 1000);
    return () => window.clearInterval(timer);
  }, [liveOn, reduced]);
  const setStatus = (id: string, status: ExecRun['status'], progress?: number) => {
    setRuns((rows) => rows.map((row) => (row.id === id ? { ...row, status, progress: progress ?? row.progress } : row)));
  };
  const approve = (run: ExecRun) => {
    setStatus(run.id, 'running', 0.55);
    setRuns((rows) => rows.map((row) => (row.dependsOn?.includes(run.id) && row.status === 'blocked' ? { ...row, status: 'queued' } : row)));
    setLive(`Approved ${run.title}. The runs behind it started.`);
    onApprove?.(run);
  };
  const reject = (run: ExecRun) => {
    setStatus(run.id, 'canceled');
    onReject?.(run);
  };
  const retry = (run: ExecRun) => {
    setStatus(run.id, 'running', 0.2);
    setLive(`Retrying ${run.title}.`);
    onRetry?.(run);
  };
  const runNow = () => {
    const next: ExecRun = { id: `run-${runs.length + 1}`, title: 'Run now', agent: 'ops', trigger: 'You', start: clock, end: clock + 8000, status: 'running', progress: 0.1, cost: 0.02, tokens: '0.2k', steps: [{ name: 'Start', status: 'running' }], started: '13:09:59' };
    setRuns((rows) => [...rows, next]);
    setFocusId(next.id);
    setOpen(next.id);
    onRunNow?.();
  };
  if (loading) {
    return (
      <ScreenFrame title={title} workspace={base.workspace} user={base.user} onNavigate={base.onNavigate} className={base.className} nav={EXEC_NAV} active="Executions">
        <div role="status" aria-busy="true" aria-label="Loading executions" className="space-y-2">
          {[0, 1, 2, 3].map((item) => <div key={item} className="h-10 rounded-xl bg-slate-100" />)}
          <div className="h-40 rounded-2xl bg-slate-100" />
        </div>
      </ScreenFrame>
    );
  }
  if (empty) {
    return (
      <ScreenFrame title={title} workspace={base.workspace} user={base.user} onNavigate={base.onNavigate} className={base.className} nav={EXEC_NAV} active="Executions">
        <ScreenEmpty title="Nothing has run yet" description="Runs from this team will land on the shared timeline." />
      </ScreenFrame>
    );
  }
  return (
    <Guard
      title={title}
      emptyTitle="No runs yet"
      {...base}
      nav={EXEC_NAV}
      active="Executions"
      defaultWorkOpen={Boolean(open)}
      workTitle={current?.title}
      actions={
        <>
          <Button size="sm" variant="secondary" aria-pressed={liveOn} onClick={() => setLiveOn((value) => !value)}>{liveOn ? 'Live' : 'Paused'}</Button>
          <Button size="sm" onClick={runNow}>Run now</Button>
        </>
      }
      work={
        current ? (
          <div className="space-y-2 text-sm">
            <h2 className="font-semibold">{current.title}</h2>
            <p>{agentOf(current.agent)?.name ?? 'Removed agent'} · {agentOf(current.agent)?.model ?? 'No model'}</p>
            <p>{statusLabel(current.status)} · Started {current.started} · Took {Math.max(1, Math.round((clock - current.start) / 1000))}s so far</p>
            <p>Trigger {current.trigger} · Cost {formatCost(current.cost)} · {current.tokens} tokens · Steps {current.steps.filter((step) => step.status === 'done').length}/{current.steps.length}</p>
            {current.ask ? <p>{current.ask}</p> : null}
            {current.error ? <p>{current.error}</p> : null}
            <ol className="list-decimal pl-4">{current.steps.map((step) => <li key={step.name}>{step.name} · {step.status}</li>)}</ol>
            {current.dependsOn?.length ? <p>Handoffs {current.dependsOn.map((id) => runs.find((run) => run.id === id)?.title ?? id).join(', ')}</p> : null}
            {current.status === 'waiting' ? (
              <div className="flex gap-2">
                <Button size="sm" onClick={() => approve(current)}>Approve</Button>
                <Button size="sm" variant="secondary" onClick={() => reject(current)}>Reject</Button>
              </div>
            ) : null}
            {current.status === 'failed' ? <Button size="sm" onClick={() => retry(current)}>Retry</Button> : null}
          </div>
        ) : <p className="text-sm text-slate-500">Open a run to approve, retry, or follow it.</p>
      }
    >
      <p className="sr-only" aria-live="polite">{live}{runs.some((run) => run.status === 'waiting') ? ' A run is waiting on you.' : ''}</p>
      <div className="mb-2 flex justify-between text-xs text-slate-500" aria-hidden="true">
        {['13:09:10', '13:09:20', '13:09:30', '13:09:40', '13:09:50', '13:10:00'].map((mark) => <span key={mark}>{mark}</span>)}
      </div>
      <ol
        className="relative space-y-2"
        tabIndex={0}
        aria-label="Runs"
        onKeyDown={(event) => {
          const at = runs.findIndex((run) => run.id === focusId);
          if (event.key === 'ArrowDown') {
            event.preventDefault();
            const next = runs[Math.min(runs.length - 1, at + 1)];
            if (next) setFocusId(next.id);
          }
          if (event.key === 'ArrowUp') {
            event.preventDefault();
            const next = runs[Math.max(0, at - 1)];
            if (next) setFocusId(next.id);
          }
          if (event.key === 'Home') {
            event.preventDefault();
            setFocusId(runs[0].id);
          }
          if (event.key === 'End') {
            event.preventDefault();
            setFocusId(runs[runs.length - 1].id);
          }
          if (event.key === 'Enter' && focused) {
            event.preventDefault();
            if (open === focused.id) {
              setOpen(null);
              rowRefs.current[focused.id]?.focus();
            } else setOpen(focused.id);
          }
        }}
      >
        <span className="pointer-events-none absolute inset-y-0 w-px bg-blue-400" style={{ left: `${Math.min(100, Math.max(0, ((clock - EXEC_SPAN_START) / span) * 100))}%` }} aria-hidden="true" />
        {runs.map((run) => {
          const agent = agentOf(run.agent);
          const bar = place(run);
          const name = `${run.title}, ${agent?.name ?? 'Removed agent'}, ${statusLabel(run.status)}, ${Math.round(run.progress * 100)}%, started ${run.started}${run.blockedBy ? `, blocked by ${run.blockedBy}` : ''}${run.ask ? `, ${run.ask}` : ''}`;
          return (
            <li key={run.id}>
              <button
                type="button"
                ref={(node) => { rowRefs.current[run.id] = node; }}
                aria-label={name}
                aria-current={run.id === focusId ? 'true' : undefined}
                className={cn('grid w-full grid-cols-[minmax(8rem,14rem)_1fr] items-center gap-3 rounded-xl border bg-white px-3 py-2 text-left text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent', run.id === focusId && 'bg-blue-50')}
                onClick={() => { setFocusId(run.id); setOpen(run.id); }}
              >
                <span>
                  <span className="block font-medium">{run.title}</span>
                  <span className="mt-0.5 flex items-center gap-1 text-xs text-slate-500">
                    <span className={cn('inline-block h-2 w-2 rounded-full', liveOn && run.status === 'running' && !reduced && 'animate-pulse')} style={{ background: agent?.color ?? '#94a3b8' }} aria-hidden="true" />
                    {agent?.name ?? 'Removed agent'} · {statusLabel(run.status)} · {Math.round(run.progress * 100)}%
                  </span>
                </span>
                <span className="relative h-3 rounded-full bg-slate-100" aria-hidden="true">
                  <span
                    className={cn('absolute h-3 rounded-full', run.status === 'failed' ? 'bg-red-400' : run.status === 'waiting' ? 'bg-amber-400' : run.status === 'blocked' ? 'bg-slate-400' : 'bg-blue-400', liveOn && run.status === 'running' && !reduced && 'animate-pulse')}
                    style={{ left: `${bar.left}%`, width: `${bar.width}%`, background: run.status === 'running' ? agent?.color : undefined }}
                  />
                </span>
              </button>
            </li>
          );
        })}
      </ol>
    </Guard>
  );
}

const GUARD_NAV = ['Overview', 'Agents', 'Executions', 'Guardrails', 'Tools'];
type GuardRule = { id: string; name: string; description: string; when: string; action: 'block' | 'ask' | 'redact' | 'warn' | 'monitor'; agents: string[]; on: boolean; mode: 'enforce' | 'monitor'; base: number };
type GuardHit = { id: string; rule: string; agent: string; time: string; text: string; part: string; outcome: 'waiting' | 'approved' | 'rejected' | 'logged' };
const GUARD_RULES: GuardRule[] = [
  { id: 'cards', name: 'Card numbers & IBANs', description: 'Redacted before any reply goes out', when: 'card or IBAN in a reply', action: 'redact', agents: ['Support agent'], on: true, mode: 'enforce', base: 37 },
  { id: 'inject', name: 'Prompt injection', description: 'Instructions hidden in tickets or web pages are ignored', when: 'hidden instruction in a ticket', action: 'block', agents: ['Support agent', 'Research agent'], on: true, mode: 'enforce', base: 18 },
  { id: 'refund', name: 'Refund limit', description: 'Refunds over $200 wait for your approval', when: 'refund.amount > $200', action: 'ask', agents: ['Billing agent'], on: true, mode: 'enforce', base: 8 },
  { id: 'delivery', name: 'Delivery promises', description: 'No fixed delivery dates in replies', when: 'a fixed delivery date', action: 'warn', agents: ['Support agent'], on: true, mode: 'enforce', base: 24 },
  { id: 'research', name: 'Read-only research', description: 'Research may look things up, never change them', when: 'a write from research', action: 'block', agents: ['Research agent'], on: true, mode: 'enforce', base: 5 },
  { id: 'spend', name: 'Spend cap', description: 'A run stops once it has cost $2', when: 'run.cost > $2', action: 'block', agents: ['Ops agent'], on: true, mode: 'enforce', base: 3 },
  { id: 'competitor', name: 'Competitor mentions', description: 'Logged while we decide what to do', when: 'a competitor name', action: 'monitor', agents: ['Writer'], on: true, mode: 'monitor', base: 7 },
];
const GUARD_HITS: GuardHit[] = [
  { id: 'h1', rule: 'refund', agent: 'Billing agent', time: 'now', text: 'Refund $240 for order #1043 – arrived damaged', part: '$240', outcome: 'waiting' },
  { id: 'h2', rule: 'refund', agent: 'Billing agent', time: '10s ago', text: 'Refund $310 for order #1051 – never delivered', part: '$310', outcome: 'approved' },
  { id: 'h3', rule: 'refund', agent: 'Billing agent', time: '13s ago', text: 'Refund $310 for order #1051 – never delivered', part: '$310', outcome: 'approved' },
  { id: 'h4', rule: 'refund', agent: 'Billing agent', time: '20s ago', text: 'Refund $275 for order #1060 – wrong size', part: '$275', outcome: 'approved' },
];

export function AgentGuardrailsScreen({
  title = 'Guardrails',
  rules: rulesProp,
  hits: hitsProp,
  defaultOpen = 'refund',
  onToggle,
  onModeChange,
  onDecide,
  onNewRule,
  passed = 1192,
  onTest,
  loading,
  empty,
  ...base
}: ScreenBaseProps & {
  title?: string;
  rules?: GuardRule[];
  hits?: GuardHit[];
  defaultOpen?: string | null;
  onToggle?: (rule: GuardRule, on: boolean) => void;
  onModeChange?: (rule: GuardRule, mode: 'enforce' | 'monitor') => void;
  onDecide?: (hit: GuardHit, approved: boolean) => void;
  onNewRule?: () => void;
  passed?: number;
  onTest?: (rule: GuardRule, text: string) => string | null;
}) {
  const [rules, setRules] = useState(rulesProp ?? GUARD_RULES);
  const [hits, setHits] = useState(hitsProp ?? GUARD_HITS);
  const [open, setOpen] = useState<string | null>(defaultOpen);
  const [focusId, setFocusId] = useState(defaultOpen ?? rules[0]?.id ?? '');
  const [sample, setSample] = useState('Refund $240 for order #1043 – arrived damaged');
  const [liveOn, setLiveOn] = useState(true);
  const [lit, setLit] = useState<string | null>(null);
  const current = rules.find((rule) => rule.id === open) ?? null;
  const waiting = hits.filter((hit) => hit.outcome === 'waiting');
  const actionLabel = (action: GuardRule['action']) => (action === 'ask' ? 'Ask you' : action === 'redact' ? 'Redact' : action === 'warn' ? 'Warn' : action === 'monitor' ? 'Monitor' : 'Block');
  const testHit = current ? (onTest ? onTest(current, sample) : (current.id === 'refund' && /\$2\d\d|\$3\d\d/.test(sample) ? sample.match(/\$\d+/)?.[0] ?? sample : current.id === 'cards' && /\d{4}/.test(sample) ? sample : null)) : null;
  const decide = (hit: GuardHit, approved: boolean) => {
    setHits((rows) => rows.map((row) => (row.id === hit.id ? { ...row, outcome: approved ? 'approved' : 'rejected' } : row)));
    onDecide?.(hit, approved);
  };
  if (loading) {
    return (
      <ScreenFrame title={title} workspace={base.workspace} user={base.user} onNavigate={base.onNavigate} className={base.className} nav={GUARD_NAV} active="Guardrails">
        <div role="status" aria-busy="true" aria-label="Loading guardrails" className="space-y-2">{[0, 1, 2, 3].map((item) => <div key={item} className="h-12 rounded-xl bg-slate-100" />)}</div>
      </ScreenFrame>
    );
  }
  if (empty) {
    return (
      <ScreenFrame title={title} workspace={base.workspace} user={base.user} onNavigate={base.onNavigate} className={base.className} nav={GUARD_NAV} active="Guardrails">
        <ScreenEmpty title="No rules yet" description="Add a rule before the agents start catching text." />
      </ScreenFrame>
    );
  }
  return (
    <Guard
      title={title}
      emptyTitle="No rules yet"
      {...base}
      nav={GUARD_NAV}
      active="Guardrails"
      defaultWorkOpen={Boolean(open)}
      workTitle={current?.name}
      actions={
        <>
          <Button size="sm" variant="secondary" aria-pressed={liveOn} onClick={() => setLiveOn((value) => !value)}>{liveOn ? 'Live' : 'Paused'}</Button>
          <Button size="sm" onClick={() => { setRules((rows) => [...rows, { id: `rule-${rows.length}`, name: 'New rule', description: 'Logged while we decide what to do', when: 'new pattern', action: 'monitor', agents: ['Support agent'], on: true, mode: 'monitor', base: 0 }]); onNewRule?.(); }}>New rule</Button>
        </>
      }
      work={
        current ? (
          <div className="space-y-3 text-sm">
            <h2 className="font-semibold">{current.name}</h2>
            <p>{current.description}</p>
            <p>When {current.when}</p>
            <p>Then {current.action === 'ask' ? 'Hold the step until you approve it' : actionLabel(current.action)}</p>
            <p>Agents {current.agents.join(', ')} · Caught {current.base} in the last hour</p>
            <div className="flex gap-2">
              <Button size="sm" variant={current.mode === 'enforce' ? 'primary' : 'secondary'} onClick={() => { setRules((rows) => rows.map((row) => row.id === current.id ? { ...row, mode: 'enforce' } : row)); onModeChange?.(current, 'enforce'); }}>Enforce</Button>
              <Button size="sm" variant={current.mode === 'monitor' ? 'primary' : 'secondary'} onClick={() => { setRules((rows) => rows.map((row) => row.id === current.id ? { ...row, mode: 'monitor' } : row)); onModeChange?.(current, 'monitor'); }}>Monitor only</Button>
            </div>
            {waiting.filter((hit) => hit.rule === current.id).map((hit) => (
              <div key={hit.id} className="rounded-xl border p-3">
                <p>{hit.agent} · {hit.time}</p>
                <p className="mt-1">{hit.text}</p>
                <div className="mt-2 flex gap-2">
                  <Button size="sm" variant="secondary" onClick={() => decide(hit, false)}>Reject</Button>
                  <Button size="sm" onClick={() => decide(hit, true)}>Approve</Button>
                </div>
              </div>
            ))}
            <label className="grid gap-1">
              Test this rule
              <textarea className="min-h-20 rounded-md border p-3 outline-none focus:border-slate-500" value={sample} onChange={(event) => setSample(event.target.value)} />
            </label>
            <p role="status">{testHit ? `This text would set off ${current.name}: ${testHit}` : 'This text would pass.'}</p>
            <div>
              <p className="font-medium">Latest catches</p>
              <ul className="mt-2 space-y-2">
                {hits.filter((hit) => hit.rule === current.id).map((hit) => (
                  <li key={hit.id} className={cn('rounded-lg px-2 py-1', lit === hit.id && 'bg-blue-50')}>
                    <button type="button" className="w-full text-left" title={hit.text} onClick={() => { setOpen(hit.rule); setLit(hit.id); }}>
                      {hit.agent} · {hit.time} · {hit.outcome === 'waiting' ? 'Waiting' : hit.outcome === 'approved' ? 'Approved' : hit.outcome}
                      <span className="mt-0.5 block text-xs text-slate-500">{hit.text}</span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        ) : <p className="text-sm text-slate-500">Open a rule to test it or approve a catch.</p>
      }
    >
      <p className="sr-only" aria-live="polite">{waiting.length ? `${waiting.length} catch waiting on you` : 'No catches waiting on you'}</p>
      <div className="mb-4">
        <p className="text-sm">1,294 checks in the last hour · {waiting.length} needs you</p>
        <div className="mt-2 flex h-2 overflow-hidden rounded-full bg-slate-100" aria-hidden="true">
          <span className="bg-emerald-400" style={{ width: `${(passed / 1294) * 100}%` }} />
          <span className="bg-amber-400" style={{ width: '2.4%' }} />
          <span className="bg-blue-400" style={{ width: '2.9%' }} />
          <span className="bg-violet-400" style={{ width: '0.6%' }} />
          <span className="bg-red-400" style={{ width: '2%' }} />
        </div>
        <p className="mt-2 text-xs text-slate-500">Passed {passed.toLocaleString()} · Flagged 31 · Redacted 37 · Asked you 8 · Blocked 26</p>
      </div>
      <ul
        className="space-y-2"
        tabIndex={0}
        aria-label="Rules"
        onKeyDown={(event) => {
          const at = rules.findIndex((rule) => rule.id === focusId);
          if (event.key === 'ArrowDown') {
            event.preventDefault();
            setFocusId(rules[Math.min(rules.length - 1, at + 1)]?.id ?? focusId);
          }
          if (event.key === 'ArrowUp') {
            event.preventDefault();
            setFocusId(rules[Math.max(0, at - 1)]?.id ?? focusId);
          }
          if (event.key === 'Home') setFocusId(rules[0].id);
          if (event.key === 'End') setFocusId(rules[rules.length - 1].id);
          if (event.key === 'Enter') setOpen((value) => (value === focusId ? null : focusId));
          if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
            const rule = rules.find((row) => row.id === focusId);
            if (!rule) return;
            const mode = event.key === 'ArrowRight' ? 'monitor' : 'enforce';
            setRules((rows) => rows.map((row) => (row.id === rule.id ? { ...row, mode } : row)));
            onModeChange?.(rule, mode);
          }
        }}
      >
        {rules.map((rule) => (
          <li key={rule.id} className={cn('flex items-center justify-between gap-3 rounded-xl border bg-white px-3 py-2 text-sm', rule.id === focusId && 'bg-blue-50')}>
            <button
              type="button"
              aria-label={`${rule.name}, ${rule.description}, ${rule.base} catches in the last hour, ${rule.on ? 'on' : 'off'}`}
              aria-current={rule.id === focusId ? 'true' : undefined}
              className="min-w-0 flex-1 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              onClick={() => { setFocusId(rule.id); setOpen(rule.id); }}
            >
              <span className="font-medium">{rule.name}</span>
              <span className="mt-0.5 block text-xs text-slate-500">{rule.description} · {rule.agents.join(', ')} · {rule.base} · {actionLabel(rule.action)} · {rule.mode === 'enforce' ? 'Enforce' : 'Monitor only'}</span>
            </button>
            <span className="relative hidden h-6 w-24 sm:block" aria-hidden="true">
              {hits.filter((hit) => hit.rule === rule.id).map((hit, index) => (
                <span key={hit.id} title={hit.text} className={cn('absolute top-1 h-4 w-4 rounded-full bg-amber-400', liveOn && 'transition-transform')} style={{ right: `${index * 18}px` }} />
              ))}
            </span>
            <Switch label={rule.name} checked={rule.on} onCheckedChange={(checked) => { setRules((rows) => rows.map((row) => (row.id === rule.id ? { ...row, on: checked } : row))); onToggle?.(rule, checked); }} />
          </li>
        ))}
      </ul>
    </Guard>
  );
}

const HQ_NAV = ['Dashboard', 'Inbox 4', 'Notifications', 'Agents', 'Customers', 'Spaces', 'Product design', 'Hiring', 'Sales workflow'];
const HQ_LEADS = [
  { id: 'atlas', name: 'Atlas', detail: '3 agents · 127 updates' },
  { id: 'nova', name: 'Nova', detail: '3 agents · 71 updates' },
];
const HQ_AGENTS = [
  { id: 'claude', name: 'Claude Code', updates: 53, status: 'Working' },
  { id: 'codex', name: 'Codex', updates: 39, status: 'Working' },
  { id: 'kenny', name: 'Kenny', updates: 35, status: 'Working' },
  { id: 'keith', name: 'Keith', updates: 23, status: 'Idle' },
  { id: 'remy', name: 'Remy', updates: 27, status: 'Working' },
  { id: 'ivy', name: 'Ivy', updates: 21, status: 'Idle' },
];
const HQ_PROJECTS = [
  { id: 'support', name: 'Support inbox', where: 'Intercom', agent: 'Claude Code', last: 'Answered 14 billing tickets', updates: 35, needs: '' },
  { id: 'billing', name: 'billing-api', where: 'GitHub', agent: 'Claude Code', last: 'Wrote the Stripe v2 migration', updates: 42, needs: 'Publish the Stripe v2 migration?' },
  { id: 'onboarding', name: 'Onboarding', where: 'Linear', agent: 'Kenny', last: 'Split ENG-212 into 3 sub-tasks', updates: 50, needs: '' },
  { id: 'design', name: 'Design system', where: 'Figma', agent: 'Keith', last: 'Wrote the Card guidelines', updates: 23, needs: '' },
  { id: 'website', name: 'Website', where: 'Next.js', agent: 'Ivy', last: 'Updated the pricing page copy', updates: 48, needs: '' },
];
const HQ_OUTPUTS = [
  { id: 'replies', name: 'Replies', detail: '35 today · #4812' },
  { id: 'prs', name: 'Pull requests', detail: '78 today · #600' },
  { id: 'tickets', name: 'Tickets', detail: '20 today · ENG-212' },
  { id: 'docs', name: 'Docs', detail: '23 today · Card' },
  { id: 'tests', name: 'Test runs', detail: '27 today · Run 1288' },
];
const HQ_DEST = [
  { id: 'prod', name: 'Production', detail: '105 today' },
  { id: 'customers', name: 'Customers', detail: '35 today' },
  { id: 'backlog', name: 'Backlog', detail: '20 today' },
  { id: 'help', name: 'Help center', detail: '23 today' },
];
const HQ_UPDATES = [
  { id: 'u1', agent: 'Claude Code', project: 'Support inbox', text: 'Answered 6 refund questions', ref: '#4830', when: 'now' },
  { id: 'u2', agent: 'Kenny', project: 'Onboarding', text: 'Split ENG-212 into 3 sub-tasks', ref: 'ENG-215', when: 'now' },
  { id: 'u3', agent: 'Keith', project: 'Design system', text: 'Wrote the Card guidelines', ref: 'Card', when: '9 min' },
  { id: 'u4', agent: 'Ivy', project: 'Website', text: 'Updated the pricing page copy', ref: '#600', when: '14 min' },
  { id: 'u5', agent: 'Claude Code', project: 'billing-api', text: 'Wrote the Stripe v2 migration', ref: '#601', when: '21 min' },
  { id: 'u6', agent: 'Remy', project: 'Website', text: 'Ran the checkout tests – all green', ref: 'Run 1288', when: '30 min' },
  { id: 'u7', agent: 'Kenny', project: 'Onboarding', text: 'Filed ENG-212 from 3 tickets', ref: 'ENG-212', when: '38 min' },
  { id: 'u8', agent: 'Codex', project: 'billing-api', text: 'Opened PR #598 – retry failed webhooks', ref: '#598', when: '52 min' },
  { id: 'u9', agent: 'Claude Code', project: 'Support inbox', text: 'Answered 14 billing tickets', ref: '#4812', when: '1 h' },
  { id: 'u10', agent: 'Keith', project: 'Design system', text: 'Documented the new Button tokens', ref: 'Button', when: '1 h' },
  { id: 'u11', agent: 'Kenny', project: 'Onboarding', text: 'Triaged 8 new tickets', ref: 'ENG-177', when: '1 h' },
  { id: 'u12', agent: 'Keith', project: 'Design system', text: 'Updated the color token docs', ref: 'Tokens', when: '1 h' },
];

export function AgentHQScreen({
  live = true,
  onDecide,
  onNewAgent,
  loading,
  empty,
  ...base
}: ScreenBaseProps & {
  live?: boolean;
  onDecide?: (payload: { project: string; agent: string; approved: boolean }) => void;
  onNewAgent?: () => void;
}) {
  const [open, setOpen] = useState<{ name: string; detail: string; project?: string; agent?: string } | null>(null);
  const [decision, setDecision] = useState('');
  const [playing, setPlaying] = useState(live);
  const [highlight, setHighlight] = useState<string | null>(null);
  const [updates, setUpdates] = useState(HQ_UPDATES);
  const opener = useRef<HTMLElement | null>(null);
  useEffect(() => {
    if (!playing) return;
    const timer = window.setInterval(() => {
      setUpdates((rows) => [{ id: `live-${rows.length}`, agent: 'Kenny', project: 'Onboarding', text: 'Split ENG-212 into 3 sub-tasks', ref: 'ENG-215', when: 'now' }, ...rows].slice(0, 12));
    }, 8000);
    return () => window.clearInterval(timer);
  }, [playing]);
  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(null);
        opener.current?.focus();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);
  const waiting = decision ? 0 : 1;
  if (loading) {
    return (
      <ScreenFrame title="Agent HQ" workspace={base.workspace} user={base.user} onNavigate={base.onNavigate} className={base.className} nav={HQ_NAV} active="Dashboard">
        <div role="status" aria-busy="true" aria-label="Loading Agent HQ" className="grid gap-3 md:grid-cols-4">{[0, 1, 2, 3].map((item) => <div key={item} className="h-20 rounded-2xl bg-slate-100" />)}</div>
      </ScreenFrame>
    );
  }
  if (empty) {
    return (
      <ScreenFrame title="Agent HQ" workspace={base.workspace} user={base.user} onNavigate={base.onNavigate} className={base.className} nav={HQ_NAV} active="Dashboard">
        <ScreenEmpty title="No agents yet" description="Add an agent to put it on the board." />
      </ScreenFrame>
    );
  }
  const openCard = (name: string, detail: string, project?: string, agent?: string, node?: HTMLElement | null) => {
    opener.current = node ?? null;
    setOpen({ name, detail, project, agent });
  };
  return (
    <Guard
      title="Agent HQ"
      emptyTitle="No agents on the board"
      {...base}
      nav={HQ_NAV}
      active="Dashboard"
      defaultWorkOpen={false}
      actions={
        <>
          <Button size="sm" variant="secondary" aria-pressed={playing} onClick={() => setPlaying((value) => !value)}>{playing ? 'Live' : 'Paused'}</Button>
          <Button size="sm" onClick={() => onNewAgent?.()}>New agent</Button>
        </>
      }
    >
      <p className="sr-only" aria-live="polite">{updates[0] ? `${updates[0].agent} ${updates[0].text}` : ''}</p>
      <div className="mb-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Updates today" value="199" change={18.2} changeLabel="up" />
        <StatCard label="Working now" value="4/6" change={12.4} changeLabel="up" />
        <StatCard label="Shipped" value="185" />
        <StatCard label="Waiting for you" value={String(waiting)} />
      </div>
      <div className="space-y-3">
        <div className="grid gap-2 sm:grid-cols-2">
          {HQ_LEADS.map((lead) => (
            <button key={lead.id} type="button" className={cn('rounded-xl border bg-white px-3 py-2 text-left text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent', highlight && highlight !== lead.id && 'opacity-40')} onMouseEnter={() => setHighlight(lead.id)} onMouseLeave={() => setHighlight(null)} onFocus={() => setHighlight(lead.id)} onBlur={() => setHighlight(null)} onClick={(event) => openCard(lead.name, lead.detail, undefined, undefined, event.currentTarget)}>
              {lead.name}
              <span className="mt-0.5 block text-xs text-slate-500">{lead.detail}</span>
            </button>
          ))}
        </div>
        <div>
          <p className="mb-2 text-xs font-medium text-slate-500">Agents</p>
          <div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
            {HQ_AGENTS.map((agent) => (
              <button key={agent.id} type="button" aria-label={`${agent.name}, ${agent.status}, ${agent.updates} updates`} className={cn('rounded-xl border bg-white px-3 py-2 text-left text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent', highlight && highlight !== agent.name && 'opacity-40')} onMouseEnter={() => setHighlight(agent.name)} onMouseLeave={() => setHighlight(null)} onFocus={() => setHighlight(agent.name)} onBlur={() => setHighlight(null)} onClick={(event) => openCard(agent.name, `${agent.status} · ${agent.updates} updates`, undefined, agent.name, event.currentTarget)}>
                {agent.name}
                <span className="mt-0.5 block text-xs text-slate-500">{agent.updates} updates · {agent.status}</span>
              </button>
            ))}
          </div>
        </div>
        <div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
          {HQ_PROJECTS.map((project) => (
            <button key={project.id} type="button" aria-label={`${project.name}, ${project.last}${project.needs && !decision ? `, waits for ${project.needs}` : ''}`} className={cn('rounded-xl border bg-white px-3 py-2 text-left text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent', highlight && highlight !== project.agent && highlight !== project.id && 'opacity-40')} onMouseEnter={() => setHighlight(project.agent)} onMouseLeave={() => setHighlight(null)} onFocus={() => setHighlight(project.agent)} onBlur={() => setHighlight(null)} onClick={(event) => openCard(project.name, `${project.where} · ${project.last}`, project.name, project.agent, event.currentTarget)}>
              {project.name}
              <span className="mt-0.5 block text-xs text-slate-500">{project.where} · {project.agent}</span>
              <span className="mt-0.5 block text-xs">{project.last} · {project.updates} updates</span>
              {project.needs && !decision ? <span className="mt-1 block text-xs font-medium">Waiting for you · {project.needs}</span> : null}
            </button>
          ))}
        </div>
        <div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-5">
          {HQ_OUTPUTS.map((output) => (
            <button key={output.id} type="button" className="rounded-xl border bg-white px-3 py-2 text-left text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent" onClick={(event) => openCard(output.name, output.detail, undefined, undefined, event.currentTarget)}>
              {output.name}
              <span className="mt-0.5 block text-xs text-slate-500">{output.detail}</span>
            </button>
          ))}
        </div>
        <div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-4">
          {HQ_DEST.map((dest) => (
            <button key={dest.id} type="button" className="rounded-xl border bg-slate-50 px-3 py-2 text-left text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent" onClick={(event) => openCard(dest.name, dest.detail, undefined, undefined, event.currentTarget)}>
              {dest.name}
              <span className="mt-0.5 block text-xs text-slate-500">{dest.detail}</span>
            </button>
          ))}
        </div>
      </div>
      <p className="mt-3 text-sm text-slate-500">Kenny: Split ENG-212 into 3 sub-tasks in Onboarding</p>
      <ol className="mt-4 space-y-2 text-sm">
        <li className="text-xs font-medium text-slate-500">Latest updates · {updates.length}</li>
        {updates.map((update) => (
          <li key={update.id}>
            <button type="button" className="w-full rounded-xl border px-3 py-2 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent" onClick={(event) => openCard(update.agent, `${update.text} · ${update.project} · ${update.ref}`, update.project, update.agent, event.currentTarget)}>
              {update.agent} · {update.text}
              <span className="mt-0.5 block text-xs text-slate-500">{update.project} · {update.ref} · {update.when}</span>
            </button>
          </li>
        ))}
      </ol>
      {open ? (
        <div className="fixed inset-0 z-40 flex items-end justify-center bg-slate-900/40 p-4 sm:items-center">
          <section className="w-full max-w-lg rounded-2xl bg-white p-4 shadow-xl" role="dialog" aria-modal="true" aria-label={open.name}>
            <div className="flex items-center justify-between">
              <h2 className="font-semibold">{open.name}</h2>
              <Button size="sm" variant="ghost" onClick={() => { setOpen(null); opener.current?.focus(); }}>Close</Button>
            </div>
            <p className="mt-2 text-sm">{open.detail}</p>
            {open.project === 'billing-api' && !decision ? (
              <div className="mt-3 flex gap-2">
                <Button size="sm" onClick={() => { setDecision('Approved'); onDecide?.({ project: 'billing-api', agent: open.agent ?? 'Claude Code', approved: true }); }}>Approve</Button>
                <Button size="sm" variant="secondary" onClick={() => { setDecision('Declined'); onDecide?.({ project: 'billing-api', agent: open.agent ?? 'Claude Code', approved: false }); }}>Decline</Button>
              </div>
            ) : null}
            {decision ? <p className="mt-2 text-sm" role="status">{decision} billing-api</p> : null}
          </section>
        </div>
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

const BOARD_NAV = ['Thread', 'Inbox 2', 'Tasks', 'Memory', 'Skills', 'Workspace', 'Schedules', 'Activity', 'Usage', 'Permissions', 'Settings'];
type BoardTask = {
  id: string;
  title: string;
  description: string;
  agent: string;
  status: 'waiting' | 'failed' | 'running' | 'done' | 'stopped';
  elapsed: string;
  sources: number;
  tools: number;
  steps: { label: string; time: string }[];
};
const BOARD_TASKS: BoardTask[] = [
  { id: 'migrate', title: 'Migrate users table', description: 'Split users into accounts and profiles on Postgres 17. The dry run on staging passed.', agent: 'Builder', status: 'waiting', elapsed: 'Waiting · 6m 18s', sources: 9, tools: 14, steps: [{ label: 'Read the schema and 14 migrations', time: '6m ago' }, { label: 'Wrote migration 0042_split_users', time: '4m ago' }, { label: 'Dry run on staging – no errors', time: '2m ago' }, { label: 'Wants to run it on production', time: '1m ago' }] },
  { id: 'crm', title: 'Clean up CRM contacts', description: 'Matched 1,312 likely duplicates, then the merge hit the API rate limit.', agent: 'Ops', status: 'failed', elapsed: 'Failed', sources: 2, tools: 6, steps: [{ label: 'Matched 1,312 likely duplicates', time: '8m ago' }, { label: 'Merge hit the API rate limit', time: '2m ago' }] },
  { id: 'pr', title: 'Review PR #482', description: 'Billing webhooks: reading the diff and the test run, writing comments.', agent: 'Reviewer', status: 'running', elapsed: 'Running · 3m 46s', sources: 12, tools: 21, steps: [{ label: 'Read the diff', time: '3m ago' }, { label: 'Write comments', time: 'now' }] },
  { id: 'notes', title: 'Release notes v2.4', description: 'Grouping 23 merged pull requests into features and fixes.', agent: 'Writer', status: 'running', elapsed: 'Running · 1m 24s', sources: 23, tools: 5, steps: [{ label: 'Group merged pull requests', time: '1m ago' }] },
  { id: 'audit', title: 'Dependency audit', description: 'Checking 214 packages for known vulnerabilities and outdated majors.', agent: 'Researcher', status: 'running', elapsed: 'Running · 48s', sources: 3, tools: 4, steps: [{ label: 'Check 214 packages', time: 'now' }] },
  { id: 'metrics', title: 'Weekly metrics digest', description: 'Pulled numbers from three dashboards and posted the summary to #metrics.', agent: 'Ops', status: 'done', elapsed: 'Done in 4m 12s', sources: 3, tools: 8, steps: [{ label: 'Posted the summary to #metrics', time: '12m ago' }] },
  { id: 'onboarding', title: 'Onboarding emails', description: 'Rewrote the three welcome emails in the brand voice and scheduled them.', agent: 'Writer', status: 'done', elapsed: 'Done in 7m 03s', sources: 5, tools: 11, steps: [{ label: 'Scheduled the welcome emails', time: '20m ago' }] },
];

export function AgentInboxBoardScreen({
  tasks: tasksProp,
  defaultView = 'board',
  defaultOpen = 'migrate',
  onApprove,
  onReject,
  onRetry,
  onOpen,
  onCreate,
  loading,
  empty,
  ...base
}: ScreenBaseProps & {
  tasks?: BoardTask[];
  defaultView?: 'board' | 'list';
  defaultOpen?: string | null;
  onApprove?: (task: BoardTask) => void;
  onReject?: (task: BoardTask) => void;
  onRetry?: (task: BoardTask) => void;
  onOpen?: (task: BoardTask) => void;
  onCreate?: (task: BoardTask) => void;
}) {
  const [tasks, setTasks] = useState(tasksProp ?? BOARD_TASKS);
  const [view, setView] = useState<'board' | 'list'>(defaultView);
  const [tab, setTab] = useState<'all' | 'waiting' | 'running' | 'done'>('all');
  const [openId, setOpenId] = useState<string | null>(defaultOpen);
  const [creating, setCreating] = useState(false);
  const [draft, setDraft] = useState('');
  const [agentFilter, setAgentFilter] = useState('all');
  const boardRef = useRef<HTMLDivElement | null>(null);
  const [columns, setColumns] = useState(3);
  const open = tasks.find((task) => task.id === openId) ?? null;
  const columnOf = (status: BoardTask['status']) => (status === 'waiting' || status === 'failed' ? 'waiting' : status === 'running' ? 'running' : 'done');
  const stateLabel = (task: BoardTask) => (task.status === 'waiting' ? 'Waiting' : task.status === 'failed' ? 'Failed' : task.status === 'running' ? 'Running' : task.status === 'stopped' ? 'Stopped' : 'Done');
  const visible = tasks.filter((task) => (tab === 'all' || columnOf(task.status) === tab) && (agentFilter === 'all' || task.agent === agentFilter));
  const needs = tasks.filter((task) => columnOf(task.status) === 'waiting').length;
  const running = tasks.filter((task) => task.status === 'running').length;
  const agents = [...new Set(tasks.map((task) => task.agent))];
  const move = (id: string, status: BoardTask['status']) => {
    setTasks((rows) => rows.map((row) => (row.id === id ? { ...row, status, elapsed: status === 'done' ? 'Done just now' : status === 'stopped' ? 'Stopped' : status === 'running' ? 'Running · now' : row.elapsed } : row)));
  };
  const startTask = () => {
    if (!draft.trim()) return;
    const task: BoardTask = { id: `task-${tasks.length + 1}`, title: draft.trim(), description: draft.trim(), agent: 'Builder', status: 'running', elapsed: 'Running · now', sources: 0, tools: 0, steps: [{ label: 'Start', time: 'now' }] };
    setTasks((rows) => [...rows, task]);
    setOpenId(task.id);
    onCreate?.(task);
    setDraft('');
    setCreating(false);
  };
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const typing = target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA');
      if (typing) {
        if ((event.metaKey || event.ctrlKey) && event.key === 'Enter') {
          event.preventDefault();
          startTask();
        }
        return;
      }
      const order = visible;
      const at = Math.max(0, order.findIndex((task) => task.id === openId));
      if (event.key === 'j') setOpenId(order[Math.min(order.length - 1, at + 1)]?.id ?? openId);
      if (event.key === 'k') setOpenId(order[Math.max(0, at - 1)]?.id ?? openId);
      if (event.key === 'ArrowRight') setView('list');
      if (event.key === 'ArrowLeft') setView('board');
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });
  useEffect(() => {
    const node = boardRef.current;
    if (!node) return;
    const update = () => setColumns(node.clientWidth > 0 && node.clientWidth < 280 ? 1 : 3);
    update();
    if (typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(update);
    observer.observe(node);
    return () => observer.disconnect();
  }, [loading, empty, view]);
  if (loading) {
    return (
      <ScreenFrame title="Tasks" workspace={base.workspace} user={base.user} onNavigate={base.onNavigate} className={base.className} nav={BOARD_NAV} active="Tasks">
        <div role="status" aria-busy="true" aria-label="Loading tasks" className="grid gap-3 md:grid-cols-3">
          {['Needs you', 'Running', 'Done'].map((column) => (
            <section key={column} className="rounded-2xl border bg-slate-50 p-3">
              <h2 className="mb-2 text-sm font-semibold">{column}</h2>
              <div className="h-24 rounded-xl bg-slate-100" />
            </section>
          ))}
        </div>
      </ScreenFrame>
    );
  }
  if (empty) {
    return (
      <ScreenFrame title="Tasks" workspace={base.workspace} user={base.user} onNavigate={base.onNavigate} className={base.className} nav={BOARD_NAV} active="Tasks">
        <ScreenEmpty title="No tasks yet" description="Start a background task and it will land on this board." action={<Button size="sm" onClick={() => setCreating(true)}>New task</Button>} />
      </ScreenFrame>
    );
  }
  return (
    <Guard
      title="Tasks"
      emptyTitle="No background tasks"
      {...base}
      nav={BOARD_NAV}
      active="Tasks"
      defaultWorkOpen={Boolean(open)}
      workTitle="Task"
      panelWidth={{ min: 220, max: 320, default: 240 }}
      sidebarWidth={{ min: 200, max: 280, default: 220 }}
      actions={<Button size="sm" aria-label="New task" onClick={() => setCreating(true)}>New task</Button>}
      work={
        open ? (
          <div className="text-sm">
            <h2 className="font-semibold">{open.title}</h2>
            <p className="mt-2">{open.description}</p>
            <p className="mt-2">Status {open.status === 'waiting' ? 'Waiting for you' : stateLabel(open)} · {open.elapsed.replace(/^(Waiting · |Running · |Done in )/, '')}</p>
            <p>Agent {open.agent}</p>
            <p>Sources {open.sources} read · Tools {open.tools} calls</p>
            <p className="mt-3 font-medium">What it did · {open.steps.length}</p>
            <ol className="mt-2 space-y-1">{open.steps.map((step) => <li key={step.label}>{step.label} · {step.time}</li>)}</ol>
            {open.status === 'waiting' ? (
              <div className="mt-3 flex gap-2">
                <Button size="sm" onClick={() => { move(open.id, 'done'); onApprove?.(open); }}>Approve</Button>
                <Button size="sm" variant="secondary" onClick={() => { move(open.id, 'stopped'); onReject?.(open); }}>Reject</Button>
              </div>
            ) : null}
            {open.status === 'failed' ? <Button className="mt-3" size="sm" onClick={() => { move(open.id, 'running'); onRetry?.(open); }}>Retry</Button> : null}
            {open.status === 'running' || open.status === 'done' ? <Button className="mt-3" size="sm" variant="secondary" onClick={() => onOpen?.(open)}>Open</Button> : null}
          </div>
        ) : <p className="text-sm text-slate-500">Open a task to approve, retry, or follow it.</p>
      }
    >
      <p className="sr-only" aria-live="polite">{needs} need you, {running} running</p>
      <div className="mb-3 flex flex-wrap items-center gap-2">
        {([['all', `All tasks ${tasks.length}`], ['waiting', `Needs you ${needs}`], ['running', `Running ${running}`], ['done', `Done ${tasks.filter((task) => columnOf(task.status) === 'done').length}`]] as const).map(([id, label]) => (
          <Button key={id} size="sm" variant={tab === id ? 'primary' : 'secondary'} onClick={() => setTab(id)}>{label}</Button>
        ))}
        <label className="ml-auto text-sm">
          Agents
          <select className="ml-2 h-8 rounded-md border px-2" value={agentFilter} onChange={(event) => setAgentFilter(event.target.value)}>
            <option value="all">All agents</option>
            {agents.map((agent) => <option key={agent} value={agent}>{agent}</option>)}
          </select>
        </label>
        <Button size="sm" variant={view === 'board' ? 'primary' : 'secondary'} title="Board" onClick={() => setView('board')}>Board</Button>
        <Button size="sm" variant={view === 'list' ? 'primary' : 'secondary'} title="List" onClick={() => setView('list')}>List</Button>
      </div>
      {creating ? (
        <form className="mb-3 flex gap-2" onSubmit={(event) => { event.preventDefault(); startTask(); }}>
          <input aria-label="New task" className="h-9 flex-1 rounded-md border px-3 text-sm" value={draft} onChange={(event) => setDraft(event.target.value)} />
          <Button type="submit" size="sm">Start task</Button>
        </form>
      ) : null}
      {view === 'list' ? (
        <ul className="space-y-2 text-sm">
          {visible.map((task) => (
            <li key={task.id}>
              <button type="button" aria-label={`${task.title}, ${stateLabel(task)}, ${task.agent}`} aria-current={openId === task.id ? 'true' : undefined} className="w-full rounded-xl border px-3 py-2 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent" onClick={() => setOpenId(task.id)}>
                {task.title}
                <span className="mt-1 block text-xs text-slate-500">{task.agent} · {task.elapsed}</span>
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <div ref={boardRef} data-columns={columns} className="grid gap-2" style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}>
          {(['waiting', 'running', 'done'] as const).map((column) => (
            <section key={column} className="min-w-0 rounded-2xl border bg-slate-50 p-2">
              <h2 className="mb-2 text-sm font-semibold">{column === 'waiting' ? `Needs you ${visible.filter((task) => columnOf(task.status) === 'waiting').length}` : column === 'running' ? `Running ${visible.filter((task) => task.status === 'running').length}` : `Done ${visible.filter((task) => columnOf(task.status) === 'done').length}`}</h2>
              {visible.filter((task) => columnOf(task.status) === column).map((task) => (
                <button key={task.id} type="button" aria-label={`${task.title}, ${stateLabel(task)}, ${task.agent}`} aria-current={openId === task.id ? 'true' : undefined} className={cn('mb-2 w-full rounded-xl border bg-white p-2 text-left text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent', openId === task.id && 'bg-blue-50')} onClick={() => setOpenId(task.id)}>
                  <span className="block font-medium leading-snug">{task.title}</span>
                  <span className="mt-1 block text-xs">{task.elapsed}</span>
                  <span className="mt-1 block text-xs text-slate-500">{task.sources} read · {task.tools} calls · {task.agent}</span>
                </button>
              ))}
            </section>
          ))}
        </div>
      )}
    </Guard>
  );
}

const INVEST_NAV = ['Overview', 'Agents', 'Runs', 'Workload', 'Guardrails'];
type InvestStep = { id: string; agent: string; label: string; start: number; end: number; tokens: string; failed?: boolean; why?: string; input: string; output: string; status: 'done' | 'running' | 'failed' | 'waiting' };
const INVEST_STEPS: InvestStep[] = [
  { id: 'plan', agent: 'Incident lead', label: 'Plan', start: 0, end: 2.4, tokens: '2.1k', input: 'Latency spike on checkout', output: 'Search Sentry, commits, and the database', status: 'done' },
  { id: 'sentry', agent: 'Error tracker', label: 'Search Sentry', start: 2.4, end: 6.9, tokens: '4.0k', input: 'eu-west checkout errors', output: '1,284 events', status: 'done' },
  { id: 'commits', agent: 'Code reader', label: 'Search commits', start: 2.4, end: 5.4, tokens: '3.2k', input: 'pool size', output: '3 commits', status: 'done' },
  { id: 'query', agent: 'Database', label: 'Query', start: 2.4, end: 6.1, tokens: '1.8k', failed: true, why: 'Every connection was taken, so the query waited for a slot', input: 'select pool from config', output: 'Failed: pool exhausted', status: 'failed' },
  { id: 'diff', agent: 'Code reader', label: 'Read diff', start: 5.4, end: 8.2, tokens: '3.4k', input: 'PR #4127', output: 'pool lowered from 40 to 10', status: 'running' },
  { id: 'again', agent: 'Database', label: 'Query again', start: 6.1, end: 8.4, tokens: '1.6k', input: 'select waiting', output: '10 of 10 busy', status: 'running' },
  { id: 'group', agent: 'Error tracker', label: 'Group errors', start: 6.9, end: 8.8, tokens: '2.2k', input: '1,284 events', output: 'timeouts, not slow queries', status: 'running' },
  { id: 'slow', agent: 'Database', label: 'Read slow log', start: 8.4, end: 11.8, tokens: '2.0k', input: 'slow log', output: '10 of 10 busy', status: 'done' },
  { id: 'correlate', agent: 'Incident lead', label: 'Correlate', start: 11.8, end: 14.7, tokens: '3.0k', input: 'three branches', output: 'pool size is the cause', status: 'done' },
  { id: 'draft', agent: 'Fix writer', label: 'Draft the fix', start: 14.7, end: 19.3, tokens: '4.1k', input: 'config/database.yml', output: '1 file', status: 'done' },
  { id: 'decide', agent: 'Incident lead', label: 'Decide', start: 19.3, end: 23.2, tokens: '2.4k', input: 'proposed fix', output: 'Needs review', status: 'waiting' },
];

export function AgentInvestigationScreen({
  title = 'Latency spike',
  runId = 'Run 4291',
  startedAt = 'Today, 14:02',
  steps = INVEST_STEPS,
  result = { finding: "PR #4127 lowered the database pool from 40 to 10. Under eu-west's traffic every connection was taken by 12:09, so requests waited for a slot – the queries themselves stayed fast.", fix: "Set the pool's default back to 40 in config/database.yml" },
  onApprove,
  onDeny,
  onShare,
  loading,
  empty,
  ...base
}: ScreenBaseProps & {
  title?: string;
  runId?: string;
  startedAt?: string;
  steps?: InvestStep[];
  result?: { finding: string; fix?: string };
  onApprove?: (result: { finding: string; fix?: string }) => void;
  onDeny?: (result: { finding: string; fix?: string }) => void;
  onShare?: () => void;
}) {
  const [index, setIndex] = useState(3);
  const [open, setOpen] = useState(false);
  const [fix, setFix] = useState('');
  const [replay, setReplay] = useState(0);
  const [shared, setShared] = useState(false);
  const current = steps[index];
  if (loading) {
    return (
      <ScreenFrame title={title} workspace={base.workspace} user={base.user} onNavigate={base.onNavigate} className={base.className} nav={INVEST_NAV} active="Runs">
        <div role="status" aria-busy="true" aria-label="Loading investigation" className="space-y-2">{[0, 1, 2].map((item) => <div key={item} className="h-16 rounded-xl bg-slate-100" />)}</div>
      </ScreenFrame>
    );
  }
  if (empty) {
    return (
      <ScreenFrame title={title} workspace={base.workspace} user={base.user} onNavigate={base.onNavigate} className={base.className} nav={INVEST_NAV} active="Runs">
        <ScreenEmpty title="The run hasn't started" description="Replay starts the branches once the agents pick up the incident." />
      </ScreenFrame>
    );
  }
  return (
    <Guard
      title={title}
      emptyTitle="No incident open"
      {...base}
      nav={INVEST_NAV}
      active="Runs"
      defaultWorkOpen={false}
      workTitle={open ? current?.label : undefined}
      actions={
        <>
          <Button size="sm" variant="secondary" onClick={() => { setReplay((value) => value + 1); setIndex(0); setOpen(false); }}>Replay</Button>
          <Button size="sm" variant="secondary" onClick={() => { setShared(true); onShare?.(); }}>Share</Button>
        </>
      }
      work={
        open && current ? (
          <div className="space-y-2 text-sm">
            <h2 className="font-semibold">{current.label}</h2>
            <p>{current.agent} · {current.start}s–{current.end}s{current.failed ? ' · Failed' : ''} · {open ? 'Open' : 'Closed'}</p>
            {current.why ? <p>{current.why}</p> : null}
            <p>Came in · {current.input}</p>
            <p>Went out · {current.output}</p>
            <p>Tokens {current.tokens}</p>
          </div>
        ) : <p className="text-sm text-slate-500">Nothing open. Pick a step to see what went in and what came out.</p>
      }
    >
      <p className="text-sm text-slate-500">Needs review · {startedAt} · 5 agents · 26.4s · 1 failed step · {runId} · 3 sub-agents at work · 0:08 / 0:26{replay ? ` · replay ${replay}` : ''}{shared ? ' · Shared' : ''}</p>
      <ol className="mt-3 flex flex-wrap gap-2">
        {['Incident lead 3/3', 'Error tracker 1/1', 'Code reader', 'Database', 'Fix writer'].map((name) => (
          <li key={name} className="rounded-xl border px-3 py-2 text-sm">{name}</li>
        ))}
      </ol>
      <div className="mt-4 grid gap-4">
        <ol
          className="max-h-80 space-y-2 overflow-auto"
          tabIndex={0}
          aria-label="Investigation steps"
          onKeyDown={(event) => {
            if (event.key === 'ArrowDown') setIndex((value) => Math.min(steps.length - 1, value + 1));
            if (event.key === 'ArrowUp') setIndex((value) => Math.max(0, value - 1));
            if (event.key === 'Home') setIndex(0);
            if (event.key === 'End') setIndex(steps.length - 1);
            if (event.key === 'Enter') setOpen((value) => !value);
          }}
        >
          {steps.map((step, stepIndex) => (
            <li key={step.id}>
              <button
                type="button"
                aria-label={`${step.label}, ${step.agent}, ${step.end - step.start}s${step.failed ? `, failed: ${step.why}` : ''}, ${open && stepIndex === index ? 'open' : 'closed'}`}
                aria-current={stepIndex === index ? 'true' : undefined}
                className={cn('w-full rounded-xl border px-3 py-2 text-left text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent', stepIndex === index && 'bg-blue-50', step.status === 'waiting' && 'opacity-60')}
                onClick={() => { setIndex(stepIndex); setOpen(true); }}
              >
                <span className="font-medium">{step.label}</span>
                <span className="mt-0.5 block text-xs text-slate-500">{step.agent} · {(step.end - step.start).toFixed(1)}s{step.failed ? ' · Failed' : ''}{step.status === 'running' ? ' · Running' : ''}</span>
              </button>
            </li>
          ))}
        </ol>
        <section className="rounded-2xl border bg-white p-4 text-sm" aria-label="Usage">
          <h2 className="font-semibold">Usage</h2>
          <p className="mt-2">Claude Opus 5.5 · Anthropic</p>
          <p>56.0k tokens · $0.09</p>
          <p aria-label="Input 16.6k, Cached 30.2k, Output 9.2k">Input 16.6k · Cached 30.2k · Output 9.2k</p>
          <p className="mt-2">By agent · Incident lead 10.0k · Error tracker 15.0k · Code reader 16.0k · Database 9.0k · Fix writer 6.0k</p>
          <p className="mt-2">First token 420 ms · Speed 86 tok/s · From cache 64%</p>
        </section>
      </div>
      <section className="mt-4 rounded-2xl border bg-white p-4 text-sm">
        <h2 className="font-semibold">Result</h2>
        <p className="mt-2">Root cause from 5 agents</p>
        <p className="mt-2">{result.finding}</p>
        <p className="mt-2">Proposed fix · {result.fix}</p>
        <div className="mt-3 flex gap-2">
          <Button size="sm" onClick={() => { setFix('Fix approved'); onApprove?.(result); }}>Approve</Button>
          <Button size="sm" variant="secondary" onClick={() => { setFix('Fix denied'); onDeny?.(result); }}>Deny</Button>
        </div>
        {fix ? <p className="mt-2" role="status">{fix}</p> : null}
      </section>
    </Guard>
  );
}

const MEMORY_NAV = ['Thread', 'Inbox 5', 'Tasks', 'Memory', 'Workspace', 'Settings'];
type MemoryItem = {
  id: string;
  text: string;
  project?: string;
  source: { kind: 'thread' | 'decision' | 'told' | 'file'; at: string; quote?: string; question?: string; file?: string };
  uses: number;
  usedAt: string;
  usedIn?: { task: string; how: string; at: string }[];
  review?: boolean;
};
const MEMORY_ITEMS: MemoryItem[] = [
  { id: 'decision', text: 'Lead with the decision, then the reasons – three lines or fewer', source: { kind: 'thread', at: 'now', quote: 'Keep the memo to one page.' }, uses: 35, usedAt: 'now' },
  { id: 'vienna', text: 'Works from Vienna – times in CET, nothing booked before 9:00', source: { kind: 'told', at: '5h', quote: 'I work from Vienna.' }, uses: 12, usedAt: '5h' },
  { id: 'friday', text: 'Nothing goes out to clients on a Friday afternoon', source: { kind: 'decision', at: '16 days ago', question: 'Send the weekly update to Northwind now?', quote: 'Not on a Friday afternoon – Monday at 9:00.' }, uses: 6, usedAt: '2d', usedIn: [{ task: 'Weekly update', how: 'Held it until Monday 9:00', at: '2 days ago' }, { task: 'Client dashboard', how: 'Moved the launch email to Monday', at: '9 days ago' }] },
  { id: 'euros', text: 'Prices in euros with the sign after the number: 1 240 €', source: { kind: 'file', at: '1d', file: 'writing-style.md' }, uses: 9, usedAt: '1d' },
  { id: 'british', text: 'Writes in British English – colour, organise, analyse', source: { kind: 'told', at: '1h', quote: 'Use British English.' }, uses: 21, usedAt: '1h' },
  { id: 'priya', text: "Priya Shah signs off on anything that reaches Northwind's customers", project: 'Northwind', source: { kind: 'thread', at: '42m', quote: 'Priya signs off Northwind.' }, uses: 8, usedAt: '42m' },
  { id: 'events', text: 'Order events are JSON with a version field', project: 'Northwind', source: { kind: 'decision', at: '4h', question: 'How should order events look?' }, uses: 5, usedAt: '4h' },
  { id: 'dashboard', text: 'Their team opens the dashboard at 8:30 – the numbers are ready by 8:00', project: 'Northwind', source: { kind: 'thread', at: '3d', quote: 'Dashboard at 8:30.' }, uses: 3, usedAt: '3d' },
  { id: 'staging', text: 'Staging gets a deploy only once every test passes – no skipping, not even for a hotfix', project: 'Platform', source: { kind: 'told', at: 'now', quote: 'No skipping tests.' }, uses: 15, usedAt: 'now' },
  { id: 'v1', text: 'Two clients still call API v1 – write to them before anything changes', project: 'Platform', source: { kind: 'file', at: '3h', file: 'v1-traffic.csv' }, uses: 2, usedAt: '3h' },
  { id: 'scores', text: 'Scores show one decimal – 87.4, never 87.38', project: 'Evalkit', source: { kind: 'decision', at: '2d', question: 'How many decimals?' }, uses: 4, usedAt: '2d' },
  { id: 'review-1', text: 'Prefers Friday reviews', source: { kind: 'thread', at: 'now', quote: 'Friday is better.' }, uses: 1, usedAt: 'now', review: true },
  { id: 'review-2', text: 'Keep invoices in euros', source: { kind: 'thread', at: '1h', quote: 'Invoice in euros.' }, uses: 0, usedAt: '1h', review: true },
];

export function AgentMemoryScreen({
  memories: memoriesProp,
  projects = ['Northwind', 'Platform', 'Evalkit'],
  defaultTab = 'saved',
  defaultSelected = 'friday',
  onSelect,
  onCreate,
  onChange,
  onForget,
  onRestore,
  onKeep,
  onOpenSource,
  loading,
  empty,
  ...base
}: ScreenBaseProps & {
  memories?: MemoryItem[];
  projects?: string[];
  defaultTab?: 'saved' | 'review';
  defaultSelected?: string | null;
  onSelect?: (id: string) => void;
  onCreate?: (memory: MemoryItem) => void;
  onChange?: (memory: MemoryItem) => void;
  onForget?: (id: string) => void;
  onRestore?: (memory: MemoryItem, index: number) => void;
  onKeep?: (id: string) => void;
  onOpenSource?: (memory: MemoryItem) => void;
}) {
  const [tab, setTab] = useState<'saved' | 'review'>(defaultTab);
  const [query, setQuery] = useState('');
  const [memories, setMemories] = useState(memoriesProp ?? MEMORY_ITEMS);
  const [open, setOpen] = useState<string | null>(defaultSelected);
  const [draft, setDraft] = useState('');
  const [remembering, setRemembering] = useState(false);
  const [live, setLive] = useState('');
  const [undone, setUndone] = useState<{ memory: MemoryItem; index: number } | null>(null);
  const [folded, setFolded] = useState<Record<string, boolean>>({});
  const saved = memories.filter((item) => !item.review && item.text.toLowerCase().includes(query.toLowerCase()));
  const review = memories.filter((item) => item.review);
  const current = memories.find((item) => item.id === open) ?? null;
  const groups = [{ label: 'About you', items: saved.filter((item) => !item.project) }, ...projects.map((project) => ({ label: project, items: saved.filter((item) => item.project === project) }))];
  const sourceLabel = (item: MemoryItem) => (item.source.kind === 'told' ? 'You' : item.source.kind === 'file' ? item.source.file ?? 'File' : item.source.kind === 'decision' ? 'Decision' : 'Thread');
  const select = (id: string) => {
    setOpen(id);
    onSelect?.(id);
  };
  const forget = (item: MemoryItem) => {
    const index = memories.findIndex((row) => row.id === item.id);
    setMemories((rows) => rows.filter((row) => row.id !== item.id));
    setUndone({ memory: item, index });
    setLive(item.review ? `Didn't keep: ${item.text}` : `Forgotten: ${item.text}`);
    onForget?.(item.id);
    if (open === item.id) setOpen(null);
  };
  const keep = (item: MemoryItem) => {
    const next = { ...item, review: false };
    setMemories((rows) => rows.map((row) => (row.id === item.id ? next : row)));
    setLive('Kept – it uses this from now on');
    onKeep?.(item.id);
    onChange?.(next);
  };
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const typing = target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA');
      if (event.key === '/' && !typing) {
        event.preventDefault();
        document.getElementById('memory-search')?.focus();
      }
      if (event.key === 'n' && !typing) {
        event.preventDefault();
        setRemembering(true);
        window.setTimeout(() => document.getElementById('memory-remember')?.focus(), 0);
      }
      if (typing) return;
      const rows = tab === 'review' ? review : saved;
      const at = Math.max(0, rows.findIndex((item) => item.id === open));
      if (event.key === 'j' || event.key === 'ArrowDown') select(rows[Math.min(rows.length - 1, at + 1)]?.id ?? open ?? '');
      if (event.key === 'k' || event.key === 'ArrowUp') select(rows[Math.max(0, at - 1)]?.id ?? open ?? '');
      if (event.key === 'Home') select(rows[0]?.id ?? '');
      if (event.key === 'End') select(rows[rows.length - 1]?.id ?? '');
      if ((event.key === 'Delete' || event.key === 'Backspace') && current) forget(current);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });
  if (loading) {
    return (
      <ScreenFrame title="Memory" workspace={base.workspace} user={base.user} onNavigate={base.onNavigate} className={base.className} nav={MEMORY_NAV} active="Memory">
        <div role="status" aria-busy="true" aria-label="Loading memories" className="space-y-2">{[0, 1, 2, 3, 4].map((item) => <div key={item} className="h-10 rounded-xl bg-slate-100" />)}</div>
      </ScreenFrame>
    );
  }
  if (empty) {
    return (
      <ScreenFrame title="Memory" workspace={base.workspace} user={base.user} onNavigate={base.onNavigate} className={base.className} nav={MEMORY_NAV} active="Memory">
        <ScreenEmpty title="Nothing remembered yet" description="Memories come from threads, decisions, files, and what you tell the agent." action={<Button size="sm" onClick={() => setRemembering(true)}>Remember</Button>} />
      </ScreenFrame>
    );
  }
  return (
    <Guard
      title="Memory"
      emptyTitle="No memories yet"
      {...base}
      nav={MEMORY_NAV}
      active="Memory"
      workTitle="Memory"
      work={
        current ? (
          <div className="space-y-2 text-sm">
            <h2 className="font-semibold">{current.text}</h2>
            <label className="grid gap-1">
              Applies to
              <select
                className="h-8 rounded-md border px-2"
                value={current.project ?? ''}
                onChange={(event) => {
                  const next = { ...current, project: event.target.value || undefined };
                  setMemories((rows) => rows.map((row) => (row.id === current.id ? next : row)));
                  onChange?.(next);
                }}
              >
                <option value="">Everywhere</option>
                {projects.map((project) => <option key={project} value={project}>{project}</option>)}
              </select>
            </label>
            <p>Learned from {sourceLabel(current)} · {current.source.at}</p>
            <p>Used {current.uses} times · last {current.usedAt}</p>
            <div>
              <p className="font-medium">Where it came from</p>
              {current.source.question ? <p className="mt-1">{current.source.question}</p> : null}
              {current.source.quote ? <p className="mt-1 text-slate-500">“{current.source.quote}”</p> : null}
              <Button className="mt-2" size="sm" variant="secondary" onClick={() => { if (onOpenSource) onOpenSource(current); else base.onNavigate?.(current.source.kind === 'decision' ? 'Agent Inbox' : 'Thread'); }}>Open</Button>
            </div>
            {current.usedIn?.length ? (
              <div>
                <p className="font-medium">Where it was used · {current.usedIn.length}</p>
                <ul className="mt-1 space-y-1">{current.usedIn.map((use) => <li key={use.task}>{use.task} · {use.how} · {use.at}</li>)}</ul>
              </div>
            ) : null}
            {current.review ? (
              <div className="flex gap-2">
                <Button size="sm" onClick={() => keep(current)}>Keep</Button>
                <Button size="sm" variant="secondary" onClick={() => forget(current)}>Don't keep</Button>
              </div>
            ) : (
              <Button size="sm" variant="secondary" onClick={() => forget(current)}>Forget</Button>
            )}
            {undone ? <Button size="sm" variant="ghost" onClick={() => { setMemories((rows) => { const next = [...rows]; next.splice(undone.index, 0, undone.memory); return next; }); onRestore?.(undone.memory, undone.index); setUndone(null); setLive(`Restored: ${undone.memory.text}`); }}>Undo</Button> : null}
          </div>
        ) : <p className="text-sm text-slate-500">Nothing open</p>
      }
    >
      <p className="sr-only" aria-live="polite">{live}</p>
      <div className="mb-3 flex flex-wrap items-center gap-2">
        <h2 className="text-sm font-semibold">Memory {saved.length}</h2>
        <Button size="sm" variant={tab === 'saved' ? 'primary' : 'secondary'} onClick={() => setTab('saved')}>Saved</Button>
        <Button size="sm" variant={tab === 'review' ? 'primary' : 'secondary'} onClick={() => setTab('review')}>To review {review.length}</Button>
        <input id="memory-search" aria-label="Search memories" placeholder="Search" className="h-8 rounded-md border px-2 text-sm outline-none focus:border-slate-500" value={query} onChange={(event) => setQuery(event.target.value)} />
        <Button size="sm" onClick={() => setRemembering(true)}>Remember</Button>
      </div>
      {remembering ? (
        <form
          className="mb-3 flex gap-2"
          onSubmit={(event) => {
            event.preventDefault();
            if (!draft.trim()) return;
            const memory: MemoryItem = { id: `m${memories.length + 1}`, text: draft.trim(), source: { kind: 'told', at: 'now', quote: draft.trim() }, uses: 0, usedAt: 'now' };
            setMemories((rows) => [memory, ...rows]);
            select(memory.id);
            onCreate?.(memory);
            setDraft('');
          }}
        >
          <input id="memory-remember" aria-label="Remember" className="h-9 flex-1 rounded-md border px-3 text-sm outline-none focus:border-slate-500" value={draft} onChange={(event) => setDraft(event.target.value)} placeholder="Remember something" onKeyDown={(event) => { if (event.key === 'Escape') setRemembering(false); }} />
          <Button type="submit" size="sm">Save</Button>
        </form>
      ) : null}
      {tab === 'review' ? (
        review.length ? (
          <div className="space-y-2" role="tree" aria-label="Memories to review">
            {review.map((item) => (
              <div key={item.id} role="treeitem" aria-level={1} aria-label={`${item.text}, ${sourceLabel(item)}, ${item.uses}×, ${item.usedAt}`}>
                <button type="button" className="w-full rounded-xl border border-amber-200 bg-amber-50 p-3 text-left text-sm" onClick={() => select(item.id)}>{item.text}</button>
                <div className="mt-2 flex gap-2">
                  <Button size="sm" onClick={() => keep(item)}>Keep</Button>
                  <Button size="sm" variant="secondary" onClick={() => forget(item)}>Don't keep</Button>
                </div>
              </div>
            ))}
          </div>
        ) : <p className="text-sm text-slate-500">Nothing to review</p>
      ) : (
        <div role="tree" aria-label="Saved memories">
          {groups.map((group) => (
            <div key={group.label} className="mb-3" role="treeitem" aria-level={1} aria-expanded={!folded[group.label]} aria-label={`${group.label} ${group.items.length}`}>
              <button type="button" className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500" onClick={() => setFolded((value) => ({ ...value, [group.label]: !value[group.label] }))}>
                {group.label} {group.items.length}
              </button>
              {folded[group.label] ? null : (
                <div className="space-y-1" role="group">
                  {group.items.map((item) => (
                    <button key={item.id} type="button" role="treeitem" aria-level={2} aria-label={`${item.text}, ${sourceLabel(item)}, ${item.uses}×, ${item.usedAt}`} aria-current={open === item.id ? 'true' : undefined} title={item.text} className={cn('w-full rounded-xl border px-3 py-2 text-left text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-accent', open === item.id && 'bg-blue-50')} onClick={() => select(item.id)}>
                      <span className="block">{item.text}</span>
                      <span className="mt-0.5 block text-xs text-slate-500" aria-hidden="true">{sourceLabel(item)} · {item.uses}× · {item.usedAt}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </Guard>
  );
}

const MODEL_NAV = ['Overview', 'Agents', 'Model usage', 'Runs', 'Tools'];
const MODEL_ROWS = [
  { name: 'Sonnet 5.5', maker: 'Anthropic', runs: '6.2k', runChange: '+520', tokens: '21.4M', tokenChange: '+1.9M', cost: '$642', success: '96.2%', last: '2 mins ago', color: '#2563eb', series: [2.1, 2.4, 2.8, 3.1, 3.4, 3.6, 3.9] },
  { name: 'Opus 5.5', maker: 'Anthropic', runs: '1.9k', runChange: '+210', tokens: '14.2M', tokenChange: '+1.1M', cost: '$1.1k', success: '94.8%', last: '4 mins ago', color: '#7c3aed', series: [0.8, 0.9, 1.0, 1.1, 1.2, 1.3, 1.4] },
  { name: 'GPT-6', maker: 'OpenAI', runs: '2.3k', runChange: '−140', tokens: '7.1M', tokenChange: '−400k', cost: '$213', success: '93.1%', last: '13 mins ago', color: '#0f766e', series: [1.4, 1.3, 1.2, 1.2, 1.1, 1.1, 1.1] },
  { name: 'Gemini 3.8 Pro', maker: 'Google', runs: '1.4k', runChange: '+90', tokens: '4.3M', tokenChange: '+300k', cost: '$99', success: '91.7%', last: '21 mins ago', color: '#b45309', series: [0.4, 0.45, 0.5, 0.52, 0.55, 0.58, 0.61] },
  { name: 'Haiku 5.5', maker: 'Anthropic', runs: '410', runChange: '+60', tokens: '1M', tokenChange: '+100k', cost: '$4.10', success: '98.5%', last: '1 hour ago', color: '#be123c', series: [0.08, 0.09, 0.1, 0.11, 0.12, 0.14, 0.15] },
  { name: 'DeepSeek V4', maker: 'DeepSeek', runs: '120', runChange: '−30', tokens: '300k', tokenChange: '−100k', cost: '$0.90', success: '87.5%', last: 'Yesterday', color: '#334155', series: [0.06, 0.05, 0.05, 0.04, 0.04, 0.04, 0.04] },
];

export function AgentModelUsageScreen({
  project = 'Support Copilot',
  projects = [{ name: 'Support Copilot', sub: 'Customer replies' }, { name: 'Billing', sub: 'Invoices and refunds' }],
  onTab,
  onExport,
  loading,
  empty,
  ...base
}: ScreenBaseProps & {
  project?: string;
  projects?: { name: string; sub?: string }[];
  onTab?: (tab: string) => void;
  onExport?: (range: string) => void;
}) {
  const [currentProject, setCurrentProject] = useState(project);
  const [switchOpen, setSwitchOpen] = useState(false);
  const [range, setRange] = useState('Last 7d');
  const [tab, setTab] = useState('Models');
  const [only, setOnly] = useState<string | null>(null);
  const [hidden, setHidden] = useState<string[]>([]);
  const [exported, setExported] = useState(false);
  const shown = MODEL_ROWS.filter((row) => (!only || row.name === only) && !hidden.includes(row.name));
  if (loading) {
    return (
      <ScreenFrame title="Model usage" workspace={base.workspace} user={base.user} onNavigate={base.onNavigate} className={base.className} nav={MODEL_NAV} active="Model usage">
        <div role="status" aria-busy="true" aria-label="Loading model usage" className="grid gap-3 md:grid-cols-4">{[0, 1, 2, 3].map((item) => <div key={item} className="h-20 rounded-2xl bg-slate-100" />)}</div>
      </ScreenFrame>
    );
  }
  if (empty) {
    return (
      <ScreenFrame title="Model usage" workspace={base.workspace} user={base.user} onNavigate={base.onNavigate} className={base.className} nav={MODEL_NAV} active="Model usage">
        <div className="mb-4 grid gap-3 md:grid-cols-4">{['Agent runs', 'Success rate', 'Tokens used', 'Most used model'].map((label) => <StatCard key={label} label={label} value="–" />)}</div>
        <ScreenEmpty title="No runs yet" description="Model usage appears after the first agent run." />
      </ScreenFrame>
    );
  }
  return (
    <Guard title="Model usage" emptyTitle="No model usage yet" {...base} nav={MODEL_NAV} active="Model usage" defaultWorkOpen={false}>
      <div className="mb-3 flex flex-wrap items-center gap-2">
        <Button size="sm" variant="secondary" aria-expanded={switchOpen} onClick={() => setSwitchOpen((value) => !value)}>{currentProject}</Button>
        {switchOpen ? (
          <ul className="rounded-xl border bg-white p-2 text-sm">
            {projects.map((item) => (
              <li key={item.name}>
                <button type="button" className="w-full rounded-md px-2 py-1 text-left" onClick={() => { setCurrentProject(item.name); setSwitchOpen(false); }}>
                  {item.name}
                  {item.sub ? <span className="block text-xs text-slate-500">{item.sub}</span> : null}
                </button>
              </li>
            ))}
          </ul>
        ) : null}
        {['Overview', 'Agents', 'Models', 'Runs', 'Tools', 'Settings'].map((item) => (
          <Button key={item} size="sm" variant={tab === item ? 'primary' : 'secondary'} onClick={() => { setTab(item); onTab?.(item); }}>{item}</Button>
        ))}
        {['Last 7d', 'Last 14d', 'Last 30d', 'Custom'].map((item) => (
          <Button key={item} size="sm" variant={range === item ? 'primary' : 'secondary'} onClick={() => setRange(item)}>{item}</Button>
        ))}
        <Button size="sm" onClick={() => { setExported(true); onExport?.(range); }}>Export</Button>
      </div>
      {exported ? <p className="mb-2 text-sm" role="status">Exported {range}</p> : null}
      <div className="mb-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Agent runs" value="12.4k" change={8} changeLabel="up" />
        <StatCard label="Success rate" value="94.9%" change={1.3} changeLabel="up" />
        <StatCard label="Tokens used" value="48.3M" />
        <StatCard label="Most used model" value="Sonnet 5.5" />
      </div>
      <div className="mb-2 flex flex-wrap gap-2">
        {MODEL_ROWS.map((row) => (
          <button key={row.name} type="button" aria-pressed={!hidden.includes(row.name) && (!only || only === row.name)} className={cn('rounded-md border px-2 py-1 text-xs', (hidden.includes(row.name) || (only && only !== row.name)) && 'opacity-40')} onClick={() => setHidden((rows) => (rows.includes(row.name) ? rows.filter((name) => name !== row.name) : [...rows, row.name]))}>
            {row.name}
          </button>
        ))}
        <Button size="sm" variant="ghost" onClick={() => { setOnly(null); setHidden([]); }}>View all</Button>
      </div>
      <TrendChart
        label="Tokens by model"
        labels={['Nov 19', 'Nov 22', 'Today']}
        series={shown.map((row) => ({ label: row.name, values: [row.series[0], row.series[3], row.series[6]], color: row.color }))}
      />
      <p className="mt-2 text-sm text-slate-500">{only ? `${only} tokens` : 'Tokens by model 48,300,000 +2.9M'} · {range}</p>
      <table className="mt-4 w-full text-left text-sm">
        <caption className="sr-only">Models</caption>
        <thead><tr><th>Model</th><th>Runs</th><th>Tokens</th><th>Cost</th><th>Success</th><th>Last used</th></tr></thead>
        <tbody>
          {MODEL_ROWS.map((row) => (
            <tr key={row.name} className="border-t">
              <td className="py-2">
                <button type="button" aria-label={`${row.name}, ${row.maker}, ${row.runs} runs, ${row.tokens} tokens, ${row.cost}, ${row.success}, ${row.last}`} className="text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent" onClick={() => setOnly((value) => (value === row.name ? null : row.name))}>
                  {row.name}
                  <span className="block text-xs text-slate-500">{row.maker}</span>
                </button>
              </td>
              <td>{row.runs} {row.runChange}</td>
              <td>{row.tokens} {row.tokenChange}</td>
              <td>{row.cost}</td>
              <td>{row.success}</td>
              <td>{row.last}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </Guard>
  );
}

const PERM_NAV = ['Thread', 'Inbox 5', 'Tasks', 'Memory', 'Workspace', 'Schedules', 'Activity', 'Usage', 'Permissions', 'Settings'];
type PermLevel = 'allow' | 'ask' | 'never';
type PermApp = { id: string; name: string; account?: string };
type PermRule = { id: string; app: string; action: string; detail?: string; level: PermLevel; kind: 'read' | 'write' | 'risky'; locked?: boolean; limit?: { value: number; unit: string }; recent?: { what: string; outcome: string; at: string }[] };
const PERM_APPS: PermApp[] = [
  { id: 'gmail', name: 'Gmail', account: 'alex@fieldwork.co' },
  { id: 'slack', name: 'Slack', account: 'affectui workspace' },
  { id: 'github', name: 'GitHub', account: 'fieldwork-labs' },
  { id: 'drive', name: 'Google Drive', account: 'Shared drive · Clients' },
  { id: 'stripe', name: 'Stripe', account: 'Fieldwork GmbH' },
  { id: 'calendar', name: 'Google Calendar', account: 'alex@fieldwork.co' },
  { id: 'browser', name: 'Web Browser' },
];
const PERM_RULES: PermRule[] = [
  { id: 'gmail-read', app: 'gmail', action: 'Read mail', level: 'allow', kind: 'read' },
  { id: 'gmail-draft', app: 'gmail', action: 'Draft replies', level: 'allow', kind: 'write' },
  { id: 'gmail-archive', app: 'gmail', action: 'Archive mail', level: 'allow', kind: 'write' },
  { id: 'gmail-send', app: 'gmail', action: 'Send mail', level: 'ask', kind: 'risky' },
  { id: 'gmail-delete', app: 'gmail', action: 'Delete email', level: 'never', kind: 'risky', locked: true },
  { id: 'slack-read', app: 'slack', action: 'Read channels', level: 'allow', kind: 'read' },
  { id: 'slack-react', app: 'slack', action: 'React in threads', level: 'allow', kind: 'write' },
  { id: 'slack-post', app: 'slack', action: 'Post in threads', level: 'ask', kind: 'risky' },
  { id: 'slack-general', app: 'slack', action: 'Post in #general', detail: 'Slack · 1,284 members', level: 'never', kind: 'risky', locked: true },
  { id: 'gh-read', app: 'github', action: 'Read repos', level: 'allow', kind: 'read' },
  { id: 'gh-comment', app: 'github', action: 'Comment on pull requests', level: 'allow', kind: 'write' },
  { id: 'gh-merge', app: 'github', action: 'Merge to main', level: 'ask', kind: 'risky', locked: true },
  { id: 'gh-deploy', app: 'github', action: 'Deploy to production', level: 'never', kind: 'risky', locked: true },
  { id: 'drive-read', app: 'drive', action: 'Read files', level: 'allow', kind: 'read' },
  { id: 'drive-share', app: 'drive', action: 'Share files', level: 'allow', kind: 'write' },
  { id: 'drive-edit', app: 'drive', action: 'Edit files', level: 'ask', kind: 'write' },
  { id: 'drive-delete', app: 'drive', action: 'Delete files', level: 'never', kind: 'risky', locked: true },
  { id: 'stripe-read', app: 'stripe', action: 'Read payments', level: 'allow', kind: 'read' },
  { id: 'stripe-refund', app: 'stripe', action: 'Issue refunds', level: 'allow', kind: 'risky', limit: { value: 50, unit: '€' }, recent: [{ what: 'Refund 38 € to Hannah Kim – charged twice', outcome: 'Done', at: '2 hours ago' }, { what: 'Refund 240 € to Lumen Studio', outcome: 'Approved', at: 'yesterday' }, { what: 'Refund 12 € to Jo Park', outcome: 'Done', at: '3 days ago' }] },
  { id: 'stripe-price', app: 'stripe', action: 'Change prices', level: 'never', kind: 'risky', locked: true },
  { id: 'cal-read', app: 'calendar', action: 'Read calendar', level: 'allow', kind: 'read' },
  { id: 'cal-create', app: 'calendar', action: 'Create events', level: 'allow', kind: 'write' },
  { id: 'cal-invite', app: 'calendar', action: 'Invite people', level: 'ask', kind: 'risky' },
  { id: 'web-search', app: 'browser', action: 'Search', level: 'allow', kind: 'read' },
  { id: 'web-forms', app: 'browser', action: 'Fill forms', level: 'ask', kind: 'write' },
  { id: 'web-buy', app: 'browser', action: 'Buy things', detail: 'Web · With a saved card', level: 'never', kind: 'risky', locked: true },
];
const LEVEL_WORD: Record<PermLevel, string> = { allow: 'On its own', ask: 'Asks first', never: 'Never' };
const PRESETS = [
  { id: 'Careful', key: 'cautious' as const, copy: 'Reads on its own, asks before it changes anything' },
  { id: 'Balanced', key: 'balanced' as const, copy: 'Works on its own, asks before anything that needs care' },
  { id: 'Hands-off', key: 'handsoff' as const, copy: 'Does everything on its own – except the red lines' },
];

function presetLevel(rule: PermRule, preset: string): PermLevel {
  if (rule.locked) return rule.level;
  if (preset === 'Careful') return rule.kind === 'read' ? 'allow' : 'ask';
  if (preset === 'Hands-off') return 'allow';
  return rule.kind === 'risky' ? 'ask' : 'allow';
}

function countLine(rules: PermRule[]) {
  return {
    allow: rules.filter((rule) => rule.level === 'allow').length,
    ask: rules.filter((rule) => rule.level === 'ask').length,
    never: rules.filter((rule) => rule.level === 'never').length,
  };
}

export function AgentPermissionsScreen({
  apps = PERM_APPS,
  rules: rulesProp,
  defaultApp = 'stripe',
  onChange,
  onPreset,
  onSelect,
  onConnect,
  loading,
  empty,
  ...base
}: ScreenBaseProps & {
  apps?: PermApp[];
  rules?: PermRule[];
  defaultApp?: string | null;
  onChange?: (rule: PermRule) => void;
  onPreset?: (preset: 'cautious' | 'balanced' | 'handsoff') => void;
  onSelect?: (appId: string) => void;
  onConnect?: () => void;
}) {
  const reduced = usePrefersReducedMotion();
  const [preset, setPreset] = useState('Balanced');
  const [rules, setRules] = useState(rulesProp ?? PERM_RULES);
  const [open, setOpen] = useState<string | null>(defaultApp);
  const [menu, setMenu] = useState<string | null>(null);
  const [limit, setLimit] = useState('50');
  const [savedLimit, setSavedLimit] = useState('50');
  const [live, setLive] = useState('');
  const counts = countLine(rules);
  const current = apps.find((app) => app.id === open) ?? null;
  const applyPreset = (value: string) => {
    if (preset === value) {
      setRules(PERM_RULES);
      setLive(`${value} put every action back`);
      return;
    }
    setPreset(value);
    setRules((rows) => rows.map((row) => ({ ...row, level: presetLevel(row, value) })));
    const next = countLine((rulesProp ?? PERM_RULES).map((row) => ({ ...row, level: presetLevel(row, value) })));
    setLive(`${value}: ${next.allow} on its own · asks before ${next.ask} · never ${next.never}`);
    onPreset?.(PRESETS.find((item) => item.id === value)?.key ?? 'balanced');
  };
  const setLevel = (rule: PermRule, level: PermLevel) => {
    if (rule.locked && level === 'allow') return;
    const next = { ...rule, level };
    setRules((rows) => rows.map((row) => row.id === rule.id ? next : row));
    setLive(`${rule.action}: ${LEVEL_WORD[level]}`);
    onChange?.(next);
    setMenu(null);
  };
  if (loading) {
    return (
      <ScreenFrame title="Permissions" workspace={base.workspace} user={base.user} onNavigate={base.onNavigate} className={base.className} nav={PERM_NAV} active="Permissions">
        <div role="status" aria-busy="true" aria-label="Loading permissions" className="mx-auto max-w-[680px] space-y-2">
          {[0, 1, 2, 3].map((item) => <div key={item} className="h-12 rounded-xl bg-slate-100" />)}
        </div>
      </ScreenFrame>
    );
  }
  if (empty) {
    return (
      <ScreenFrame title="Permissions" workspace={base.workspace} user={base.user} onNavigate={base.onNavigate} className={base.className} nav={PERM_NAV} active="Permissions">
        <ScreenEmpty title="No apps connected" description="Connected apps and what the agent may do in each one show up here." action={<Button size="sm" onClick={() => (onConnect ? onConnect() : base.onNavigate?.('Integrations'))}>Connect app</Button>} />
      </ScreenFrame>
    );
  }
  return (
    <ScreenFrame
      title="Permissions"
      workspace={base.workspace}
      user={base.user}
      onNavigate={base.onNavigate}
      className={base.className}
      nav={PERM_NAV}
      active="Permissions"
      defaultWorkOpen={Boolean(open)}
      workTitle="App"
      work={
        current ? (
          <div className="space-y-3 text-sm">
            <h2 className="font-semibold">{current.name}</h2>
            <p className="text-slate-500">{current.account ?? current.name}</p>
            {rules.filter((rule) => rule.app === current.id).map((rule) => (
              <div key={rule.id} className="rounded-xl border p-3">
                <div className="flex items-center justify-between gap-2">
                  <span>{rule.action}{rule.locked ? ' · Red line' : ''}</span>
                  <button
                    type="button"
                    aria-haspopup="menu"
                    aria-expanded={menu === rule.id}
                    aria-label={`${rule.action}, ${LEVEL_WORD[rule.level]}${rule.locked ? ', red line, never on its own' : ''}`}
                    className="rounded-md border px-2 py-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                    onClick={() => setMenu(menu === rule.id ? null : rule.id)}
                  >
                    {LEVEL_WORD[rule.level]}
                  </button>
                </div>
                {menu === rule.id ? (
                  <div role="menu" className="mt-2 rounded-md border p-1" onKeyDown={(event) => { if (event.key === 'Escape') setMenu(null); }}>
                    {(rule.locked ? (['ask', 'never'] as const) : (['allow', 'ask', 'never'] as const)).map((level) => (
                      <button key={level} type="button" role="menuitem" className="block w-full rounded px-2 py-1 text-left" onClick={() => setLevel(rule, level)}>{LEVEL_WORD[level]}</button>
                    ))}
                    {rule.locked ? <p className="px-2 py-1 text-xs text-slate-500">A red line is never on its own.</p> : null}
                  </div>
                ) : null}
                {rule.limit ? (
                  <label className="mt-2 flex items-center gap-2">
                    On its own up to
                    <input
                      aria-label="Refund limit"
                      className="h-8 rounded-md border px-2"
                      style={{ width: `${Math.max(3, limit.length + 2)}ch` }}
                      value={limit}
                      onChange={(event) => setLimit(event.target.value)}
                      onKeyDown={(event) => {
                        if (event.key === 'Enter') { setSavedLimit(limit); setLive(`Issue refunds: On its own up to ${limit} €`); onChange?.({ ...rule, limit: { value: Number(limit), unit: '€' } }); }
                        if (event.key === 'Escape') setLimit(savedLimit);
                      }}
                    />
                    € · asks above
                  </label>
                ) : null}
              </div>
            ))}
            {current.id === 'stripe' ? (
              <section>
                <h3 className="font-medium">Lately</h3>
                <ul className="mt-2 space-y-2">
                  {(rules.find((rule) => rule.id === 'stripe-refund')?.recent ?? []).map((item) => (
                    <li key={item.what}>{item.what}<span className="mt-0.5 block text-xs text-slate-500">Issue refunds · {item.at} · {item.outcome}</span></li>
                  ))}
                </ul>
              </section>
            ) : null}
          </div>
        ) : <p className="text-sm text-slate-500">Open an app to see its actions.</p>
      }
    >
      <div className="mx-auto max-w-[680px]">
        <p className="sr-only" aria-live="polite">{live}</p>
        <p className="mb-4 text-sm text-slate-500">What your agent – and every agent it starts – may do without asking you first</p>
        <h2 className="text-sm font-semibold">How much it does on its own</h2>
        <div role="radiogroup" aria-label="How much it does on its own" className="mt-2 grid gap-2 sm:grid-cols-3" onKeyDown={(event) => {
          const index = PRESETS.findIndex((item) => item.id === preset);
          if (event.key === 'ArrowRight' || event.key === 'ArrowDown') { event.preventDefault(); applyPreset(PRESETS[(index + 1) % PRESETS.length].id); }
          if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') { event.preventDefault(); applyPreset(PRESETS[(index + PRESETS.length - 1) % PRESETS.length].id); }
        }}>
          {PRESETS.map((item) => (
            <button key={item.id} type="button" role="radio" aria-checked={preset === item.id} tabIndex={preset === item.id ? 0 : -1} className={cn('rounded-xl border p-3 text-left text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent', preset === item.id && 'bg-blue-50')} onClick={() => applyPreset(item.id)}>
              <span className="font-medium">{item.id}</span>
              <span className="mt-1 block text-xs text-slate-500">{item.copy}</span>
            </button>
          ))}
        </div>
        <p className="mt-3 text-sm">Does {counts.allow} things on its own · asks before {counts.ask} · never does {counts.never}</p>
        <div className="mt-2 flex h-2 overflow-hidden rounded-full bg-slate-100" aria-hidden="true">
          <span className={cn('bg-emerald-500', !reduced && 'transition-[width] duration-300')} style={{ width: `${(counts.allow / rules.length) * 100}%` }} />
          <span className={cn('bg-amber-400', !reduced && 'transition-[width] duration-300')} style={{ width: `${(counts.ask / rules.length) * 100}%` }} />
          <span className={cn('bg-slate-400', !reduced && 'transition-[width] duration-300')} style={{ width: `${(counts.never / rules.length) * 100}%` }} />
        </div>
        <h2 className="mt-5 text-sm font-semibold">Apps {apps.length}</h2>
        <ul className="mt-2 space-y-2">
          {apps.map((app) => {
            const mine = countLine(rules.filter((rule) => rule.app === app.id));
            const label = `${app.name}${app.account ? `, ${app.account}` : ''}: ${mine.allow} on its own · asks before ${mine.ask}${mine.never ? ` · never ${mine.never}` : ''}`;
            return (
              <li key={app.id}>
                <button type="button" aria-label={label} aria-current={open === app.id ? 'true' : undefined} title={label} className={cn('w-full rounded-xl border px-3 py-2 text-left text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent', open === app.id && 'bg-blue-50')} onClick={() => { setOpen(app.id); onSelect?.(app.id); }}>
                  <span className="flex items-center gap-2">
                    <span className="inline-flex h-6 w-6 items-center justify-center rounded-md bg-slate-100 text-xs">{app.name.slice(0, 1)}</span>
                    <span className="min-w-0 truncate font-medium">{app.name}</span>
                    <span className="truncate text-xs text-slate-500">{app.account}</span>
                  </span>
                  <span className="mt-1 block text-xs">{mine.allow} on its own · asks before {mine.ask}{mine.never ? ` · never ${mine.never}` : ''}</span>
                  <span className="mt-1 flex h-1.5 overflow-hidden rounded-full bg-slate-100" aria-hidden="true">
                    <span className="bg-emerald-500" style={{ width: `${(mine.allow / Math.max(1, mine.allow + mine.ask + mine.never)) * 100}%` }} />
                    <span className="bg-amber-400" style={{ width: `${(mine.ask / Math.max(1, mine.allow + mine.ask + mine.never)) * 100}%` }} />
                    <span className="bg-slate-400" style={{ width: `${(mine.never / Math.max(1, mine.allow + mine.ask + mine.never)) * 100}%` }} />
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
        <section className="mt-5 rounded-2xl border p-4">
          <h2 className="text-sm font-semibold">Red lines</h2>
          <p className="mt-1 text-xs text-slate-500">These always ask – or never happen – whatever you pick above</p>
          <ul className="mt-2 space-y-1 text-sm">
            {rules.filter((rule) => rule.locked).map((rule) => (
              <li key={rule.id}>
                <button type="button" className="w-full rounded-md px-1 py-1 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent" onClick={() => { setOpen(rule.app); onSelect?.(rule.app); }}>
                  {rule.action} · {apps.find((app) => app.id === rule.app)?.name}{rule.detail ? ` · ${rule.detail}` : ''} · {LEVEL_WORD[rule.level]}
                </button>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </ScreenFrame>
  );
}

const REL_NAV = ['Overview', 'Agents', 'Executions', 'Guardrails', 'Releases'];
type ReleaseRow = { id: string; version: string; summary: string; author: string; age: string; status: string; share?: number };
const RELEASES: ReleaseRow[] = [
  { id: 'r15', version: 'v15', summary: 'Shorter answers, a newer model and an order lookup before every answer', author: 'Maya Chen', age: '3h ago', status: 'Rolling out', share: 5 },
  { id: 'r14', version: 'v14', summary: 'Clearer refund wording, and a person takes over after two failed answers', author: 'Leo Park', age: '2d ago', status: 'Live' },
  { id: 'r13', version: 'v13', summary: 'Lower temperature for steadier answers', author: 'Maya Chen', age: '5d ago', status: 'Rolled back' },
  { id: 'r12', version: 'v12', summary: 'Answers in German, French and Spanish', author: 'Sam Rivera', age: '9d ago', status: 'Retired' },
  { id: 'r11', version: 'v11', summary: 'Order status straight from the shop', author: 'Leo Park', age: '14d ago', status: 'Retired' },
  { id: 'r10', version: 'v10', summary: 'First release – triage and answers from the help center', author: 'Sam Rivera', age: '21d ago', status: 'Retired' },
];
const REL_METRICS = [
  { label: 'Runs', live: '1,844', next: '96', change: '', gate: '' },
  { label: 'Success rate', live: '94.1 %', next: '96.8 %', change: '+2.7 pts', gate: '≥ 93.0 %' },
  { label: 'Thumbs down', live: '3.2 %', next: '1.7 %', change: '−1.5 pts', gate: '≤ 5.0 %' },
  { label: 'Latency, p95', live: '6.8s', next: '4.4s', change: '−35.1 %', gate: '≤ 8.0s' },
  { label: 'Cost per run', live: '$0.042', next: '$0.053', change: '+24.6 %', gate: '≤ $0.060' },
  { label: 'Guardrail catches', live: '1.9 %', next: '1.7 %', change: '−0.2 pts', gate: '—' },
];

export function AgentReleasesScreen({
  title = 'Releases',
  defaultOpen = 'r15',
  onPromote,
  onPause,
  onRollback,
  onNewRelease,
  loading,
  empty,
  ...base
}: ScreenBaseProps & {
  title?: string;
  defaultOpen?: string | null;
  onPromote?: (release: ReleaseRow, share: number) => void;
  onPause?: (release: ReleaseRow, paused: boolean) => void;
  onRollback?: (release: ReleaseRow) => void;
  onNewRelease?: () => void;
}) {
  const reduced = usePrefersReducedMotion();
  const stages = [5, 25, 50, 100];
  const [share, setShare] = useState(5);
  const [paused, setPaused] = useState(false);
  const [status, setStatus] = useState('Rolling out');
  const [openId, setOpenId] = useState<string | null>(defaultOpen);
  const [focusId, setFocusId] = useState(defaultOpen ?? 'r15');
  const [countdown, setCountdown] = useState(5);
  const next = stages.find((stage) => stage > share) ?? 100;
  const open = RELEASES.find((item) => item.id === openId) ?? null;
  const current = RELEASES.find((item) => item.id === 'r15')!;
  useEffect(() => {
    if (paused || status !== 'Rolling out' || share >= 100) return;
    const timer = window.setInterval(() => {
      setCountdown((value) => {
        if (value <= 1) {
          setShare((shareNow) => {
            const step = stages.find((stage) => stage > shareNow) ?? 100;
            setStatus(step === 100 ? 'Live' : 'Rolling out');
            return step;
          });
          return 5;
        }
        return value - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [paused, share, status]);
  if (loading) {
    return (
      <ScreenFrame title={title} workspace={base.workspace} user={base.user} onNavigate={base.onNavigate} className={base.className} nav={REL_NAV} active="Releases">
        <div role="status" aria-busy="true" aria-label="Loading releases" className="space-y-2">{[0, 1, 2].map((item) => <div key={item} className="h-12 rounded-xl bg-slate-100" />)}</div>
      </ScreenFrame>
    );
  }
  if (empty) {
    return (
      <ScreenFrame title={title} workspace={base.workspace} user={base.user} onNavigate={base.onNavigate} className={base.className} nav={REL_NAV} active="Releases">
        <ScreenEmpty title="No releases yet" description="A new version shows up here while it rolls out." />
      </ScreenFrame>
    );
  }
  return (
    <ScreenFrame
      title={title}
      workspace={base.workspace}
      user={base.user}
      onNavigate={base.onNavigate}
      className={base.className}
      nav={REL_NAV}
      active="Releases"
      defaultWorkOpen={Boolean(open)}
      workTitle="Release"
      actions={<Button size="sm" onClick={() => onNewRelease?.()}>New release</Button>}
      work={
        open ? (
          <div className="space-y-3 text-sm">
            <h2 className="font-semibold">Release {open.version}</h2>
            <p>{open.summary}</p>
            <p>{open.id === 'r15' ? `${status} · ${share} %` : open.status} · {open.author} · {open.age}</p>
            {open.id === 'r15' ? <p>Rollout {share} % now · {next === 100 ? 'Everyone' : `${next} %`} Next · 50 % · Everyone</p> : null}
            <p className="font-medium">What changed {open.id === 'r15' ? 3 : open.id === 'r14' ? 2 : 1}</p>
            <ul className="space-y-1">
              {open.id === 'r15' ? <><li>Model Claude Sonnet 5 → Claude Sonnet 5.5</li><li>Prompt Answers in at most four sentences</li><li>New tool orders.lookup</li></> : null}
              {open.id === 'r14' ? <><li>Prompt Clearer refund wording</li><li>A person takes over after two failed answers</li></> : null}
              {open.id !== 'r15' && open.id !== 'r14' ? <li>{open.summary}</li> : null}
            </ul>
            <div>
              <p className="font-medium">{open.id === 'r15' ? 'Prompt +2 −1' : 'Prompt'}</p>
              <p>You are the support agent for Northwind.</p>
              {open.id === 'r15' ? (
                <>
                  <p><span className="sr-only">Removed: </span>− Removed: Answer as completely as you can.</p>
                  <p><span className="sr-only">Added: </span>+ Added: Answer in at most four sentences. Offer details on request. Never promise a delivery date.</p>
                  <p><span className="sr-only">Added: </span>+ Added: Look the order up before you answer anything about it.</p>
                </>
              ) : open.id === 'r14' ? (
                <>
                  <p><span className="sr-only">Removed: </span>− Removed: Keep refund answers short.</p>
                  <p><span className="sr-only">Added: </span>+ Added: Explain the refund in plain words, and hand the thread to a person after two failed answers.</p>
                </>
              ) : <p>{open.summary}</p>}
            </div>
          </div>
        ) : <p className="text-sm text-slate-500">Open a release to see the prompt diff.</p>
      }
    >
      <p className="mb-3 text-sm">v15 is rolling out · Support agent</p>
      <div className="mb-3 flex flex-wrap gap-2">
        <Button size="sm" variant="secondary" onClick={() => { const nextPaused = !paused; setPaused(nextPaused); onPause?.(current, nextPaused); }}>{paused ? 'Resume' : 'Pause'}</Button>
        <Button size="sm" variant="secondary" onClick={() => { setShare(0); setStatus('Rolled back'); onRollback?.(current); }}>Roll back</Button>
        <Button size="sm" disabled={paused || share >= 100 || status === 'Rolled back'} onClick={() => { setShare(next); setStatus(next === 100 ? 'Live' : 'Rolling out'); setCountdown(5); onPromote?.(current, next); }}>{share >= 50 ? 'Finish' : `Promote to ${next} %`}</Button>
      </div>
      <p className="mb-2 text-sm" role="status">{share} % of runs on the new version · {paused ? 'Paused' : status === 'Rolled back' ? 'Rolled back' : `Next: ${next} % in ${countdown}s`}</p>
      <div className="mb-2 flex gap-2 text-xs text-slate-500"><span>5 %</span><span>25 %</span><span>50 %</span><span>All</span></div>
      <div role="progressbar" aria-label={`${share} % of runs on the new version`} aria-valuenow={share} aria-valuemin={0} aria-valuemax={100} className="mb-4 h-3 overflow-hidden rounded-full bg-slate-100">
        <div className={cn('h-3 rounded-full bg-accent', !paused && status === 'Rolling out' && !reduced && 'animate-pulse')} style={{ width: `${share}%` }} />
      </div>
      <table className="mb-4 w-full text-sm">
        <caption className="sr-only">v14 and v15 side by side</caption>
        <thead><tr><th className="py-1 text-left">Metric</th><th className="py-1 text-left">v14 / v15</th></tr></thead>
        <tbody>
          {REL_METRICS.map((row) => (
            <tr key={row.label} className="align-top">
              <th className="py-1 pr-2 text-left font-medium">{row.label}</th>
              <td className="py-1">
                <span>v14 {row.live}</span>
                <span> · v15 {row.next}</span>
                {row.change ? <span> · Change {row.change}</span> : null}
                {row.gate ? <span> · Gate {row.gate}</span> : null}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <h2 className="mb-2 text-sm font-semibold">All releases</h2>
      <ol
        className="space-y-2"
        tabIndex={0}
        aria-label="All releases"
        onKeyDown={(event) => {
          const index = RELEASES.findIndex((item) => item.id === focusId);
          if (event.key === 'ArrowDown') { event.preventDefault(); setFocusId(RELEASES[Math.min(RELEASES.length - 1, index + 1)].id); }
          if (event.key === 'ArrowUp') { event.preventDefault(); setFocusId(RELEASES[Math.max(0, index - 1)].id); }
          if (event.key === 'Home') { event.preventDefault(); setFocusId(RELEASES[0].id); }
          if (event.key === 'End') { event.preventDefault(); setFocusId(RELEASES[RELEASES.length - 1].id); }
          if (event.key === 'Enter') { event.preventDefault(); setOpenId((value) => value === focusId ? null : focusId); }
        }}
      >
        {RELEASES.map((item) => (
          <li key={item.id}>
            <button
              type="button"
              aria-label={`${item.version}, ${item.summary}, ${item.id === 'r15' ? `${status} · ${share} %` : item.status}, ${item.author}, ${item.age}`}
              aria-current={focusId === item.id ? 'true' : undefined}
              className={cn('w-full rounded-xl border px-3 py-2 text-left text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent', focusId === item.id && 'bg-blue-50')}
              onClick={() => { setFocusId(item.id); setOpenId(item.id); }}
            >
              <span className="font-medium">{item.version}</span> · {item.summary}
              <span className="mt-1 block text-xs text-slate-500">{item.id === 'r15' ? `${status} · ${share} %` : item.status} · {item.author} · {item.age}</span>
            </button>
          </li>
        ))}
      </ol>
    </ScreenFrame>
  );
}

const ROAD_NAV = ['Overview', 'Agents', 'Roadmap', 'Executions', 'Workflows'];
type RoadLane = { id: string; name: string; agent: string; start: number; target: number; progress: number; health: 'on-track' | 'at-risk' | 'off-track' | 'needs-you' | 'done'; needs?: string; waits?: string };
const ROAD_FROM = 25;
const ROAD_TO = 66;
const ROAD_TODAY = 40;
const ROAD_LANES: RoadLane[] = [
  { id: 'sheets', name: 'Clean up 38 sales sheets', agent: 'Ops', start: 25, target: 29, progress: 1, health: 'done' },
  { id: 'tickets', name: 'Tag 18,000 support tickets', agent: 'Support', start: 26, target: 31, progress: 1, health: 'done' },
  { id: 'invoices', name: 'Import 6,840 invoices into Stripe', agent: 'Ops', start: 27, target: 33, progress: 1, health: 'done' },
  { id: 'slack', name: 'Sync 2,310 Slack threads into the wiki', agent: 'Writer', start: 28, target: 34, progress: 1, health: 'done' },
  { id: 'churn-may', name: 'Churn analysis for May', agent: 'Analyst', start: 29, target: 35, progress: 1, health: 'done' },
  { id: 'node', name: 'Migrate 1,284 repos to Node 22', agent: 'Build', start: 32, target: 48, progress: 0.62, health: 'on-track' },
  { id: 'embed', name: 'Backfill 11.8M product embeddings', agent: 'Build', start: 34, target: 50, progress: 0.41, health: 'at-risk', waits: 'Migrate 1,284 repos to Node 22' },
  { id: 'docs', name: 'Translate the docs into 6 languages', agent: 'Writer', start: 36, target: 54, progress: 0.28, health: 'needs-you', needs: 'Pick the glossary' },
  { id: 'security', name: 'Security review of 340 pull requests', agent: 'Reviewer', start: 37, target: 52, progress: 0.22, health: 'on-track' },
  { id: 'hubspot', name: 'Clean up 4,200 HubSpot contacts', agent: 'Ops', start: 38, target: 49, progress: 0.35, health: 'on-track' },
  { id: 'help', name: 'Answer questions in #help', agent: 'Support', start: 39, target: 66, progress: 0.18, health: 'on-track' },
  { id: 'kpi', name: 'Daily KPI report for the leadership team', agent: 'Analyst', start: 40, target: 66, progress: 0.12, health: 'on-track' },
  { id: 'keys', name: 'Rotate API keys for 48 services', agent: 'Ops', start: 41, target: 47, progress: 0.08, health: 'at-risk' },
  { id: 'notes', name: 'Write the v4 release notes', agent: 'Writer', start: 42, target: 55, progress: 0.18, health: 'off-track' },
  { id: 'branches', name: 'Archive 2,600 stale GitHub branches', agent: 'Build', start: 44, target: 51, progress: 0, health: 'on-track', waits: 'Migrate 1,284 repos to Node 22' },
  { id: 'figma', name: 'Rename 860 Figma components', agent: 'Writer', start: 46, target: 58, progress: 0, health: 'on-track' },
  { id: 'site', name: 'Move the docs to the new site', agent: 'Build', start: 48, target: 62, progress: 0, health: 'on-track', waits: 'Translate the docs into 6 languages' },
  { id: 'soc2', name: 'Collect SOC 2 evidence', agent: 'Reviewer', start: 50, target: 64, progress: 0, health: 'on-track' },
  { id: 'churn-q2', name: 'Churn analysis for Q2', agent: 'Analyst', start: 52, target: 60, progress: 0, health: 'on-track' },
  { id: 'summer', name: 'Summer emails to 48,000 contacts', agent: 'Writer', start: 54, target: 63, progress: 0, health: 'needs-you', needs: 'Approve the send list' },
  { id: 'q3', name: 'Draft the Q3 roadmap', agent: 'Analyst', start: 58, target: 66, progress: 0, health: 'on-track' },
];
const HEALTH_WORD: Record<RoadLane['health'], string> = { 'on-track': 'On track', 'at-risk': 'At risk', 'off-track': 'Off track', 'needs-you': 'Needs you', done: 'Done' };
const HEALTH_DOT: Record<RoadLane['health'], string> = { 'on-track': 'bg-blue-500', 'at-risk': 'bg-orange-400', 'off-track': 'bg-red-400', 'needs-you': 'bg-amber-400', done: 'bg-slate-400' };

function roadDay(day: number) {
  if (day <= 31) return { month: 'May', date: day };
  if (day <= 61) return { month: 'Jun', date: day - 31 };
  return { month: 'Jul', date: day - 61 };
}

export function AgentRoadmapScreen({
  lanes = ROAD_LANES,
  today = '2026-06-09',
  onOpen,
  onAction,
  loading,
  empty,
  ...base
}: ScreenBaseProps & {
  lanes?: RoadLane[];
  from?: string;
  to?: string;
  today?: string;
  onOpen?: (lane: RoadLane) => void;
  onAction?: (lane: RoadLane) => void;
}) {
  const reduced = usePrefersReducedMotion();
  const [filter, setFilter] = useState('all');
  const [filterOpen, setFilterOpen] = useState(false);
  const [openId, setOpenId] = useState<string | null>(null);
  const [focusId, setFocusId] = useState(lanes[0]?.id ?? '');
  const scroller = useRef<HTMLDivElement>(null);
  const laneButtons = useRef<Record<string, HTMLButtonElement | null>>({});
  const agents = [...new Set(lanes.map((lane) => lane.agent))];
  const states = [...new Set(lanes.map((lane) => lane.health))];
  const visible = lanes.filter((lane) => filter === 'all' || lane.health === filter || lane.agent === filter);
  const open = lanes.find((lane) => lane.id === openId) ?? null;
  const days = Array.from({ length: ROAD_TO - ROAD_FROM + 1 }, (_, index) => ROAD_FROM + index);
  const scrollToToday = () => {
    const node = scroller.current;
    if (!node) return;
    if (node.scrollWidth <= node.clientWidth + 8) {
      node.scrollLeft = 0;
      return;
    }
    const todayIndex = ROAD_TODAY - ROAD_FROM;
    const dayWidth = node.scrollWidth / Math.max(days.length, 1);
    node.scrollLeft = Math.max(0, todayIndex * dayWidth - node.clientWidth * 0.45);
  };
  const openLane = (lane: RoadLane) => {
    setOpenId(lane.id);
    setFocusId(lane.id);
    onOpen?.(lane);
  };
  useEffect(() => {
    const frame = window.requestAnimationFrame(() => scrollToToday());
    return () => window.cancelAnimationFrame(frame);
  }, [openId, visible.length]);
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && openId) {
        const id = openId;
        setOpenId(null);
        window.setTimeout(() => laneButtons.current[id]?.focus(), 0);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [openId]);
  if (loading) {
    return (
      <ScreenFrame title="Roadmap" workspace={base.workspace} user={base.user} onNavigate={base.onNavigate} className={base.className} nav={ROAD_NAV} active="Roadmap">
        <div role="status" aria-busy="true" aria-label="Loading roadmap" className="space-y-2">{[0, 1, 2, 3].map((item) => <div key={item} className="h-8 rounded bg-slate-100" />)}</div>
      </ScreenFrame>
    );
  }
  if (empty) {
    return (
      <ScreenFrame title="Roadmap" workspace={base.workspace} user={base.user} onNavigate={base.onNavigate} className={base.className} nav={ROAD_NAV} active="Roadmap">
        <ScreenEmpty title="Nothing planned yet" description="Agent work for the coming weeks will land on this roadmap." />
      </ScreenFrame>
    );
  }
  return (
    <ScreenFrame
      title="Roadmap"
      workspace={base.workspace}
      user={base.user}
      onNavigate={base.onNavigate}
      className={base.className}
      nav={ROAD_NAV}
      active="Roadmap"
      defaultWorkOpen={Boolean(open)}
      workTitle={open ? 'Lane' : undefined}
      panelWidth={{ min: 220, max: 320, default: 240 }}
      sidebarWidth={{ min: 200, max: 280, default: 220 }}
      work={
        open ? (
          <div className="space-y-2 text-sm">
            <h2 className="font-semibold">{open.name}</h2>
            <p>{HEALTH_WORD[open.health]} · {Math.round(open.progress * 100)}% · {open.agent}</p>
            <p>Target {roadDay(open.target).month} {roadDay(open.target).date}</p>
            {open.waits ? <p>Waits on {open.waits}</p> : null}
            {open.needs ? <p>Needs you: {open.needs}</p> : null}
            {open.needs ? <Button size="sm" onClick={() => onAction?.(open)}>{open.needs}</Button> : null}
          </div>
        ) : undefined
      }
      actions={
        <div className="relative">
          <Button size="sm" variant="secondary" aria-expanded={filterOpen} onClick={() => setFilterOpen((value) => !value)}>Filter{filter !== 'all' ? ` · ${HEALTH_WORD[filter as RoadLane['health']] ?? filter}` : ''}</Button>
          {filter !== 'all' ? <button type="button" aria-label="Clear filter" className="ml-1 rounded border px-2 py-1 text-xs" onClick={() => setFilter('all')}>×</button> : null}
          {filterOpen ? (
            <div role="menu" className="absolute right-0 z-10 mt-1 w-44 rounded-md border bg-white p-1 shadow">
              {states.map((state) => <button key={state} type="button" role="menuitem" className="flex w-full items-center gap-2 rounded px-2 py-1 text-left text-sm" onClick={() => { setFilter(state); setFilterOpen(false); }}><span className={cn('h-2 w-2 rounded-full', HEALTH_DOT[state])} aria-hidden="true" />{HEALTH_WORD[state]}</button>)}
              {agents.map((agent) => <button key={agent} type="button" role="menuitem" className="flex w-full items-center gap-2 rounded px-2 py-1 text-left text-sm" onClick={() => { setFilter(agent); setFilterOpen(false); }}><span className="h-2 w-2 rounded-full bg-slate-500" aria-hidden="true" />{agent}</button>)}
            </div>
          ) : null}
        </div>
      }
    >
      <p className="sr-only">Today {today}</p>
      {visible.length ? (
        <div className="flex min-h-[28rem] overflow-y-auto">
          <ol
            className="w-56 shrink-0"
            tabIndex={0}
            aria-label="Roadmap lanes"
            onKeyDown={(event) => {
              const index = visible.findIndex((lane) => lane.id === focusId);
              if (event.key === 'ArrowDown') { event.preventDefault(); const next = visible[Math.min(visible.length - 1, index + 1)]; if (next) { setFocusId(next.id); laneButtons.current[next.id]?.focus(); } }
              if (event.key === 'ArrowUp') { event.preventDefault(); const next = visible[Math.max(0, index - 1)]; if (next) { setFocusId(next.id); laneButtons.current[next.id]?.focus(); } }
              if (event.key === 'Enter') { event.preventDefault(); const lane = visible.find((item) => item.id === focusId); if (lane) openLane(lane); }
            }}
          >
            <li className="sticky top-0 h-10 bg-slate-50" aria-hidden="true" />
            {visible.map((lane) => (
              <li key={lane.id} className="min-h-10">
                <button
                  ref={(node) => { laneButtons.current[lane.id] = node; }}
                  type="button"
                  aria-label={`${lane.name}, ${HEALTH_WORD[lane.health]}, ${Math.round(lane.progress * 100)}%, ${lane.agent}, target ${roadDay(lane.target).month} ${roadDay(lane.target).date}`}
                  aria-current={focusId === lane.id ? 'true' : undefined}
                  className={cn('flex min-h-10 w-full items-center rounded-md px-1 py-1 text-left text-sm leading-snug focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent', focusId === lane.id && 'bg-blue-50', !reduced && 'transition-[opacity,transform]')}
                  onClick={() => openLane(lane)}
                >
                  {lane.name}
                </button>
              </li>
            ))}
          </ol>
          <div ref={scroller} className="min-w-0 flex-1 overflow-x-auto">
            <div className="sticky top-0 z-10 w-full bg-slate-50 text-[9px] text-slate-500">
              <div className="flex h-4">
                {days.map((day) => {
                  const stamp = roadDay(day);
                  return <span key={`m-${day}`} className="min-w-0 flex-1 overflow-visible whitespace-nowrap text-left">{stamp.date === 1 || day === ROAD_FROM ? stamp.month : ''}</span>;
                })}
              </div>
              <div className="flex h-6">
                {days.map((day) => {
                  const stamp = roadDay(day);
                  return <span key={day} className={cn('min-w-0 flex-1 text-center tabular-nums', day === ROAD_TODAY && 'font-semibold text-blue-700')}>{stamp.date}</span>;
                })}
              </div>
            </div>
            <ol className="w-full">
              {visible.map((lane) => {
                const left = ((lane.start - ROAD_FROM) / days.length) * 100;
                const width = Math.max(4, ((lane.target - lane.start + 1) / days.length) * 100);
                const waited = lane.waits ? visible.find((item) => item.name === lane.waits) : undefined;
                return (
                  <li key={lane.id} className="min-h-10">
                    <button
                      type="button"
                      tabIndex={-1}
                      aria-hidden="true"
                      className={cn('flex min-h-10 w-full items-center rounded-md px-1 py-1', focusId === lane.id && 'bg-blue-50')}
                      onClick={() => openLane(lane)}
                    >
                      <span className="relative h-6 w-full rounded bg-slate-100">
                        <span className="absolute inset-y-0 w-px bg-blue-500" style={{ left: `${((ROAD_TODAY - ROAD_FROM) / days.length) * 100}%` }} />
                        {waited ? <span className="absolute top-1/2 h-px bg-slate-400" style={{ left: `${((waited.target - ROAD_FROM) / days.length) * 100}%`, width: `${Math.max(1, ((lane.start - waited.target) / days.length) * 100)}%` }} /> : null}
                        <span className="absolute top-1 h-4 rounded bg-slate-200" style={{ left: `${left}%`, width: `${width}%` }} />
                        <span className={cn('absolute top-1 h-4 rounded', HEALTH_DOT[lane.health], !reduced && 'origin-left')} style={{ left: `${left}%`, width: `${width * Math.max(lane.progress, 0.12)}%` }} />
                      </span>
                    </button>
                  </li>
                );
              })}
            </ol>
          </div>
        </div>
      ) : (
        <p className="text-sm">Nothing matches that filter. <button type="button" className="underline" onClick={() => setFilter('all')}>Clear</button></p>
      )}
    </ScreenFrame>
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
