import { Fragment, useMemo, useState, type ReactNode } from 'react';
import { Calendar } from '../components/library/calendar';
import { DataTable } from '../components/library/data-table';
import { FilterMenu } from '../components/library/filter-menu';
import { IntegrationPicker } from '../components/library/integration-picker';
import { Pagination } from '../components/library/pagination';
import { StatCard } from '../components/library/stat-card';
import { TrendChart } from '../components/library/trend-chart';
import { Avatar } from '../ui/avatar';
import { Button } from '../ui/button';
import { cn } from '../lib/cn';
import { ScreenEmpty, ScreenFrame, ScreenLoading } from './frame';
import { accounts } from './fixtures';
import type { AccountRow, ScreenBaseProps } from './types';
import type { ShellVariant } from './frame';

function Guard({
  title,
  loading,
  empty,
  emptyTitle,
  workspace,
  user,
  onNavigate,
  className,
  variant,
  work,
  actions,
  children,
  nav,
  defaultWorkOpen,
  workTitle,
  chats,
  projects,
}: ScreenBaseProps & { title: string; emptyTitle: string; variant?: ShellVariant; work?: ReactNode; actions?: ReactNode; nav?: string[]; defaultWorkOpen?: boolean; workTitle?: string; chats?: { id: string; title: string; folder?: string; pinned?: boolean; unread?: boolean }[]; projects?: string[]; children: ReactNode }) {
  if (loading) return <ScreenFrame title={title} workspace={workspace} user={user} onNavigate={onNavigate} className={className} variant={variant} nav={nav} chats={chats} projects={projects}><ScreenLoading /></ScreenFrame>;
  if (empty) return <ScreenFrame title={title} workspace={workspace} user={user} onNavigate={onNavigate} className={className} variant={variant} nav={nav} chats={chats} projects={projects}><ScreenEmpty title={emptyTitle} /></ScreenFrame>;
  return <ScreenFrame title={title} workspace={workspace} user={user} onNavigate={onNavigate} className={className} variant={variant} nav={nav} chats={chats} projects={projects} work={work} actions={actions} defaultWorkOpen={defaultWorkOpen ?? (Boolean(work) || title.startsWith('App Shell'))} workTitle={workTitle}>{children}</ScreenFrame>;
}

const SIGNAL_LABEL: Record<string, string> = {
  hiring: 'Hiring surge',
  funding: 'New funding',
  launch: 'Product launch',
  market: 'New market',
  growth: 'Team growth',
  leadership: 'New leadership',
};

const SIGNAL_TONE: Record<string, string> = {
  hiring: 'bg-blue-50 text-blue-800',
  funding: 'bg-emerald-50 text-emerald-800',
  launch: 'bg-violet-50 text-violet-800',
  market: 'bg-amber-50 text-amber-800',
  growth: 'bg-cyan-50 text-cyan-800',
  leadership: 'bg-rose-50 text-rose-800',
};

function foundLabel(hours?: number) {
  if (hours == null) return '–';
  if (hours < 24) return `${hours}h ago`;
  return `${Math.round(hours / 24)}d ago`;
}

function FitRing({ fit }: { fit?: number }) {
  const value = Math.max(0, Math.min(100, fit ?? 0));
  return (
    <span className="inline-flex items-center gap-2">
      <span className="relative inline-flex h-8 w-8 items-center justify-center rounded-full border-2 border-emerald-500 text-[10px] font-semibold focus-visible:ring-2 focus-visible:ring-accent">{value}</span>
      <span className="sr-only">Fit {value} of 100</span>
    </span>
  );
}

export function AccountsDatabaseScreen({
  accounts: rows = accounts,
  onOpen,
  ...base
}: ScreenBaseProps & { accounts?: AccountRow[]; onOpen?: (account: AccountRow) => void }) {
  const [sort, setSort] = useState<{ key: 'name' | 'fit' | 'people' | 'found'; dir: 'ascending' | 'descending' }>({ key: 'fit', dir: 'descending' });
  const [active, setActive] = useState(0);
  const [opened, setOpened] = useState<AccountRow | null>(null);
  const [filters, setFilters] = useState<string[]>([]);
  const [page, setPage] = useState(1);
  const pageSize = 12;
  const filtered = useMemo(() => rows.filter((row) => !filters.length || filters.includes(row.signal ?? '')), [filters, rows]);
  const sorted = useMemo(() => [...filtered].sort((a, b) => {
    const dir = sort.dir === 'ascending' ? 1 : -1;
    if (sort.key === 'name') return a.name.localeCompare(b.name) * dir;
    if (sort.key === 'people') return ((a.people ?? -1) - (b.people ?? -1)) * dir;
    if (sort.key === 'found') return ((a.hoursSinceFound ?? 0) - (b.hoursSinceFound ?? 0)) * dir;
    return ((a.fit ?? 0) - (b.fit ?? 0)) * dir;
  }), [filtered, sort]);
  const pageCount = Math.max(1, Math.ceil(sorted.length / pageSize));
  const pageRows = sorted.slice((page - 1) * pageSize, page * pageSize);
  const toggleSort = (key: typeof sort.key) => {
    setSort((current) => current.key === key ? { key, dir: current.dir === 'ascending' ? 'descending' : 'ascending' } : { key, dir: key === 'name' ? 'ascending' : 'descending' });
  };
  const openAccount = (account: AccountRow) => {
    setOpened(account);
    onOpen?.(account);
  };
  return (
    <Guard
      title="Accounts / Database"
      emptyTitle="No accounts yet"
      nav={['Database', 'Accounts', 'People', 'Investors', 'Signals', 'Launches', 'Lists', 'Dashboards']}
      defaultWorkOpen={Boolean(opened)}
      workTitle={opened?.name || (opened ? 'Untitled' : undefined)}
      {...base}
      work={
        opened ? (
          <div className="space-y-3 text-sm">
            <h2 className="text-sm font-semibold" dir="auto">{opened.name || 'Untitled'}</h2>
            <p className="text-slate-500">{opened.industry ?? 'Unknown industry'} · {opened.domain ?? 'No domain'}</p>
            <section>
              <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500">What the agent found</h3>
              <p className="mt-1">{SIGNAL_LABEL[opened.signal ?? ''] ?? 'Unknown signal'} · found {foundLabel(opened.hoursSinceFound)}</p>
              <p className="mt-1">Fit {Math.max(0, Math.min(100, opened.fit ?? 0))} of 100</p>
            </section>
            <section>
              <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500">Company</h3>
              <p className="mt-1">{opened.people != null ? opened.people.toLocaleString() : '–'} people · {opened.country ?? '–'}</p>
              <p className="mt-1">{opened.growth != null ? `${opened.growth > 0 ? '+' : ''}${opened.growth}% in 90 days` : 'Growth unknown'}</p>
              <p className="mt-1">{opened.stage ?? 'Unknown stage'} · founded {opened.founded ?? '–'}</p>
            </section>
            <section>
              <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500">Activity</h3>
              <p className="mt-1 text-slate-500">The research agent last checked this account {foundLabel(opened.hoursSinceFound)}.</p>
            </section>
            <Button size="sm" onClick={() => onOpen?.(opened)}>Open account</Button>
          </div>
        ) : (
          <div>
            <h2 className="text-sm font-semibold">Account</h2>
            <p className="mt-2 text-sm font-medium">No account open</p>
            <p className="mt-1 text-sm text-slate-500">Pick a row to see what the agent found, the company's details and its activity.</p>
          </div>
        )
      }
    >
      <div className="mb-3 flex items-center justify-between gap-2">
        <label className="text-sm">
          <span className="sr-only">Company</span>
          <select
            aria-label="Company"
            className="h-8 rounded-md border px-2 text-sm"
            value={String(active)}
            onChange={(event) => {
              const next = pageRows[Number(event.target.value)];
              if (next) openAccount(next);
            }}
          >
            {pageRows.map((row, index) => <option key={`${row.id}-${index}`} value={String(index)}>{row.name || 'Untitled'}</option>)}
          </select>
        </label>
        <FilterMenu
          title="Filter"
          groups={[{ id: 'signal', title: 'Signal', options: Object.entries(SIGNAL_LABEL).map(([id, title]) => ({ id, title })) }]}
          value={filters}
          onChange={(next) => { setFilters(Array.isArray(next) ? next : Object.values(next).flat()); setPage(1); setActive(0); }}
        />
      </div>
      {base.loading ? null : (
      <div className="overflow-x-auto rounded-2xl border bg-white dark:border-slate-700 dark:bg-slate-900">
      <table className="w-full text-left text-sm">
        <caption className="sr-only">Accounts</caption>
        <thead>
          <tr className="text-xs uppercase tracking-wide text-slate-500">
            <th className="px-4 py-3">#</th>
            <th className="px-4 py-3" aria-sort={sort.key === 'name' ? sort.dir : 'none'}><button type="button" onClick={() => toggleSort('name')}>Company</button></th>
            <th className={cn('px-4 py-3', opened && 'hidden')}>Signal</th>
            <th className={cn('px-3 py-3', opened && 'hidden')} aria-sort={sort.key === 'people' ? sort.dir : 'none'}><button type="button" onClick={() => toggleSort('people')}>People</button></th>
            <th className={cn('px-3 py-3', opened ? 'hidden' : 'hidden md:table-cell')} aria-sort={sort.key === 'found' ? sort.dir : 'none'}><button type="button" onClick={() => toggleSort('found')}>Found</button></th>
            <th className="px-3 py-3" aria-sort={sort.key === 'fit' ? sort.dir : 'none'}><button type="button" onClick={() => toggleSort('fit')}>Fit</button></th>
          </tr>
        </thead>
        <tbody
          tabIndex={0}
          aria-label="Account rows"
          onKeyDown={(event) => {
            if (event.key === 'ArrowDown') {
              event.preventDefault();
              setActive((value) => Math.min(pageRows.length - 1, value + 1));
            }
            if (event.key === 'ArrowUp') {
              event.preventDefault();
              setActive((value) => Math.max(0, value - 1));
            }
            if (event.key === 'Home') {
              event.preventDefault();
              setActive(0);
            }
            if (event.key === 'End') {
              event.preventDefault();
              setActive(pageRows.length - 1);
            }
            if ((event.key === 'Enter' || event.key === ' ') && pageRows[active]) {
              event.preventDefault();
              openAccount(pageRows[active]);
            }
          }}
        >
          {pageRows.map((account, index) => {
            const signal = account.signal ?? '';
            const label = SIGNAL_LABEL[signal] ?? 'Unknown';
            return (
              <tr key={`${account.id}-${index}`} aria-selected={index === active} className={cn('border-t hover:bg-slate-50 motion-reduce:transition-none', index === active && 'bg-blue-50')}>
                <td className="px-3 py-3 text-slate-500">{(page - 1) * pageSize + index + 1}</td>
                <td className="px-3 py-3">
                  <button type="button" className="flex items-center gap-3 text-left" onClick={() => openAccount(account)}>
                    <Avatar name={account.name || '?'} size={32} />
                    <span>
                      <span className="block max-w-[14rem] truncate font-medium" dir="auto" title={account.name || 'Untitled'}>{account.name || 'Untitled'}</span>
                      <span className="block text-xs text-slate-500">{account.country ?? '–'}</span>
                    </span>
                  </button>
                </td>
                <td className={cn('px-2 py-3', opened && 'hidden')}><span className={cn('rounded-full px-2 py-0.5 text-xs', SIGNAL_TONE[signal] ?? 'bg-slate-100 text-slate-600')}>{label}</span></td>
                <td className={cn('whitespace-nowrap px-3 py-3', opened && 'hidden')}>{account.people != null ? <>{account.people.toLocaleString()} <span className="text-xs text-slate-500">{account.growth != null ? `${account.growth > 0 ? '+' : ''}${account.growth}%${opened ? '' : ' in 90 days'}` : '–'}</span></> : '–'}</td>
                <td className={cn('whitespace-nowrap px-3 py-3 text-slate-500', opened ? 'hidden' : 'hidden md:table-cell')}>{foundLabel(account.hoursSinceFound)}</td>
                <td className="px-3 py-3"><FitRing fit={account.fit} /></td>
              </tr>
            );
          })}
        </tbody>
      </table>
      </div>
      )}
      <Pagination aria-label="Pages" page={page} pageCount={pageCount} total={sorted.length} pageSize={pageSize} pageSizes={[12, 25, 50]} onPageChange={setPage} />
      <p className="mt-1 text-xs text-slate-500">Page {page} of {pageCount}</p>
      {opened ? null : (
        <div className="mt-3 text-sm text-slate-500">
          <p className="font-medium text-slate-700">No account open</p>
          <p>Pick a row to see what the agent found, the company's details and its activity.</p>
        </div>
      )}
    </Guard>
  );
}


