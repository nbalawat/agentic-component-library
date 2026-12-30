import { ReactNode, useEffect, useMemo, useRef, useState } from 'react';
import { Avatar } from '../ui/avatar';
import { Button } from '../ui/button';
import { EmptyState } from '../ui/empty-state';
import { Skeleton } from '../ui/skeleton';
import { cn } from '../lib/cn';
import type { ScreenBaseProps, ScreenUser } from './types';

export type ShellVariant = 'inset' | 'flat' | 'floating' | 'island';

const DEFAULT_NAV = ['Home', 'Chat', 'Agents', 'Runs', 'Tasks', 'Settings'];
const DEFAULT_PROJECTS = ['Q3 Campaign', 'Brand assets', 'Hiring', 'Research'];
const ACCOUNT_ITEMS = ['Language', 'Appearance', 'Integrations', 'Settings', 'Apps', 'Changelog', 'Help', 'Log out'];
const TOOLS = [
  { id: 'terminal', label: 'Terminal', shortcut: '⌃`' },
  { id: 'browser', label: 'Browser', shortcut: '⌘⇧B' },
  { id: 'notes', label: 'Notes', shortcut: '⌘⇧N' },
];
const SOURCES = [
  { id: 'geo', title: 'GEO: Generative Engine Optimization', source: 'arxiv.org', mark: 'A', artifact: 'geo.md' },
  { id: 'tokens', title: 'Design tokens – naming guide', source: 'notion.so', mark: 'N', artifact: 'tokens.md' },
  { id: 'checklist', title: 'Q3 launch checklist', source: 'linear.app', mark: 'L', artifact: 'checklist.csv' },
  { id: 'budget', title: 'Q3 launch budget', source: 'sheets.google.com', mark: 'S', artifact: 'budget.csv' },
];

type ArtifactKind = 'doc' | 'sheet' | 'code' | 'folder';
type Artifact = { name: string; kind: ArtifactKind; body?: string; rows?: string[][]; files?: string[] };

const ARTIFACTS: Record<string, Artifact> = {
  'geo.md': { name: 'geo.md', kind: 'doc', body: 'Generative Engine Optimization\n\nHow assistants cite sources, and what a page needs so a model can quote it.\n\n- [ ] Name the claim in the first sentence\n- [x] Link the primary source' },
  'tokens.md': { name: 'tokens.md', kind: 'doc', body: 'Design tokens – naming guide\n\nUse role, then property, then state. Keep names stable when the palette changes.' },
  'checklist.csv': { name: 'checklist.csv', kind: 'sheet', rows: [['Item', 'Owner', 'Done'], ['Launch post', 'Writer', 'No'], ['Pricing page', 'Builder', 'Yes'], ['Support macros', 'Support', 'No']] },
  'budget.csv': { name: 'budget.csv', kind: 'sheet', rows: [['Line', 'Amount'], ['Ads', '12000'], ['Events', '8000'], ['Total', '=SUM']] },
  'board-memo.md': { name: 'board-memo.md', kind: 'doc', body: 'Q3 board update draft\n\nRevenue grew 12% this quarter, led by the enterprise plan.' },
  'pricing.csv': { name: 'pricing.csv', kind: 'sheet', rows: [['Plan', 'Price'], ['Starter', '29'], ['Growth', '79']] },
  research: { name: 'research', kind: 'folder', files: ['geo.md', 'tokens.md', 'notes'] },
  notes: { name: 'notes', kind: 'folder', files: ['board-memo.md'] },
  'run.ts': { name: 'run.ts', kind: 'code', body: 'export function run() {\n  return "ready";\n}' },
};

export function ScreenLoading({ label = 'Loading screen' }: { label?: string }) {
  return (
    <div className="space-y-3 p-4" role="status" aria-busy="true" aria-label={label}>
      <Skeleton className="h-8 w-48" />
      <Skeleton className="h-24 w-full" />
      <Skeleton className="h-40 w-full" />
    </div>
  );
}

