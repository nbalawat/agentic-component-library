import { useState } from 'react';
import { Avatar } from '../components/library/avatar';
import { Badge } from '../components/library/badge';
import { Button } from '../components/library/button';
import { cn } from '../lib/cn';
import { usePrefersReducedMotion } from '../lib/motion';
import { FoldButton, inertProps, PixelMark, SearchGlyph, SidebarShell, uniqueById, useFold, UserFoot } from './shared';

export type SupportItem = {
  id: string;
  label: string;
  badge?: string | number;
  meta?: string | number;
  dot?: boolean;
  agent?: { id: string; busy?: boolean };
  person?: { avatar?: string; presence?: 'online' | 'away' | 'offline' };
  children?: SupportItem[];
  defaultOpen?: boolean;
};

export type SupportSidebarProps = {
  workspace: { name: string };
  onSearch?: () => void;
  nav?: SupportItem[];
  groups?: { id: string; label: string; items: SupportItem[]; defaultOpen?: boolean }[];
  sla?: { label: string; value?: string; onTime: number; atRisk?: number; breached?: number; onClick?: () => void };
  user?: { name: string; detail?: string; avatar?: string; onSettings?: () => void };
  current?: string;
  onSelect?: (id: string) => void;
  collapsed?: boolean;
  defaultCollapsed?: boolean;
  onCollapsedChange?: (collapsed: boolean) => void;
  className?: string;
};

function ItemButton({
  item,
  current,
  folded,
  onSelect,
}: {
  item: SupportItem;
  current?: string;
  folded: boolean;
  onSelect?: (id: string) => void;
}) {
  const [open, setOpen] = useState(item.defaultOpen ?? true);
  const reduced = usePrefersReducedMotion();
  const children = uniqueById(item.children);
  const presence = item.person?.presence;
  return (
    <div>
      <div className="flex items-center">
        <button
          type="button"
          aria-current={current === item.id ? 'page' : undefined}
          aria-label={`${item.label}${item.dot ? ', unread' : ''}${presence ? `, ${presence}` : ''}`}
          className={cn('flex min-w-0 flex-1 items-center gap-2 rounded-md px-2 py-1.5 text-sm dark:text-slate-100 rtl:flex-row-reverse', current === item.id && 'bg-slate-100 dark:bg-slate-800')}
          onClick={() => onSelect?.(item.id)}
        >
          {item.agent ? <PixelMark busy={Boolean(item.agent.busy && !reduced)} /> : item.person ? <Avatar name={item.label} src={item.person.avatar} size={20} status={presence === 'online' ? 'online' : presence === 'away' ? 'busy' : 'offline'} /> : <span className="grid h-4 w-4 place-items-center rounded bg-slate-200 text-[9px] font-semibold text-slate-700 dark:bg-slate-700 dark:text-slate-100" aria-hidden>{item.label.slice(0, 1)}</span>}
          {folded ? null : <span className="flex-1 truncate text-left">{item.label}</span>}
          {!folded && item.badge !== undefined ? <Badge>{String(item.badge)}</Badge> : null}
          {!folded && item.meta !== undefined ? <span className="text-xs text-slate-500">{item.meta}</span> : null}
        </button>
        {children.length && !folded ? (
          <Button variant="ghost" size="sm" aria-expanded={open} aria-label={`${open ? 'Hide' : 'Show'} ${item.label}`} onClick={() => setOpen((value) => !value)}>
            {open ? '▾' : '▸'}
          </Button>
        ) : null}
      </div>
      {children.length ? (
        <div hidden={!open} className={cn('ms-3', !open && 'hidden')}>
          {children.map((child) => (
            <ItemButton key={child.id} item={child} current={current} folded={folded} onSelect={onSelect} />
          ))}
        </div>
      ) : null}
    </div>
  );
}

export function SupportSidebar({
  workspace,
  onSearch,
  nav = [],
  groups = [],
  sla,
  user,
  current,
  onSelect,
  collapsed,
  defaultCollapsed,
  onCollapsedChange,
  className,
}: SupportSidebarProps) {
  const [folded, setFolded] = useFold(collapsed, defaultCollapsed, onCollapsedChange);
  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>(() =>
    Object.fromEntries(groups.map((group) => [group.id, group.defaultOpen ?? true])),
  );
  const queues = uniqueById(nav);
  const sections = uniqueById(groups);
  const onTime = Math.max(0, sla?.onTime ?? 0);
  const atRisk = Math.max(0, sla?.atRisk ?? 0);
  const breached = Math.max(0, sla?.breached ?? 0);
  const total = Math.max(1, onTime + atRisk + breached);

  return (
    <SidebarShell name={workspace.name} folded={folded} className={cn('rtl:text-right', className)}>
      <div className="flex items-center gap-2 border-b p-3 rtl:flex-row-reverse">
        <div className="min-w-0 flex-1 truncate text-sm font-semibold dark:text-slate-100">{folded ? workspace.name.slice(0, 1) : workspace.name}</div>
        {onSearch && !folded ? <Button variant="ghost" size="sm" aria-label="Search" onClick={onSearch}><SearchGlyph /></Button> : null}
        <FoldButton folded={folded} name={workspace.name} onToggle={() => setFolded(!folded)} />
      </div>
      <div className="min-h-0 flex-1 space-y-3 overflow-auto p-2 [mask-image:linear-gradient(to_bottom,black_calc(100%-24px),transparent)]">
        <nav aria-label="Queues">
          {queues.map((item) => (
            <ItemButton key={item.id} item={item} current={current} folded={folded} onSelect={onSelect} />
          ))}
        </nav>
        {sections.map((group) => {
          const open = openGroups[group.id] ?? true;
          return (
            <section key={group.id} aria-label={group.label}>
              <button
                type="button"
                className="flex w-full items-center justify-between px-2 py-1 text-xs font-medium uppercase tracking-wide text-slate-500"
                aria-expanded={open}
                onClick={() => setOpenGroups((currentOpen) => ({ ...currentOpen, [group.id]: !open }))}
              >
                <span aria-hidden className={cn('inline-block transition-transform', open && 'rotate-90')}>›</span>
                {folded ? group.label.slice(0, 1) : group.label}
              </button>
              <div hidden={!open} {...inertProps(!open)} className={cn(!open && 'hidden')}>
                {uniqueById(group.items).map((item) => (
                  <ItemButton key={item.id} item={item} current={current} folded={folded} onSelect={onSelect} />
                ))}
              </div>
            </section>
          );
        })}
      </div>
      {sla && !folded ? (
        <button type="button" className="border-t p-3 text-left" onClick={sla.onClick}>
          <div className="flex justify-between text-sm dark:text-slate-100">
            <span>{sla.label}</span>
            {sla.value ? <span>{sla.value}</span> : null}
          </div>
          <div className="mt-2 flex h-2 overflow-hidden rounded-full" role="img" aria-label={`${onTime} on time, ${atRisk} at risk, ${breached} breached`}>
            <span className="bg-sky-500" style={{ width: `${(onTime / total) * 100}%` }} />
            <span className="bg-pink-200" style={{ width: `${(atRisk / total) * 100}%` }} />
            <span className="bg-pink-500" style={{ width: `${(breached / total) * 100}%` }} />
          </div>
        </button>
      ) : null}
      {user && !folded ? <UserFoot name={user.name} detail={user.detail} avatar={user.avatar} onAction={user.onSettings} /> : null}
    </SidebarShell>
  );
}
