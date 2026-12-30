import { FormEvent, useMemo, useState } from 'react';
import { Button } from '../components/library/button';
import { Card } from '../components/library/card';
import { cn } from '../lib/cn';
import { useContainerWidth } from '../lib/container';
import { usePrefersReducedMotion } from '../lib/motion';

export type ContextEntry = {
  id: string;
  kind: 'note' | 'report' | 'files' | 'integration';
  text: string;
  author?: string;
  at?: string;
  files?: { name: string; type: string }[];
  app?: string;
  connected?: boolean;
};

export type ContextClient = {
  id: string;
  name: string;
  meta?: string;
  mark?: string;
  kpis?: { id: string; label: string; value: string; series?: number[] }[];
  reports?: { id: string; name: string; detail?: string }[];
  finance?: { id: string; label: string; value: string }[];
  context: ContextEntry[];
};

export type ClientContextProps = {
  clients: ContextClient[];
  me: { name: string };
  onAddContext?: (clientId: string, text: string, files: File[]) => void;
  onCreateClient?: (name: string) => void;
  className?: string;
};

function Spark({ values, reduced }: { values?: number[]; reduced: boolean }) {
  if (!values?.length) return null;
  const max = Math.max(1, ...values);
  const points = values.map((value, index) => `${(index / Math.max(1, values.length - 1)) * 64},${28 - (value / max) * 24}`).join(' ');
  return (
    <svg viewBox="0 0 64 28" className="mt-2 h-7 w-16 text-sky-600" aria-hidden>
      <polyline fill="none" stroke="currentColor" strokeWidth="2" points={points} pathLength={1} className={reduced ? undefined : 'line-draw'} data-draw={reduced ? 'settled' : 'in'} />
    </svg>
  );
}

function MentionText({ text }: { text: string }) {
  const parts = text.split(/(@[\w][\w\s]*)/g);
  return (
    <>
      {parts.map((part, index) =>
        part.startsWith('@') ? (
          <span key={index} className="rounded bg-sky-50 px-1 text-sky-800">{part}</span>
        ) : (
          <span key={index}>{part}</span>
        ),
      )}
    </>
  );
}