function ShellPreview({ variant, title, ...base }: ScreenBaseProps & { variant: ShellVariant; title: string }) {
  const [query, setQuery] = useState('');
  const runs = [
    { id: 'r1', name: 'Board prep', status: 'Running' },
    { id: 'r2', name: 'Pricing compare', status: 'Done' },
    { id: 'r3', name: 'Outage reply', status: 'Needs you' },
  ].filter((row) => row.name.toLowerCase().includes(query.toLowerCase()));
  return (
    <Guard
      title={title}
      emptyTitle="Empty workspace"
      variant={variant}
      workspace="affectui"
      nav={['New chat', 'Folders', 'Integrations']}
      defaultWorkOpen
      workTitle="New tab"
      chats={[
        { id: 'board', title: 'Board prep', folder: 'Q3 Campaign', unread: true },
        { id: 'pricing', title: 'Pricing compare', pinned: true },
        { id: 'outage', title: 'Outage reply' },
      ]}
      {...base}
      work={undefined}
    >
      <p className="mb-2 text-sm text-slate-500">Your page goes here</p>
      <p className="mb-3 text-sm text-slate-500">The shell brings both sidebars and the scroll container – put any screen inside.</p>
      <input aria-label="Search runs" className="mb-3 h-9 w-full rounded-md border px-3 text-sm" value={query} onChange={(event) => setQuery(event.target.value)} />
      <DataTable title="Recent runs" columns={[{ key: 'name', label: 'Name' }, { key: 'status', label: 'Status' }]} rows={runs} />
    </Guard>
  );
}

export function AppShellInsetScreen(props: ScreenBaseProps) {
  return <ShellPreview variant="inset" title="App Shell Inset" {...props} />;
}
export function AppShellFlatScreen(props: ScreenBaseProps) {
  return <ShellPreview variant="flat" title="App Shell Flat" {...props} />;
}
export function AppShellFloatingScreen(props: ScreenBaseProps) {
  return <ShellPreview variant="floating" title="App Shell Floating" {...props} />;
}
export function AppShellIslandScreen(props: ScreenBaseProps) {
  return <ShellPreview variant="island" title="App Shell Island" {...props} />;
}

export function AnalyticsScreen(base: ScreenBaseProps) {
  const [range, setRange] = useState('This month');
  const [channel, setChannel] = useState('Online store');
  const channels = [
    { label: 'Online store', share: 48, value: '$576k' },
    { label: 'Marketplace', share: 31, value: '$372k' },
    { label: 'Self-serve', share: 21, value: '$252k' },
  ];
  return (
    <Guard title="Analytics" emptyTitle="No revenue yet" {...base} work={<div className="text-sm"><h2 className="font-semibold">{channel}</h2><p className="mt-2">{channels.find((item) => item.label === channel)?.value} · {channels.find((item) => item.label === channel)?.share}% of revenue</p></div>}>
      <div className="mb-3 flex flex-wrap gap-2">
        {['This week', 'This month', 'This quarter'].map((item) => (
          <Button key={item} size="sm" variant={range === item ? 'primary' : 'secondary'} onClick={() => setRange(item)}>{item}</Button>
        ))}
      </div>
      <p className="mb-3 text-sm text-slate-500">{range}</p>
      <div className="grid gap-3 md:grid-cols-3">
        <StatCard label="Revenue" value={range === 'This week' ? '$280k' : '$1.2M'} change={12} changeLabel="vs last month" />
        <StatCard label="Pipeline" value="$3.4M" change={4} changeLabel="vs last month" />
        <StatCard label="Win rate" value="28%" change={-2} changeLabel="vs last month" />
      </div>
      <div className="mt-4 grid gap-4 lg:grid-cols-[1.4fr_1fr]">
        <TrendChart label="Weekly revenue" series={[{ value: 4 }, { value: 5 }, { value: 7 }, { value: 6 }, { value: 8 }]} />
        <section className="rounded-2xl border bg-white p-4">
          <h2 className="text-sm font-semibold">Revenue by channel</h2>
          <ul className="mt-3 space-y-2 text-sm">
            {channels.map((item) => (
              <li key={item.label}>
                <button type="button" className="w-full text-left" onClick={() => setChannel(item.label)}>
                  <div className="mb-1 flex justify-between"><span>{item.label}</span><span>{item.share}%</span></div>
                  <div className="h-2 rounded-full bg-slate-100"><div className="h-2 rounded-full bg-accent" style={{ width: `${item.share}%` }} /></div>
                </button>
              </li>
            ))}
          </ul>
        </section>
      </div>
      <section className="mt-4 rounded-2xl border bg-white p-4">
        <h2 className="text-sm font-semibold">Breakdown</h2>
        <ul className="mt-3 space-y-2 text-sm">
          <li className="flex justify-between"><span>New</span><span>$410k</span></li>
          <li className="flex justify-between"><span>Expansion</span><span>$520k</span></li>
          <li className="flex justify-between"><span>Renewal</span><span>$270k</span></li>
        </ul>
      </section>
      <section className="mt-4 rounded-2xl border bg-white p-4">
        <h2 className="text-sm font-semibold">Top products</h2>
        <ul className="mt-3 space-y-2 text-sm">
          <li className="flex justify-between"><span>Enterprise</span><span>$640k</span></li>
          <li className="flex justify-between"><span>Growth</span><span>$310k</span></li>
          <li className="flex justify-between"><span>Starter</span><span>$180k</span></li>
        </ul>
      </section>
    </Guard>
  );
}

