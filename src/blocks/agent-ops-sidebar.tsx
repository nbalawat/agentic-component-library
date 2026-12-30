import { useState } from 'react';
import { usePrefersReducedMotion } from '../lib/motion';
import { Avatar } from '../components/library/avatar';
import { Badge } from '../components/library/badge';
import { Button } from '../components/library/button';
import { Kbd } from '../components/library/kbd';
import { Switch } from '../components/library/switch';
import { cn } from '../lib/cn';
import { FoldButton, PixelMark, SidebarShell, uniqueById, useFold, UserFoot } from './shared';

export type AgentOpsNavItem = { id: string; label: string; agent?: boolean; meta?: string; badge?: string };
export type AgentOpsAgent = {
  id: string;
  name: string;
  on: boolean;
  busy?: boolean;
  color?: string;
  runs?: number;
  tools?: { id: string; name: string; color?: string }[];
};

export type AgentOpsSidebarProps = {
  workspace: { name: string; logo?: string; onSwitch?: () => void };
  search?: { label?: string; shortcut?: string; onOpen: () => void };
  nav?: AgentOpsNavItem[];
  agents?: AgentOpsAgent[];
  onToggleAgent?: (id: string, on: boolean) => void;
  onSelectAgent?: (id: string) => void;
  onFilterAgents?: () => void;
  activity?: { hours: number[]; retries?: number[]; status?: { label: string; tone?: string } };
  user?: { name: string; detail?: string; avatar?: string; onSettings?: () => void };
  current?: string;
  onSelect?: (id: string) => void;
  collapsed?: boolean;
  defaultCollapsed?: boolean;
  onCollapsedChange?: (collapsed: boolean) => void;
  labels?: { pinned?: string; activity?: string; filter?: string };
  className?: string;
};

