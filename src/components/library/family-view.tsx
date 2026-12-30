import { ChangeEvent, ReactNode, useMemo, useState } from 'react';
import { Avatar } from '../../ui/avatar';
import { Badge, statusTone } from '../../ui/badge';
import { Button } from '../../ui/button';
import { Dialog } from '../../ui/dialog';
import { cn } from '../../lib/cn';
import { formatCost, statusLabel } from '../../lib/format';

type Item = Record<string, unknown>;

function decodeSummary(value: string) {
  return value.replace(/\\u([0-9a-fA-F]{4})/g, (_, hex: string) => String.fromCharCode(Number.parseInt(hex, 16)));
}

function asItems(value: unknown): Item[] {
  if (!Array.isArray(value)) return [];
  return value.map((item, index) => (item && typeof item === 'object' ? (item as Item) : { id: String(index), title: String(item) }));
}

function itemTitle(item: Item) {
  return String(item.title ?? item.name ?? item.label ?? item.text ?? item.id ?? 'Item');
}

function Lists({ props }: { props: Record<string, unknown> }) {
  const keys = ['agents', 'tasks', 'steps', 'items', 'events', 'spans', 'rows', 'messages', 'notes', 'groups', 'options', 'columns'];
  return (
    <div className="space-y-3">
      {keys.map((key) => {
        const items = asItems(props[key]);
        if (!items.length) return null;
        return (
          <ul key={key} aria-label={key} className="space-y-2">
            {items.map((item, index) => {
              const status = typeof item.status === 'string' ? item.status : undefined;
              return (
                <li key={String(item.id ?? index)} className="rounded-lg border bg-white p-2 text-sm dark:bg-slate-900">
                  <div className="flex items-center justify-between gap-2">
                    <span className="flex items-center gap-2">
                      {typeof item.name === 'string' ? <Avatar name={item.name} size={20} /> : null}
                      {itemTitle(item)}
                    </span>
                    {status ? <Badge tone={statusTone(status)}>{statusLabel(status)}</Badge> : null}
                  </div>
                  {typeof item.detail === 'string' || typeof item.task === 'string' || typeof item.description === 'string' ? (
                    <p className="mt-1 text-xs text-slate-500">{String(item.detail ?? item.task ?? item.description)}</p>
                  ) : null}
                  {typeof item.cost === 'number' ? <div className="text-xs text-slate-500">{formatCost(item.cost)}</div> : null}
                </li>
              );
            })}
          </ul>
        );
      })}
    </div>
  );
}

function TreeNodes({ node }: { node: Item }) {
  const children = asItems(node.children);
  const [open, setOpen] = useState(true);
  return (
    <li role="treeitem" aria-expanded={children.length ? open : undefined} tabIndex={0} className="text-sm">
      <button
        type="button"
        className="rounded px-1 hover:bg-slate-100"
        onClick={() => setOpen((value) => !value)}
        onKeyDown={(event) => {
          if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            setOpen((value) => !value);
          }
        }}
      >
        {itemTitle(node)}
        {typeof node.status === 'string' ? ` · ${statusLabel(node.status)}` : ''}
      </button>
      {open && children.length ? (
        <ul role="group" className="ml-4 border-l pl-3">
          {children.map((child, index) => <TreeNodes key={String(child.id ?? index)} node={child} />)}
        </ul>
      ) : null}
    </li>
  );
}