const CRM_COMPANIES = [
  { id: 'notion', name: 'Notion', category: 'Productivity', domain: 'notion.so', owner: 'Mara Klein', value: 48000, stage: 'Negotiation', contact: 'Today' },
  { id: 'linear', name: 'Linear', category: 'Planning', domain: 'linear.app', owner: 'Jonas Weber', value: 12500, stage: 'Proposal', contact: 'Yesterday' },
  { id: 'figma', name: 'Figma', category: 'Design', domain: 'figma.com', owner: 'Mara Klein', value: 86000, stage: 'Won', contact: 'Mar 6' },
  { id: 'stripe', name: 'Stripe', category: 'Payments', domain: 'stripe.com', owner: 'Lea Braun', value: 124000, stage: 'Qualified', contact: 'Mar 5' },
  { id: 'shopify', name: 'Shopify', category: 'E-commerce', domain: 'shopify.com', owner: 'Jonas Weber', value: 9800, stage: 'New', contact: 'Mar 4' },
  { id: 'vercel', name: 'Vercel', category: 'Developer Tools', domain: 'vercel.com', owner: 'Lea Braun', value: 62000, stage: 'Proposal', contact: 'Mar 3' },
  { id: 'airtable', name: 'Airtable', category: 'Productivity', domain: 'airtable.com', owner: 'Mara Klein', value: 37500, stage: 'Qualified', contact: 'Mar 1' },
  { id: 'hubspot', name: 'HubSpot', category: 'CRM', domain: 'hubspot.com', owner: 'Tom Fischer', value: 21000, stage: 'New', contact: 'Feb 27' },
  { id: 'clickup', name: 'ClickUp', category: 'Planning', domain: 'clickup.com', owner: 'Tom Fischer', value: 6400, stage: 'Lost', contact: 'Feb 25' },
  { id: 'webflow', name: 'Webflow', category: 'Design', domain: 'webflow.com', owner: 'Lea Braun', value: 18900, stage: 'Negotiation', contact: 'Feb 24' },
];

export function CRMScreen({
  companies = CRM_COMPANIES,
  onAdd,
  empty,
  loading,
  ...base
}: ScreenBaseProps & { companies?: typeof CRM_COMPANIES; onAdd?: (view: string) => void }) {
  const [view, setView] = useState('Company CRM');
  const [rows, setRows] = useState(companies);
  const tableRows = view === 'Deals'
    ? rows.map((row) => ({ ...row, name: `${row.name} deal` }))
    : view === 'Contacts'
      ? rows.map((row) => ({ ...row, name: row.owner, category: row.name }))
      : view === 'Renewals'
        ? rows.filter((row) => row.stage === 'Won' || row.stage === 'Negotiation')
        : rows;
  const emptyTitle = view === 'Deals' ? 'No deals yet' : view === 'Contacts' ? 'No contacts yet' : view === 'Renewals' ? 'No renewals yet' : 'No companies yet';
  return (
    <Guard
      title="CRM"
      emptyTitle={emptyTitle}
      {...base}
      empty={false}
      loading={false}
      nav={['Home', 'Companies 284', 'Contacts', 'Deals', 'Reports']}
      projects={['New business', 'Renewals', 'Partnerships']}
      actions={<Button size="sm" onClick={() => { setRows((list) => [...list, { id: `c${list.length}`, name: 'New company', category: 'CRM', domain: 'example.com', owner: 'Alex Morgan', value: 0, stage: 'New', contact: 'Today' }]); onAdd?.(view); }}>Add company</Button>}
    >
      <p className="mb-2 text-sm text-slate-500">Sales / Head of Sales</p>
      <div className="mb-3 flex flex-wrap gap-2" role="tablist" aria-label="CRM views">
        {['Company CRM', 'Deals', 'Contacts', 'Renewals'].map((item) => (
          <button key={item} type="button" role="tab" aria-selected={view === item} className={cn('rounded-md border px-2 py-1 text-sm', view === item && 'bg-blue-50 text-blue-700')} onClick={() => setView(item)}>{item}</button>
        ))}
      </div>
      {loading ? (
        <div role="status" aria-busy="true" aria-label="Loading companies" className="space-y-2">
          <div className="h-8 rounded bg-slate-100" />
          <div className="h-8 rounded bg-slate-100" />
          <div className="h-8 rounded bg-slate-100" />
        </div>
      ) : empty || !tableRows.length ? (
        <ScreenEmpty title={emptyTitle} description="Add a company to start this view." action={<Button size="sm" onClick={() => onAdd?.(view)}>{view === 'Contacts' ? 'Add contact' : 'Add company'}</Button>} />
      ) : (
        <DataTable
          title={view}
          columns={[
            { key: 'name', label: view === 'Contacts' ? 'Contact' : 'Company', type: 'title' },
            { key: 'category', label: 'Category', type: 'tag' },
            { key: 'domain', label: 'Domain', type: 'link' },
            { key: 'owner', label: 'Owner' },
            { key: 'value', label: 'Value', type: 'number' },
            { key: 'stage', label: 'Stage', type: 'tag' },
            { key: 'contact', label: 'Last contact' },
          ]}
          rows={tableRows}
          editable
          onRowsChange={(next) => setRows(next as typeof rows)}
        />
      )}
    </Guard>
  );
}

export function EvalsScreen(base: ScreenBaseProps) {
  const [ran, setRan] = useState(false);
  const [change, setChange] = useState<'pending' | 'accepted' | 'rejected'>('pending');
  const [open, setOpen] = useState('Support reply');
  return (
    <Guard title="Evals" emptyTitle="No evals yet" {...base} actions={<Button size="sm" onClick={() => setRan(true)}>Re-run suite</Button>} work={<div className="text-sm"><h2 className="font-semibold">{open}</h2><p className="mt-2">{open === 'Ticket triage' && !ran ? 'Failed · the draft dropped the figure.' : 'Passed against v13.'}</p></div>}>
      <div className="mb-4 grid gap-3 md:grid-cols-3">
        <StatCard label="Pass rate" value={ran ? '91%' : '86%'} />
        <StatCard label="v12" value="86%" />
        <StatCard label="v13 candidate" value="91%" />
      </div>
      <TrendChart label="Pass rate by version" series={[{ value: 7 }, { value: 8 }, { value: 8 }, { value: ran ? 9 : 8 }]} />
      <section
        className="mb-4 mt-4 rounded-2xl border bg-white p-4"
        tabIndex={0}
        onKeyDown={(event) => {
          if (event.key === 'y') setChange('accepted');
          if (event.key === 'n') setChange('rejected');
        }}
      >
        <h2 className="text-sm font-semibold">Prompt change · v13</h2>
        <p className="mt-2 text-sm">Answer briefly. → Answer briefly and cite the source.</p>
        {change === 'pending' ? (
          <div className="mt-2 flex gap-2">
            <Button size="sm" onClick={() => setChange('accepted')}>Accept</Button>
            <Button size="sm" variant="secondary" onClick={() => setChange('rejected')}>Reject</Button>
          </div>
        ) : <p className="mt-2 text-sm" role="status">Change {change}</p>}
      </section>
      <ul className="space-y-2 text-sm">
        {[{ name: 'Support reply', status: 'Pass' }, { name: 'Ticket triage', status: ran ? 'Pass' : 'Fail' }].map((row) => (
          <li key={row.name}>
            <button type="button" className="flex w-full justify-between rounded-xl border px-3 py-2 text-left" onClick={() => setOpen(row.name)}>
              <span>{row.name}</span><span>{row.status}</span>
            </button>
          </li>
        ))}
      </ul>
    </Guard>
  );
}

