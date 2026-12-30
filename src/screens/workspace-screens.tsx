import { useMemo, useState, type ReactNode } from 'react';
import { AgentMailroom } from '../components/library/agent-mailroom';
import { Calendar } from '../components/library/calendar';
import { DataTable } from '../components/library/data-table';
import { FilterMenu } from '../components/library/filter-menu';
import { FlowBuilder } from '../components/library/flow-builder';
import { IntegrationPicker } from '../components/library/integration-picker';
import { MergeQueue } from '../components/library/merge-queue';
import { Pagination } from '../components/library/pagination';
import { StatCard } from '../components/library/stat-card';
import { TrendChart } from '../components/library/trend-chart';
import { Button } from '../ui/button';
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
  children,
}: ScreenBaseProps & { title: string; emptyTitle: string; variant?: ShellVariant; children: ReactNode }) {
  if (loading) return <ScreenFrame title={title} workspace={workspace} user={user} onNavigate={onNavigate} className={className} variant={variant}><ScreenLoading /></ScreenFrame>;
  if (empty) return <ScreenFrame title={title} workspace={workspace} user={user} onNavigate={onNavigate} className={className} variant={variant}><ScreenEmpty title={emptyTitle} /></ScreenFrame>;
  return <ScreenFrame title={title} workspace={workspace} user={user} onNavigate={onNavigate} className={className} variant={variant}>{children}</ScreenFrame>;
}

export function AccountsDatabaseScreen({
  accounts: rows = accounts,
  onOpen,
  ...base
}: ScreenBaseProps & { accounts?: AccountRow[]; onOpen?: (account: AccountRow) => void }) {
  const [sort, setSort] = useState<'name' | 'fit'>('fit');
  const sorted = useMemo(() => [...rows].sort((a, b) => (sort === 'name' ? a.name.localeCompare(b.name) : (b.fit ?? 0) - (a.fit ?? 0))), [rows, sort]);
  return (
    <Guard title="Accounts" emptyTitle="No accounts yet" {...base}>
      <FilterMenu title="Filter" groups={[{ id: 'signal', title: 'Signal' }]} />
      <table className="mt-3 w-full text-left text-sm">
        <caption className="sr-only">Accounts</caption>
        <thead>
          <tr>
            <th><button type="button" onClick={() => setSort('name')}>Company</button></th>
            <th>Signal</th>
            <th>Growth</th>
            <th><button type="button" onClick={() => setSort('fit')}>Fit</button></th>
          </tr>
        </thead>
        <tbody>
          {sorted.map((account) => (
            <tr key={account.id}>
              <td><button type="button" onClick={() => onOpen?.(account)}>{account.name}</button></td>
              <td>{account.signal ?? '–'}</td>
              <td>{account.growth != null ? `${account.growth}%` : '–'}</td>
              <td>Fit {Math.max(0, Math.min(100, account.fit ?? 0))} of 100</td>
            </tr>
          ))}
        </tbody>
      </table>
      <Pagination page={1} pageCount={1} />
    </Guard>
  );
}

