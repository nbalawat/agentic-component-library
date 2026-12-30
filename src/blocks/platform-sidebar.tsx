import { Badge } from '../components/library/badge';
import { Button } from '../components/library/button';
import { cn } from '../lib/cn';
import { usePrefersReducedMotion } from '../lib/motion';
import { BellGlyph, FoldButton, PixelMark, SearchGlyph, SidebarShell, uniqueById, useFold, UserFoot } from './shared';

const GRADIENTS = ['from-indigo-500 to-violet-600', 'from-orange-400 to-rose-500', 'from-teal-400 to-cyan-600', 'from-amber-500 to-red-500', 'from-sky-500 to-blue-700'];

export type PlatformNavItem = { id: string; label: string; agent?: boolean; meta?: string; badge?: string };
export type PlatformSpace = { id: string; label: string; gradient?: string; status?: 'live' | 'deploying' | 'failed'; meta?: string };

export type PlatformSidebarProps = {
  workspace: { name: string; onSwitch?: () => void };
  modes?: { id: string; label: string; agent?: boolean }[];
  mode?: string;
  onModeChange?: (id: string) => void;
  onSearch?: () => void;
  notifications?: { unread?: number; onOpen: () => void };
  nav?: PlatformNavItem[];
  spaces?: { label?: string; items: PlatformSpace[]; onAdd?: () => void };
  usage?: { label: string; value: number; detail?: string; onClick?: () => void };
  links?: { id: string; label: string; onClick?: () => void }[];
  user?: { name: string; detail?: string; avatar?: string; onMenu?: () => void };
  current?: string;
  onSelect?: (id: string) => void;
  collapsed?: boolean;
  defaultCollapsed?: boolean;
  onCollapsedChange?: (collapsed: boolean) => void;
  className?: string;
};

function StatusMark({ status, reduced }: { status?: PlatformSpace['status']; reduced: boolean }) {
  if (status === 'live') {
    return (
      <span className="relative grid h-2.5 w-2.5 place-items-center" aria-hidden>
        {!reduced ? <span className="absolute h-2.5 w-2.5 animate-ping rounded-full bg-emerald-400 opacity-60" /> : null}
        <span className="h-2 w-2 rounded-full bg-emerald-500" />
      </span>
    );
  }
  if (status === 'deploying') {
    return <span className={cn('h-3 w-3 rounded-full border-2 border-sky-500 border-t-transparent', !reduced && 'animate-spin')} aria-hidden />;
  }
  if (status === 'failed') return <span className="h-2 w-2 rounded-full bg-rose-500" aria-hidden />;
  return null;
}