export function FoldersOverviewScreen(base: ScreenBaseProps) {
  const [view, setView] = useState<'grid' | 'list'>('grid');
  const [tab, setTab] = useState('Folders');
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState<'name' | 'updated'>('updated');
  const folders = [
    { name: 'Board prep', files: 4, updated: '2h ago' },
    { name: 'Pricing', files: 7, updated: 'Yesterday' },
    { name: 'Research', files: 12, updated: '3d ago' },
  ]
    .filter((folder) => folder.name.toLowerCase().includes(query.toLowerCase()))
    .sort((a, b) => (sort === 'name' ? a.name.localeCompare(b.name) : a.updated.localeCompare(b.updated)));
  return (
    <Guard title="Folders" emptyTitle="No folders yet" {...base}>
      <div className="mb-3 flex flex-wrap gap-2">
        {['Folders', 'Templates'].map((item) => (
          <Button key={item} size="sm" variant={tab === item ? 'primary' : 'secondary'} onClick={() => setTab(item)}>{item}</Button>
        ))}
        <input aria-label="Search folders" className="h-8 rounded-md border px-2 text-sm" value={query} onChange={(event) => setQuery(event.target.value)} />
        <Button size="sm" variant={sort === 'name' ? 'primary' : 'secondary'} onClick={() => setSort('name')}>Sort by name</Button>
        <Button size="sm" variant={view === 'grid' ? 'primary' : 'secondary'} onClick={() => setView('grid')}>Grid</Button>
        <Button size="sm" variant={view === 'list' ? 'primary' : 'secondary'} onClick={() => setView('list')}>List</Button>
      </div>
      {tab === 'Templates' ? (
        <ul className="mb-3 grid gap-2 md:grid-cols-3 text-sm">
          {['Board memo', 'Pricing sheet', 'Research brief'].map((item) => (
            <li key={item}>
              <button type="button" className="w-full rounded-xl border p-3 text-left" onClick={() => base.onNavigate?.('Folder')}>{item}</button>
            </li>
          ))}
        </ul>
      ) : (
        <ul className={view === 'grid' ? 'grid gap-3 md:grid-cols-3' : 'space-y-2'}>
          {folders.map((folder) => (
            <li key={folder.name}>
              <button type="button" className="w-full rounded-2xl border bg-white p-4 text-left" onClick={() => base.onNavigate?.('Folder')}>
                <strong>{folder.name}</strong>
                <p className="mt-1 text-sm text-slate-500">{folder.files} files · {folder.updated}</p>
              </button>
            </li>
          ))}
        </ul>
      )}
    </Guard>
  );
}

export function FoldersDetailScreen(base: ScreenBaseProps) {
  const [open, setOpen] = useState('board-memo.md');
  const files = [
    { name: 'board-memo.md', preview: 'Q3 board update draft' },
    { name: 'pricing.csv', preview: 'plan,price,region' },
    { name: 'sources.md', preview: 'Three public pricing pages' },
  ];
  const current = files.find((file) => file.name === open) ?? files[0];
  return (
    <Guard title="Board prep" emptyTitle="This folder is empty" {...base} work={<div className="text-sm"><h2 className="font-semibold">{current.name}</h2><p className="mt-2">{current.preview}</p></div>}>
      <p className="mb-3 text-sm">
        <button type="button" className="underline" onClick={() => base.onNavigate?.('Folders')}>Folders</button>
        {' / Board prep'}
      </p>
      <ul className="grid gap-3 md:grid-cols-3">
        {files.map((file) => (
          <li key={file.name}>
            <button type="button" className={cn('w-full rounded-2xl border bg-white p-4 text-left', open === file.name && 'bg-blue-50')} onClick={() => setOpen(file.name)}>
              <strong>{file.name}</strong>
              <p className="mt-2 rounded-lg bg-slate-50 p-2 text-xs text-slate-500">{file.preview}</p>
            </button>
          </li>
        ))}
      </ul>
    </Guard>
  );
}

export function IntegrationsScreen(base: ScreenBaseProps) {
  const [query, setQuery] = useState('');
  const [request, setRequest] = useState('');
  const [note, setNote] = useState('');
  const apps = [
    { id: 'mail', name: 'Mail', category: 'Communication' },
    { id: 'docs', name: 'Docs', category: 'Files' },
    { id: 'calendar', name: 'Calendar', category: 'Communication' },
    { id: 'github', name: 'GitHub', category: 'Engineering' },
    { id: 'stripe', name: 'Stripe', category: 'Billing' },
    { id: 'linear', name: 'Linear', category: 'Engineering' },
  ].filter((app) => app.name.toLowerCase().includes(query.toLowerCase()));
  return (
    <Guard title="Integrations" emptyTitle="No apps yet" {...base}>
      <div className="mb-3 flex flex-wrap gap-2">
        <input aria-label="Search integrations" className="h-9 min-w-[12rem] flex-1 rounded-md border px-3 text-sm" value={query} onChange={(event) => setQuery(event.target.value)} />
        <form
          className="flex gap-2"
          onSubmit={(event) => {
            event.preventDefault();
            if (!request.trim()) return;
            setNote(`Requested ${request.trim()}`);
            setRequest('');
          }}
        >
          <input aria-label="Request integration" className="h-9 rounded-md border px-2 text-sm" value={request} onChange={(event) => setRequest(event.target.value)} />
          <Button type="submit" size="sm" variant="secondary">Request</Button>
        </form>
      </div>
      <IntegrationPicker integrations={apps} />
      {note ? <p className="mt-2 text-sm" role="status">{note}</p> : null}
    </Guard>
  );
}

const KANBAN_COLUMNS = [
  { id: 'low', label: 'Low priority', tone: 'low' as const },
  { id: 'medium', label: 'Medium priority', tone: 'medium' as const },
  { id: 'high', label: 'High priority', tone: 'high' as const },
  { id: 'done', label: 'Completed', tone: 'done' as const },
];
const KANBAN_CARDS = [
  { id: 'k1', column: 'low', title: 'Reset password flow issue', description: "Users who signed up with Google but later added a password can't reset it.", status: 'Ready for review', comments: 32, attachments: 1 },
  { id: 'k2', column: 'low', title: 'Avatar upload ignores crop', description: 'The cropped area is shown in the editor, but the full image is saved.', status: 'In progress', comments: 8, attachments: 2 },
  { id: 'k3', column: 'low', title: 'Export settings to CSV', description: 'Admins want to download the workspace settings as a CSV for their audits.', status: 'In progress', comments: 6, attachments: 1 },
  { id: 'k4', column: 'medium', title: 'Session tokens expire too early', description: 'Sessions end after 20 minutes instead of the expected 24 hours, so people sign in again and again.', status: 'Needs attention', comments: 32, attachments: 1 },
  { id: 'k5', column: 'medium', title: 'Broken password reset link', description: 'Reset emails go out, but the magic link opens a 404 page.', status: 'Ready for review', comments: 32, attachments: 1 },
  { id: 'k6', column: 'medium', title: 'Slow dashboard load', description: 'The analytics dashboard takes 6–8 seconds to render.', status: 'Ready for review', comments: 14, attachments: 1 },
  { id: 'k7', column: 'high', title: 'Checkout fails on Safari', description: "Customers on Safari 17 can't complete a purchase in the checkout flow.", status: 'Needs attention', comments: 32, attachments: 1 },
  { id: 'k8', column: 'high', title: 'Video calls drop after 10 minutes', description: 'Calls with more than four people end without a warning after about ten minutes.', status: 'Needs attention', comments: 18, attachments: 2 },
  { id: 'k9', column: 'high', title: 'Webhook retries pile up', description: 'Failed deliveries retry every second instead of backing off, and the queue keeps growing.', status: 'Ready for review', comments: 9, attachments: 1 },
  { id: 'k10', column: 'done', title: 'WebSocket disconnects', description: 'Live updates stopped after the connection idled for a minute.', status: 'Fixed', comments: 32, attachments: 0 },
  { id: 'k11', column: 'done', title: 'Mobile app crash on login', description: 'Order creation failed now and then, leaving people with lost carts.', status: 'Fixed', comments: 32, attachments: 0 },
];