function ShellPreview({ variant, title, ...base }: ScreenBaseProps & { variant: ShellVariant; title: string }) {
  return (
    <Guard title={title} emptyTitle="Empty workspace" variant={variant} {...base}>
      <p className="text-sm">The work area sits beside the sidebar. Open a tool from the right.</p>
      <DataTable title="Recent runs" columns={[{ key: 'name', label: 'Name' }, { key: 'status', label: 'Status' }]} rows={[{ id: 'r1', name: 'Board prep', status: 'Running' }]} />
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
  return (
    <Guard title="Analytics" emptyTitle="No figures yet" {...base}>
      <div className="grid gap-3 md:grid-cols-3">
        <StatCard label="Revenue" value="$1.2M" />
        <StatCard label="Pipeline" value="$3.4M" />
        <StatCard label="Win rate" value="28%" />
      </div>
      <TrendChart label="Weekly revenue" series={[{ value: 4 }, { value: 5 }, { value: 7 }]} />
    </Guard>
  );
}

export function CRMScreen(base: ScreenBaseProps) {
  return (
    <Guard title="CRM" emptyTitle="No companies yet" {...base}>
      <DataTable
        title="Companies"
        columns={[{ key: 'name', label: 'Name' }, { key: 'stage', label: 'Stage' }]}
        rows={[{ id: 'acme', name: 'Acme Health', stage: 'Proposal' }, { id: 'north', name: 'Northwind', stage: 'Lead' }]}
      />
    </Guard>
  );
}

export function EvalsScreen(base: ScreenBaseProps) {
  return (
    <Guard title="Evals" emptyTitle="No evals yet" {...base}>
      <StatCard label="Pass rate" value="86%" />
      <DataTable title="Test cases" columns={[{ key: 'name', label: 'Case' }, { key: 'status', label: 'Result' }]} rows={[{ id: 'e1', name: 'Cite sources', status: 'Pass' }]} />
    </Guard>
  );
}

export function FoldersOverviewScreen(base: ScreenBaseProps) {
  const [view, setView] = useState<'grid' | 'list'>('grid');
  return (
    <Guard title="Folders" emptyTitle="No folders yet" {...base}>
      <div className="mb-3 flex gap-2">
        <Button size="sm" variant={view === 'grid' ? 'primary' : 'secondary'} onClick={() => setView('grid')}>Grid</Button>
        <Button size="sm" variant={view === 'list' ? 'primary' : 'secondary'} onClick={() => setView('list')}>List</Button>
      </div>
      <ul className={view === 'grid' ? 'grid gap-3 md:grid-cols-3' : 'space-y-2'}>
        {['Board prep', 'Pricing', 'Research'].map((folder) => <li key={folder} className="rounded-xl border p-3">{folder}</li>)}
      </ul>
    </Guard>
  );
}

export function FoldersDetailScreen(base: ScreenBaseProps) {
  return (
    <Guard title="Board prep" emptyTitle="This folder is empty" {...base}>
      <p className="mb-3 text-sm">Folders / Board prep</p>
      <ul className="grid gap-3 md:grid-cols-3">
        {['board-memo.md', 'pricing.csv'].map((file) => <li key={file} className="rounded-xl border p-3">{file}</li>)}
      </ul>
    </Guard>
  );
}

export function IntegrationsScreen(base: ScreenBaseProps) {
  return (
    <Guard title="Integrations" emptyTitle="No apps yet" {...base}>
      <IntegrationPicker integrations={[{ id: 'mail', name: 'Mail' }, { id: 'docs', name: 'Docs' }]} />
    </Guard>
  );
}

export function KanbanBoardScreen(base: ScreenBaseProps) {
  return (
    <Guard title="Kanban" emptyTitle="No issues yet" {...base}>
      <div className="grid gap-3 md:grid-cols-3">
        {['High', 'Medium', 'Low'].map((column) => (
          <section key={column} className="rounded-xl border p-3">
            <h2 className="mb-2 text-sm font-semibold">{column}</h2>
            <p className="rounded-lg border p-2 text-sm">Review coupon path</p>
          </section>
        ))}
      </div>
    </Guard>
  );
}

export function MailInboxScreen(base: ScreenBaseProps) {
  return (
    <Guard title="Mail" emptyTitle="Inbox empty" {...base}>
      <AgentMailroom title="Mail" mail={[{ id: 'm1', title: 'Need your reply', status: 'waiting' }, { id: 'm2', title: 'Draft ready', status: 'done' }]} />
    </Guard>
  );
}

export function PullRequestsListScreen(base: ScreenBaseProps) {
  return (
    <Guard title="Pull requests" emptyTitle="No pull requests" {...base}>
      <MergeQueue title="Pull requests" branches={[{ id: 'pr1', title: 'Add screens gallery', status: 'running' }]} />
    </Guard>
  );
}

export function ScheduleScreen(base: ScreenBaseProps) {
  return (
    <Guard title="Schedule" emptyTitle="No meetings" {...base}>
      <Calendar events={[{ id: 'ev1', title: 'Board review' }]} />
    </Guard>
  );
}

export function AISearchPromptExplorerScreen(base: ScreenBaseProps) {
  const [query, setQuery] = useState('best CRM for clinics');
  return (
    <Guard title="Prompt explorer" emptyTitle="Type a prompt" {...base}>
      <label className="grid gap-1 text-sm">
        Prompt
        <input className="h-10 rounded-md border px-3" value={query} onChange={(event) => setQuery(event.target.value)} />
      </label>
      <ul className="mt-3 space-y-1 text-sm">
        <li>{query} · 12k</li>
        <li>clinic CRM pricing · 4.1k</li>
      </ul>
    </Guard>
  );
}

export function AISearchRegionsScreen(base: ScreenBaseProps) {
  return (
    <Guard title="Regions" emptyTitle="No regions yet" {...base}>
      <ol className="space-y-2 text-sm">
        <li>United States · 42% share of voice</li>
        <li>United Kingdom · 18% share of voice</li>
        <li>Germany · 11% share of voice</li>
      </ol>
    </Guard>
  );
}

export function WorkflowBuilderScreen(base: ScreenBaseProps) {
  return (
    <Guard title="Workflow builder" emptyTitle="No workflow yet" {...base}>
      <FlowBuilder name="Lead sync" steps={[{ id: 's1', title: 'Read sheet' }, { id: 's2', title: 'Enrich' }, { id: 's3', title: 'Write table' }]} onRun={() => undefined} />
    </Guard>
  );
}
