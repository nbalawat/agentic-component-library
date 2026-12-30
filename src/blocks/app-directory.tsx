import { useEffect, useMemo, useRef, useState } from 'react';
import { usePrefersReducedMotion } from '../lib/motion';
import { Badge } from '../components/library/badge';
import { Button } from '../components/library/button';
import { Card } from '../components/library/card';
import { EmptyState } from '../components/library/empty-state';
import { cn } from '../lib/cn';

export type DirectoryApp = {
  id: string;
  name: string;
  vendor?: string;
  description?: string;
  categories?: string[];
  essential?: boolean;
  connected?: boolean;
};

export type AppDirectoryProps = {
  apps: DirectoryApp[];
  categories: { id: string; label: string; icon?: string }[];
  title?: string;
  subtitle?: string;
  onToggle?: (app: DirectoryApp, connected: boolean) => void;
  className?: string;
};

export function AppDirectory({ apps, categories, title = 'Integrations', subtitle, onToggle, className }: AppDirectoryProps) {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('all');
  const [filterOpen, setFilterOpen] = useState(false);
  const [connectedOnly, setConnectedOnly] = useState(false);
  const [busy, setBusy] = useState<string | null>(null);
  const reduced = usePrefersReducedMotion();
  const root = useRef<HTMLElement>(null);
  const [width, setWidth] = useState(0);
  const wide = width >= 820;
  const columns = width >= 820 ? 3 : width >= 560 ? 2 : 1;
  useEffect(() => {
    const node = root.current;
    if (!node) return;
    const update = () => setWidth(node.getBoundingClientRect().width);
    update();
    const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(update);
    observer?.observe(node);
    window.addEventListener('resize', update);
    return () => {
      observer?.disconnect();
      window.removeEventListener('resize', update);
    };
  }, []);
  const categoriesWithBuiltins = [{ id: 'all', label: 'All apps' }, { id: 'essentials', label: 'Essentials' }, ...categories];
  const connect = (app: DirectoryApp) => {
    if (busy) return;
    setBusy(app.id);
    window.setTimeout(() => {
      onToggle?.(app, !app.connected);
      setBusy(null);
    }, reduced ? 0 : 420);
  };
  const shown = useMemo(() => apps.filter((app) => {
    const matchesQuery = `${app.name} ${app.vendor ?? ''} ${app.description ?? ''}`.toLowerCase().includes(query.toLowerCase());
    const matchesCategory = category === 'all' || (category === 'essentials' ? app.essential : app.categories?.includes(category));
    const matchesFilter = !connectedOnly || app.connected;
    return matchesQuery && matchesCategory && matchesFilter;
  }), [apps, query, category, connectedOnly]);

  return (
    <Card as="section" aria-label={title} ref={root} data-columns={columns} className={cn('@container p-4 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100', className)}>
      <h2 className="text-lg font-semibold">{title}</h2>
      {subtitle ? <p className="text-sm text-slate-500 dark:text-slate-300">{subtitle}</p> : null}
      <div className="mt-3 flex flex-wrap gap-2">
        <label className="text-sm">
          <span className="sr-only">Search apps</span>
          <input aria-label="Search apps" placeholder="Search apps" className="h-9 rounded-md border bg-slate-50 px-3 text-sm dark:border-slate-600 dark:bg-slate-800" value={query} onChange={(event) => setQuery(event.target.value)} />
        </label>
        <div className="relative">
          <Button
            variant="secondary"
            aria-haspopup="menu"
            aria-expanded={filterOpen}
            onClick={() => setFilterOpen((value) => !value)}
            onKeyDown={(event) => {
              if (event.key === 'Escape') setFilterOpen(false);
            }}
          >
            Filter
          </Button>
          {filterOpen ? (
            <div role="menu" aria-label="App filter" className="absolute z-10 mt-1 rounded-md border bg-white p-2 shadow dark:border-slate-700 dark:bg-slate-900" onKeyDown={(event) => { if (event.key === 'Escape') setFilterOpen(false); }}>
              <label className="flex items-center gap-2 text-sm" role="menuitemradio" aria-checked={!connectedOnly}>
                <input type="radio" name="app-filter" checked={!connectedOnly} onChange={() => { setConnectedOnly(false); setFilterOpen(false); }} onKeyDown={(event) => { if (event.key === 'Escape') setFilterOpen(false); }} />
                <span aria-hidden>▣</span>
                All apps
              </label>
              <label className="flex items-center gap-2 text-sm" role="menuitemradio" aria-checked={connectedOnly}>
                <input type="radio" name="app-filter" checked={connectedOnly} onChange={() => { setConnectedOnly(true); setFilterOpen(false); }} onKeyDown={(event) => { if (event.key === 'Escape') setFilterOpen(false); }} />
                <span aria-hidden>✓</span>
                Connected
              </label>
            </div>
          ) : null}
        </div>
      </div>
      <div className={cn('mt-3 flex flex-col gap-3', wide && 'flex-row')}>
        {wide ? <nav aria-label="Categories" className="w-44 shrink-0">
          {categoriesWithBuiltins.map((item) => (
            <button
              key={item.id}
              type="button"
              aria-current={category === item.id ? 'true' : undefined}
              className={cn('flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-sm dark:text-slate-100', category === item.id && 'bg-slate-100 dark:bg-slate-800')}
              onClick={() => setCategory(item.id)}
            >
              <span aria-hidden>{'icon' in item && item.icon ? item.icon : '•'}</span>
              {item.label}
            </button>
          ))}
        </nav> : null}
        <div className="min-w-0 flex-1">
          {wide ? null : <div className="flex flex-wrap gap-1">
            {categoriesWithBuiltins.map((item) => (
              <button
                key={item.id}
                type="button"
                aria-current={category === item.id ? 'true' : undefined}
                className={cn('rounded-full border px-3 py-1 text-sm dark:border-slate-600', category === item.id && 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900')}
                onClick={() => setCategory(item.id)}
              >
                {item.label}
              </button>
            ))}
          </div>}
          <p aria-live="polite" className="mt-3 text-sm text-slate-500">{apps.filter((app) => app.connected).length} connected · {shown.length} apps</p>
          {shown.length ? (
            <div className="mt-3 grid gap-3" style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}>
              {shown.map((app) => (
                <Card key={app.id} className={cn('group p-3 shadow-sm', !reduced && 'transition-opacity')}>
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-medium">{app.name}</h3>
                    {app.connected ? (
                      <span className="relative">
                        <Badge tone="success">Connected</Badge>
                      </span>
                    ) : null}
                  </div>
                  {app.vendor ? <p className="mt-1 text-xs text-slate-500">By {app.vendor}</p> : null}
                  <p className="mt-1 text-xs text-slate-500">{app.description}</p>
                  {app.connected ? (
                    <Button
                      className="app-disconnect mt-3"
                      size="sm"
                      variant="secondary"
                      loading={busy === app.id}
                      aria-label={`Disconnect ${app.name}`}
                      onClick={() => connect(app)}
                    >
                      Disconnect
                    </Button>
                  ) : (
                    <Button
                      className="mt-3"
                      size="sm"
                      loading={busy === app.id}
                      aria-label={`Connect ${app.name}`}
                      onClick={() => connect(app)}
                    >
                      {busy === app.id ? 'Connecting' : 'Connect'}
                    </Button>
                  )}
                </Card>
              ))}
            </div>
          ) : (
            <EmptyState title="No apps match" description="Try another search or category." />
          )}
        </div>
      </div>
    </Card>
  );
}