export function KanbanBoardScreen({
  columns = KANBAN_COLUMNS,
  cards: initial = KANBAN_CARDS,
  empty,
  loading,
  ...base
}: ScreenBaseProps & { columns?: typeof KANBAN_COLUMNS; cards?: typeof KANBAN_CARDS }) {
  const [view, setView] = useState<'board' | 'list'>('board');
  const [tab, setTab] = useState<'all' | 'open' | 'completed'>('all');
  const [filterOpen, setFilterOpen] = useState(false);
  const [sortOpen, setSortOpen] = useState(false);
  const [filter, setFilter] = useState('All');
  const [sort, setSort] = useState<'title' | 'status'>('title');
  const [open, setOpen] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);
  const [draft, setDraft] = useState('');
  const [cards, setCards] = useState(initial);
  const [activity, setActivity] = useState<string[]>([]);
  const move = (id: string, column: string) => {
    setCards((rows) => rows.map((row) => (row.id === id ? { ...row, column } : row)));
    setActivity((rows) => [`Moved to ${columns.find((item) => item.id === column)?.label ?? column}`, ...rows]);
  };
  const visible = cards
    .filter((card) => (tab === 'all' ? true : tab === 'completed' ? card.column === 'done' : card.column !== 'done'))
    .filter((card) => filter === 'All' || card.status === filter)
    .sort((a, b) => a[sort].localeCompare(b[sort]));
  const current = cards.find((card) => card.id === open);
  const createIssue = () => {
    if (!draft.trim()) return;
    setCards((rows) => [...rows, { id: `k${rows.length + 1}`, column: 'low', title: draft.trim(), description: 'New issue', status: 'In progress', comments: 0, attachments: 0 }]);
    setDraft('');
    setCreating(false);
  };
  return (
    <Guard
      title="Kanban"
      emptyTitle="No tasks yet"
      {...base}
      empty={false}
      loading={false}
      nav={['Inbox 3', 'Activity 2', 'My issues', 'Board', 'Projects']}
      projects={['Password reset emails failing', 'Payments failing for some users', 'Dashboard loads slowly']}
      work={current ? (
        <div className="space-y-2 text-sm">
          <label className="grid gap-1">Title<input className="h-8 rounded-md border px-2" value={current.title} onChange={(event) => { setCards((rows) => rows.map((row) => (row.id === current.id ? { ...row, title: event.target.value } : row))); setActivity((rows) => ['Edited the title', ...rows]); }} /></label>
          <label className="grid gap-1">Description<textarea className="min-h-16 rounded-md border p-2" value={current.description} onChange={(event) => { setCards((rows) => rows.map((row) => (row.id === current.id ? { ...row, description: event.target.value } : row))); setActivity((rows) => ['Edited the description', ...rows]); }} /></label>
          <p>{current.status} · {current.comments} comments · {current.attachments} attachments</p>
          <ul className="text-xs text-slate-500">{activity.map((item) => <li key={item}>{item}</li>)}</ul>
        </div>
      ) : <p className="text-sm text-slate-500">Open a card to edit it.</p>}
    >
      <p className="mb-2 text-sm text-slate-500">Inbox / Overview</p>
      <div className="mb-3 flex flex-wrap items-center gap-2">
        <div className="relative">
          <Button size="sm" variant="secondary" aria-expanded={filterOpen} onClick={() => setFilterOpen((value) => !value)}>Filter</Button>
          {filterOpen ? (
            <div role="menu" aria-label="Filter" className="absolute z-10 mt-1 rounded-xl border bg-white p-1 text-sm shadow-md">
              {['All', 'Ready for review', 'In progress', 'Needs attention', 'Fixed'].map((item) => (
                <button key={item} type="button" role="menuitemradio" aria-checked={filter === item} className="block w-full rounded-md px-2 py-1 text-left" onClick={() => { setFilter(item); setFilterOpen(false); }}>{item}</button>
              ))}
            </div>
          ) : null}
        </div>
        <div className="relative">
          <Button size="sm" variant="secondary" aria-expanded={sortOpen} onClick={() => setSortOpen((value) => !value)}>Sort by</Button>
          {sortOpen ? (
            <div role="menu" aria-label="Sort by" className="absolute z-10 mt-1 rounded-xl border bg-white p-1 text-sm shadow-md">
              {(['title', 'status'] as const).map((item) => (
                <button key={item} type="button" role="menuitemradio" aria-checked={sort === item} className="block w-full rounded-md px-2 py-1 text-left" onClick={() => { setSort(item); setSortOpen(false); }}>{item}</button>
              ))}
            </div>
          ) : null}
        </div>
        <div role="radiogroup" aria-label="View" className="flex gap-1">
          <button type="button" role="radio" aria-checked={view === 'board'} className={cn('rounded-md border px-2 py-1 text-sm', view === 'board' && 'bg-blue-50')} onClick={() => setView('board')}>Board</button>
          <button type="button" role="radio" aria-checked={view === 'list'} className={cn('rounded-md border px-2 py-1 text-sm', view === 'list' && 'bg-blue-50')} onClick={() => setView('list')}>List</button>
        </div>
        {(['all', 'open', 'completed'] as const).map((item) => (
          <Button key={item} size="sm" variant={tab === item ? 'primary' : 'secondary'} onClick={() => setTab(item)}>
            {item === 'all' ? 'All tasks 11' : item === 'open' ? 'Open 9' : 'Completed 2'}
          </Button>
        ))}
        <Button size="sm" onClick={() => setCreating(true)}>New task</Button>
      </div>
      {creating ? (
        <div role="dialog" aria-label="New issue" className="mb-3 rounded-2xl border bg-white p-3 shadow-md" onKeyDown={(event) => { if (event.key === 'Escape') setCreating(false); if ((event.metaKey || event.ctrlKey) && event.key === 'Enter') createIssue(); }}>
          <input aria-label="New issue" className="h-9 w-full rounded-md border px-3 text-sm" value={draft} onChange={(event) => setDraft(event.target.value)} autoFocus />
          <div className="mt-2 flex gap-2">
            <Button size="sm" onClick={createIssue}>Create</Button>
            <Button size="sm" variant="secondary" onClick={() => setCreating(false)}>Cancel</Button>
          </div>
        </div>
      ) : null}
      {loading ? <div role="status" aria-busy="true" aria-label="Loading tasks" className="h-24 rounded-xl bg-slate-100" /> : null}
      {empty || !visible.length ? <ScreenEmpty title="No tasks yet" description="Issues you add show up on this board." action={<Button size="sm" onClick={() => setCreating(true)}>New task</Button>} /> : null}
      {!loading && !empty && visible.length && view === 'list' ? (
        <ul className="space-y-2 text-sm">{visible.map((card) => <li key={card.id}><button type="button" className="w-full rounded-xl border px-3 py-2 text-left" onClick={() => setOpen(card.id)} onKeyDown={(event) => { if (event.key === 'Enter') setOpen(card.id); }}>{card.title} · {card.status}</button></li>)}</ul>
      ) : null}
      {!loading && !empty && visible.length && view === 'board' ? (
        <div className="flex gap-3 overflow-x-auto">
          {columns.map((column) => (
            <section
              key={column.id}
              aria-label={column.label}
              className="min-w-56 rounded-2xl border bg-slate-50 p-3"
              onDragOver={(event) => event.preventDefault()}
              onDrop={(event) => {
                const id = event.dataTransfer.getData('text/plain');
                if (id) move(id, column.id);
              }}
            >
              <h2 className="mb-2 text-sm font-semibold">{column.label} {visible.filter((card) => card.column === column.id).length}</h2>
              {visible.filter((card) => card.column === column.id).map((card) => (
                <article
                  key={card.id}
                  draggable
                  tabIndex={0}
                  aria-label={card.title}
                  className="mb-2 rounded-xl border bg-white p-3 text-sm"
                  onDragStart={(event) => event.dataTransfer.setData('text/plain', card.id)}
                  onKeyDown={(event) => { if (event.key === 'Enter') setOpen(card.id); }}
                >
                  <button type="button" aria-label={card.title} className="w-full text-left" onClick={() => setOpen(card.id)}>
                    <p className="font-medium">{card.title}</p>
                    <p className="mt-1 text-xs text-slate-500">{card.description}</p>
                    <p className="mt-1 text-xs">{card.status} · {card.comments} · {card.attachments}</p>
                  </button>
                </article>
              ))}
            </section>
          ))}
        </div>
      ) : null}
    </Guard>
  );
}

