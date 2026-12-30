import { KeyboardEvent, ReactNode, useEffect, useMemo, useRef, useState } from 'react';
import { Avatar } from '../../ui/avatar';
import { Button } from '../../ui/button';
import { cn } from '../../lib/cn';
import { usePrefersReducedMotion } from '../../lib/motion';

export type Integration = {
  id: string;
  name: string;
  domain?: string;
  category?: string;
  description?: string;
  features?: string[];
  connected?: boolean;
};

export type IntegrationPickerProps = {
  integrations?: Integration[] | unknown[];
  appName?: string;
  appIcon?: ReactNode;
  defaultSelected?: string;
  onToggle?: (id: string, connected: boolean) => void;
  onExplore?: (id: string) => void;
  onBack?: () => void;
  onClose?: () => void;
  labels?: { title?: string; search?: string; explore?: string; connect?: string; disconnect?: string };
  action?: 'explore' | 'connect';
  className?: string;
};

const SAMPLE: Integration[] = [
  { id: 'linear', name: 'Linear', domain: 'linear.app', category: 'Project management', description: 'Turn requests from chat into issues and keep their status in sync both ways.', features: ['Create issues from any message', 'Two-way status sync', 'Link issues to customers'], connected: true },
  { id: 'notion', name: 'Notion', domain: 'notion.so', category: 'Docs & wiki', description: 'Turn records into pages and keep project docs in sync both ways.', features: ['Create pages from chat', 'Two-way doc sync'], connected: true },
  { id: 'stripe', name: 'Stripe', domain: 'stripe.com', category: 'Payments', description: 'Look up customers and invoices without leaving the conversation.', features: ['Find a customer', 'Share an invoice link'], connected: true },
  { id: 'figma', name: 'Figma', domain: 'figma.com', category: 'Design', description: 'Preview designs inline and link frames to the work they belong to.', features: ['Preview a frame', 'Link a file'], connected: false },
  { id: 'hubspot', name: 'HubSpot', domain: 'hubspot.com', category: 'CRM', description: 'Keep contacts, companies and deals matched across both tools.', features: ['Match a contact', 'Update a deal'], connected: false },
  { id: 'shopify', name: 'Shopify', domain: 'shopify.com', category: 'Commerce', description: 'Look up orders and refunds from a customer message.', features: ['Find an order', 'Start a refund'], connected: false },
  { id: 'airtable', name: 'Airtable', domain: 'airtable.com', category: 'Databases', description: 'Read and update records the team already keeps in Airtable.', features: ['Find a record', 'Update a field'], connected: false },
  { id: 'webflow', name: 'Webflow', domain: 'webflow.com', category: 'Website', description: 'Publish a page change after someone approves it.', features: ['Preview a page', 'Publish a change'], connected: false },
  { id: 'vercel', name: 'Vercel', domain: 'vercel.com', category: 'Developer tools', description: 'See deploy status next to the work that shipped it.', features: ['Open a deploy', 'Read build logs'], connected: false },
  { id: 'clickup', name: 'ClickUp', domain: 'clickup.com', category: 'Project management', description: 'Create tasks from chat and keep their status in sync.', features: ['Create a task', 'Update status'], connected: false },
];

function asIntegrations(rows?: IntegrationPickerProps['integrations']): Integration[] {
  if (!rows?.length) return SAMPLE;
  return rows.map((item, index) => {
    const row = item as Integration & { title?: string };
    return {
      id: row.id ?? `app-${index}`,
      name: row.name ?? row.title ?? `App ${index + 1}`,
      domain: row.domain,
      category: row.category,
      description: row.description ?? (row as { detail?: string }).detail,
      features: row.features,
      connected: row.connected,
    };
  });
}

