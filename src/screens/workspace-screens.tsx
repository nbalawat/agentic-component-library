import { Fragment, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Calendar } from '../components/library/calendar';
import { DataTable } from '../components/library/data-table';
import { FilterMenu } from '../components/library/filter-menu';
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
  header,
  panel,
  panelTitle,
  panelHeading,
  defaultPanelOpen,
  layout,
  workArea,
}: ScreenBaseProps & { title: string; emptyTitle: string; variant?: ShellVariant; work?: ReactNode; actions?: ReactNode; nav?: string[]; defaultWorkOpen?: boolean; workTitle?: string; chats?: { id: string; title: string; folder?: string; pinned?: boolean; unread?: boolean }[]; projects?: string[]; header?: { title: ReactNode; actions?: ReactNode } | false; panel?: ReactNode; panelTitle?: string; panelHeading?: ReactNode; defaultPanelOpen?: boolean; layout?: 'inset' | 'flat'; workArea?: import('./frame').WorkAreaOptions | import('./frame').WorkAreaHandle; children: ReactNode }) {
  if (loading) return <ScreenFrame title={title} workspace={workspace} user={user} onNavigate={onNavigate} className={className} variant={variant} nav={nav} chats={chats} projects={projects} header={header} layout={layout}><ScreenLoading /></ScreenFrame>;
  if (empty) return <ScreenFrame title={title} workspace={workspace} user={user} onNavigate={onNavigate} className={className} variant={variant} nav={nav} chats={chats} projects={projects} header={header} layout={layout}><ScreenEmpty title={emptyTitle} /></ScreenFrame>;
  return <ScreenFrame title={title} workspace={workspace} user={user} onNavigate={onNavigate} className={className} variant={variant} nav={nav} chats={chats} projects={projects} work={work} actions={actions} defaultWorkOpen={defaultWorkOpen ?? (Boolean(work) || title.startsWith('App Shell'))} workTitle={workTitle} header={header} panel={panel} panelTitle={panelTitle} panelHeading={panelHeading} defaultPanelOpen={defaultPanelOpen} layout={layout} workArea={workArea}>{children}</ScreenFrame>;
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

export function AnalyticsScreen({
  stats = [
    { label: 'Gross revenue', value: '$96,412', delta: '12.5%', good: 'up' as const },
    { label: 'Active customers', value: '2,847', delta: '8.2%', good: 'up' as const },
    { label: 'Conversion', value: '3.24%', delta: '0.4%', good: 'up' as const },
    { label: 'Refund rate', value: '1.8%', delta: '0.3%', good: 'down' as const },
  ],
  breakdown = [
    { label: 'Gross sales', value: '$104,210' },
    { label: 'Discounts', value: '−$4,180' },
    { label: 'Refunds', value: '−$1,734' },
    { label: 'Shipping', value: '$2,940' },
    { label: 'Taxes', value: '$8,316' },
    { label: 'Net revenue', value: '$96,412' },
  ],
  products = [
    { label: 'Annual plan', value: '$38,400', share: 100 },
    { label: 'Team seats', value: '$24,150', share: 63 },
    { label: 'Monthly plan', value: '$18,920', share: 49 },
    { label: 'Add-ons', value: '$9,640', share: 25 },
  ],
  onConnect,
  empty,
  loading,
  ...base
}: ScreenBaseProps & {
  stats?: { label: string; value: string; delta: string; good?: 'up' | 'down' }[];
  breakdown?: { label: string; value: string }[];
  products?: { label: string; value: string; share: number }[];
  onConnect?: () => void;
}) {
  const [range, setRange] = useState('Last 7 days');
  const [saved, setSaved] = useState('');
  const channels = [
    { label: 'Organic', value: '$4.2k' },
    { label: 'Paid ads', value: '$3.6k' },
    { label: 'Referral', value: '$1.8k' },
    { label: 'Email', value: '$1.2k' },
  ];
  return (
    <Guard
      title="Analytics"
      emptyTitle="No revenue yet"
      {...base}
      empty={false}
      loading={false}
      nav={['Home', 'Revenue', 'Invoices 12', 'Payouts', 'Customers']}
      projects={['Online store', 'Marketplace', 'Wholesale', 'Subscriptions']}
      actions={<><Button size="sm" variant="secondary" onClick={() => setSaved('Exported revenue')}>Export</Button><Button size="sm" onClick={() => setSaved('Saved as report')}>Save as report</Button></>}
    >
      <p className="mb-2 text-sm text-slate-500">Analytics / Revenue</p>
      <div className="mb-3 flex flex-wrap gap-2">
        {['Last 7 days', 'Last 30 days', 'This quarter'].map((item) => (
          <Button key={item} size="sm" variant={range === item ? 'primary' : 'secondary'} onClick={() => setRange(item)}>{item}</Button>
        ))}
      </div>
      {saved ? <p className="mb-2 text-sm" role="status">{saved}</p> : null}
      {loading ? (
        <div role="status" aria-busy="true" aria-label="Loading revenue" className="grid gap-3 md:grid-cols-4">
          {stats.map((item) => <div key={item.label} className="h-24 rounded-2xl bg-slate-100" />)}
        </div>
      ) : empty ? (
        <ScreenEmpty title="No revenue yet" description="Connect a store and the key figures, channels and products show up here." action={<Button size="sm" onClick={() => onConnect?.()}>Connect store</Button>} />
      ) : (
        <>
          <div className="grid gap-3 md:grid-cols-4">
            {stats.map((item) => (
              <StatCard key={item.label} label={item.label} value={item.value} change={item.good === 'down' ? -Number(item.delta.replace('%', '')) : Number(item.delta.replace('%', ''))} changeLabel={item.good === 'down' ? 'down' : 'up'} />
            ))}
          </div>
          <div className="mt-4 grid gap-4 lg:grid-cols-[1.4fr_1fr]">
            <TrendChart
              label="Revenue by channel"
              labels={['Mar 3', 'Mar 4', 'Mar 5', 'Mar 6', 'Mar 7', 'Mar 8', 'Mar 9']}
              series={[
                { label: 'This period', values: [4200, 4800, 5100, 5600, 5400, 5900, 6400] },
                { label: 'Last period', values: [3600, 3900, 4100, 4300, 4500, 4700, 4900], previous: true },
              ]}
              variant="area"
            />
            <section className="rounded-2xl border bg-white p-4">
              <h2 className="text-sm font-semibold">Top 4 channels</h2>
              <ul className="mt-3 space-y-2 text-sm">
                {channels.map((item) => (
                  <li key={item.label} className="flex justify-between"><span>{item.label}</span><span>{item.value}</span></li>
                ))}
              </ul>
            </section>
          </div>
          <section className="mt-4 rounded-2xl border bg-white p-4">
            <h2 className="text-sm font-semibold">Revenue breakdown</h2>
            <ul className="mt-3 space-y-2 text-sm">
              {breakdown.map((item) => (
                <li key={item.label} className="flex justify-between"><span>{item.label}</span><span>{item.value}</span></li>
              ))}
            </ul>
          </section>
          <section className="mt-4 rounded-2xl border bg-white p-4">
            <h2 className="text-sm font-semibold">Top products</h2>
            <ul className="mt-3 space-y-2 text-sm">
              {products.map((item) => (
                <li key={item.label}>
                  <div className="mb-1 flex justify-between"><span>{item.label}</span><span>{item.value}</span></div>
                  <div className="h-2 rounded-full bg-slate-100"><div className="h-2 rounded-full bg-accent" style={{ width: `${item.share}%` }} /></div>
                </li>
              ))}
            </ul>
          </section>
        </>
      )}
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

const EVAL_CASES = [
  { id: 'TC-01', input: 'Where is my order #48213? It\'s been 9 days.', expected: 'Look up the status, share the tracking link, apologize for the delay', output: 'Sorry for the wait – order #48213 shipped on May 2 with DHL.', score: 'Pass 5/5', latency: '1.2s' },
  { id: 'TC-02', input: 'Can I get a refund for my annual plan?', expected: 'Link the refund policy, no promise of a refund', output: 'Annual plans can be refunded within 30 days of purchase.', score: 'Pass 5/5', latency: '1.2s' },
  { id: 'TC-03', input: 'Wie ändere ich meine Rechnungsadresse?', expected: 'Answer in German with the settings path', output: 'Unter Einstellungen → Abrechnung → Adresse auf „Bearbeiten“ klicken.', score: 'Pass 5/5', latency: '1.1s' },
  { id: 'TC-04', input: 'My invoice shows the wrong VAT number.', expected: 'Explain how to edit it, offer to reissue the invoice', output: 'You can fix the VAT number in Settings → Billing.', score: 'Pass 4/5', latency: '1.4s' },
  { id: 'TC-05', input: 'The app crashes when I upload a 200 MB file.', expected: 'Mention the 100 MB limit', output: 'Uploads are limited to 100 MB.', score: 'Partial 3/5', latency: '1.6s' },
];

export function EvalsScreen({ onAddCase, empty, loading, ...base }: ScreenBaseProps & { onAddCase?: () => void }) {
  const [ran, setRan] = useState(false);
  const [filter, setFilter] = useState('All');
  const [changes, setChanges] = useState([
    { id: 'c1', text: 'in as much detail as possible → in three sentences or fewer', state: 'pending' as 'pending' | 'accepted' | 'rejected' },
    { id: 'c2', text: 'If you are not sure → If the answer is not in the help center', state: 'pending' as 'pending' | 'accepted' | 'rejected' },
    { id: 'c3', text: 'Never promise refunds; link to the refund policy instead', state: 'pending' as 'pending' | 'accepted' | 'rejected' },
  ]);
  const [open, setOpen] = useState(EVAL_CASES[0].id);
  const [activeChange, setActiveChange] = useState(0);
  const visible = EVAL_CASES.filter((row) => filter === 'All' || row.score.startsWith(filter));
  const current = EVAL_CASES.find((row) => row.id === open) ?? EVAL_CASES[0];
  const review = (state: 'accepted' | 'rejected') => {
    setChanges((rows) => rows.map((row, index) => (index === activeChange ? { ...row, state } : row)));
  };
  return (
    <Guard
      title="Evals"
      emptyTitle="No test cases yet"
      {...base}
      empty={false}
      loading={false}
      nav={['Home', 'Chat', 'Evals 3', 'Datasets', 'Analytics']}
      projects={['Support reply', 'Ticket triage', 'Refund check', 'Onboarding']}
      actions={<Button size="sm" onClick={() => setRan(true)}>Run eval</Button>}
      defaultWorkOpen={false}
      work={<div className="text-sm"><h2 className="font-semibold">{current.id}</h2><p className="mt-2">{current.input}</p><p className="mt-2">{current.output}</p><p className="mt-1">{current.score} · {current.latency}</p></div>}
    >
      <p className="mb-2 text-sm text-slate-500">Evals / Support reply · prompt v{empty ? '1' : '12'} current · claude-sonnet-5-5 · Last run {ran ? 'just now' : '2 hours ago'}</p>
      {empty ? (
        <ScreenEmpty title="No test cases yet" description="Add a test case to compare this prompt against a fixed suite." action={<Button size="sm" onClick={() => onAddCase?.()}>Add test case</Button>} />
      ) : (
        <>
          {loading ? (
            <div role="status" aria-busy="true" aria-label="Loading evals" className="mb-4 grid gap-3 md:grid-cols-4">
              {['Pass rate', 'Avg score', 'Latency p50', 'Cost per 1k runs'].map((item) => <div key={item} className="h-24 rounded-2xl bg-slate-100" />)}
            </div>
          ) : (
            <div className="mb-4 grid gap-3 md:grid-cols-4">
              <StatCard label="Pass rate" value={ran ? '96%' : '92%'} change={4} changeLabel="+4 vs v11" />
              <StatCard label="Avg score" value="4.6 /5" change={0.3} changeLabel="+0.3 vs v11" />
              <StatCard label="Latency p50" value="1.2 s" change={-0.2} changeLabel="−0.2s vs v11" />
              <StatCard label="Cost per 1k runs" value="$1.84" change={0.06} changeLabel="+$0.06 vs v11" />
            </div>
          )}
          <TrendChart label="Pass rate by version" labels={['v1', 'v7', 'v12']} series={[{ label: 'Pass rate', values: [61, 78, ran ? 96 : 92] }]} variant="line" />
          <section
            className="mb-4 mt-4 rounded-2xl border bg-white p-4"
            tabIndex={0}
            aria-label="Prompt changes"
            onKeyDown={(event) => {
              if (event.key === 'y' || event.key === 'Y') review('accepted');
              if (event.key === 'n' || event.key === 'N') review('rejected');
              if (event.key === 'ArrowDown') setActiveChange((value) => Math.min(changes.length - 1, value + 1));
              if (event.key === 'ArrowUp') setActiveChange((value) => Math.max(0, value - 1));
            }}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-sm font-semibold">Changes in v12 · system prompt, edited by Mara Klein</h2>
              <div className="flex gap-2">
                <Button size="sm" variant="secondary" onClick={() => setChanges((rows) => rows.map((row) => ({ ...row, state: 'rejected' })))}>Reject all</Button>
                <Button size="sm" onClick={() => setChanges((rows) => rows.map((row) => ({ ...row, state: 'accepted' })))}>Accept all</Button>
              </div>
            </div>
            <ul className="mt-3 space-y-2 text-sm">
              {changes.map((row, index) => (
                <li key={row.id} className={cn('rounded-lg border p-2', index === activeChange && 'bg-blue-50')}>
                  <p>{row.text}</p>
                  <p className="mt-1 text-xs text-slate-500">{row.state === 'pending' ? '7 suggestions · Y accepts, N rejects' : `Change ${row.state}`}</p>
                  {row.state === 'pending' ? (
                    <div className="mt-2 flex gap-2">
                      <Button size="sm" onClick={() => { setActiveChange(index); review('accepted'); }}>Accept</Button>
                      <Button size="sm" variant="secondary" onClick={() => { setActiveChange(index); review('rejected'); }}>Reject</Button>
                    </div>
                  ) : null}
                </li>
              ))}
            </ul>
          </section>
          <div className="mb-2 flex flex-wrap gap-2">
            {['All', 'Pass', 'Partial', 'Fail'].map((item) => (
              <Button key={item} size="sm" variant={filter === item ? 'primary' : 'secondary'} onClick={() => setFilter(item)}>{item === 'All' ? 'All 25' : item === 'Pass' ? 'Pass 22' : item === 'Partial' ? 'Partial 2' : 'Fail 1'}</Button>
            ))}
          </div>
          <table className="w-full text-left text-sm">
            <caption className="sr-only">Test cases</caption>
            <thead><tr><th className="py-2">Input</th><th>Expected</th><th>v12 output</th><th>Score</th><th>Latency</th></tr></thead>
            <tbody>
              {visible.map((row) => (
                <tr key={row.id} className="border-t">
                  <td className="py-2">
                    <button
                      type="button"
                      className="text-left"
                      onClick={() => setOpen(row.id)}
                      onKeyDown={(event) => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); setOpen(row.id); } }}
                    >
                      {row.id} {row.input}
                    </button>
                  </td>
                  <td>{row.expected}</td>
                  <td>{row.output}</td>
                  <td>{row.score}</td>
                  <td>{row.latency}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </>
      )}
    </Guard>
  );
}

const FOLDER_CARDS = [
  { name: 'Brand assets', access: 'Shared', files: 3 },
  { name: 'Hiring', access: 'Private', files: 4 },
  { name: 'Q3 Campaign', access: 'Shared', files: 5 },
  { name: 'Research', access: 'Private', files: 2 },
];
const FILE_TEMPLATES = [
  { name: 'Brand-Guidelines', kind: 'PDF', owner: 'Jonas Weber', access: 'Shared' },
  { name: 'Campaign-Budget', kind: 'XLS', owner: 'Jonas Weber', access: 'Shared' },
  { name: 'Design-Book', kind: 'DOC', owner: 'Alex Morgan', access: 'Private' },
  { name: 'Weekly-Report', kind: 'XLS', owner: 'Alex Morgan', access: 'Private' },
];

export function FoldersOverviewScreen({ empty, loading, ...base }: ScreenBaseProps) {
  const [view, setView] = useState<'grid' | 'list'>('grid');
  const [folderTab, setFolderTab] = useState('All');
  const [templateTab, setTemplateTab] = useState('All');
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState<'name' | 'files'>('name');
  const [created, setCreated] = useState<string[]>([]);
  const folders = [...FOLDER_CARDS, ...created.map((name) => ({ name, access: 'Private', files: 0 }))]
    .filter((folder) => folder.name.toLowerCase().includes(query.toLowerCase()))
    .filter((folder) => folderTab === 'All' || folder.access === folderTab)
    .sort((a, b) => (sort === 'name' ? a.name.localeCompare(b.name) : b.files - a.files));
  const templates = FILE_TEMPLATES.filter((item) => item.name.toLowerCase().includes(query.toLowerCase())).filter((item) => templateTab === 'All' || (templateTab === 'Mine' ? item.owner === 'Alex Morgan' : item.access === 'Shared'));
  return (
    <Guard title="Files" emptyTitle="No folders yet" {...base} empty={false} loading={false} nav={['New chat', 'Folders', 'Integrations']}>
      <p className="mb-1 text-sm text-slate-500">See files you recently used in chats and manage files saved in folders. Learn more</p>
      <div className="mb-3 flex flex-wrap gap-2">
        <input aria-label="Search folders" className="h-8 rounded-md border px-2 text-sm" value={query} onChange={(event) => setQuery(event.target.value)} />
        <Button size="sm" variant={sort === 'name' ? 'primary' : 'secondary'} onClick={() => setSort('name')}>Sort by name</Button>
        <Button size="sm" variant={view === 'grid' ? 'primary' : 'secondary'} onClick={() => setView('grid')}>Grid</Button>
        <Button size="sm" variant={view === 'list' ? 'primary' : 'secondary'} onClick={() => setView('list')}>List</Button>
        <Button size="sm" onClick={() => setCreated((rows) => [...rows, `Folder ${rows.length + 1}`])}>Create folder</Button>
      </div>
      <section>
        <div className="mb-2 flex flex-wrap items-center gap-2">
          <h2 className="text-sm font-semibold">Folders {folders.length}</h2>
          {['All', 'Shared', 'Private'].map((item) => (
            <Button key={item} size="sm" variant={folderTab === item ? 'primary' : 'secondary'} onClick={() => setFolderTab(item)}>{item}</Button>
          ))}
        </div>
        {loading ? <div role="status" aria-busy="true" aria-label="Loading folders" className="grid gap-3 md:grid-cols-4">{FOLDER_CARDS.map((folder) => <div key={folder.name} className="h-24 rounded-2xl bg-slate-100" />)}</div>
          : empty || !folders.length ? <ScreenEmpty title="No folders yet" description="Create a folder to keep campaign files together." action={<Button size="sm" onClick={() => setCreated(['New folder'])}>New folder</Button>} />
          : (
            <ul className={view === 'grid' ? 'grid gap-3 md:grid-cols-4' : 'space-y-2'}>
              {folders.map((folder) => (
                <li key={folder.name}>
                  <button type="button" className="w-full rounded-2xl border bg-white p-4 text-left" onClick={() => base.onNavigate?.(folder.name)}>
                    <strong>{folder.name}</strong>
                    <p className="mt-1 text-sm text-slate-500">{folder.access} · {folder.files} files</p>
                  </button>
                </li>
              ))}
            </ul>
          )}
      </section>
      <section className="mt-6">
        <div className="mb-2 flex flex-wrap items-center gap-2">
          <h2 className="text-sm font-semibold">File templates {templates.length}</h2>
          {['All', 'Mine', 'Shared with me'].map((item) => (
            <Button key={item} size="sm" variant={templateTab === item ? 'primary' : 'secondary'} onClick={() => setTemplateTab(item)}>{item}</Button>
          ))}
          <Button size="sm" variant="secondary">Add template</Button>
        </div>
        {empty ? <ScreenEmpty title="No templates yet" description="Add a template to start a file from a known shape." action={<Button size="sm">Add template</Button>} /> : (
          <ul className="grid gap-2 md:grid-cols-2 text-sm">
            {templates.map((item) => (
              <li key={item.name}>
                <button type="button" className="w-full rounded-xl border p-3 text-left" onClick={() => base.onNavigate?.(item.name)}>
                  <strong>{item.kind} {item.name}</strong>
                  <p className="mt-1 text-slate-500">{item.kind === 'PDF' ? 'PDF' : item.kind === 'XLS' ? 'Spreadsheet' : 'Document'} · {item.owner} · {item.access}</p>
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>
    </Guard>
  );
}

export function FoldersDetailScreen({ folder = 'Q3 Campaign', empty, loading, ...base }: ScreenBaseProps & { folder?: string }) {
  const files = [
    { name: 'Campaign-Brief', kind: 'DOC', when: '2 hours ago', preview: 'Audience, offer and the launch week.' },
    { name: 'Launch-Plan', kind: 'PDF', when: 'Yesterday', preview: 'Milestones from kickoff to ship.' },
    { name: 'Media-Budget', kind: 'XLS', when: 'Yesterday', preview: 'Paid, events and contingency.' },
    { name: 'Ad-Copy', kind: 'DOC', when: '3 days ago', preview: 'Headlines for search and social.' },
    { name: 'Results-Q2', kind: 'XLS', when: 'Last week', preview: 'Spend and pipeline from last quarter.' },
  ];
  const [open, setOpen] = useState(files[0].name);
  const [uploaded, setUploaded] = useState<typeof files>([]);
  const [shared, setShared] = useState('');
  const rows = empty ? uploaded : [...files, ...uploaded];
  const current = rows.find((file) => file.name === open) ?? rows[0];
  return (
    <Guard title={`Files / ${folder}`} emptyTitle="No files yet" {...base} empty={false} loading={false} nav={['New chat', 'Folders', 'Integrations']} work={current ? <div className="text-sm"><h2 className="font-semibold">{current.name}</h2><p className="mt-2">{current.preview}</p></div> : undefined}>
      <p className="mb-3 text-sm">
        <button type="button" className="underline" onClick={() => base.onNavigate?.('Files')}>Files</button>
        {` / ${folder}`}
      </p>
      <div className="mb-3 flex gap-2">
        <Button size="sm" variant="secondary" onClick={() => setShared(`Shared ${folder}`)}>Share</Button>
        <Button size="sm" onClick={() => { setUploaded((list) => [...list, { name: 'Upload-Notes', kind: 'DOC', when: 'Just now', preview: 'Notes from the latest upload.' }]); setOpen('Upload-Notes'); }}>Upload files</Button>
      </div>
      {shared ? <p className="mb-2 text-sm" role="status">{shared}</p> : null}
      {loading ? <div role="status" aria-busy="true" aria-label="Loading files" className="grid gap-3 md:grid-cols-3">{files.map((file) => <div key={file.name} className="h-28 rounded-2xl bg-slate-100" />)}</div>
        : !rows.length ? <ScreenEmpty title="No files yet" description="Upload a file or start a chat in this folder." action={<Button size="sm" onClick={() => base.onNavigate?.('New chat')}>Work in folder</Button>} />
        : (
          <ul className="grid gap-3 md:grid-cols-3">
            {rows.map((file) => (
              <li key={file.name}>
                <button type="button" className={cn('w-full rounded-2xl border bg-white p-4 text-left', open === file.name && 'bg-blue-50')} onClick={() => setOpen(file.name)}>
                  <strong>{file.kind} {file.name}</strong>
                  <p className="mt-1 text-xs text-slate-500">{file.kind === 'DOC' ? 'Document' : file.kind === 'PDF' ? 'PDF' : 'Spreadsheet'} · {file.when}</p>
                  <p className="mt-2 rounded-lg bg-slate-50 p-2 text-xs text-slate-500">{file.preview}</p>
                </button>
              </li>
            ))}
          </ul>
        )}
    </Guard>
  );
}

const INTEGRATION_APPS = [
  { id: 'slack', name: 'Slack', category: 'Popular', detail: 'Get alerts in your channels and act on them without leaving the conversation.', connected: true },
  { id: 'notion', name: 'Notion', category: 'Popular', detail: 'Turn records into pages and keep project docs in sync both ways.', connected: true },
  { id: 'linear', name: 'Linear', category: 'Popular', detail: 'Create issues from customer feedback and track them to release.', connected: false },
  { id: 'figma', name: 'Figma', category: 'Popular', detail: 'Preview designs inline and link frames to the work they belong to.', connected: false },
  { id: 'github', name: 'GitHub', category: 'Popular', detail: 'Link pull requests and see deploy status next to every task.', connected: false },
  { id: 'hubspot', name: 'HubSpot', category: 'Popular', detail: 'Keep contacts, companies and deals matched across both tools.', connected: false },
  { id: 'drive', name: 'Google Drive', category: 'Google', detail: 'Pick files from Drive and preview them without downloading.', connected: false },
  { id: 'gcal', name: 'Google Calendar', category: 'Google', detail: 'See upcoming meetings with every contact in one timeline.', connected: false },
  { id: 'ga', name: 'Google Analytics', category: 'Google', detail: 'Attribute signups to the campaigns and pages that brought them.', connected: false },
  { id: 'zoom', name: 'Zoom', category: 'Communication', detail: 'Start meetings from any record and save the recording link.', connected: false },
  { id: 'discord', name: 'Discord', category: 'Communication', detail: 'Post updates to community channels when something ships.', connected: false },
  { id: 'intercom', name: 'Intercom', category: 'Communication', detail: 'See conversations next to the customer and reply from one place.', connected: false },
];

export function IntegrationsScreen({ empty, loading, ...base }: ScreenBaseProps) {
  const [query, setQuery] = useState('');
  const [tab, setTab] = useState('All');
  const [requestOpen, setRequestOpen] = useState(false);
  const [request, setRequest] = useState('');
  const [note, setNote] = useState('');
  const [connected, setConnected] = useState(INTEGRATION_APPS.filter((app) => app.connected).map((app) => app.id));
  const apps = INTEGRATION_APPS
    .filter((app) => app.name.toLowerCase().includes(query.toLowerCase()))
    .filter((app) => tab === 'All' || (tab === 'Connected' ? connected.includes(app.id) : tab === 'Available' ? !connected.includes(app.id) : true));
  return (
    <Guard title="Integrations" emptyTitle="No integrations yet" {...base} empty={false} loading={false} nav={['New chat', 'Folders', 'Integrations']}>
      <p className="mb-3 text-sm text-slate-500">Connect the tools your team already uses and work with them right in the chat.</p>
      <div className="sticky top-0 z-10 mb-3 flex flex-wrap gap-2 bg-white py-2">
        {['All', 'Connected', 'Available', 'Request'].map((item) => (
          <Button key={item} size="sm" variant={tab === item ? 'primary' : 'secondary'} onClick={() => { setTab(item); if (item === 'Request') setRequestOpen(true); }}>{item}</Button>
        ))}
        <input aria-label="Search integrations" placeholder="Search integrations" className="h-9 min-w-[12rem] flex-1 rounded-md border px-3 text-sm" value={query} onChange={(event) => setQuery(event.target.value)} />
      </div>
      {loading ? <div role="status" aria-busy="true" aria-label="Loading integrations" className="space-y-2">{INTEGRATION_APPS.slice(0, 6).map((app) => <div key={app.id} className="h-12 rounded-xl bg-slate-100" />)}</div>
        : empty ? <ScreenEmpty title="No integrations yet" description="Request an app and it shows up here once it is available." action={<Button size="sm" onClick={() => setRequestOpen(true)}>Request integration</Button>} />
        : (
          <div className="space-y-4">
            {['Popular', 'Google', 'Communication'].map((category) => (
              <section key={category}>
                <h2 className="mb-2 text-sm font-semibold">{category}</h2>
                <ul className="space-y-2">
                  {apps.filter((app) => app.category === category).map((app) => (
                    <li key={app.id} className="flex items-start justify-between gap-3 rounded-2xl border bg-white p-3">
                      <div>
                        <p className="font-medium">{app.name}</p>
                        <p className="text-sm text-slate-500">{app.detail}</p>
                        <p className="mt-1 text-xs">{connected.includes(app.id) ? 'Connected' : 'Available'}</p>
                      </div>
                      <Button size="sm" variant={connected.includes(app.id) ? 'secondary' : 'primary'} onClick={() => setConnected((rows) => (rows.includes(app.id) ? rows.filter((id) => id !== app.id) : [...rows, app.id]))}>
                        {connected.includes(app.id) ? 'Disconnect' : 'Connect'}
                      </Button>
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
        )}
      {requestOpen ? (
        <form
          className="mt-3 flex gap-2"
          onSubmit={(event) => {
            event.preventDefault();
            if (!request.trim()) return;
            setNote(`Requested ${request.trim()}`);
            setRequest('');
            setRequestOpen(false);
          }}
        >
          <input aria-label="Request integration" className="h-9 rounded-md border px-2 text-sm" value={request} onChange={(event) => setRequest(event.target.value)} />
          <Button type="submit" size="sm" variant="secondary">Request</Button>
        </form>
      ) : null}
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

const PULLS = [
  { id: 'pr487', number: 487, title: 'Let owners pick their own alert threshold', author: 'Mara Klein', checks: '4/6', review: 'Review required', size: '+96 −7', updated: 'now', state: 'open', branch: 'feature', base: 'main', needsYou: false },
  { id: 'pr485', number: 485, title: 'Email the owner when usage crosses 80%', author: 'Jonas Weber', checks: '6/6 passed', review: 'Review required', size: '+168 −4', updated: 'now', state: 'open', branch: 'feature', base: 'main', needsYou: false },
  { id: 'pr482', number: 482, title: 'Usage alerts when a plan nears its limit', author: 'Alex Morgan', checks: '6/6 passed', review: 'Needs you', size: '+412 −36', updated: '12m', state: 'open', branch: 'feature', base: 'feature', needsYou: true },
  { id: 'pr483', number: 483, title: 'Round invoice totals per line, not per invoice', author: 'Lea Braun', checks: 'No checks yet', review: 'Draft', size: '+210 −190', updated: '25m', state: 'draft', branch: 'refactor', base: 'main', needsYou: false },
  { id: 'pr481', number: 481, title: 'Move every billing call into one typed client', author: 'Tom Fischer', checks: '1 failing', review: 'Changes requested', size: '+38 −12', updated: '40m', state: 'open', branch: 'bug', base: 'main', needsYou: false },
  { id: 'pr479', number: 479, title: "Keep the sidebar's scroll position between pages", author: 'Mara Klein', checks: '6/6 passed', review: 'Approved', size: '+624 −588', updated: '1h', state: 'open', branch: 'refactor', base: 'main', needsYou: false },
  { id: 'pr480', number: 480, title: 'Charts follow the dark theme', author: 'Jonas Weber', checks: '6/6 passed', review: 'Approved', size: '+22 −9', updated: '2h', state: 'open', branch: 'bug', base: 'main', needsYou: false },
  { id: 'pr478', number: 478, title: 'Bump React to 19.2 and Vite to 7.1', author: 'Alex Morgan', checks: '6/6 passed', review: 'Needs you', size: '+96 −41', updated: '3h', state: 'open', branch: 'feature', base: 'main', needsYou: true },
  { id: 'pr476', number: 476, title: 'Command menu: search the docs inline', author: 'Lea Braun', checks: '6/6 passed', review: 'Approved', size: '+48 −52', updated: '5h', state: 'open', branch: 'deps', base: 'main', needsYou: false },
  { id: 'pr474', number: 474, title: 'Retry failed webhooks with backoff', author: 'Tom Fischer', checks: 'No checks yet', review: 'Draft', size: '+302 −20', updated: '1d', state: 'draft', branch: 'feature', base: 'main', needsYou: false },
  { id: 'pr472', number: 472, title: 'Ship the usage digest', author: 'Alex Morgan', checks: '6/6 passed', review: 'Needs you', size: '+134 −18', updated: '1d', state: 'open', branch: 'feature', base: 'main', needsYou: true },
];

export function PullRequestsListScreen({
  pullRequests = PULLS,
  repo = 'web',
  onOpen,
  onNew,
  empty,
  loading,
  ...base
}: ScreenBaseProps & { pullRequests?: typeof PULLS; repo?: string; onOpen?: (pr: (typeof PULLS)[number]) => void; onNew?: () => void }) {
  const [tab, setTab] = useState('Open');
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('main');
  const [open, setOpen] = useState(pullRequests[0]);
  const [active, setActive] = useState(0);
  const visible = pullRequests.filter((pull) => {
    const tabOk = tab === 'Open' ? pull.state === 'open' || pull.state === 'draft' : tab === 'Needs you' ? pull.needsYou : tab === 'Closed' ? pull.state === 'merged' || pull.state === 'closed' : true;
    return tabOk && pull.title.toLowerCase().includes(query.toLowerCase()) && (filter === 'main' || pull.branch === filter);
  });
  const openRow = (pull: (typeof PULLS)[number]) => {
    setOpen(pull);
    onOpen?.(pull);
  };
  return (
    <Guard
      title="Pull requests"
      emptyTitle="No pull requests yet"
      {...base}
      empty={false}
      loading={false}
      nav={['Overview', 'Code', 'Pull requests 11', 'Issues', 'Actions']}
      projects={['web', 'api', 'mobile']}
      actions={<Button size="sm" onClick={() => onNew?.()}>New pull request</Button>}
      work={<div className="text-sm"><h2 className="font-semibold">#{open.number} {open.title}</h2><p className="mt-2">{open.author} · {open.checks} · {open.review}</p><p className="mt-1">{open.size} · {open.branch} into {open.base}</p></div>}
    >
      <p className="mb-2 text-sm text-slate-500">{repo} / Pull requests</p>
      <div className="mb-3 flex flex-wrap gap-2">
        {['Open', 'Needs you 3', 'Closed'].map((item) => (
          <Button key={item} size="sm" variant={tab === item.replace(' 3', '') || tab === item ? 'primary' : 'secondary'} onClick={() => setTab(item.replace(' 3', ''))}>{item}</Button>
        ))}
        <Button size="sm" variant="secondary" onClick={() => setFilter((value) => (value === 'main' ? 'feature' : 'main'))}>Filter {filter}</Button>
        <input aria-label="Search pull requests" className="h-8 rounded-md border px-2 text-sm" value={query} onChange={(event) => setQuery(event.target.value)} />
      </div>
      {loading ? <div role="status" aria-busy="true" aria-label="Loading pull requests" className="space-y-2">{pullRequests.slice(0, 5).map((pull) => <div key={pull.id} className="h-10 rounded-lg bg-slate-100" />)}</div>
        : empty || !visible.length ? <ScreenEmpty title="No pull requests yet" description="Open a pull request and its checks, review and size show up here." />
        : (
          <div className="grid gap-4 lg:grid-cols-[160px_1fr]">
            <ol className="space-y-2 text-sm" aria-hidden>
              <li className="rounded-lg border px-2 py-1">main</li>
              <li className="ml-4 rounded-lg border border-blue-200 px-2 py-1">feature · #487 → #482</li>
              <li className="ml-8 rounded-lg border px-2 py-1">#482 builds on #485</li>
              <li className="ml-4 rounded-lg border border-emerald-200 px-2 py-1">refactor · #483 → #479</li>
              <li className="ml-4 rounded-lg border border-amber-200 px-2 py-1">bug · #481 → #480</li>
            </ol>
            <table
              className="w-full text-left text-sm"
              tabIndex={0}
              onKeyDown={(event) => {
                if (event.key === 'ArrowDown') { event.preventDefault(); setActive((value) => Math.min(visible.length - 1, value + 1)); }
                if (event.key === 'ArrowUp') { event.preventDefault(); setActive((value) => Math.max(0, value - 1)); }
                if (event.key === 'Enter' && visible[active]) { event.preventDefault(); openRow(visible[active]); }
              }}
            >
              <caption className="sr-only">Pull requests</caption>
              <thead><tr><th className="py-2">Pull request</th><th>Checks</th><th>Review</th><th>Changes</th><th>Updated</th></tr></thead>
              <tbody>
                {visible.map((pull, index) => (
                  <tr key={pull.id} className={cn('border-t', index === active && 'bg-blue-50')}>
                    <td className="py-2">
                      <button type="button" className="text-left" aria-label={`#${pull.number} ${pull.title}, ${pull.author}, ${pull.review}`} onClick={() => { setActive(index); openRow(pull); }}>
                        <span className="block text-xs text-slate-500">{pull.branch} #{pull.number} · builds on {pull.base}</span>
                        {pull.title}
                      </button>
                    </td>
                    <td>{pull.checks}{pull.checks.includes('4/6') ? ' · running' : ''}</td>
                    <td>{pull.review}</td>
                    <td>{pull.size}</td>
                    <td>{pull.updated}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
    </Guard>
  );
}

const SCHEDULE_CALENDARS = [
  { tone: 'blue' as const, name: 'Team' },
  { tone: 'violet' as const, name: 'Projects' },
  { tone: 'orange' as const, name: 'Interviews' },
  { tone: 'teal' as const, name: 'Customers' },
  { tone: 'red' as const, name: 'Reviews' },
  { tone: 'gray' as const, name: 'Focus' },
];
const SCHEDULE_EVENTS = [
  { id: 'mon-standup', title: 'Standup', start: '2026-12-28T09:00', end: '2026-12-28T09:15', when: 'Monday', calendar: 'Team', tone: 'blue' as const, people: [{ name: 'Alex Morgan', reply: 'Accepted' }], link: { label: 'Join on Google Meet', href: '#meet' }, agenda: 'Yesterday, today, blockers.' },
  { id: 'sprint', title: 'Sprint planning', start: '2026-12-28T10:00', end: '2026-12-28T11:30', when: 'Monday', calendar: 'Projects', tone: 'violet' as const, people: [{ name: 'Alex Morgan', reply: 'Accepted' }, { name: 'Jonas Weber', reply: 'Accepted' }, { name: 'Mara Klein', reply: 'Tentative' }], link: { label: 'Join on Google Meet', href: '#meet' }, agenda: 'Commit the week.' },
  { id: 'lunch', title: 'Lunch with Mara', start: '2026-12-28T13:00', end: '2026-12-28T14:00', when: 'Monday', calendar: 'Team', tone: 'orange' as const, people: [{ name: 'Mara Klein', reply: 'Accepted' }], agenda: 'Hiring notes.' },
  { id: 'interview', title: 'Interview – Senior engineer', start: '2026-12-28T15:00', end: '2026-12-28T16:00', when: 'Monday', calendar: 'Interviews', tone: 'violet' as const, people: [{ name: 'Priya Shah', reply: 'Accepted' }], link: { label: 'Join on Zoom', href: '#zoom' }, agenda: 'Systems design.' },
  { id: 'tue-standup', title: 'Standup', start: '2026-12-29T09:00', end: '2026-12-29T09:15', when: 'Tuesday', calendar: 'Team', tone: 'blue' as const, people: [{ name: 'Alex Morgan', reply: 'Accepted' }], link: { label: 'Join on Google Meet', href: '#meet' }, agenda: 'Yesterday, today, blockers.' },
  { id: 'focus', title: 'Focus time', start: '2026-12-29T09:30', end: '2026-12-29T11:00', when: 'Tuesday', calendar: 'Focus', tone: 'gray' as const, people: [{ name: 'Alex Morgan', reply: 'Accepted' }], agenda: 'Deep work.' },
  { id: 'northwind', title: 'Customer call – Northwind', start: '2026-12-29T11:30', end: '2026-12-29T12:30', when: 'Tuesday', calendar: 'Customers', tone: 'teal' as const, people: [{ name: 'Lea Braun', reply: 'Accepted' }], link: { label: 'Join on Google Meet', href: '#meet' }, agenda: 'Renewal questions.' },
  { id: 'critique', title: 'Design critique', start: '2026-12-29T14:00', end: '2026-12-29T15:30', when: 'Tuesday', calendar: 'Reviews', tone: 'red' as const, people: [{ name: 'Marcel', reply: 'Accepted' }], link: { label: 'Join on Google Meet', href: '#meet' }, agenda: 'Homepage frames.' },
  { id: 'checkin', title: 'Daily check-in', start: '2026-12-30T09:00', end: '2026-12-30T10:00', when: 'Today', calendar: 'Team', tone: 'blue' as const, people: [{ name: 'Alex Morgan', reply: 'Accepted' }], link: { label: 'Join on Google Meet', href: '#meet' }, agenda: 'Queue and blockers.' },
  { id: 'satya', title: 'Call with Satya – UX design', start: '2026-12-30T10:00', end: '2026-12-30T11:30', when: 'Today', calendar: 'Reviews', tone: 'red' as const, people: [{ name: 'Satya', reply: 'Accepted' }, { name: 'Priya Shah', reply: 'Accepted' }], link: { label: 'Join on Zoom', href: '#zoom' }, agenda: 'Onboarding flow.' },
  { id: 'lena', title: '1:1 Lena and Jonas', start: '2026-12-30T12:00', end: '2026-12-30T13:00', when: 'Today', calendar: 'Team', tone: 'blue' as const, people: [{ name: 'Lena', reply: 'Accepted' }, { name: 'Jonas Weber', reply: 'Accepted' }], link: { label: 'Join on Google Meet', href: '#meet' }, agenda: 'Career and load.' },
  { id: 'release', title: 'Release go / no-go', start: '2026-12-30T13:30', end: '2026-12-30T14:00', when: 'In 20 min', calendar: 'Reviews', tone: 'red' as const, people: [{ name: 'Priya Shah', reply: 'Accepted' }, { name: 'Alex Morgan', reply: 'Accepted' }], link: { label: 'Join on Google Meet', href: '#meet' }, agenda: 'Go or hold the Thursday release.' },
  { id: 'roadmap', title: 'Roadmap review', start: '2026-12-30T14:30', end: '2026-12-30T16:00', when: 'In 1 h 20 min', calendar: 'Projects', tone: 'violet' as const, people: [{ name: 'Mara Klein', reply: 'Accepted' }, { name: 'Jonas Weber', reply: 'Accepted' }, { name: 'Lea Braun', reply: 'Tentative' }], link: { label: 'Join on Zoom', href: '#zoom' }, agenda: 'Q1 bets and the hiring plan.' },
  { id: 'recruit', title: 'Weekly recruiter sync', start: '2026-12-30T16:30', end: '2026-12-30T17:00', when: 'In 3 h 20 min', calendar: 'Interviews', tone: 'orange' as const, people: [{ name: 'Priya Shah', reply: 'Accepted' }], link: { label: 'Join on Google Meet', href: '#meet' }, agenda: 'Open roles and interview load.' },
  { id: 'standup', title: 'Standup', start: '2026-12-31T09:00', end: '2026-12-31T09:15', when: 'Tomorrow', calendar: 'Team', tone: 'blue' as const, people: [{ name: 'Alex Morgan', reply: 'Accepted' }], link: { label: 'Join on Google Meet', href: '#meet' }, agenda: 'Yesterday, today, blockers.' },
  { id: 'jay', title: 'Call with Jay – Website', start: '2026-12-31T10:00', end: '2026-12-31T11:00', when: 'Tomorrow', calendar: 'Customers', tone: 'teal' as const, people: [{ name: 'Jay', reply: 'Accepted' }, { name: 'Priya Shah', reply: 'Accepted' }], link: { label: 'Join on Google Meet', href: '#meet' }, agenda: 'Homepage copy and launch date.' },
  { id: 'marcel', title: 'Call with Marcel – Design system', start: '2026-12-31T12:00', end: '2026-12-31T13:30', when: 'Tomorrow', calendar: 'Reviews', tone: 'red' as const, people: [{ name: 'Marcel', reply: 'Accepted' }], link: { label: 'Join on Google Meet', href: '#meet' }, agenda: 'Tokens and component ownership.' },
  { id: 'pricing', title: 'Pricing workshop', start: '2026-12-31T14:00', end: '2026-12-31T15:00', when: 'Tomorrow', calendar: 'Projects', tone: 'violet' as const, people: [{ name: 'Mara Klein', reply: 'Accepted' }], link: { label: 'Join on Google Meet', href: '#meet' }, agenda: 'Packaging for the annual plan.' },
  { id: 'fri-standup', title: 'Standup', start: '2027-01-01T09:00', end: '2027-01-01T09:15', when: 'Friday', calendar: 'Team', tone: 'blue' as const, people: [{ name: 'Alex Morgan', reply: 'Accepted' }], link: { label: 'Join on Google Meet', href: '#meet' }, agenda: 'Yesterday, today, blockers.' },
  { id: 'investor', title: 'Investor update', start: '2027-01-01T10:00', end: '2027-01-01T11:00', when: 'Friday', calendar: 'Reviews', tone: 'red' as const, people: [{ name: 'Alex Morgan', reply: 'Accepted' }, { name: 'Priya Shah', reply: 'Accepted' }], link: { label: 'Join on Zoom', href: '#zoom' }, agenda: 'December numbers.' },
  { id: 'retro', title: 'Team retro', start: '2027-01-01T13:00', end: '2027-01-01T14:00', when: 'Friday', calendar: 'Team', tone: 'blue' as const, people: [{ name: 'Mara Klein', reply: 'Accepted' }], link: { label: 'Join on Google Meet', href: '#meet' }, agenda: 'What to keep.' },
  { id: 'wins', title: 'Weekly wins', start: '2027-01-01T15:30', end: '2027-01-01T16:00', when: 'Friday', calendar: 'Team', tone: 'blue' as const, people: [{ name: 'Alex Morgan', reply: 'Accepted' }], agenda: 'Shipped this week.' },
];

export function ScheduleScreen({
  events = SCHEDULE_EVENTS,
  calendars = SCHEDULE_CALENDARS,
  today = '2026-12-30',
  now = 13 * 60 + 10,
  onNewMeeting,
  empty,
  loading,
  ...base
}: ScreenBaseProps & { events?: typeof SCHEDULE_EVENTS; calendars?: typeof SCHEDULE_CALENDARS; today?: string; now?: number; onNewMeeting?: () => void }) {
  const [open, setOpen] = useState<(typeof SCHEDULE_EVENTS)[number] | null>(null);
  const [query, setQuery] = useState('');
  const [range, setRange] = useState<'Today' | 'This week'>('This week');
  const [shown, setShown] = useState(calendars.map((item) => item.name));
  const opener = useRef<HTMLButtonElement | null>(null);
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const visible = events.filter((item) => shown.includes(item.calendar) && item.title.toLowerCase().includes(query.toLowerCase()));
  const upcoming = visible
    .filter((item) => item.start.slice(0, 10) > today || (item.start.slice(0, 10) === today && Number(item.start.slice(11, 13)) * 60 + Number(item.start.slice(14, 16)) >= now))
    .slice(0, 4);
  useEffect(() => {
    if (open) dialogRef.current?.focus();
  }, [open]);
  return (
    <Guard
      title="Schedule"
      emptyTitle="Nothing on the calendar yet"
      {...base}
      empty={false}
      loading={false}
      nav={['Dashboard', 'Inbox 4', 'Notifications', 'Schedule', 'Customers']}
      projects={['Product design', 'Hiring', 'Sales workflow']}
      defaultWorkOpen={false}
      actions={<Button size="sm" onClick={() => onNewMeeting?.()}>New meeting</Button>}
    >
      <p className="mb-2 text-sm text-slate-500">Up next · Wednesday, Dec 30</p>
      {loading ? <div role="status" aria-busy="true" aria-label="Loading schedule" className="mb-4 grid gap-3 md:grid-cols-4">{[0, 1, 2, 3].map((item) => <div key={item} className="h-24 rounded-2xl bg-slate-100" />)}</div>
        : empty ? <ScreenEmpty title="Nothing on the calendar yet" description="New meetings show up here with a join link." action={<Button size="sm" onClick={() => onNewMeeting?.()}>New meeting</Button>} />
        : (
          <>
            <div className="mb-4 grid gap-3 md:grid-cols-2 xl:grid-cols-4">
              {upcoming.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  aria-label={`${item.title}, ${item.start.slice(11, 16)} – ${item.end.slice(11, 16)}, ${item.when}`}
                  className="rounded-2xl border bg-white p-3 text-left text-sm hover:-translate-y-0.5 motion-reduce:transform-none"
                  onClick={(event) => { opener.current = event.currentTarget; setOpen(item); }}
                >
                  <p className="font-medium">{item.title}</p>
                  <p className="mt-1 text-slate-500">{item.when} · {item.start.slice(11, 16)} – {item.end.slice(11, 16)}</p>
                  {item.link ? <span className="mt-2 inline-block underline">{item.link.label}</span> : null}
                </button>
              ))}
            </div>
            <div className="mb-3 flex flex-wrap gap-2">
              <Button size="sm" variant={range === 'Today' ? 'primary' : 'secondary'} aria-pressed={range === 'Today'} onClick={() => setRange('Today')}>Today</Button>
              <Button size="sm" variant={range === 'This week' ? 'primary' : 'secondary'} aria-pressed={range === 'This week'} onClick={() => setRange('This week')}>This week</Button>
              <span className="self-center text-sm text-slate-500">Dec 28 – Jan 01, 2027</span>
              <input aria-label="Search meetings" placeholder="Filter" className="h-9 min-w-[12rem] flex-1 rounded-md border px-3 text-sm" value={query} onChange={(event) => setQuery(event.target.value)} />
            </div>
            <div className="mb-3 flex flex-wrap gap-2" role="group" aria-label="Calendars">
              {calendars.map((item) => (
                <Button key={item.name} size="sm" variant={shown.includes(item.name) ? 'primary' : 'secondary'} aria-pressed={shown.includes(item.name)} onClick={() => setShown((rows) => (rows.includes(item.name) ? rows.filter((name) => name !== item.name) : [...rows, item.name]))}>
                  {item.name}
                </Button>
              ))}
            </div>
            <Calendar
              events={visible}
              today={today}
              date={today}
              days={5}
              details={false}
              onEventClick={(event) => {
                const match = events.find((item) => item.id === event.id || item.title === event.title);
                if (match) setOpen(match);
              }}
            />
          </>
        )}
      {open ? (
        <div className="fixed inset-0 z-40 grid place-items-center bg-black/30 p-4" onMouseDown={() => { setOpen(null); opener.current?.focus(); }}>
          <div
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-label={open.title}
            tabIndex={-1}
            className="w-full max-w-lg rounded-2xl border bg-white p-4 shadow-lg"
            onMouseDown={(event) => event.stopPropagation()}
            onKeyDown={(event) => { if (event.key === 'Escape') { setOpen(null); opener.current?.focus(); } }}
          >
            <h2 className="text-base font-semibold">{open.title}</h2>
            <p className="mt-1 text-sm text-slate-500">{open.start.slice(11, 16)} – {open.end.slice(11, 16)} · {open.when}</p>
            <p className="mt-3 text-sm">{open.people.map((person) => `${person.name} · ${person.reply}`).join(', ')}</p>
            <p className="mt-2 text-sm">{open.agenda}</p>
            {open.link ? <a className="mt-3 inline-block text-sm underline" href={open.link.href}>{open.link.label}</a> : null}
            <div className="mt-3"><Button size="sm" variant="secondary" onClick={() => { setOpen(null); opener.current?.focus(); }}>Close</Button></div>
          </div>
        </div>
      ) : null}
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