type MailItem = { id: string; from: string; email: string; subject: string; body: string; group: 'needs' | 'drafted' | 'updates'; label: string; when: string; unread?: boolean; attachment?: string; draft?: string };
const MAIL: MailItem[] = [
  { id: 'm1', from: 'Priya Raman', email: 'priya@northwind.example', subject: 'Contract renewal – can we lock in the annual price?', body: "Hi there, our renewal is coming up at the end of the month. Before we sign for another year we'd like to know if the annual price can stay where it is.", group: 'needs', label: 'Customer', when: '12m', unread: true },
  { id: 'm2', from: 'Marco Bellini', email: 'marco@partner.example', subject: 'Partnership proposal for Q1', body: "We loved working with your team on the launch. We'd like to propose a co-marketing campaign for Q1.", group: 'needs', label: 'Partner', when: '48m', unread: true, attachment: 'Q1 outline.pdf' },
  { id: 'm3', from: 'Security team', email: 'security@affectui.example', subject: 'New sign-in from an unknown device', body: 'We noticed a sign-in to the admin account from a new device in Lisbon, Portugal.', group: 'needs', label: 'Security', when: '1h', unread: true },
  { id: 'm4', from: 'Jonas Weber', email: 'jonas@billing.example', subject: 'Invoice #2041 shows the wrong VAT number', body: 'The invoice we got this morning has our old VAT number on it.', group: 'drafted', label: 'Billing', when: '6m', draft: 'I attached a corrected invoice with the current VAT number.' },
  { id: 'm5', from: 'Aiko Tanaka', email: 'aiko@product.example', subject: 'Question about the API rate limits', body: "We're planning a bigger import next week – around 2 million records.", group: 'drafted', label: 'Product', when: '34m', draft: 'A one-day raise is available. I drafted the steps.' },
  { id: 'm6', from: 'Lena Fischer', email: 'lena@customer.example', subject: "Can we move Thursday's demo?", body: 'Could we move the demo from Thursday 2pm to Friday morning?', group: 'drafted', label: 'Customer', when: '1h', draft: 'Friday 10:00 works. I drafted the confirmation.' },
  { id: 'm7', from: 'Tom Okafor', email: 'tom@team.example', subject: 'Notes from the design review', body: 'The new onboarding is good to go, the settings pages need one more pass on spacing.', group: 'drafted', label: 'Team', when: '3h', draft: 'Thanks Tom. I drafted a reply with the spacing follow-up.' },
  { id: 'm8', from: 'Ledgerly', email: 'hello@ledgerly.example', subject: 'Your December statement is ready', body: 'Your statement for December is ready to download. Total charged: $1,284.00 across 3 cards.', group: 'updates', label: 'Billing', when: '4h', attachment: 'Statement-Dec.pdf' },
  { id: 'm9', from: 'Orbit Freight', email: 'news@orbit.example', subject: "We're now shipping to 4 new countries", body: 'Starting today we ship to Poland, Czechia, Austria and Hungary.', group: 'updates', label: 'Product', when: '6h' },
  { id: 'm10', from: 'Northwind', email: 'ops@northwind.example', subject: 'Workspace export finished', body: 'The weekly export finished and is ready to download.', group: 'updates', label: 'Customer', when: '8h' },
  { id: 'm11', from: 'Status page', email: 'status@affectui.example', subject: 'Scheduled maintenance on Sunday', body: 'We will pause writes for 20 minutes on Sunday at 02:00 UTC.', group: 'updates', label: 'Team', when: '1d' },
];

export function MailInboxScreen({ mail = MAIL, onSend, empty, loading, ...base }: ScreenBaseProps & { mail?: MailItem[]; onSend?: (mail: MailItem, text: string) => void }) {
  const groups = [
    { id: 'needs', title: 'Needs you' },
    { id: 'drafted', title: 'Reply drafted' },
    { id: 'updates', title: 'Updates' },
  ] as const;
  const [folded, setFolded] = useState<string[]>([]);
  const [open, setOpen] = useState<MailItem | null>(null);
  const [reply, setReply] = useState('');
  const [sent, setSent] = useState('');
  const [picked, setPicked] = useState<string[]>([]);
  const [active, setActive] = useState(0);
  const [menu, setMenu] = useState<string | null>(null);
  const visible = mail;
  const openMail = (item: MailItem) => {
    setOpen(item);
    setReply(item.draft ?? '');
  };
  return (
    <Guard
      title="Mail / Inbox"
      emptyTitle="Inbox zero"
      {...base}
      empty={false}
      loading={false}
      nav={['Inbox 4', 'Starred', 'Drafts 4', 'Sent', 'Archive']}
      projects={['Customers', 'Billing', 'Product']}
      defaultWorkOpen={Boolean(open)}
      workTitle={open?.subject}
      work={
        open ? (
          <div className="space-y-2 text-sm">
            <h2 className="font-semibold" dir="auto">{open.subject}</h2>
            <p dir="auto">{open.from} · {open.label}</p>
            <p>{open.body}</p>
            {open.attachment ? <button type="button" className="underline">{open.attachment}</button> : null}
            <label className="grid gap-1">
              Reply
              <textarea
                className="min-h-20 rounded-md border p-2"
                value={reply}
                onChange={(event) => setReply(event.target.value)}
                onKeyDown={(event) => {
                  if ((event.metaKey || event.ctrlKey) && event.key === 'Enter') {
                    onSend?.(open, reply);
                    setSent(`Sent to ${open.from}`);
                  }
                }}
              />
            </label>
            <Button size="sm" onClick={() => { onSend?.(open, reply); setSent(`Sent to ${open.from}`); }}>Send</Button>
            {sent ? <p role="status">{sent}</p> : null}
          </div>
        ) : undefined
      }
    >
      <div className="mb-3 flex flex-wrap items-center gap-2">
        <p className="text-sm text-slate-500">Mail / Inbox · hello@affectui.com</p>
        <Button size="sm" variant="secondary">Filter</Button>
        <Button size="sm" variant="secondary">Smart inbox</Button>
        <Button size="sm">New mail</Button>
        {picked.length ? <p className="text-xs" aria-live="polite">{picked.length} picked</p> : null}
      </div>
      {loading ? <div role="status" aria-busy="true" aria-label="Loading mail" className="h-24 rounded-xl bg-slate-100" /> : null}
      {empty || !visible.length ? <ScreenEmpty title="Inbox zero" description="New mail shows up here." /> : null}
      {!loading && !empty && visible.length ? (
        <table className="w-full text-left text-sm">
          <thead>
            <tr>
              <th className="py-2"><input type="checkbox" aria-label="Select all" checked={picked.length === visible.length} ref={(node) => { if (node) node.indeterminate = picked.length > 0 && picked.length < visible.length; }} onChange={() => setPicked(picked.length === visible.length ? [] : visible.map((item) => item.id))} /></th>
              <th>From</th>
              <th>Message</th>
              <th>Label</th>
              <th>Received</th>
            </tr>
          </thead>
          <tbody
            tabIndex={0}
            aria-label="Mail list"
            onKeyDown={(event) => {
              if (event.key === 'ArrowDown') { event.preventDefault(); setActive((value) => Math.min(visible.length - 1, value + 1)); }
              if (event.key === 'ArrowUp') { event.preventDefault(); setActive((value) => Math.max(0, value - 1)); }
              if (event.key === 'Home') { event.preventDefault(); setActive(0); }
              if (event.key === 'End') { event.preventDefault(); setActive(visible.length - 1); }
              if (event.key === 'Enter') { event.preventDefault(); openMail(visible[active]); }
              if (event.key === ' ') { event.preventDefault(); const id = visible[active].id; setPicked((current) => current.includes(id) ? current.filter((item) => item !== id) : [...current, id]); }
              if ((event.key === 'F10' && event.shiftKey) || event.key === 'ContextMenu') { event.preventDefault(); setMenu(visible[active].id); }
            }}
          >
            {groups.map((group) => (
              <Fragment key={group.id}>
                <tr>
                  <td colSpan={5}>
                    <button type="button" aria-expanded={!folded.includes(group.id)} className="flex w-full items-center justify-between py-2 text-sm font-semibold" onClick={() => setFolded((rows) => rows.includes(group.id) ? rows.filter((item) => item !== group.id) : [...rows, group.id])}>
                      {group.title} {visible.filter((item) => item.group === group.id).length}
                    </button>
                  </td>
                </tr>
                {folded.includes(group.id) ? null : visible.filter((item) => item.group === group.id).map((item) => {
                  const index = visible.findIndex((row) => row.id === item.id);
                  return (
                    <tr key={item.id} aria-selected={picked.includes(item.id)} className={cn(index === active && 'bg-blue-50')} onClick={() => { setActive(index); openMail(item); }}>
                      <td className="py-2"><input type="checkbox" aria-label={`Pick ${item.subject}`} checked={picked.includes(item.id)} onChange={() => setPicked((current) => current.includes(item.id) ? current.filter((id) => id !== item.id) : [...current, item.id])} onClick={(event) => event.stopPropagation()} /></td>
                      <td dir="auto" className={item.unread ? 'font-semibold' : ''}>{item.unread ? <span className="mr-1 text-blue-600" aria-label="Unread">●</span> : null}{item.from}</td>
                      <td dir="auto" className="max-w-xl"><span className="font-medium">{item.subject}</span> <span className="text-slate-500">{item.body}</span>{item.attachment ? <span className="ml-1 text-xs">Attachment: {item.attachment}</span> : null}{item.draft ? <span className="ml-1 text-xs">Draft ready</span> : null}</td>
                      <td>{item.label}</td>
                      <td>{item.when}</td>
                    </tr>
                  );
                })}
              </Fragment>
            ))}
          </tbody>
        </table>
      ) : null}
      {menu ? (
        <div role="menu" aria-label="Mail actions" className="mt-2 rounded-xl border bg-white p-1 text-sm shadow-md">
          {['Mark as read', 'Star', 'Label', 'Move to a group', 'Snooze', 'Archive', 'Delete'].map((item) => (
            <button key={item} type="button" role="menuitem" className="block w-full rounded-md px-2 py-1 text-left" onClick={() => setMenu(null)}>{item}</button>
          ))}
        </div>
      ) : null}
    </Guard>
  );
}