export function ClientContext({ clients, me, onAddContext, onCreateClient, className }: ClientContextProps) {
  const reduced = usePrefersReducedMotion();
  const { ref, width } = useContainerWidth<HTMLElement>();
  const narrow = width > 0 && width < 680;
  const [clientId, setClientId] = useState(clients[0]?.id ?? '');
  const [tab, setTab] = useState<'context' | 'reports' | 'financials' | 'settings'>('context');
  const [digest, setDigest] = useState(true);
  const [alerts, setAlerts] = useState(true);
  const [query, setQuery] = useState('');
  const [kind, setKind] = useState<'all' | ContextEntry['kind']>('all');
  const [draft, setDraft] = useState('');
  const [files, setFiles] = useState<File[]>([]);
  const [switcher, setSwitcher] = useState(false);
  const [filterOpen, setFilterOpen] = useState(false);
  const [mentionOpen, setMentionOpen] = useState(false);
  const [openKpi, setOpenKpi] = useState<string | null>(null);
  const [openReport, setOpenReport] = useState<string | null>(null);
  const [openFinance, setOpenFinance] = useState<string | null>(null);
  const [added, setAdded] = useState<Record<string, ContextEntry[]>>({});
  const client = clients.find((item) => item.id === clientId) ?? clients[0];
  const entries = useMemo(
    () => {
      const local = (added[client?.id ?? ''] ?? []).filter((entry) => !(client?.context ?? []).some((item) => item.text === entry.text));
      return [...local, ...(client?.context ?? [])].filter((entry) => {
        const matchesKind = kind === 'all' || entry.kind === kind;
        const hay = `${entry.text} ${entry.author ?? ''} ${(entry.files ?? []).map((file) => file.name).join(' ')}`.toLowerCase();
        return matchesKind && hay.includes(query.toLowerCase());
      });
    },
    [added, client, query, kind],
  );
  const mentionQuery = draft.includes('@') ? draft.slice(draft.lastIndexOf('@') + 1).toLowerCase() : '';
  const mentions = (client?.reports ?? []).filter((report) => report.name.toLowerCase().includes(mentionQuery));

  const add = () => {
    if (!client || !draft.trim()) return;
    onAddContext?.(client.id, draft.trim(), files);
    setAdded((current) => ({
      ...current,
      [client.id]: [{ id: `local-${Date.now()}`, kind: 'note', text: draft.trim(), author: me.name }, ...(current[client.id] ?? [])],
    }));
    setDraft('');
    setFiles([]);
    setMentionOpen(false);
  };

  const closeMenus = () => {
    setSwitcher(false);
    setFilterOpen(false);
    setMentionOpen(false);
  };

  return (
    <Card
      as="section"
      aria-label="Client context"
      ref={ref}
      className={cn('p-4 dark:text-slate-100', className)}
      onKeyDown={(event) => {
        if (event.key === 'Escape') closeMenus();
      }}
    >
      <div className={cn('flex items-center gap-2', narrow ? 'flex-col items-stretch' : 'flex-wrap')}>
        <div className="relative">
          <button
            type="button"
            className="flex items-center gap-2 rounded-md border px-3 py-1.5 text-sm"
            aria-haspopup="listbox"
            aria-expanded={switcher}
            onClick={() => setSwitcher((value) => !value)}
          >
            <span aria-hidden className="grid h-6 w-6 place-items-center rounded-md bg-slate-900 text-[10px] text-white">{(client?.mark ?? client?.name ?? 'C').slice(0, 2)}</span>
            <span>
              <span className="block font-medium">{client?.name ?? 'Client'}</span>
              {client?.meta ? <span className="block text-xs text-slate-500">{client.meta}</span> : null}
            </span>
          </button>
          {switcher ? (
            <ul role="listbox" aria-label="Clients" className="absolute z-10 mt-1 min-w-48 rounded-md border bg-white p-1 shadow">
              {clients.map((item) => (
                <li key={item.id} role="presentation">
                  <button
                    type="button"
                    role="option"
                    aria-selected={item.id === client?.id}
                    className="block w-full rounded px-2 py-1 text-left text-sm hover:bg-slate-50"
                    onClick={() => {
                      setClientId(item.id);
                      setSwitcher(false);
                      setOpenKpi(null);
                    }}
                  >
                    {item.name}
                    {item.meta ? <span className="ml-2 text-xs text-slate-500">{item.meta}</span> : null}
                  </button>
                </li>
              ))}
              {onCreateClient ? (
                <li>
                  <Button size="sm" variant="ghost" onClick={() => onCreateClient('New client')}>New client</Button>
                </li>
              ) : null}
            </ul>
          ) : null}
        </div>
        <div
          role="tablist"
          aria-label="Client views"
          className={cn('flex gap-1 rounded-lg bg-slate-100 p-1', narrow && 'w-full')}
          onKeyDown={(event) => {
            const tabs = ['context', 'reports', 'financials', 'settings'] as const;
            if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft' && event.key !== 'Home' && event.key !== 'End') return;
            event.preventDefault();
            const index = tabs.indexOf(tab);
            const next = event.key === 'Home' ? 0 : event.key === 'End' ? tabs.length - 1 : event.key === 'ArrowRight' ? (index + 1) % tabs.length : (index - 1 + tabs.length) % tabs.length;
            setTab(tabs[next]);
          }}
        >
          {([
            ['context', 'Context'],
            ['reports', 'Reports'],
            ['financials', 'Financials'],
            ['settings', 'Settings'],
          ] as const).map(([id, label]) => (
            <button
              key={id}
              type="button"
              role="tab"
              id={`client-tab-${id}`}
              aria-controls="client-panel"
              aria-selected={tab === id}
              tabIndex={tab === id ? 0 : -1}
              className={cn('rounded-md px-3 py-1 text-sm', tab === id && 'bg-white shadow-sm', !reduced && 'transition-colors')}
              onClick={() => setTab(id)}
            >
              {label}
            </button>
          ))}
        </div>
      </div>
      <div className={cn('mt-4 grid gap-3', narrow ? 'grid-cols-2' : 'grid-cols-4')}>
        {(client?.kpis ?? []).map((kpi, kpiIndex) => {
          const selected = openKpi === kpi.id;
          return (
            <button
              key={kpi.id}
              type="button"
              aria-pressed={selected}
              className={cn(
                'rounded-xl border bg-white p-3 text-left',
                openKpi && !selected && 'opacity-50',
                !reduced && 'card-rise transition',
              )}
              style={!reduced ? { animationDelay: `${kpiIndex * 60}ms` } : undefined}
              onClick={() => setOpenKpi(selected ? null : kpi.id)}
            >
              <p className="text-xs text-slate-500">{kpi.label}</p>
              <p className="mt-1 text-2xl font-semibold tabular-nums">{kpi.value}</p>
              <Spark values={kpi.series} reduced={reduced} />
              {selected ? <p className="mt-2 text-xs text-slate-500">This period against the last four weeks.</p> : null}
            </button>
          );
        })}
      </div>
      <div id="client-panel" role="tabpanel" aria-labelledby={`client-tab-${tab}`} className="mt-4 space-y-3">
        {tab === 'reports' ? (
          <section aria-label="Reports" className="space-y-2">
            {(client?.reports ?? []).length ? client?.reports?.map((report) => {
              const open = openReport === report.id;
              return (
                <div key={report.id} className="rounded-lg border">
                  <button
                    type="button"
                    className="flex w-full items-center justify-between px-3 py-2 text-left text-sm"
                    aria-expanded={open}
                    onClick={() => setOpenReport(open ? null : report.id)}
                  >
                    {report.name}
                    <span className="text-xs text-slate-500">{open ? 'Hide' : 'Show'}</span>
                  </button>
                  {open ? <p className="border-t px-3 py-2 text-sm text-slate-600">{report.detail ?? `${report.name} is attached to this client.`}</p> : null}
                </div>
              );
            }) : <p className="text-sm text-slate-500">No reports for this client.</p>}
          </section>
        ) : tab === 'financials' ? (
          (client?.finance ?? []).length ? (
            <ul className="grid gap-2 sm:grid-cols-2">
              {client?.finance?.map((row) => (
                <li key={row.id}>
                  <button
                    type="button"
                    aria-pressed={openFinance === row.id}
                    className={cn('flex w-full items-center justify-between rounded-lg border px-3 py-2 text-sm', openFinance === row.id && 'bg-slate-50')}
                    onClick={() => setOpenFinance(openFinance === row.id ? null : row.id)}
                  >
                    <span>{row.label}</span>
                    <span className="font-medium tabular-nums">{row.value}</span>
                  </button>
                </li>
              ))}
            </ul>
          ) : <p className="text-sm text-slate-500">No financial rows for this client.</p>
        ) : tab === 'settings' ? (
          <div className="space-y-3">
            <label className="flex items-center justify-between gap-3 text-sm">
              Weekly digest
              <button type="button" role="switch" aria-checked={digest} aria-label="Weekly digest" className={cn('h-6 w-10 rounded-full px-0.5 pointer-coarse:h-9 pointer-coarse:w-14', digest ? 'bg-slate-900' : 'bg-slate-300')} onClick={() => setDigest((value) => !value)}>
                <span className={cn('block h-5 w-5 rounded-full bg-white', digest && 'translate-x-4')} />
              </button>
            </label>
            <label className="flex items-center justify-between gap-3 text-sm">
              Renewal alerts
              <button type="button" role="switch" aria-checked={alerts} aria-label="Renewal alerts" className={cn('h-6 w-10 rounded-full px-0.5', alerts ? 'bg-slate-900' : 'bg-slate-300')} onClick={() => setAlerts((value) => !value)}>
                <span className={cn('block h-5 w-5 rounded-full bg-white', alerts && 'translate-x-4')} />
              </button>
            </label>
          </div>
        ) : (
          <>
            <div className={cn('flex gap-2', narrow ? 'flex-col' : 'flex-wrap')}>
              <label className="min-w-[12rem] flex-1 text-sm">
                <span className="sr-only">Search context</span>
                <input
                  aria-label="Search context"
                  placeholder="Search notes, files, and reports"
                  className="h-9 w-full rounded-md border px-3"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                />
              </label>
              <div className="relative">
                <Button variant="secondary" aria-haspopup="listbox" aria-expanded={filterOpen} onClick={() => setFilterOpen((value) => !value)}>
                  Filter
                </Button>
                {filterOpen ? (
                  <ul role="listbox" aria-label="Context filter" className="absolute right-0 z-10 mt-1 min-w-36 rounded-md border bg-white p-1 shadow">
                    {(['all', 'note', 'report', 'files', 'integration'] as const).map((id) => (
                      <li key={id} role="presentation">
                        <button
                          type="button"
                          role="option"
                          aria-selected={kind === id}
                          className="block w-full rounded px-2 py-1 text-left text-sm"
                          onClick={() => {
                            setKind(id);
                            setFilterOpen(false);
                          }}
                        >
                          {id === 'all' ? 'All entries' : id}
                        </button>
                      </li>
                    ))}
                  </ul>
                ) : null}
              </div>
            </div>
            <ul className="space-y-2">
              {entries.map((entry) => (
                <li key={entry.id} className={cn('rounded-lg border p-3 text-sm', !reduced && 'card-rise transition')}>
                  <span className="text-xs uppercase text-slate-500">{entry.kind}{entry.author ? ` · ${entry.author}` : ''}{entry.at ? ` · ${entry.at}` : ''}</span>
                  <p className="mt-1"><MentionText text={entry.text} /></p>
                  {entry.files?.length ? (
                    <p className="mt-1 text-xs text-slate-500">{entry.files.map((file) => `${file.name} ${file.type.toUpperCase()}`).join(' · ')}</p>
                  ) : null}
                  {entry.kind === 'integration' ? (
                    <p className="mt-1 text-xs text-slate-500">{entry.app} {entry.connected ? 'connected' : 'disconnected'}</p>
                  ) : null}
                </li>
              ))}
            </ul>
            <form
              className="relative"
              onSubmit={(event: FormEvent) => {
                event.preventDefault();
                add();
              }}
            >
              <label className="block text-sm">
                Add context as {me.name}
                <textarea
                  aria-label="Add context"
                  placeholder="Add a note. Type @ to mention a report."
                  className="mt-1 min-h-20 w-full rounded-md border p-2"
                  value={draft}
                  onChange={(event) => {
                    const next = event.target.value;
                    setDraft(next);
                    setMentionOpen(next.includes('@'));
                  }}
                  onKeyDown={(event) => {
                    if ((event.metaKey || event.ctrlKey) && event.key === 'Enter') {
                      event.preventDefault();
                      add();
                    }
                    if (mentionOpen && (event.key === 'Enter' || event.key === 'Tab') && mentions[0] && !(event.metaKey || event.ctrlKey)) {
                      event.preventDefault();
                      const at = draft.lastIndexOf('@');
                      setDraft(`${draft.slice(0, at)}@${mentions[0].name} `);
                      setMentionOpen(false);
                    }
                  }}
                />
              </label>
              {mentionOpen && mentions.length ? (
                <ul role="listbox" aria-label="Report mentions" className="absolute z-10 mt-1 w-full rounded-md border bg-white p-1 shadow">
                  {mentions.map((report) => (
                    <li key={report.id} role="presentation">
                      <button
                        type="button"
                        role="option"
                        className="block w-full rounded px-2 py-1 text-left text-sm"
                        onClick={() => {
                          const at = draft.lastIndexOf('@');
                          setDraft(`${draft.slice(0, Math.max(0, at))}@${report.name} `);
                          setMentionOpen(false);
                        }}
                      >
                        {report.name}
                      </button>
                    </li>
                  ))}
                </ul>
              ) : null}
              <div className="mt-2 flex flex-wrap items-center gap-2">
                <label className="text-sm">
                  <span className="sr-only">Attach files</span>
                  <input
                    aria-label="Attach files"
                    type="file"
                    multiple
                    className="text-sm"
                    onChange={(event) => setFiles(Array.from(event.target.files ?? []))}
                  />
                </label>
                <Button type="submit">Add</Button>
              </div>
            </form>
          </>
        )}
      </div>
    </Card>
  );
}
