import { ReactNode, useState } from 'react';
import { Button } from '../ui/button';
import { EmptyState } from '../ui/empty-state';
import { Skeleton } from '../ui/skeleton';
import { cn } from '../lib/cn';
import type { ScreenBaseProps, ScreenUser } from './types';

export type ShellVariant = 'inset' | 'flat' | 'floating' | 'island';

const DEFAULT_NAV = ['Home', 'Chat', 'Agents', 'Runs', 'Tasks', 'Settings'];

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
}: ScreenBaseProps & {
  title: string;
  nav?: string[];
  active?: string;
  variant?: ShellVariant;
  work?: ReactNode;
  actions?: ReactNode;
  children: ReactNode;
  user?: ScreenUser;
}) {
  const [collapsed, setCollapsed] = useState(false);
  const [workOpen, setWorkOpen] = useState(Boolean(work));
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

  return (
    <div className={cn('flex min-h-[640px] overflow-hidden rounded-xl border text-slate-900 dark:bg-slate-950 dark:text-slate-100', shell, className)}>
      <nav aria-label="Workspace" className={cn('flex shrink-0 flex-col gap-2 p-3', sidebar, collapsed ? 'w-16' : 'w-52')}>
        <div className="flex items-center justify-between gap-2">
          <strong className="truncate text-sm">{collapsed ? workspace.slice(0, 1) : workspace}</strong>
          <Button variant="ghost" size="sm" aria-expanded={!collapsed} onClick={() => setCollapsed((value) => !value)}>
            {collapsed ? 'Open sidebar' : 'Collapse sidebar'}
          </Button>
        </div>
        <ul className="space-y-1">
          {nav.map((item) => (
            <li key={item}>
              <button
                type="button"
                aria-current={item === active ? 'page' : undefined}
                className={cn('w-full rounded-md px-2 py-1.5 text-left text-sm', item === active ? 'bg-blue-50 text-blue-700' : 'hover:bg-slate-100')}
                onClick={() => onNavigate?.(item)}
              >
                {collapsed ? item.slice(0, 1) : item}
              </button>
            </li>
          ))}
        </ul>
        <p className="mt-auto truncate text-xs text-slate-500">{collapsed ? user.name.slice(0, 1) : user.name}</p>
      </nav>
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex items-center justify-between gap-3 border-b bg-white px-4 py-3 dark:bg-slate-900">
          <h1 className="text-base font-semibold">{title}</h1>
          <div className="flex items-center gap-2">
            {actions}
            {work ? (
              <Button variant="secondary" size="sm" aria-expanded={workOpen} onClick={() => setWorkOpen((value) => !value)}>
                {workOpen ? 'Hide work area' : 'Show work area'}
              </Button>
            ) : null}
          </div>
        </header>
        <div className="flex min-h-0 flex-1">
          <main className="min-w-0 flex-1 overflow-auto p-4">{children}</main>
          {work && workOpen ? (
            <aside aria-label="Work area" className="w-72 shrink-0 overflow-auto border-l bg-white p-3 dark:bg-slate-900">
              {work}
            </aside>
          ) : null}
        </div>
      </div>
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
