import { ReactNode, useEffect, useState } from 'react';
import { Avatar } from '../ui/avatar';
import { Button } from '../ui/button';
import { EmptyState } from '../ui/empty-state';
import { Skeleton } from '../ui/skeleton';
import { cn } from '../lib/cn';
import type { ScreenBaseProps, ScreenUser } from './types';

export type ShellVariant = 'inset' | 'flat' | 'floating' | 'island';

const DEFAULT_NAV = ['Home', 'Chat', 'Agents', 'Runs', 'Tasks', 'Settings'];
const DEFAULT_PROJECTS = ['Q3 Campaign', 'Brand assets', 'Hiring', 'Research'];

export function ScreenLoading({ label = 'Loading screen' }: { label?: string }) {
  return (
    <div className="space-y-3 p-4" aria-busy="true" aria-label={label}>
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

export function ScreenFrame({
  title,
  workspace = 'Acme',
  user = { name: 'Alex Morgan' },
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
}) {
  const [collapsed, setCollapsed] = useState(false);
  const [workOpen, setWorkOpen] = useState(defaultWorkOpen ?? Boolean(work));
  const [workWidth, setWorkWidth] = useState(240);
  useEffect(() => {
    if (defaultWorkOpen) setWorkOpen(true);
  }, [defaultWorkOpen]);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [accountOpen, setAccountOpen] = useState(false);
  const [tabs, setTabs] = useState<string[]>(work ? [workTitle || 'Details'] : []);
  const [tab, setTab] = useState(workTitle || 'Details');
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
  };

  return (
    <div
      data-shell={variant}
      className={cn(
        'flex min-h-[640px] flex-col overflow-hidden rounded-xl border text-slate-900 motion-reduce:transition-none dark:bg-slate-950 dark:text-slate-100 md:flex-row',
        shell,
        className,
      )}
    >
      <nav aria-label="Workspace" className={cn('flex shrink-0 flex-col gap-2 p-3', sidebar, collapsed ? 'md:w-16' : 'md:w-56')}>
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
              {DEFAULT_PROJECTS.map((project) => (
                <li key={project}>
                  <button type="button" className="w-full rounded-md px-2 py-1 text-left text-sm hover:bg-slate-100" onClick={() => onNavigate?.(project)}>
                    {project}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}
        <div className="relative mt-auto">
          <button type="button" className="flex w-full items-center gap-2 truncate text-left text-xs text-slate-500" aria-expanded={accountOpen} onClick={() => setAccountOpen((value) => !value)}>
            <Avatar name={user.name} size={22} />
            {collapsed ? null : user.name}
          </button>
          {accountOpen ? (
            <div role="menu" aria-label="Account" className="absolute bottom-8 left-0 z-10 w-44 rounded-xl border bg-white p-1 text-sm shadow-md">
              {['Language', 'Appearance', 'Integrations', 'Settings', 'Log out'].map((item) => (
                <button key={item} type="button" role="menuitem" className="block w-full rounded-md px-2 py-1 text-left hover:bg-slate-50" onClick={() => { onNavigate?.(item); setAccountOpen(false); }}>
                  {item}
                </button>
              ))}
            </div>
          ) : null}
        </div>
      </nav>
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex flex-wrap items-center justify-between gap-3 border-b bg-white px-4 py-3 dark:bg-slate-900">
          <h1 className="text-base font-semibold">{title}</h1>
          <div className="flex flex-wrap items-center gap-2">
            {actions}
            <Button variant="secondary" size="sm" aria-expanded={workOpen} onClick={() => { setWorkOpen((value) => !value); if (!tabs.length) openTab('Tools'); }}>
              {workOpen ? 'Hide work area' : 'Show work area'}
            </Button>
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
                aria-label="Resize work area"
                className="absolute inset-y-0 left-0 hidden w-1.5 cursor-col-resize bg-transparent hover:bg-blue-200 md:block"
                onPointerDown={(event) => {
                  const startX = event.clientX;
                  const startWidth = workWidth;
                  const move = (next: PointerEvent) => setWorkWidth(Math.min(480, Math.max(220, startWidth - (next.clientX - startX))));
                  const stop = () => {
                    window.removeEventListener('pointermove', move);
                    window.removeEventListener('pointerup', stop);
                  };
                  window.addEventListener('pointermove', move);
                  window.addEventListener('pointerup', stop);
                }}
              />
              <div className="flex items-center gap-1 overflow-x-auto border-b px-2 py-1 md:pl-3" style={{ minWidth: undefined }}>
                <div role="tablist" aria-label="Work tabs" className="flex items-center gap-1">
                  {(tabs.length ? tabs : ['Tools']).map((item) => (
                    <button
                      key={item}
                      type="button"
                      role="tab"
                      aria-selected={tab === item}
                      className={cn('rounded-md px-2 py-1 text-xs', tab === item && 'bg-blue-50 text-blue-700')}
                      onClick={() => setTab(item)}
                    >
                      {item}
                    </button>
                  ))}
                </div>
                <button type="button" className="px-2 text-xs" aria-label="New tab" onClick={() => openTab(`Tab ${tabs.length + 1}`)}>+</button>
                {tabs.length ? (
                  <button
                    type="button"
                    className="ml-auto px-2 text-xs"
                    aria-label={`Close ${tab}`}
                    onClick={() => {
                      const next = tabs.filter((item) => item !== tab);
                      setTabs(next);
                      setTab(next[0] ?? 'Tools');
                      if (!next.length) setWorkOpen(false);
                    }}
                  >
                    ×
                  </button>
                ) : null}
              </div>
              <div role="tabpanel" className="p-3">
                {work && (tab === 'Details' || tab === workTitle) ? work : (
                  <div className="space-y-2 text-sm">
                    <p className="font-medium">{tab}</p>
                    <p className="text-slate-500">Tools, browser, notes, and suggested sources live here.</p>
                    <ul className="space-y-1 text-xs">
                      <li>Q3 launch checklist</li>
                      <li>Design tokens naming guide</li>
                    </ul>
                  </div>
                )}
              </div>
            </aside>
          ) : null}
        </div>
      </div>
      {searchOpen ? (
        <div className="fixed inset-0 z-40 grid place-items-start bg-black/30 p-8" onMouseDown={() => setSearchOpen(false)}>
          <div role="dialog" aria-label="Search workspace" className="mx-auto w-full max-w-lg rounded-2xl border bg-white p-3 shadow-lg" onMouseDown={(event) => event.stopPropagation()}>
            <input aria-label="Search workspace" className="h-9 w-full rounded-md border px-2 text-sm" value={query} onChange={(event) => setQuery(event.target.value)} autoFocus />
            <ul className="mt-2 space-y-1 text-sm">
              {[...nav, ...DEFAULT_PROJECTS].filter((item) => item.toLowerCase().includes(query.toLowerCase())).map((item) => (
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