export function PlatformSidebar({
  workspace,
  modes,
  mode,
  onModeChange,
  onSearch,
  notifications,
  nav = [],
  spaces,
  usage,
  links = [],
  user,
  current,
  onSelect,
  collapsed,
  defaultCollapsed,
  onCollapsedChange,
  className,
}: PlatformSidebarProps) {
  const [folded, setFolded] = useFold(collapsed, defaultCollapsed, onCollapsedChange);
  const reduced = usePrefersReducedMotion();
  const places = uniqueById(nav);
  const envs = uniqueById(spaces?.items);
  const views = uniqueById(modes);
  const used = Number.isFinite(usage?.value) ? Math.min(1, Math.max(0, usage!.value)) : 0;

  return (
    <SidebarShell name={workspace.name} folded={folded} className={cn('rtl:text-right', className)}>
      <div className="flex items-center gap-1 border-b p-2 rtl:flex-row-reverse">
        <button type="button" className="flex min-w-0 flex-1 items-center gap-1 truncate text-left text-sm font-semibold dark:text-slate-100 rtl:text-right" onClick={workspace.onSwitch}>
          <span className="truncate">{folded ? workspace.name.slice(0, 1) : workspace.name}</span>
          {workspace.onSwitch && !folded ? <span className="text-slate-400" aria-hidden>↕</span> : null}
        </button>
        {onSearch && !folded ? (
          <Button variant="ghost" size="sm" aria-label="Search" onClick={onSearch}>
            <SearchGlyph />
          </Button>
        ) : null}
        {notifications && !folded ? (
          <Button variant="ghost" size="sm" aria-label={notifications.unread ? `${notifications.unread} unread notifications` : 'Notifications'} onClick={notifications.onOpen}>
            <span className="relative">
              <BellGlyph />
              {notifications.unread ? <span className="absolute -right-0.5 -top-0.5 h-1.5 w-1.5 rounded-full bg-rose-500" /> : null}
            </span>
          </Button>
        ) : null}
        <FoldButton folded={folded} name={workspace.name} onToggle={() => setFolded(!folded)} />
      </div>
      {views.length === 2 && !folded ? (
        <div role="tablist" aria-label="Views" className="relative m-2 grid grid-cols-2 rounded-lg bg-slate-100 p-1 dark:bg-slate-800 rtl:grid-flow-col-dense">
          <span
            aria-hidden
            data-chip={reduced ? 'still' : 'slide'}
            className={cn('absolute inset-y-1 w-[calc(50%-4px)] rounded-md bg-white shadow-sm dark:bg-slate-700', !reduced && 'transition-transform duration-300')}
            style={{ transform: mode === views[1]?.id ? 'translateX(100%)' : 'translateX(0)' }}
          />
          {views.map((view) => (
            <button
              key={view.id}
              type="button"
              role="tab"
              aria-selected={mode === view.id}
              tabIndex={mode === view.id ? 0 : -1}
              className={cn('relative z-10 flex items-center justify-center gap-1 rounded-md px-2 py-1 text-sm dark:text-slate-100', !reduced && 'transition-colors')}
              onClick={() => onModeChange?.(view.id)}
              onKeyDown={(event) => {
                if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
                  event.preventDefault();
                  const next = views.find((item) => item.id !== view.id);
                  if (next) onModeChange?.(next.id);
                }
              }}
            >
              {view.agent ? <PixelMark size={12} /> : null}
              {view.label}
            </button>
          ))}
        </div>
      ) : null}
      <div className="min-h-0 flex-1 space-y-3 overflow-auto p-2 [mask-image:linear-gradient(to_bottom,black_calc(100%-24px),transparent)]">
        {mode === 'ask' && !folded ? <p className="px-2 text-xs text-slate-500">Assistant view</p> : null}
        <nav aria-label="Places">
          {places.map((item) => (
            <button
              key={item.id}
              type="button"
              aria-current={current === item.id ? 'page' : undefined}
              aria-label={item.label}
              className={cn('flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-sm dark:text-slate-100 rtl:flex-row-reverse', current === item.id && 'bg-slate-100 dark:bg-slate-800')}
              onClick={() => onSelect?.(item.id)}
            >
              {item.agent ? <PixelMark /> : <span className="grid h-4 w-4 grid-cols-3 gap-px" aria-hidden>{Array.from({ length: 9 }, (_, i) => <span key={i} className="bg-slate-400" />)}</span>}
              {folded ? null : <span className="flex-1 truncate text-left">{item.label}</span>}
              {!folded && item.meta ? <span className="text-xs text-slate-500">{item.meta}</span> : null}
              {!folded && item.badge ? <Badge>{item.badge}</Badge> : null}
            </button>
          ))}
        </nav>
        {spaces ? (
          <section aria-label={spaces.label ?? 'Environments'} className="space-y-1">
            {!folded ? (
              <div className="flex items-center justify-between px-1">
                <h2 className="text-xs font-medium uppercase tracking-wide text-slate-500">{spaces.label ?? 'Environments'}</h2>
                {spaces.onAdd ? <Button variant="ghost" size="sm" onClick={spaces.onAdd}>Add</Button> : null}
              </div>
            ) : null}
            {envs.map((space, index) => (
              <button
                key={space.id}
                type="button"
                aria-current={current === space.id ? 'page' : undefined}
                aria-label={`${space.label}${space.status ? `, ${space.status}` : ''}${space.meta ? `, ${space.meta}` : ''}`}
                className={cn('relative flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-sm dark:text-slate-100 rtl:flex-row-reverse', current === space.id && 'bg-slate-100 dark:bg-slate-800')}
                onClick={() => onSelect?.(space.id)}
              >
                <span className={cn('relative flex h-7 w-7 items-center justify-center rounded-md bg-gradient-to-br text-xs text-white', GRADIENTS[index % GRADIENTS.length])}>
                  {space.label.slice(0, 1)}
                  {folded && space.status ? (
                    <span className="absolute -right-0.5 -top-0.5">
                      <StatusMark status={space.status} reduced={reduced} />
                    </span>
                  ) : null}
                </span>
                {folded ? null : <span className="flex-1 truncate text-left">{space.label}</span>}
                {!folded ? <StatusMark status={space.status} reduced={reduced} /> : null}
                {!folded && space.meta ? <span className="max-w-[4.5rem] truncate text-xs text-slate-500" title={space.meta}>{space.meta}</span> : null}
              </button>
            ))}
          </section>
        ) : null}
        {links.map((link) => (
          <button key={link.id} type="button" className="block w-full truncate px-2 py-1 text-left text-sm text-slate-500 dark:text-slate-300 rtl:text-right" onClick={link.onClick}>
            {folded ? link.label.slice(0, 1) : link.label}
          </button>
        ))}
      </div>
      {usage && !folded ? (
        <button type="button" className="m-3 flex items-center gap-3 rounded-lg border p-3 text-left dark:border-slate-700 rtl:flex-row-reverse rtl:text-right" onClick={usage.onClick}>
          <span
            className="grid h-10 w-10 place-items-center rounded-full rtl:scale-x-[-1]"
            style={{ background: `conic-gradient(${used >= 0.9 ? '#ec4899' : '#2563eb'} ${used * 360}deg, #e2e8f0 0)` }}
            aria-hidden
            data-ring="usage"
          >
            <span className="h-6 w-6 rounded-full bg-white dark:bg-slate-900" />
          </span>
          <span>
            <span className="block text-sm font-medium dark:text-slate-100">{usage.label}</span>
            <span className="block text-xs text-slate-500">{Math.round(used * 100)}%{usage.detail ? ` · ${usage.detail}` : ''}</span>
          </span>
        </button>
      ) : null}
      {user && !folded ? <UserFoot name={user.name} detail={user.detail} avatar={user.avatar} onAction={user.onMenu} /> : null}
    </SidebarShell>
  );
}
