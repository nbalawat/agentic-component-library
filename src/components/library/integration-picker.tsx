import React, { useMemo, useState } from 'react';
import { Avatar } from '../../ui/avatar';
import { Button } from '../../ui/button';
import { asItems, itemId, itemTitle } from './product';
import { cn } from '../../lib/cn';

export type IntegrationPickerProps = {
  integrations?: unknown[];
  appName?: string;
  defaultSelected?: string;
  onToggle?: (item: unknown, connected: boolean) => void;
  onExplore?: (item: unknown) => void;
  className?: string;
  children?: React.ReactNode;
};

export function IntegrationPicker({ integrations, appName = 'Workspace', defaultSelected, onToggle, onExplore, className }: IntegrationPickerProps) {
  const rows = asItems(integrations);
  const [query, setQuery] = useState('');
  const [connected, setConnected] = useState<string[]>([]);
  const [selected, setSelected] = useState(defaultSelected ?? (rows[0] ? itemId(rows[0], 0) : ''));
  const visible = useMemo(() => rows.filter((item) => itemTitle(item).toLowerCase().includes(query.toLowerCase())), [query, rows]);
  const current = rows.find((item, index) => itemId(item, index) === selected) ?? rows[0];
  const on = current ? connected.includes(itemId(current, 0)) : false;

  return (
    <section className={cn('rounded-2xl border bg-white p-4 dark:border-slate-700 dark:bg-slate-900', className)}>
      <h2 className="text-sm font-semibold">Integrations</h2>
      <input aria-label="Search integrations" className="mt-2 h-9 w-full rounded-md border px-2 text-sm" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search" />
      <div className="mt-3 grid gap-3 min-[560px]:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Connected</p>
          <ul className="mt-1 space-y-1">
            {visible.filter((item, index) => connected.includes(itemId(item, index))).map((item, index) => (
              <li key={itemId(item, index)}>
                <button type="button" className="flex w-full items-center gap-2 rounded-lg px-2 py-1 text-left text-sm hover:bg-slate-50" onClick={() => setSelected(itemId(item, index))}>
                  <Avatar name={itemTitle(item)} size={22} />
                  {itemTitle(item)}
                </button>
              </li>
            ))}
          </ul>
          <p className="mt-3 text-xs font-semibold uppercase tracking-wide text-slate-500">Available</p>
          <ul className="mt-1 space-y-1">
            {visible.filter((item, index) => !connected.includes(itemId(item, index))).map((item, index) => (
              <li key={itemId(item, index)}>
                <button type="button" className={cn('flex w-full items-center gap-2 rounded-lg px-2 py-1 text-left text-sm hover:bg-slate-50', selected === itemId(item, index) && 'bg-blue-50')} onClick={() => setSelected(itemId(item, index))}>
                  <Avatar name={itemTitle(item)} size={22} />
                  <span>
                    <span className="block">{itemTitle(item)}</span>
                    <span className="block text-xs text-slate-500">{String(item.category ?? 'Apps')}</span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </div>
        {current ? (
          <div className="rounded-xl border p-3">
            <div className="flex items-center gap-2">
              <span className="rounded-md bg-slate-900 px-2 py-1 text-xs text-white">{appName.slice(0, 1)}</span>
              <span aria-hidden>→</span>
              <Avatar name={itemTitle(current)} size={28} />
              <div>
                <p className="font-medium">{itemTitle(current)}</p>
                <p className="text-xs text-slate-500">{on ? 'Connected' : 'Not connected'}</p>
              </div>
            </div>
            <p className="mt-2 text-sm text-slate-600">{String(current.detail ?? `Connect ${itemTitle(current)} to keep work in sync.`)}</p>
            <div className="mt-3 flex gap-2">
              <Button
                size="sm"
                onClick={() => {
                  const id = itemId(current, 0);
                  const next = on ? connected.filter((item) => item !== id) : [...connected, id];
                  setConnected(next);
                  onToggle?.(current, !on);
                }}
              >
                {on ? 'Disconnect' : 'Connect'}
              </Button>
              <Button size="sm" variant="secondary" onClick={() => onExplore?.(current)}>Explore integration</Button>
            </div>
          </div>
        ) : (
          <p className="text-sm text-slate-500">No integrations match</p>
        )}
      </div>
    </section>
  );
}

export default IntegrationPicker;