export function AgentOpsSidebar({
  workspace,
  search,
  nav = [],
  agents = [],
  onToggleAgent,
  onSelectAgent,
  onFilterAgents,
  activity,
  user,
  current,
  onSelect,
  collapsed,
  defaultCollapsed,
  onCollapsedChange,
  labels,
  className,
}: AgentOpsSidebarProps) {
  const [folded, setFolded] = useFold(collapsed, defaultCollapsed, onCollapsedChange);
  const [hour, setHour] = useState<number | null>(null);
  const reduced = usePrefersReducedMotion();
  const places = uniqueById(nav);
  const pinned = uniqueById(agents);
  const hours = (activity?.hours ?? []).slice(0, 24).map((value) => (Number.isFinite(value) ? value : 0));
  const retries = new Set(activity?.retries ?? []);
  const total = hours.reduce((sum, value) => sum + value, 0);
  const max = Math.max(1, ...hours);

  return (
    <SidebarShell name={workspace.name} folded={folded} className={cn('rtl:text-right', className)}>
      <div className="flex items-center gap-2 border-b p-3 rtl:flex-row-reverse">
        {workspace.onSwitch ? (
          <button type="button" className="min-w-0 flex-1 truncate text-left text-sm font-semibold dark:text-slate-100" onClick={workspace.onSwitch}>
            {workspace.name}
            {folded ? null : <span className="ml-1 text-slate-400" aria-hidden>↕</span>}
          </button>
        ) : (
          <div className="min-w-0 flex-1 truncate text-sm font-semibold">{folded ? workspace.name.slice(0, 1) : workspace.name}</div>
        )}
        <FoldButton folded={folded} name={workspace.name} onToggle={() => setFolded(!folded)} />
      </div>
      <div className="min-h-0 flex-1 space-y-3 overflow-auto p-2 [mask-image:linear-gradient(to_bottom,black_calc(100%-24px),transparent)] rtl:[&_[role=switch]]:order-first">
        {search && !folded ? (
          <button type="button" className="flex w-full items-center justify-between rounded-md border px-2 py-1.5 text-sm" onClick={search.onOpen}>
            <span>{search.label ?? 'Find an agent'}</span>
            {search.shortcut ? <Kbd>{search.shortcut}</Kbd> : null}
          </button>
        ) : null}
        <nav aria-label="Places">
          {places.map((item) => (
            <button
              key={item.id}
              type="button"
              aria-current={current === item.id ? 'page' : undefined}
              aria-label={item.label}
              title={item.label}
              className={cn('flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-sm dark:text-slate-100', current === item.id && 'bg-slate-100 dark:bg-slate-800')}
              onClick={() => onSelect?.(item.id)}
            >
              {item.agent ? <PixelMark /> : <span className="grid h-4 w-4 place-items-center rounded bg-slate-200 text-[9px] dark:bg-slate-700" aria-hidden>{item.label.slice(0, 1)}</span>}
              {folded ? null : <span className="flex-1 truncate text-left">{item.label}</span>}
              {!folded && item.meta ? <span className="text-xs text-slate-500">{item.meta}</span> : null}
              {!folded && item.badge ? <Badge>{item.badge}</Badge> : null}
            </button>
          ))}
        </nav>
        <section aria-label="Pinned agents" className="space-y-2">
          {!folded ? (
            <div className="flex items-center justify-between px-1">
              <h2 className="text-xs font-medium uppercase tracking-wide text-slate-500">{labels?.pinned ?? 'Pinned agents'}</h2>
              {onFilterAgents ? <Button variant="ghost" size="sm" onClick={onFilterAgents}>{labels?.filter ?? 'Filter'}</Button> : null}
            </div>
          ) : null}
          {pinned.map((agent) => (
            <div key={agent.id} className={cn('relative rounded-lg border p-2 transition-transform hover:-translate-y-0.5 motion-reduce:transform-none dark:border-slate-700', current === agent.id && 'bg-slate-100 ring-2 ring-slate-400 dark:bg-slate-800 dark:ring-slate-500', !agent.on && 'opacity-70')} aria-current={current === agent.id ? 'true' : undefined}>
              <button
                type="button"
                className="absolute inset-0 rounded-lg"
                aria-label={agent.name}
                title={agent.name}
                onClick={() => {
                  onSelectAgent?.(agent.id);
                  onSelect?.(agent.id);
                }}
              />
              <div className="relative flex items-center gap-2 rtl:flex-row-reverse">
                <span className="pointer-events-none flex min-w-0 flex-1 items-center gap-2 text-left">
                  <span className={cn('grid place-items-center rounded', folded && 'h-8 w-8')} style={folded ? { background: `${agent.color ?? '#2563eb'}22` } : undefined}>
                    <PixelMark color={agent.on ? agent.color : '#94a3b8'} busy={Boolean(agent.busy && agent.on && !reduced)} />
                  </span>
                  {folded ? null : (
                    <span className="min-w-0">
                      <span className="block truncate text-sm font-medium dark:text-slate-100">{agent.name}</span>
                      <span className="block text-xs text-slate-500">{Number.isFinite(agent.runs) ? agent.runs : 0} runs</span>
                    </span>
                  )}
                </span>
                {onToggleAgent && !folded ? (
                  <span className="relative z-10">
                    <Switch checked={agent.on} aria-label={agent.name} onCheckedChange={(on) => onToggleAgent(agent.id, on)} />
                  </span>
                ) : null}
              </div>
              {!folded && agent.tools?.length ? (
                <div className="mt-2 flex items-center">
                  <span className="sr-only">Works through {agent.tools.map((tool) => tool.name).join(', ')}</span>
                  {agent.tools.slice(0, agent.tools.length > 4 ? 3 : 4).map((tool) => (
                    <span
                      key={tool.id}
                      title={tool.name}
                      className={cn('-ml-1 grid h-6 w-6 place-items-center rounded-md border bg-white text-[10px] font-medium first:ml-0 dark:border-slate-600 dark:bg-slate-800', !agent.on && 'grayscale')}
                      style={tool.color ? { background: tool.color, color: '#fff' } : undefined}
                    >
                      {tool.name.slice(0, 1)}
                    </span>
                  ))}
                  {agent.tools.length > 4 ? <span className="ml-1 text-xs text-slate-500">+{agent.tools.length - 3}</span> : null}
                </div>
              ) : null}
            </div>
          ))}
        </section>
      </div>
      {activity ? (
        <section aria-label="Last 24 hours" className="relative border-t p-3">
          {!folded ? (
            <div className="mb-2 flex items-center justify-between text-xs">
              <h2 className="font-medium">{labels?.activity ?? 'Last 24 hours'}</h2>
              {activity.status ? <span>{activity.status.label}</span> : null}
            </div>
          ) : null}
          <div
            role="img"
            tabIndex={0}
            aria-label={`${total} runs in the last 24 hours${retries.size ? `, retries in ${retries.size} ${retries.size === 1 ? 'hour' : 'hours'}` : ''}`}
            className="flex h-12 items-end gap-0.5 rtl:flex-row-reverse"
            onKeyDown={(event) => {
              if (!hours.length) return;
              if (event.key === 'Escape') setHour(null);
              if (event.key === 'ArrowRight' || event.key === 'ArrowLeft' || event.key === 'Home' || event.key === 'End') {
                event.preventDefault();
                const currentHour = hour ?? hours.length - 1;
                const next =
                  event.key === 'Home' ? 0
                    : event.key === 'End' ? hours.length - 1
                      : event.key === 'ArrowRight' ? Math.min(hours.length - 1, currentHour + 1)
                        : Math.max(0, currentHour - 1);
                setHour(next);
              }
            }}
          >
            {hours.map((value, index) => (
              <span
                key={index}
                aria-hidden
                className={cn('flex-1 rounded-t', retries.has(index) ? 'bg-pink-400' : 'bg-sky-400', hour !== null && hour !== index && 'opacity-40', hour === index && 'ring-1 ring-slate-900', index === hours.length - 1 && !reduced && 'animate-pulse')}
                style={{ height: `${Math.max(8, (value / max) * 100)}%` }}
                onMouseEnter={() => setHour(index)}
              />
            ))}
          </div>
          {hour !== null && !folded ? (
            <p role="status" className="absolute bottom-full left-3 z-10 mb-1 rounded-md border bg-white px-2 py-1 text-xs text-slate-600 shadow-md dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200">Hour {hour + 1}: {hours[hour]} runs{retries.has(hour) ? ', retries' : ', no retries'}</p>
          ) : null}
        </section>
      ) : null}
      {user && !folded ? <UserFoot name={user.name} detail={user.detail} avatar={user.avatar} onAction={user.onSettings} /> : null}
      {user && folded ? <div className="p-2"><Avatar name={user.name} src={user.avatar} size={28} /></div> : null}
    </SidebarShell>
  );
}
