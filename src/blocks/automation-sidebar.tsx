import { usePrefersReducedMotion } from '../lib/motion';
import { Badge } from '../components/library/badge';
import { Button } from '../components/library/button';
import { cn } from '../lib/cn';
import { UsageBar } from './parts';
import { FoldButton, PixelMark, SearchGlyph, SidebarShell, uniqueById, useFold, UserFoot } from './shared';

export type AutomationNavItem = { id: string; label: string; meta?: string; badge?: string; live?: boolean };
export type AutomationFlow = {
  id: string;
  label: string;
  apps?: { id: string; name: string }[];
  agent?: { id: string; busy?: boolean };
  runs?: Array<'ok' | 'failed' | 'skipped' | 'running'>;
  paused?: boolean;
};

export type AutomationSidebarProps = {
  workspace: { name: string; plan?: string; onSwitch?: () => void };
  create?: { label: string; onClick: () => void };
  onSearch?: () => void;
  nav?: AutomationNavItem[];
  flows?: { label?: string; items: AutomationFlow[]; onAdd?: () => void };
  usage?: { label: string; used: number; limit: number; detail?: string; action?: { label: string; onClick: () => void } };
  user?: { name: string; detail?: string; avatar?: string; onSettings?: () => void };
  current?: string;
  onSelect?: (id: string) => void;
  collapsed?: boolean;
  defaultCollapsed?: boolean;
  onCollapsedChange?: (collapsed: boolean) => void;
  labels?: { workflows?: string; search?: string };
  className?: string;
};

function runWords(runs: AutomationFlow['runs'] = []) {
  const ok = runs.filter((run) => run === 'ok').length;
  const failed = runs.filter((run) => run === 'failed').length;
  const running = runs.filter((run) => run === 'running').length;
  const skipped = runs.filter((run) => run === 'skipped').length;
  return `Last runs: ${ok} succeeded, ${failed} failed, ${skipped} skipped, ${running} running`;
}

export function AutomationSidebar({
  workspace,
  create,
  onSearch,
  nav = [],
  flows,
  usage,
  user,
  current,
  onSelect,
  collapsed,
  defaultCollapsed,
  onCollapsedChange,
  labels,
  className,
}: AutomationSidebarProps) {
  const [folded, setFolded] = useFold(collapsed, defaultCollapsed, onCollapsedChange);
  const reduced = usePrefersReducedMotion();
  const places = uniqueById(nav);
  const items = uniqueById(flows?.items);

  return (
    <SidebarShell name={workspace.name} folded={folded} className={cn('rtl:text-right', className)}>
      <div className="flex items-center gap-2 border-b p-3 rtl:flex-row-reverse">
        <button type="button" className="flex min-w-0 flex-1 items-baseline gap-1 truncate text-left text-sm font-semibold dark:text-slate-100" onClick={workspace.onSwitch} title={workspace.name}>
          <span className="truncate">{folded ? workspace.name.slice(0, 1) : workspace.name}</span>
          {!folded && workspace.plan ? <span className="min-w-0 truncate text-xs font-normal text-slate-500">{workspace.plan}</span> : null}
        </button>
        <FoldButton folded={folded} name={workspace.name} onToggle={() => setFolded(!folded)} />
      </div>
      <div className="min-h-0 flex-1 space-y-3 overflow-auto p-2 [mask-image:linear-gradient(to_bottom,black_calc(100%-24px),transparent)]">
        <div className="flex gap-1">
          {create ? <Button className="flex-1" onClick={create.onClick}>{folded ? '+' : create.label}</Button> : null}
          {onSearch ? <Button variant="secondary" aria-label={labels?.search ?? 'Search'} onClick={onSearch}><SearchGlyph /></Button> : null}
        </div>
        <nav aria-label="Places">
          {places.map((item) => (
            <button
              key={item.id}
              type="button"
              aria-current={current === item.id ? 'page' : undefined}
              aria-label={item.live ? `${item.label}, running now` : item.label}
              title={item.label}
              className={cn('flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-sm dark:text-slate-100 rtl:flex-row-reverse', current === item.id && 'bg-slate-100 dark:bg-slate-800')}
              onClick={() => onSelect?.(item.id)}
            >
              <span className="h-4 w-4 rounded bg-slate-200" aria-hidden />
              {folded ? null : <span className="flex-1 truncate text-left">{item.label}</span>}
              {!folded && item.live ? <span className={cn('h-2 w-2 rounded-full bg-sky-500', !reduced && 'animate-pulse')} aria-hidden /> : null}
              {!folded && item.badge ? <Badge>{item.badge}</Badge> : null}
            </button>
          ))}
        </nav>
        {flows ? (
          <section aria-label={flows.label ?? 'Workflows'} className="space-y-1">
            {!folded ? (
              <div className="flex items-center justify-between px-1">
                <h2 className="text-xs font-medium uppercase tracking-wide text-slate-500">{flows.label ?? labels?.workflows ?? 'Pinned'}</h2>
                {flows.onAdd ? <Button variant="ghost" size="sm" onClick={flows.onAdd}>Add</Button> : null}
              </div>
            ) : null}
            {items.map((flow) => (
              <button
                key={flow.id}
                type="button"
                aria-current={current === flow.id ? 'page' : undefined}
                aria-label={`${flow.label}. ${runWords(flow.runs)}${flow.paused ? '. Paused' : ''}`}
                title={flow.label}
                className={cn('w-full rounded-md px-2 py-1.5 text-left text-sm dark:text-slate-100', current === flow.id && 'bg-slate-100 dark:bg-slate-800', flow.paused && 'opacity-60')}
                onClick={() => onSelect?.(flow.id)}
              >
                <span className="flex items-center gap-2 rtl:flex-row-reverse">
                  {flow.agent ? <PixelMark busy={Boolean(flow.agent.busy && !reduced)} /> : (
                    <span className="flex items-center">
                      {(flow.apps ?? []).slice(0, 2).map((app, index) => (
                        <span key={app.id} title={app.name} className={cn('grid h-5 w-5 place-items-center rounded border bg-white text-[10px] dark:border-slate-600 dark:bg-slate-800', index > 0 && (folded ? '-ml-3' : '-ml-1'))}>
                          {app.name.slice(0, 1)}
                        </span>
                      ))}
                    </span>
                  )}
                  {folded ? null : <span className="truncate">{flow.label}</span>}
                </span>
                {!folded ? (
                  <span aria-hidden className="mt-1 flex gap-0.5">
                    {(flow.runs ?? []).slice(0, 8).map((run, index) => (
                      <span key={index} className={cn('h-1.5 flex-1 rounded-full', run === 'ok' ? 'bg-emerald-400' : run === 'failed' ? 'bg-red-400' : run === 'running' ? cn('bg-sky-400', !reduced && 'animate-pulse') : 'bg-slate-300')} />
                    ))}
                  </span>
                ) : null}
              </button>
            ))}
          </section>
        ) : null}
      </div>
      {usage && !folded ? (
        <div className="border-t p-3">
          <UsageBar label={usage.label} used={usage.used} limit={usage.limit} detail={usage.detail} />
          {usage.action ? <Button size="sm" variant="secondary" className="mt-2" onClick={usage.action.onClick}>{usage.action.label}</Button> : null}
        </div>
      ) : null}
      {user && !folded ? <UserFoot name={user.name} detail={user.detail} avatar={user.avatar} onAction={user.onSettings} /> : null}
    </SidebarShell>
  );
}