export function ScreenEmpty({
  title,
  description,
  action,
}: {
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  return <EmptyState title={title} description={description} action={action} />;
}

function ArtifactView({
  artifact,
  onChange,
}: {
  artifact: Artifact;
  onChange: (next: Artifact) => void;
}) {
  const [cell, setCell] = useState({ row: 0, col: 0 });
  const [editing, setEditing] = useState(false);
  if (artifact.kind === 'sheet' && artifact.rows) {
    const rows = artifact.rows;
    const value = rows[cell.row]?.[cell.col] ?? '';
    const display = (text: string) => {
      if (text === '=SUM') {
        const nums = rows.slice(1).map((row) => Number(row[1])).filter((n) => Number.isFinite(n));
        return String(nums.reduce((sum, n) => sum + n, 0));
      }
      return text;
    };
    return (
      <div
        role="grid"
        aria-label={artifact.name}
        tabIndex={0}
        className="overflow-auto"
        onKeyDown={(event) => {
          if (editing) {
            if (event.key === 'Escape') setEditing(false);
            if (event.key === 'Enter') setEditing(false);
            return;
          }
          if (event.key === 'ArrowDown') { event.preventDefault(); setCell((current) => ({ ...current, row: Math.min(rows.length - 1, current.row + 1) })); }
          if (event.key === 'ArrowUp') { event.preventDefault(); setCell((current) => ({ ...current, row: Math.max(0, current.row - 1) })); }
          if (event.key === 'ArrowRight' || (event.key === 'Tab' && !event.shiftKey)) { event.preventDefault(); setCell((current) => ({ ...current, col: Math.min((rows[0]?.length ?? 1) - 1, current.col + 1) })); }
          if (event.key === 'ArrowLeft' || (event.key === 'Tab' && event.shiftKey)) { event.preventDefault(); setCell((current) => ({ ...current, col: Math.max(0, current.col - 1) })); }
          if (event.key === 'F2' || event.key === 'Enter') { event.preventDefault(); setEditing(true); }
        }}
      >
        <table className="w-full text-left text-xs">
          <tbody>
            {rows.map((row, rowIndex) => (
              <tr key={rowIndex}>
                {row.map((item, colIndex) => {
                  const active = cell.row === rowIndex && cell.col === colIndex;
                  return (
                    <td key={colIndex} role="gridcell" aria-selected={active} className={cn('border px-2 py-1', active && 'bg-blue-50')} onClick={() => setCell({ row: rowIndex, col: colIndex })} onDoubleClick={() => setEditing(true)}>
                      {active && editing ? (
                        <input
                          aria-label={`${artifact.name} ${rowIndex}:${colIndex}`}
                          className="w-full bg-transparent"
                          autoFocus
                          value={item}
                          onChange={(event) => {
                            const next = rows.map((line, lineIndex) => lineIndex === rowIndex ? line.map((value, valueIndex) => valueIndex === colIndex ? event.target.value : value) : line);
                            onChange({ ...artifact, rows: next });
                          }}
                          onBlur={() => setEditing(false)}
                        />
                      ) : display(item)}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
        <p className="sr-only" aria-live="polite">{artifact.name} cell {cell.row + 1},{cell.col + 1}: {display(value)}</p>
      </div>
    );
  }
  if (artifact.kind === 'folder') {
    return (
      <div>
        <div role="toolbar" aria-label={`${artifact.name} tools`} className="mb-2 flex gap-1">
          <button type="button" className="rounded-md border px-2 py-1 text-xs">List</button>
          <button type="button" className="rounded-md border px-2 py-1 text-xs">Icons</button>
        </div>
        <ul role="listbox" aria-multiselectable="true" aria-label={artifact.name} tabIndex={0} className="space-y-1 text-sm">
          {(artifact.files ?? []).map((file) => <li key={file} role="option" aria-selected="false">{file}</li>)}
        </ul>
      </div>
    );
  }
  if (artifact.kind === 'code') {
    return (
      <div>
        <div role="toolbar" aria-label={`${artifact.name} tools`} className="mb-2 flex gap-1">
          <button type="button" className="rounded-md border px-2 py-1 text-xs">Copy</button>
        </div>
        <pre className="overflow-auto rounded-lg bg-slate-50 p-2 text-xs">{artifact.body}</pre>
      </div>
    );
  }
  return (
    <div>
      <div role="toolbar" aria-label={`${artifact.name} tools`} className="mb-2 flex flex-wrap gap-1">
        {['Bold', 'Italic', 'Underline', 'Link'].map((item) => (
          <button key={item} type="button" className="rounded-md border px-2 py-1 text-xs">{item}</button>
        ))}
      </div>
      <div
        role="textbox"
        aria-multiline="true"
        aria-label={artifact.name}
        tabIndex={0}
        className="min-h-32 whitespace-pre-wrap rounded-lg border p-2 text-sm"
        contentEditable
        suppressContentEditableWarning
        onKeyDown={(event) => {
          const meta = event.metaKey || event.ctrlKey;
          if (meta && ['b', 'i', 'u'].includes(event.key.toLowerCase())) {
            event.preventDefault();
            document.execCommand(event.key.toLowerCase() === 'b' ? 'bold' : event.key.toLowerCase() === 'i' ? 'italic' : 'underline');
          }
        }}
        onBlur={(event) => onChange({ ...artifact, body: event.currentTarget.textContent ?? '' })}
      >
        {artifact.body}
      </div>
    </div>
  );
}

function NewTabPanel({ onOpen }: { onOpen: (name: string, from?: string) => void }) {
  const [tool, setTool] = useState<string | null>(null);
  return (
    <div className="space-y-3 text-sm">
      <section>
        <h2 className="text-xs font-semibold uppercase tracking-wide text-slate-500">Tools</h2>
        <ul className="mt-1 space-y-1">
          {TOOLS.map((item) => (
            <li key={item.id}>
              <button type="button" className="flex w-full items-center justify-between rounded-md px-2 py-1 text-left hover:bg-slate-50" onClick={() => setTool(item.id)}>
                <span>{item.label}</span>
                <kbd className="text-[10px] text-slate-400">{item.shortcut}</kbd>
              </button>
            </li>
          ))}
        </ul>
        {tool === 'terminal' ? <pre className="mt-2 rounded-md bg-slate-900 p-2 text-xs text-slate-100">$ ready</pre> : null}
        {tool === 'browser' ? <p className="mt-2 text-xs text-slate-500">docs.acme.example/pricing · last opened 2 min ago</p> : null}
        {tool === 'notes' ? <textarea aria-label="Workspace notes" className="mt-2 min-h-20 w-full rounded-md border p-2 text-sm" defaultValue="Ask Priya before publishing." /> : null}
      </section>
      <section>
        <h2 className="text-xs font-semibold uppercase tracking-wide text-slate-500">Suggested</h2>
        <ul className="mt-1 space-y-1">
          {SOURCES.map((item) => (
            <li key={item.id}>
              <button type="button" className="flex w-full items-start gap-2 rounded-md px-2 py-1 text-left hover:bg-slate-50" onClick={() => onOpen(item.artifact, item.source)}>
                <span className="inline-flex h-5 w-5 items-center justify-center rounded bg-slate-100 text-[10px] font-semibold">{item.mark}</span>
                <span>
                  <span className="block">{item.title}</span>
                  <span className="block text-xs text-slate-500">{item.source}</span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

export function ScreenFrame({
  title,
  workspace = 'affectui',
  user = { name: 'Alex Morgan', email: 'alex@fieldwork.co' },
  nav = DEFAULT_NAV,
  active,
  onNavigate,
  variant = 'inset',
  work,
  actions,
  children,
  className,
  defaultWorkOpen,
  workTitle,
  projects = DEFAULT_PROJECTS,
  sideCards = true,
  chats,
  onOpenChat,
}: ScreenBaseProps & {
  title: string;
  nav?: string[];
  active?: string;
  variant?: ShellVariant;
  work?: ReactNode;
  actions?: ReactNode;
  children: ReactNode;
  user?: ScreenUser;
  defaultWorkOpen?: boolean;
  workTitle?: string;
  projects?: string[];
  sideCards?: boolean;
  chats?: { id: string; title: string; folder?: string; pinned?: boolean; unread?: boolean }[];
  onOpenChat?: (chat: { id: string; title: string; folder?: string; pinned?: boolean; unread?: boolean }) => void;
}) {
  const panelName = workTitle || 'Details';
  const [collapsed, setCollapsed] = useState(false);
  const [sidebarWidth, setSidebarWidth] = useState(272);
  const [workOpen, setWorkOpen] = useState(defaultWorkOpen ?? Boolean(work));
  const [workWidth, setWorkWidth] = useState(360);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [accountOpen, setAccountOpen] = useState(false);
  const [tabs, setTabs] = useState<string[]>(work ? [panelName] : ['New tab']);
  const [tab, setTab] = useState(work ? panelName : 'New tab');
  const [artifacts, setArtifacts] = useState<Record<string, Artifact>>(ARTIFACTS);
  const [live, setLive] = useState('');
  const [tabMenu, setTabMenu] = useState<{ x: number; y: number } | null>(null);
  const tabRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const openButtonRef = useRef<HTMLSpanElement>(null);
  const newTabRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (defaultWorkOpen) setWorkOpen(true);
  }, [defaultWorkOpen]);
  useEffect(() => {
    if (!workTitle) return;
    setTabs((current) => (current.includes(workTitle) ? current : [...current.filter((item) => item !== 'Details'), workTitle]));
    setTab(workTitle);
    setWorkOpen(true);
  }, [workTitle]);

  const shell =
    variant === 'flat'
      ? 'bg-slate-100'
      : variant === 'floating'
        ? 'bg-slate-200 p-3'
        : variant === 'island'
          ? 'bg-white p-3'
          : 'bg-slate-50';
  const sidebar =
    variant === 'floating'
      ? 'rounded-2xl bg-white shadow-md'
      : variant === 'island'
        ? 'rounded-2xl bg-slate-100'
        : variant === 'flat'
          ? 'bg-slate-200'
          : 'border-r bg-white';

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        if (document.getElementById('chat-search')) return;
        event.preventDefault();
        setSearchOpen(true);
      }
      if (event.key === 'Escape') {
        setSearchOpen(false);
        setAccountOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const openTab = (name: string) => {
    setTabs((current) => (current.includes(name) ? current : [...current, name]));
    setTab(name);
    setWorkOpen(true);
    setLive(`Opened ${name}`);
  };

  const closeTab = (name: string) => {
    const index = tabs.indexOf(name);
    const next = tabs.filter((item) => item !== name);
    setTabs(next);
    if (!next.length) {
      setWorkOpen(false);
      setTab('New tab');
      openButtonRef.current?.querySelector('button')?.focus();
      setLive('Work area closed');
      return;
    }
    const neighbour = next[Math.max(0, index - 1)] ?? next[0];
    setTab(neighbour);
    tabRefs.current[neighbour]?.focus();
    setLive(`Closed ${name}`);
  };

  const openArtifact = (name: string) => openTab(name);

  const tabList = tabs.length ? tabs : ['New tab'];
  const currentArtifact = artifacts[tab];

  const resizeWork = (next: number) => setWorkWidth(Math.min(560, Math.max(280, next)));
  const resizeSidebar = (next: number) => setSidebarWidth(Math.min(380, Math.max(220, next)));

  const panel = useMemo(() => {
    if (currentArtifact) {
      return <ArtifactView artifact={currentArtifact} onChange={(next) => setArtifacts((current) => ({ ...current, [next.name]: next }))} />;
    }
    if (work && (tab === panelName || tab === 'Details' || tab === workTitle)) return work;
    return <NewTabPanel onOpen={openArtifact} />;
  }, [currentArtifact, panelName, tab, work, workTitle]);

  return (
    <div
      data-shell={variant}
      className={cn(
        'flex min-h-[640px] flex-col overflow-hidden rounded-xl border text-slate-900 motion-reduce:transition-none dark:bg-slate-950 dark:text-slate-100 md:flex-row',
        shell,
        className,
      )}
    >
      <nav
        aria-label="Workspace"
        className={cn('relative flex shrink-0 flex-col gap-2 p-3', sidebar, collapsed ? 'md:w-16' : 'md:w-[var(--sidebar-width)]')}
        style={{ ['--sidebar-width' as string]: `${sidebarWidth}px` }}
      >
        <div className="flex items-center justify-between gap-2">
          <span className="flex min-w-0 items-center gap-2">
            <span className="inline-flex h-7 w-7 items-center justify-center rounded-md bg-slate-900 text-xs font-semibold text-white">{workspace.slice(0, 1)}</span>
            <strong className="truncate text-sm">{collapsed ? workspace.slice(0, 1) : workspace}</strong>
          </span>
          <Button variant="ghost" size="sm" aria-expanded={!collapsed} aria-label={collapsed ? 'Open sidebar' : 'Collapse sidebar'} onClick={() => setCollapsed((value) => !value)}>
            {collapsed ? '›' : '‹'}
          </Button>
        </div>
        {collapsed ? null : (
          <button type="button" className="flex h-8 items-center justify-between rounded-md border px-2 text-left text-xs text-slate-500" onClick={() => setSearchOpen(true)}>
            Search…
            <kbd className="text-[10px]">⌘K</kbd>
          </button>
        )}
        <ul className={cn('space-y-1', collapsed && 'hidden md:block')}>
          {nav.map((item) => (
            <li key={item}>
              <button
                type="button"
                aria-current={item === active ? 'page' : undefined}
                title={collapsed ? item : undefined}
                className={cn('w-full rounded-md px-2 py-1.5 text-left text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent', item === active ? 'bg-blue-50 text-blue-700' : 'hover:bg-slate-100')}
                onClick={() => onNavigate?.(item)}
              >
                {collapsed ? item.slice(0, 1) : item}
              </button>
            </li>
          ))}
        </ul>
        {collapsed ? null : (
          <div>
            <p className="px-2 text-[10px] font-semibold uppercase tracking-wide text-slate-400">Projects</p>
            <ul className="mt-1 space-y-1">
              {projects.map((project) => (
                <li key={project}>
                  <button type="button" className="w-full rounded-md px-2 py-1 text-left text-sm hover:bg-slate-100" onClick={() => onNavigate?.(project)}>
                    {project}
                  </button>
                  {chats?.filter((chat) => chat.folder === project).map((chat) => (
                    <button key={chat.id} type="button" className="ml-3 block w-[calc(100%-0.75rem)] truncate rounded-md px-2 py-1 text-left text-xs hover:bg-slate-100" onClick={() => { onOpenChat?.(chat); onNavigate?.(chat.title); }}>
                      {chat.title}{chat.unread ? ' · Unread' : ''}
                    </button>
                  ))}
                </li>
              ))}
            </ul>
            {chats?.some((chat) => chat.pinned) ? (
              <div className="mt-2">
                <p className="px-2 text-[10px] font-semibold uppercase tracking-wide text-slate-400">Pinned</p>
                {chats.filter((chat) => chat.pinned).map((chat) => (
                  <button key={chat.id} type="button" className="block w-full truncate rounded-md px-2 py-1 text-left text-xs hover:bg-slate-100" onClick={() => { onOpenChat?.(chat); onNavigate?.(chat.title); }}>{chat.title}</button>
                ))}
              </div>
            ) : null}
            {chats?.some((chat) => !chat.folder && !chat.pinned) ? (
              <div className="mt-2">
                <p className="px-2 text-[10px] font-semibold uppercase tracking-wide text-slate-400">Chats</p>
                {chats.filter((chat) => !chat.folder && !chat.pinned).map((chat) => (
                  <button key={chat.id} type="button" className="block w-full truncate rounded-md px-2 py-1 text-left text-xs hover:bg-slate-100" onClick={() => { onOpenChat?.(chat); onNavigate?.(chat.title); }}>{chat.title}</button>
                ))}
              </div>
            ) : null}
          </div>
        )}
        {collapsed || !sideCards ? null : (
          <div className="space-y-2">
            <section className="rounded-xl border bg-slate-50 p-2 text-xs">
              <p className="font-semibold">New in affectui</p>
              <p className="mt-1 text-slate-500">Shared folders · Full changelog</p>
            </section>
            <section className="rounded-xl border bg-slate-50 p-2 text-xs">
              <p className="font-semibold">Getting started</p>
              <p className="mt-1 text-slate-500">13% done · Great start!</p>
            </section>
          </div>
        )}
        <div className="relative mt-auto">
          <button type="button" className="flex w-full items-center gap-2 truncate text-left text-xs text-slate-500" aria-expanded={accountOpen} onClick={() => setAccountOpen((value) => !value)}>
            <Avatar name={user.name} size={22} />
            {collapsed ? null : (
              <span>
                <span className="block">{user.name}</span>
                {user.email ? <span className="block text-[10px]">{user.email}</span> : null}
              </span>
            )}
          </button>
          {accountOpen ? (
            <div role="menu" aria-label="Account" className="absolute bottom-10 left-0 z-10 w-48 rounded-xl border bg-white p-1 text-sm shadow-md">
              <p className="px-2 py-1 text-xs text-slate-500">{user.name}{user.email ? ` · ${user.email}` : ''}</p>
              {ACCOUNT_ITEMS.map((item) => (
                <button key={item} type="button" role="menuitem" className="block w-full rounded-md px-2 py-1 text-left hover:bg-slate-50" onClick={() => { onNavigate?.(item); setAccountOpen(false); }}>
                  {item}
                </button>
              ))}
            </div>
          ) : null}
        </div>
        {collapsed ? null : (
          <button
            type="button"
            role="separator"
            aria-label="Resize sidebar"
            aria-orientation="vertical"
            aria-valuemin={220}
            aria-valuemax={380}
            aria-valuenow={sidebarWidth}
            className="absolute inset-y-0 right-0 hidden w-1.5 cursor-col-resize md:block"
            onDoubleClick={() => setSidebarWidth(272)}
            onKeyDown={(event) => {
              const step = event.shiftKey ? 24 : 8;
              if (event.key === 'ArrowLeft') { event.preventDefault(); resizeSidebar(sidebarWidth - step); }
              if (event.key === 'ArrowRight') { event.preventDefault(); resizeSidebar(sidebarWidth + step); }
              if (event.key === 'Home') { event.preventDefault(); resizeSidebar(220); }
              if (event.key === 'End') { event.preventDefault(); resizeSidebar(380); }
            }}
            onPointerDown={(event) => {
              const startX = event.clientX;
              const startWidth = sidebarWidth;
              const move = (next: PointerEvent) => resizeSidebar(startWidth + (next.clientX - startX));
              const stop = () => {
                window.removeEventListener('pointermove', move);
                window.removeEventListener('pointerup', stop);
              };
              window.addEventListener('pointermove', move);
              window.addEventListener('pointerup', stop);
            }}
          />
        )}
      </nav>
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex flex-wrap items-center justify-between gap-3 border-b bg-white px-4 py-3 dark:bg-slate-900">
          <h1 className="text-base font-semibold">{title}</h1>
          <div className="flex flex-wrap items-center gap-2">
            {actions}
            <span ref={openButtonRef}>
              <Button
                variant="secondary"
                size="sm"
                aria-expanded={workOpen}
                onClick={() => {
                  setWorkOpen((value) => !value);
                  if (!tabs.length) openTab('New tab');
                }}
              >
                {workOpen ? 'Hide work area' : 'Show work area'}
              </Button>
            </span>
          </div>
        </header>
        <div className="flex min-h-0 flex-1 flex-col md:flex-row">
          <main className="min-w-0 flex-1 overflow-auto p-4">{children}</main>
          {workOpen ? (
            <aside
              aria-label="Work area"
              className="relative w-full min-w-0 shrink-0 overflow-auto border-t bg-white dark:bg-slate-900 md:w-[var(--work-width)] md:border-l md:border-t-0"
              style={{ ['--work-width' as string]: `${workWidth}px` }}
            >
              <button
                type="button"
                role="separator"
                aria-label="Resize work area"
                aria-orientation="vertical"
                aria-valuemin={280}
                aria-valuemax={560}
                aria-valuenow={workWidth}
                className="absolute inset-y-0 left-0 hidden w-1.5 cursor-col-resize bg-transparent hover:bg-blue-200 md:block"
                onDoubleClick={() => setWorkWidth(360)}
                onKeyDown={(event) => {
                  const step = event.shiftKey ? 24 : 8;
                  if (event.key === 'ArrowLeft') { event.preventDefault(); resizeWork(workWidth + step); }
                  if (event.key === 'ArrowRight') { event.preventDefault(); resizeWork(workWidth - step); }
                  if (event.key === 'Home') { event.preventDefault(); resizeWork(280); }
                  if (event.key === 'End') { event.preventDefault(); resizeWork(560); }
                }}
                onPointerDown={(event) => {
                  const startX = event.clientX;
                  const startWidth = workWidth;
                  const move = (next: PointerEvent) => resizeWork(startWidth - (next.clientX - startX));
                  const stop = () => {
                    window.removeEventListener('pointermove', move);
                    window.removeEventListener('pointerup', stop);
                  };
                  window.addEventListener('pointermove', move);
                  window.addEventListener('pointerup', stop);
                }}
              />
              <div className="flex items-center gap-1 overflow-x-auto border-b px-2 py-1 md:pl-3">
                <div
                  role="tablist"
                  aria-label="Work tabs"
                  className="flex items-center gap-1"
                  onKeyDown={(event) => {
                    const index = tabList.indexOf(tab);
                    if (event.key === 'ArrowRight') {
                      event.preventDefault();
                      const next = tabList[(index + 1) % tabList.length];
                      setTab(next);
                      tabRefs.current[next]?.focus();
                    }
                    if (event.key === 'ArrowLeft') {
                      event.preventDefault();
                      const next = tabList[(index - 1 + tabList.length) % tabList.length];
                      setTab(next);
                      tabRefs.current[next]?.focus();
                    }
                    if (event.key === 'Home') {
                      event.preventDefault();
                      setTab(tabList[0]);
                      tabRefs.current[tabList[0]]?.focus();
                    }
                    if (event.key === 'End') {
                      event.preventDefault();
                      const last = tabList[tabList.length - 1];
                      setTab(last);
                      tabRefs.current[last]?.focus();
                    }
                    if (event.key === 'Delete' || event.key === 'Backspace') {
                      event.preventDefault();
                      closeTab(tab);
                    }
                  }}
                >
                  {tabList.map((item) => (
                    <button
                      key={item}
                      ref={(node) => { tabRefs.current[item] = node; }}
                      type="button"
                      role="tab"
                      aria-selected={tab === item}
                      tabIndex={tab === item ? 0 : -1}
                      className={cn('max-w-[9.75rem] min-w-[5.75rem] truncate rounded-md px-2 py-1 text-xs', tab === item && 'bg-blue-50 text-blue-700')}
                      onClick={() => setTab(item)}
                      onContextMenu={(event) => {
                        event.preventDefault();
                        setTab(item);
                        setTabMenu({ x: event.clientX, y: event.clientY });
                      }}
                      onKeyDown={(event) => {
                        if (event.key === 'F10' && event.shiftKey) {
                          event.preventDefault();
                          setTabMenu({ x: 24, y: 24 });
                        }
                      }}
                    >
                      {item}
                    </button>
                  ))}
                </div>
                <button
                  ref={newTabRef}
                  type="button"
                  className="px-2 text-xs"
                  aria-label="New tab"
                  onClick={() => {
                    const name = tabList.includes('New tab') ? `Tab ${tabList.length + 1}` : 'New tab';
                    openTab(name);
                    window.setTimeout(() => tabRefs.current[name]?.focus(), 0);
                  }}
                  onKeyDown={(event) => {
                    if (event.key === 'Enter' || event.key === ' ') {
                      event.preventDefault();
                      const name = tabList.includes('New tab') ? `Tab ${tabList.length + 1}` : 'New tab';
                      openTab(name);
                      window.setTimeout(() => tabRefs.current[name]?.focus(), 0);
                    }
                  }}
                >
                  +
                </button>
                {tabList.length ? (
                  <button
                    type="button"
                    className="ml-auto px-2 text-xs"
                    aria-label={`Close ${tab}`}
                    onClick={() => closeTab(tab)}
                  >
                    ×
                  </button>
                ) : null}
              </div>
              <div role="tabpanel" aria-label={tab} className="p-3">
                {panel}
              </div>
              {tabMenu ? (
                <div role="menu" aria-label="Tab actions" className="absolute z-20 rounded-xl border bg-white p-1 text-sm shadow-md" style={{ left: 12, top: 40 }}>
                  {[
                    { label: 'Close', run: () => closeTab(tab) },
                    { label: 'Close others', run: () => { tabList.filter((item) => item !== tab).forEach((item) => closeTab(item)); } },
                    { label: 'Close tabs to the right', run: () => { tabList.slice(tabList.indexOf(tab) + 1).forEach((item) => closeTab(item)); } },
                    { label: 'Close all', run: () => { [...tabList].forEach((item) => closeTab(item)); } },
                  ].map((item) => (
                    <button key={item.label} type="button" role="menuitem" className="block w-full rounded-md px-2 py-1 text-left hover:bg-slate-50" onClick={() => { item.run(); setTabMenu(null); }}>
                      {item.label}
                    </button>
                  ))}
                </div>
              ) : null}
            </aside>
          ) : null}
        </div>
      </div>
      <p className="sr-only" aria-live="polite">{live}</p>
      {tabMenu ? <button type="button" className="fixed inset-0 z-10 cursor-default" aria-label="Dismiss tab menu" onClick={() => setTabMenu(null)} /> : null}
      {searchOpen ? (
        <div className="fixed inset-0 z-40 grid place-items-start bg-black/30 p-8" onMouseDown={() => setSearchOpen(false)}>
          <div role="dialog" aria-label="Search workspace" className="mx-auto w-full max-w-lg rounded-2xl border bg-white p-3 shadow-lg" onMouseDown={(event) => event.stopPropagation()}>
            <input aria-label="Search workspace" className="h-9 w-full rounded-md border px-2 text-sm" value={query} onChange={(event) => setQuery(event.target.value)} autoFocus />
            <ul className="mt-2 space-y-1 text-sm">
              {[...nav, ...projects].filter((item) => item.toLowerCase().includes(query.toLowerCase())).map((item) => (
                <li key={item}>
                  <button type="button" className="w-full rounded-md px-2 py-1 text-left hover:bg-slate-50" onClick={() => { onNavigate?.(item); setSearchOpen(false); }}>{item}</button>
                </li>
              ))}
            </ul>
          </div>
        </div>
      ) : null}
    </div>
  );
}

export function SettingsFrame({
  title,
  active,
  onNavigate,
  children,
  className,
  user,
}: ScreenBaseProps & { title: string; active: string; children: ReactNode }) {
  const pages = ['General', 'Profile', 'Preferences', 'Models', 'Notifications', 'Privacy', 'Security', 'Teams', 'Billing'];
  return (
    <ScreenFrame title={title} active="Settings" onNavigate={onNavigate} user={user} className={className} nav={['Back to app', 'Settings']}>
      <div className="grid gap-4 md:grid-cols-[180px_1fr]">
        <nav aria-label="Settings">
          <ul className="space-y-1">
            {pages.map((page) => (
              <li key={page}>
                <button
                  type="button"
                  aria-current={page === active ? 'page' : undefined}
                  className={cn('w-full rounded-md px-2 py-1.5 text-left text-sm', page === active ? 'bg-blue-50 text-blue-700' : 'hover:bg-slate-100')}
                  onClick={() => onNavigate?.(page)}
                >
                  {page}
                </button>
              </li>
            ))}
          </ul>
        </nav>
        <div>{children}</div>
      </div>
    </ScreenFrame>
  );
}