export function FamilyView({
  name,
  slug,
  family,
  summary,
  props,
  className,
  children,
}: {
  name: string;
  slug: string;
  family: string;
  summary: string;
  props: Record<string, unknown>;
  className?: string;
  children?: ReactNode;
}) {
  const title = String(props.title ?? props.label ?? name);
  const [open, setOpen] = useState(Boolean(props.open) || (family === 'overlay' && Boolean(props.defaultOpen)));
  const [value, setValue] = useState(String(props.value ?? props.defaultValue ?? ''));
  const [page, setPage] = useState(Number(props.page ?? 1));
  const data = useMemo(() => props.data ?? props.values ?? props.points, [props]);

  if (family === 'button') {
    return (
      <Button className={className} loading={Boolean(props.loading)} variant={(props.variant as 'primary') || 'primary'} disabled={Boolean(props.disabled)}>
        {children ?? title}
      </Button>
    );
  }

  if (family === 'field') {
    const shared = {
      id: slug,
      className: 'h-9 w-full rounded-md border px-3 text-sm',
      value,
      onChange: (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => setValue(event.target.value),
      placeholder: String(props.placeholder ?? ''),
      disabled: Boolean(props.disabled),
    };
    return (
      <label className={cn('grid gap-1 text-sm', className)}>
        <span>{title}</span>
        {slug === 'text-area' ? <textarea {...shared} className="min-h-24 rounded-md border p-3 text-sm" /> : null}
        {slug === 'checkbox' || slug === 'switch' ? (
          <input type="checkbox" defaultChecked={Boolean(props.checked ?? props.defaultChecked)} aria-label={title} />
        ) : null}
        {slug === 'select' || slug === 'combobox' ? (
          <select {...shared}>
            {(asItems(props.options).length ? asItems(props.options) : [{ id: 'a', title: 'Option A' }]).map((item) => (
              <option key={String(item.id)} value={String(item.id)}>{itemTitle(item)}</option>
            ))}
          </select>
        ) : null}
        {slug !== 'text-area' && slug !== 'checkbox' && slug !== 'switch' && slug !== 'select' && slug !== 'combobox' ? <input {...shared} /> : null}
        {typeof props.hint === 'string' ? <span className="text-xs text-slate-500">{props.hint}</span> : null}
        {typeof props.error === 'string' ? <span className="text-xs text-red-600">{props.error}</span> : null}
      </label>
    );
  }

  return (
    <section data-component={slug} className={cn('rounded-2xl border bg-white p-4 dark:border-slate-700 dark:bg-slate-900', className)}>
      <header className="mb-3">
        <h2 className="text-sm font-semibold">{title}</h2>
        <span className="sr-only">{decodeSummary(summary)}</span>
      </header>
      {typeof props.status === 'string' ? <Badge tone={statusTone(props.status)}>{statusLabel(props.status)}</Badge> : null}
      {typeof props.cost === 'number' ? <p className="text-sm">{formatCost(props.cost)}</p> : null}
      {family === 'chart' ? (
        <div className="flex h-28 items-end gap-1" role="img" aria-label={`${title} chart`}>
          {(asItems(data).length ? asItems(data) : [{ value: 4 }, { value: 7 }, { value: 3 }, { value: 6 }]).map((item, index) => {
            const amount = Number(item.value ?? item.cost ?? item.y ?? index + 2);
            return <div key={index} className="flex-1 rounded-t bg-accent/80" style={{ height: `${Math.min(100, amount * 10)}%` }} title={String(amount)} />;
          })}
        </div>
      ) : null}
      {family === 'tree' && props.root && typeof props.root === 'object' ? (
        <ul role="tree" aria-label={title}>
          <TreeNodes node={props.root as Item} />
        </ul>
      ) : null}
      {family === 'chat' ? (
        <form
          className="flex gap-2"
          onSubmit={(event) => {
            event.preventDefault();
            const send = props.onSend as ((message: string) => void) | undefined;
            send?.(value);
            setValue('');
          }}
        >
          <input aria-label={String(props.placeholder ?? 'Message')} className="h-9 flex-1 rounded-md border px-3 text-sm" value={value} onChange={(event) => setValue(event.target.value)} placeholder={String(props.placeholder ?? 'Message')} />
          <Button type="submit">Send</Button>
        </form>
      ) : null}
      {slug === 'pagination' ? (
        <div className="flex items-center gap-2">
          <Button variant="secondary" size="sm" onClick={() => setPage((current) => Math.max(1, current - 1))}>Previous</Button>
          <span>Page {page}</span>
          <Button variant="secondary" size="sm" onClick={() => setPage((current) => current + 1)}>Next</Button>
        </div>
      ) : null}
      {family === 'overlay' ? (
        <div>
          <Button variant="secondary" onClick={() => setOpen(true)}>Open {name}</Button>
          <Dialog open={open} onClose={() => setOpen(false)} title={title}>
            <Lists props={props} />
            {children}
          </Dialog>
        </div>
      ) : (
        <Lists props={props} />
      )}
      {family !== 'overlay' ? children : null}
    </section>
  );
}
