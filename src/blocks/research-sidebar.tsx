import { useState } from 'react';
import { Badge } from '../components/library/badge';
import { Button } from '../components/library/button';
import { Kbd } from '../components/library/kbd';
import { Switch } from '../components/library/switch';
import { cn } from '../lib/cn';
import { FoldButton, PixelMark, SearchGlyph, SidebarShell, uniqueById, useFold, UserFoot } from './shared';

export type ResearchItem = { id: string; label: string; meta?: string; badge?: string; shortcut?: string; agent?: boolean; action?: { label: string; onClick: () => void } };

export type ResearchSidebarProps = {
  brand: { name: string };
  primary?: { label: string; shortcut?: string; busy?: boolean; onClick?: () => void };
  onSearch?: () => void;
  nav?: ResearchItem[];
  notebook?: { label?: string; title: string; items: ResearchItem[]; defaultOpen?: boolean };
  history?: { label?: string; items: ResearchItem[]; onShowAll?: () => void };
  model?: { name: string; onClick?: () => void };
  deepResearch?: boolean;
  onDeepResearchChange?: (on: boolean) => void;
  sources?: { count: number; apps?: { id: string; name: string }[]; onClick?: () => void };
  user?: { name: string; detail?: string; avatar?: string; onClick?: () => void };
  current?: string;
  onSelect?: (id: string) => void;
  collapsed?: boolean;
  defaultCollapsed?: boolean;
  onCollapsedChange?: (collapsed: boolean) => void;
  className?: string;
};

export function ResearchSidebar({
  brand,
  primary,
  onSearch,
  nav = [],
  notebook,
  history,
  model,
  deepResearch,
  onDeepResearchChange,
  sources,
  user,
  current,
  onSelect,
  collapsed,
  defaultCollapsed,
  onCollapsedChange,
  className,
}: ResearchSidebarProps) {
  const [folded, setFolded] = useFold(collapsed, defaultCollapsed, onCollapsedChange);
  const [open, setOpen] = useState(notebook?.defaultOpen ?? true);
  const places = uniqueById(nav);
  const pages = uniqueById(notebook?.items);
  const recent = uniqueById(history?.items);

  return (
    <SidebarShell name={brand.name} folded={folded} className={className}>
      <div className="flex items-center gap-2 border-b p-3">
        <div className="min-w-0 flex-1 truncate text-sm font-semibold">{folded ? brand.name.slice(0, 1) : brand.name}</div>
        <FoldButton folded={folded} name={brand.name} onToggle={() => setFolded(!folded)} />
      </div>
      <div className="min-h-0 flex-1 space-y-3 overflow-auto p-2">
        <div className="flex min-w-0 gap-1">
          {primary ? (
            <Button className="min-w-0 flex-1" onClick={primary.onClick}>
              <PixelMark busy={primary.busy} color="#fff" />
              {folded ? null : <span className="truncate">{primary.label}</span>}
              {!folded && primary.shortcut ? <Kbd className="shrink-0">{primary.shortcut}</Kbd> : null}
            </Button>
          ) : null}
          {onSearch ? <Button variant="secondary" aria-label="Search" onClick={onSearch}><SearchGlyph /></Button> : null}
        </div>
        <nav aria-label="Places">
          {places.map((item) => (
            <div key={item.id} className="flex items-center">
              <button
                type="button"
                aria-current={current === item.id ? 'page' : undefined}
                aria-label={item.label}
                className={cn('flex min-w-0 flex-1 items-center gap-2 rounded-md px-2 py-1.5 text-sm', current === item.id && 'bg-slate-100')}
                onClick={() => onSelect?.(item.id)}
              >
                {item.agent ? <PixelMark /> : <span className="h-4 w-4 rounded bg-slate-200" aria-hidden />}
                {folded ? null : <span className="flex-1 truncate text-left">{item.label}</span>}
                {!folded && item.meta ? <span className="text-xs text-slate-500">{item.meta}</span> : null}
                {!folded && item.badge ? <Badge>{item.badge}</Badge> : null}
              </button>
              {!folded && item.action ? <Button variant="ghost" size="sm" aria-label={item.action.label} onClick={item.action.onClick}>+</Button> : null}
            </div>
          ))}
        </nav>
        {notebook ? (
          <section aria-label={notebook.label ?? notebook.title}>
            {!folded && notebook.label ? <h2 className="px-1 text-xs font-medium uppercase tracking-wide text-slate-500">{notebook.label}</h2> : null}
            <button
              type="button"
              className="flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-sm"
              aria-expanded={open}
              aria-controls="research-notebook-pages"
              aria-label={notebook.title}
              onClick={() => setOpen((value) => !value)}
            >
              {folded ? notebook.title.slice(0, 1) : notebook.title}
            </button>
            <div id="research-notebook-pages" hidden={!open} className={cn(!open && 'hidden')}>
              {pages.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  aria-current={current === item.id ? 'page' : undefined}
                  aria-label={item.label}
                  className={cn('ml-3 flex w-[calc(100%-0.75rem)] items-center gap-2 rounded-md px-2 py-1.5 text-sm', current === item.id && 'bg-slate-100')}
                  onClick={() => onSelect?.(item.id)}
                >
                  {item.agent ? <PixelMark /> : null}
                  {folded ? item.label.slice(0, 1) : item.label}
                </button>
              ))}
            </div>
          </section>
        ) : null}
        {history ? (
          <section aria-label={history.label ?? 'Recent'}>
            {!folded ? (
              <div className="flex items-center justify-between px-1">
                <h2 className="text-xs font-medium uppercase tracking-wide text-slate-500">{history.label ?? 'Recent'}</h2>
                {history.onShowAll ? <Button variant="ghost" size="sm" onClick={history.onShowAll}>All</Button> : null}
              </div>
            ) : null}
            {recent.map((item) => (
              <button
                key={item.id}
                type="button"
                aria-current={current === item.id ? 'page' : undefined}
                className={cn('flex w-full items-center justify-between rounded-md px-2 py-1.5 text-sm', current === item.id && 'bg-slate-100')}
                onClick={() => onSelect?.(item.id)}
              >
                <span className="truncate">{folded ? item.label.slice(0, 1) : item.label}</span>
                {!folded && item.meta ? <span className="text-xs text-slate-500">{item.meta}</span> : null}
              </button>
            ))}
          </section>
        ) : null}
      </div>
      {!folded ? (
        <div className="space-y-2 border-t p-3">
          {sources ? (
            <button type="button" className="w-full text-left text-sm" onClick={sources.onClick}>
              {sources.count} sources
              {sources.apps?.length ? ` · ${sources.apps.map((app) => app.name).join(', ')}` : ''}
            </button>
          ) : null}
          {model ? <Button variant="secondary" className="w-full" onClick={model.onClick}>{model.name}</Button> : null}
          {onDeepResearchChange ? (
            <div className="flex items-center justify-between text-sm">
              <span>Deep research</span>
              <Switch checked={Boolean(deepResearch)} label="Deep research" onCheckedChange={onDeepResearchChange} />
            </div>
          ) : null}
        </div>
      ) : null}
      {user && !folded ? <UserFoot name={user.name} detail={user.detail} avatar={user.avatar} onAction={user.onClick} /> : null}
    </SidebarShell>
  );
}