export function IntegrationPicker({
  integrations,
  appName = 'affectUI',
  appIcon,
  defaultSelected,
  onToggle,
  onExplore,
  onBack,
  onClose,
  labels,
  action = 'explore',
  className,
}: IntegrationPickerProps) {
  const reduced = usePrefersReducedMotion();
  const rows = asIntegrations(integrations);
  const [query, setQuery] = useState('');
  const [connected, setConnected] = useState<string[]>(rows.filter((item) => item.connected).map((item) => item.id));
  const [selected, setSelected] = useState(defaultSelected ?? rows[0]?.id ?? '');
  const searchRef = useRef<HTMLInputElement>(null);
  const visible = useMemo(() => rows.filter((item) => item.name.toLowerCase().includes(query.toLowerCase())), [query, rows]);
  const connectedRows = visible.filter((item) => connected.includes(item.id));
  const availableRows = visible.filter((item) => !connected.includes(item.id));
  const ordered = [...connectedRows, ...availableRows];
  const current = rows.find((item) => item.id === selected) ?? rows[0];
  const on = current ? connected.includes(current.id) : false;

  useEffect(() => {
    const onKey = (event: globalThis.KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && (event.key === '/' || event.key.toLowerCase() === '/')) {
        event.preventDefault();
        searchRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const move = (step: number) => {
    const index = Math.max(0, ordered.findIndex((item) => item.id === selected));
    const next = ordered[Math.min(ordered.length - 1, Math.max(0, index + step))];
    if (next) setSelected(next.id);
  };

  const toggle = () => {
    if (!current) return;
    const next = !on;
    setConnected((rows) => (next ? [...rows, current.id] : rows.filter((id) => id !== current.id)));
    onToggle?.(current.id, next);
  };

  const onSearchKey = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'ArrowDown') { event.preventDefault(); move(1); }
    if (event.key === 'ArrowUp') { event.preventDefault(); move(-1); }
    if (event.key === 'Enter') { event.preventDefault(); toggle(); }
    if (event.key === 'Escape') {
      event.preventDefault();
      if (query) setQuery('');
      else onClose?.();
    }
    if (event.key === 'ArrowLeft' && !query) onBack?.();
    if (event.key === '/') event.preventDefault();
  };

  return (
    <section className={cn('rounded-2xl border bg-white p-4 dark:border-slate-700 dark:bg-slate-900', className)} aria-label={labels?.title ?? 'Integrations'}>
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-sm font-semibold">{labels?.title ?? 'Integrations'}</h2>
        <kbd className="text-[10px] text-slate-400">⌘/</kbd>
      </div>
      <input
        ref={searchRef}
        role="combobox"
        aria-expanded="true"
        aria-controls="integration-list"
        aria-autocomplete="list"
        aria-activedescendant={current ? `integration-${current.id}` : undefined}
        aria-label={labels?.search ?? 'Search integrations'}
        className="mt-2 h-9 w-full rounded-md border px-2 text-sm"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        onKeyDown={onSearchKey}
        placeholder="Search"
      />
      <div className="mt-3 grid gap-3 min-[560px]:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <div id="integration-list" role="listbox" aria-label="Services">
          {connectedRows.length ? <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Connected</p> : null}
          {connectedRows.map((item) => (
            <button
              key={item.id}
              id={`integration-${item.id}`}
              type="button"
              role="option"
              aria-selected={selected === item.id}
              className={cn('mt-1 flex w-full items-center gap-2 rounded-lg px-2 py-1 text-left text-sm hover:bg-slate-50', selected === item.id && 'bg-blue-50', !reduced && 'transition-colors')}
              onClick={() => setSelected(item.id)}
            >
              <Avatar name={item.name} size={22} />
              <span>
                <span className="block">{item.name}</span>
                <span className="block text-xs text-slate-500">{item.category}</span>
              </span>
            </button>
          ))}
          {availableRows.length ? <p className="mt-3 text-xs font-semibold uppercase tracking-wide text-slate-500">Available</p> : null}
          {availableRows.map((item) => (
            <button
              key={item.id}
              id={`integration-${item.id}`}
              type="button"
              role="option"
              aria-selected={selected === item.id}
              className={cn('mt-1 flex w-full items-center gap-2 rounded-lg px-2 py-1 text-left text-sm hover:bg-slate-50', selected === item.id && 'bg-blue-50', !reduced && 'transition-colors')}
              onClick={() => setSelected(item.id)}
            >
              <Avatar name={item.name} size={22} />
              <span>
                <span className="block">{item.name}</span>
                <span className="block text-xs text-slate-500">{item.category}</span>
              </span>
            </button>
          ))}
          {!ordered.length ? <p className="mt-2 text-sm text-slate-500">No integrations match</p> : null}
        </div>
        {current ? (
          <div className={cn('rounded-xl border p-3', !reduced && 'transition-transform')}>
            <div className="flex items-center gap-2">
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-md bg-slate-900 text-xs text-white">{appIcon ?? appName.slice(0, 1)}</span>
              <span aria-hidden className={cn(on && !reduced && 'inline-block rotate-180')}>→</span>
              <Avatar name={current.name} size={28} />
              <div>
                <p className="font-medium">{appName} + {current.name}</p>
                <p className="text-xs text-slate-500">{current.domain} · {on ? 'Connected' : 'Not connected'}</p>
              </div>
            </div>
            <p className="mt-2 text-sm text-slate-600">{current.description ?? `Connect ${current.name} to keep work in sync.`}</p>
            <ul className="mt-2 hidden space-y-1 text-xs text-slate-500 min-[400px]:block">
              {(current.features ?? []).map((feature) => <li key={feature}>{feature}</li>)}
            </ul>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              {action === 'explore' ? (
                <button
                  type="button"
                  role="switch"
                  aria-checked={on}
                  aria-label={on ? `${labels?.disconnect ?? 'Disconnect'} ${current.name}` : `${labels?.connect ?? 'Connect'} ${current.name}`}
                  className={cn('rounded-full border px-3 py-1 text-xs', on && 'bg-blue-50')}
                  onClick={toggle}
                >
                  {on ? 'On' : 'Off'}
                </button>
              ) : null}
              <Button size="sm" variant={action === 'connect' && on ? 'secondary' : 'primary'} onClick={() => (action === 'connect' ? toggle() : onExplore?.(current.id))}>
                {action === 'connect' ? (on ? labels?.disconnect ?? 'Disconnect' : labels?.connect ?? 'Connect') : labels?.explore ?? 'Explore integration'}
              </Button>
            </div>
            <p className="sr-only" aria-live="polite">{current.name} · {on ? 'Connected' : 'Not connected'}</p>
            <p className="mt-2 hidden text-[10px] text-slate-400 min-[560px]:block">↑ ↓ move · ↵ switch · Esc clear</p>
          </div>
        ) : (
          <p className="text-sm text-slate-500">No integrations match</p>
        )}
      </div>
    </section>
  );
}

export default IntegrationPicker;