export function PullRequestsListScreen(base: ScreenBaseProps) {
  const pulls = [
    { id: 'pr1', number: 485, title: 'Email the owner when usage crosses 80%', author: 'Writer', checks: '3/6', review: 'Review required', size: '+168 −4', state: 'open', branch: 'feature' },
    { id: 'pr2', number: 482, title: 'Screens reference pass', author: 'Writer', checks: 'Running', review: 'Waiting', size: '+860 −40', state: 'open', branch: 'feature' },
    { id: 'pr3', number: 481, title: 'Add screens gallery', author: 'Alex Morgan', checks: 'Passed', review: 'Approved', size: '+420 −18', state: 'merged', branch: 'main' },
    { id: 'pr4', number: 479, title: 'Move billing calls into one client', author: 'Support', checks: '6/6 passed', review: 'Approved', size: '+624 −588', state: 'open', branch: 'refactor' },
  ];
  const [tab, setTab] = useState('Open');
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(pulls[1]);
  const visible = pulls.filter((pull) => (tab === 'Open' || tab === 'Needs you' ? pull.state === 'open' : tab === 'Merged' ? pull.state === 'merged' : true) && pull.title.toLowerCase().includes(query.toLowerCase()));
  return (
    <Guard title="Pull requests" emptyTitle="No pull requests" {...base} actions={<Button size="sm" onClick={() => base.onNavigate?.('New pull request')}>New pull request</Button>} work={<div className="text-sm"><h2 className="font-semibold">#{open.number} {open.title}</h2><p className="mt-2">{open.author} · {open.checks} · {open.review}</p><p className="mt-1">{open.size} · {open.branch}</p></div>}>
      <div className="mb-3 flex flex-wrap gap-2">
        {['Open', 'Needs you', 'Merged', 'All'].map((item) => (
          <Button key={item} size="sm" variant={tab === item ? 'primary' : 'secondary'} onClick={() => setTab(item)}>{item}</Button>
        ))}
        <input aria-label="Search pull requests" className="h-8 rounded-md border px-2 text-sm" value={query} onChange={(event) => setQuery(event.target.value)} />
      </div>
      <div className="grid gap-4 lg:grid-cols-[180px_1fr]">
        <ol className="space-y-2 text-sm" aria-label="Git graph">
          <li className="rounded-lg border px-2 py-1">main</li>
          <li className="ml-4 rounded-lg border border-blue-200 px-2 py-1">feature · #485 → #482</li>
          <li className="ml-8 rounded-lg border px-2 py-1">reference pass</li>
          <li className="ml-4 rounded-lg border border-emerald-200 px-2 py-1">refactor · #479</li>
        </ol>
        <table className="w-full text-left text-sm">
          <caption className="sr-only">Pull requests</caption>
          <thead><tr><th className="py-2">Title</th><th>Checks</th><th>Review</th><th>Size</th></tr></thead>
          <tbody>
            {visible.map((pull) => (
              <tr key={pull.id} className="border-t">
                <td className="py-2"><button type="button" className="text-left underline" onClick={() => setOpen(pull)}>#{pull.number} {pull.title}</button></td>
                <td>{pull.checks}</td>
                <td>{pull.review}</td>
                <td>{pull.size}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Guard>
  );
}

export function ScheduleScreen(base: ScreenBaseProps) {
  const upcoming = [
    { title: 'Release go / no-go', time: '10:30', when: 'in 20 min', people: 'Priya Shah, Alex Morgan' },
    { title: 'Pricing review', time: '13:00', when: 'in 3 hours', people: 'Priya Shah' },
    { title: 'Support standup', time: '16:00', when: 'later today', people: 'Jamie Cole' },
  ];
  const [open, setOpen] = useState(upcoming[0]);
  const [query, setQuery] = useState('');
  return (
    <Guard title="Schedule" emptyTitle="No meetings" {...base} work={<div className="text-sm"><h2 className="font-semibold">{open.title}</h2><p className="mt-2">{open.people}</p><p className="mt-1">{open.time}</p><Button className="mt-3" size="sm">Join call</Button></div>}>
      <div className="mb-4 grid gap-3 md:grid-cols-3">
        {upcoming.filter((item) => item.title.toLowerCase().includes(query.toLowerCase())).map((item) => (
          <button key={item.title} type="button" className="rounded-2xl border bg-white p-3 text-left text-sm" onClick={() => setOpen(item)}>
            <p className="font-medium">{item.title}</p>
            <p className="mt-1 text-slate-500">{item.time} · {item.when}</p>
          </button>
        ))}
      </div>
      <input aria-label="Search meetings" className="mb-3 h-9 w-full rounded-md border px-3 text-sm" value={query} onChange={(event) => setQuery(event.target.value)} />
      <Calendar events={upcoming.map((item, index) => ({ id: `ev${index}`, title: item.title }))} onEventClick={(event) => {
        const title = String((event as { title?: string }).title ?? 'Meeting');
        setOpen(upcoming.find((item) => item.title === title) ?? { title, time: '', when: '', people: 'Team' });
      }} />
    </Guard>
  );
}

export function AISearchPromptExplorerScreen(base: ScreenBaseProps) {
  const prompts = [
    { text: 'best CRM for clinics', volume: '12k', change: '+8%' },
    { text: 'clinic CRM pricing', volume: '4.1k', change: '+3%' },
    { text: 'HIPAA CRM', volume: '2.4k', change: '-2%' },
  ];
  const [query, setQuery] = useState('best CRM for clinics');
  const [open, setOpen] = useState(true);
  const [trend, setTrend] = useState<'Rising' | 'Falling'>('Rising');
  const [result, setResult] = useState('');
  const matches = prompts.filter((item) => item.text.toLowerCase().includes(query.toLowerCase()));
  return (
    <Guard title="Prompt explorer" emptyTitle="Type a prompt" {...base}>
      <section className="rounded-3xl bg-gradient-to-br from-blue-100 via-cyan-50 to-violet-100 p-6">
        <h2 className="text-xl font-semibold">Explore what people are prompting ChatGPT</h2>
        <label className="mt-4 grid gap-1 text-sm">
          Prompt
          <input
            className="h-11 rounded-xl border bg-white px-3"
            value={query}
            onChange={(event) => { setQuery(event.target.value); setOpen(true); }}
            onKeyDown={(event) => {
              if (event.key === 'Escape') setOpen(false);
              if (event.key === 'Enter') {
                setOpen(false);
                setResult(`${query} · 12k a month · mentioned in 34% of answers`);
              }
            }}
          />
        </label>
        {open ? (
          <ul id="prompt-matches" className="mt-1 rounded-xl border bg-white">
            {matches.map((item) => (
              <li key={item.text}>
                <button type="button" className="flex w-full justify-between px-3 py-2 text-left text-sm" onClick={() => { setQuery(item.text); setOpen(false); }}>
                  <span>{item.text}</span>
                  <span>{item.volume}</span>
                </button>
              </li>
            ))}
          </ul>
        ) : null}
        <Button className="mt-3" size="sm" onClick={() => setResult(`${query} · 12k a month · mentioned in 34% of answers`)}>Analyse</Button>
        {result ? <p className="mt-3 text-sm" role="status">{result}</p> : null}
      </section>
      <div className="mt-4 grid gap-4 md:grid-cols-2">
        <section className="rounded-2xl border bg-white p-4">
          <h2 className="text-sm font-semibold">Popular</h2>
          <ul className="mt-2 space-y-1 text-sm">
            {prompts.map((item) => (
              <li key={item.text}>
                <button type="button" className="text-left underline" onClick={() => { setQuery(item.text); setResult(`${item.text} · ${item.volume} a month`); }}>{item.text} · {item.volume}</button>
              </li>
            ))}
          </ul>
        </section>
        <section className="rounded-2xl border bg-white p-4">
          <div className="flex gap-2">
            <Button size="sm" variant={trend === 'Rising' ? 'primary' : 'secondary'} onClick={() => setTrend('Rising')}>Rising</Button>
            <Button size="sm" variant={trend === 'Falling' ? 'primary' : 'secondary'} onClick={() => setTrend('Falling')}>Falling</Button>
          </div>
          <ul className="mt-2 space-y-1 text-sm">
            {(trend === 'Rising' ? prompts.filter((item) => item.change.startsWith('+')) : prompts.filter((item) => item.change.startsWith('-'))).map((item) => (
              <li key={item.text}>
                <button type="button" className="text-left underline" onClick={() => { setQuery(item.text); setResult(`${item.text} · ${item.change}`); }}>{item.text} · {item.change}</button>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </Guard>
  );
}

export function AISearchRegionsScreen(base: ScreenBaseProps) {
  const regions = [
    { region: 'United States', share: 42, visibility: 68, sentiment: 71, x: 78, y: 92 },
    { region: 'United Kingdom', share: 18, visibility: 44, sentiment: 63, x: 198, y: 62 },
    { region: 'Germany', share: 11, visibility: 39, sentiment: 58, x: 214, y: 70 },
    { region: 'Japan', share: 7, visibility: 22, sentiment: 66, x: 318, y: 88 },
  ];
  const [measure, setMeasure] = useState<'share' | 'visibility' | 'sentiment'>('share');
  const [active, setActive] = useState(0);
  const [zoom, setZoom] = useState(false);
  const value = (item: (typeof regions)[number]) => item[measure];
  return (
    <Guard title="Regions" emptyTitle="No regions yet" {...base}>
      <div className="mb-3 flex flex-wrap gap-2">
        {(['share', 'visibility', 'sentiment'] as const).map((item) => (
          <Button key={item} size="sm" variant={measure === item ? 'primary' : 'secondary'} onClick={() => setMeasure(item)}>
            {item === 'share' ? 'Share of voice' : item === 'visibility' ? 'Brand Visibility' : 'Sentiment'}
          </Button>
        ))}
        <Button size="sm" variant="secondary">5,600 answers</Button>
      </div>
      <div className="grid gap-4 lg:grid-cols-[1.2fr_1fr]">
        <div className="rounded-2xl border bg-slate-50 p-3">
          <svg viewBox={zoom ? '160 40 180 120' : '0 0 360 180'} role="img" aria-label="World map shaded by the selected measure" className="h-56 w-full">
            <rect width="360" height="180" fill="#e2e8f0" />
            <ellipse cx="90" cy="95" rx="48" ry="38" fill="#cbd5e1" />
            <ellipse cx="210" cy="78" rx="42" ry="28" fill="#cbd5e1" />
            <ellipse cx="300" cy="100" rx="36" ry="30" fill="#cbd5e1" />
            {regions.map((item, index) => (
              <circle
                key={item.region}
                cx={item.x}
                cy={item.y}
                r={10 + value(item) / 12}
                fill={`rgba(37, 99, 235, ${0.25 + value(item) / 120})`}
                stroke={index === active ? '#1d4ed8' : 'transparent'}
                strokeWidth="2"
                className="cursor-pointer"
                onClick={() => { setActive(index); setZoom((current) => !current); }}
              />
            ))}
          </svg>
          <p className="mt-2 text-xs text-slate-500">{regions[active].region} · {value(regions[active])}% · Enter or click a country to zoom</p>
        </div>
        <ol
          tabIndex={0}
          aria-label="Regions"
          className="space-y-2 text-sm"
          onKeyDown={(event) => {
            if (event.key === 'ArrowDown') setActive((value) => Math.min(regions.length - 1, value + 1));
            if (event.key === 'ArrowUp') setActive((value) => Math.max(0, value - 1));
            if (event.key === 'Home') setActive(0);
            if (event.key === 'End') setActive(regions.length - 1);
            if (event.key === 'Enter') setZoom((current) => !current);
          }}
        >
          {regions.map((item, index) => (
            <li key={item.region}>
              <button type="button" className={cn('w-full rounded-xl border bg-white p-3 text-left', index === active && 'bg-blue-50')} onClick={() => setActive(index)}>
                <div className="mb-2 flex justify-between"><span>{item.region}</span><span>{value(item)}%</span></div>
                <div className="h-2 rounded-full bg-slate-100"><div className="h-2 rounded-full bg-accent" style={{ width: `${value(item)}%` }} /></div>
              </button>
            </li>
          ))}
        </ol>
      </div>
    </Guard>
  );
}

export function WorkflowBuilderScreen(base: ScreenBaseProps) {
  const palette = [
    { type: 'Trigger', kind: 'trigger' },
    { type: 'Read sheet', kind: 'tool' },
    { type: 'Enrich', kind: 'agent' },
    { type: 'Condition', kind: 'logic' },
    { type: 'Write table', kind: 'action' },
  ];
  const [nodes, setNodes] = useState([
    { id: 'n1', type: 'New signup', x: 40, y: 36 },
    { id: 'n2', type: 'Read sheet', x: 40, y: 120 },
    { id: 'n3', type: 'Enrich', x: 40, y: 204 },
    { id: 'n4', type: 'Write table', x: 40, y: 288 },
  ]);
  const [selected, setSelected] = useState('n3');
  const [running, setRunning] = useState<string | null>(null);
  const [done, setDone] = useState<string[]>([]);
  const [log, setLog] = useState<string[]>(['No test run yet.']);
  const current = nodes.find((node) => node.id === selected) ?? nodes[0];
  const run = () => {
    setDone([]);
    setLog([]);
    nodes.forEach((node, index) => {
      window.setTimeout(() => {
        setRunning(node.id);
        setDone((rows) => [...rows, node.id]);
        setLog((rows) => [...rows, `${node.type} finished`]);
        if (index === nodes.length - 1) setRunning(null);
      }, index * 220);
    });
  };
  return (
    <Guard title="Workflow builder" emptyTitle="No workflow yet" {...base} actions={<><Button size="sm" variant="secondary">Publish</Button><Button size="sm" onClick={run}>Run workflow</Button></>}>
      <p className="mb-3 text-sm text-slate-500">Customer onboarding / Production</p>
      <div className="grid gap-4 lg:grid-cols-[160px_1fr_200px]">
        <aside aria-label="Palette" className="space-y-2">
          {palette.map((item) => (
            <Button
              key={item.type}
              size="sm"
              variant="secondary"
              className="w-full"
              onClick={() => setNodes((rows) => [...rows, { id: `n${rows.length + 1}`, type: item.type, x: 40, y: 36 + rows.length * 84 }])}
            >
              {item.type}
            </Button>
          ))}
        </aside>
        <div className="relative min-h-[380px] overflow-auto rounded-2xl border bg-[radial-gradient(#cbd5e1_1px,transparent_1px)] bg-[length:16px_16px]" aria-label="Canvas">
          <svg className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden>
            {nodes.slice(0, -1).map((node, index) => {
              const next = nodes[index + 1];
              return <path key={node.id} d={`M ${node.x + 70} ${node.y + 48} C ${node.x + 70} ${node.y + 70}, ${next.x + 70} ${next.y - 10}, ${next.x + 70} ${next.y}`} fill="none" stroke={done.includes(node.id) ? '#059669' : '#94a3b8'} strokeWidth="2" />;
            })}
          </svg>
          {nodes.map((node) => (
            <button
              key={node.id}
              type="button"
              aria-pressed={selected === node.id}
              className={cn('absolute w-36 rounded-xl border bg-white px-3 py-2 text-left text-sm', selected === node.id && 'ring-2 ring-accent', running === node.id && 'border-blue-400 bg-blue-50', done.includes(node.id) && running !== node.id && 'border-emerald-400 bg-emerald-50')}
              style={{ left: node.x, top: node.y }}
              onClick={() => setSelected(node.id)}
            >
              {node.type}
              <span className="mt-0.5 block text-xs text-slate-500">{running === node.id ? 'Running' : done.includes(node.id) ? 'Done' : 'Set up'}</span>
            </button>
          ))}
        </div>
        <aside className="rounded-2xl border bg-white p-3 text-sm">
          <h2 className="font-semibold">{current?.type}</h2>
          <p className="mt-2 text-slate-500">{current?.type === 'Trigger' ? 'Every Monday at 09:00' : 'Uses the sample rows until you publish.'}</p>
          <ol className="mt-3 space-y-1">{log.map((item) => <li key={item}>{item}</li>)}</ol>
        </aside>
      </div>
    </Guard>
  );
}
