import React, { useEffect, useId, useMemo, useRef, useState } from 'react';
import { cn } from '../../lib/cn';
import { Button } from '../../ui/button';
import { asItems, itemId, itemTitle } from './product';

export type FilterOption = { id: string; title?: string; label?: string; color?: string };
export type FilterGroup = { id: string; title?: string; label?: string; options?: FilterOption[]; chipPrefix?: string };

export type FilterMenuProps = {
  groups?: unknown[];
  value?: string[];
  defaultValue?: string[];
  onChange?: (value: string[]) => void;
  defaultOpen?: string[];
  title?: string;
  hints?: boolean;
  className?: string;
  children?: React.ReactNode;
};

const SIGNALS = [
  { id: 'hiring', title: 'Hiring surge' },
  { id: 'funding', title: 'New funding' },
  { id: 'launch', title: 'Product launch' },
  { id: 'market', title: 'New market' },
  { id: 'growth', title: 'Team growth' },
  { id: 'leadership', title: 'New leadership' },
];

type Row = { kind: 'group' | 'option'; groupId: string; id: string; title: string };

export function FilterMenu({
  groups,
  value,
  defaultValue = [],
  onChange,
  defaultOpen,
  title = 'Filter',
  hints = true,
  className,
}: FilterMenuProps) {
  const parsed = asItems(groups).map((group, index) => {
    const nested = asItems(group.options ?? group.items);
    return {
      id: itemId(group, index),
      title: String(group.label ?? itemTitle(group)),
      options: nested.length
        ? nested.map((item, optionIndex) => ({ id: itemId(item, optionIndex), title: String(item.label ?? itemTitle(item)) }))
        : SIGNALS,
    };
  });
  const sections = parsed.length ? parsed : [{ id: 'signal', title: 'Signal', options: SIGNALS }];
  const [internal, setInternal] = useState(defaultValue);
  const selected = value ?? internal;
  const [menuOpen, setMenuOpen] = useState(false);
  const [open, setOpen] = useState<string[]>(defaultOpen ?? [sections[0]?.id ?? '']);
  const [cursor, setCursor] = useState(0);
  const rootRef = useRef<HTMLDivElement>(null);
  const listId = useId();
  const labels = useMemo(() => {
    const map = new Map<string, string>();
    sections.forEach((section) => section.options.forEach((option) => map.set(option.id, option.title)));
    return map;
  }, [sections]);
  const rows = useMemo(() => {
    const next: Row[] = [];
    sections.forEach((section) => {
      next.push({ kind: 'group', groupId: section.id, id: section.id, title: section.title });
      if (open.includes(section.id)) {
        section.options.forEach((option) => next.push({ kind: 'option', groupId: section.id, id: option.id, title: option.title }));
      }
    });
    return next;
  }, [open, sections]);

  const setSelected = (next: string[]) => {
    if (value === undefined) setInternal(next);
    onChange?.(next);
  };

  const toggle = (id: string) => setSelected(selected.includes(id) ? selected.filter((item) => item !== id) : [...selected, id]);
  const summary = selected.length ? `${title}: ${selected.map((id) => labels.get(id) ?? id).join(', ')}` : title;

  const close = () => {
    setMenuOpen(false);
    rootRef.current?.querySelector('button')?.focus();
  };

  useEffect(() => {
    if (!menuOpen) return;
    const onPointer = (event: MouseEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setMenuOpen(false);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        close();
      }
    };
    document.addEventListener('mousedown', onPointer);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onPointer);
      document.removeEventListener('keydown', onKey);
    };
  }, [menuOpen]);

  const activate = (row: Row | undefined) => {
    if (!row) return;
    if (row.kind === 'group') {
      setOpen((current) => (current.includes(row.groupId) ? current.filter((id) => id !== row.groupId) : [...current, row.groupId]));
      return;
    }
    toggle(row.id);
  };

  return (
    <div ref={rootRef} className={cn('relative inline-block text-sm', className)}>
      <Button
        size="sm"
        variant="secondary"
        aria-expanded={menuOpen}
        aria-haspopup="true"
        aria-controls={menuOpen ? listId : undefined}
        onClick={() => setMenuOpen((value) => !value)}
      >
        {summary}
      </Button>
      {menuOpen ? (
        <section
          id={listId}
          className="absolute right-0 z-20 mt-1 w-72 max-w-[min(400px,calc(100vw-2rem))] rounded-2xl border bg-white p-3 shadow-md dark:border-slate-700 dark:bg-slate-900"
          aria-label={title}
          onKeyDown={(event) => {
            if (event.key === 'ArrowDown') {
              event.preventDefault();
              setCursor((value) => Math.min(rows.length - 1, value + 1));
            }
            if (event.key === 'ArrowUp') {
              event.preventDefault();
              setCursor((value) => Math.max(0, value - 1));
            }
            if (event.key === 'Home') {
              event.preventDefault();
              setCursor(0);
            }
            if (event.key === 'End') {
              event.preventDefault();
              setCursor(Math.max(0, rows.length - 1));
            }
            if (event.key === 'ArrowRight' && rows[cursor]?.kind === 'group') {
              event.preventDefault();
              setOpen((current) => (current.includes(rows[cursor].groupId) ? current : [...current, rows[cursor].groupId]));
            }
            if (event.key === 'ArrowLeft') {
              event.preventDefault();
              const row = rows[cursor];
              if (!row) return;
              setOpen((current) => current.filter((id) => id !== row.groupId));
              const header = rows.findIndex((item) => item.kind === 'group' && item.groupId === row.groupId);
              if (header >= 0) setCursor(header);
            }
            if (event.key === 'Enter' || event.key === ' ') {
              event.preventDefault();
              activate(rows[cursor]);
            }
          }}
        >
          <div className="mb-2 flex items-center justify-between gap-2">
            <h2 className="text-sm font-semibold">{summary}</h2>
            <Button size="sm" variant="ghost" onClick={() => setSelected([])}>Clear all</Button>
          </div>
          {selected.length ? (
            <ul className="mb-2 flex flex-wrap gap-1" aria-label="Active filters">
              {selected.slice(0, 3).map((id) => (
                <li key={id}>
                  <button type="button" className="rounded-full border px-2 py-0.5 text-xs" aria-label={`Remove ${labels.get(id) ?? id}`} onClick={() => toggle(id)}>
                    {labels.get(id) ?? id} ×
                  </button>
                </li>
              ))}
              {selected.length > 3 ? <li className="text-xs text-slate-500">+{selected.length - 3}</li> : null}
            </ul>
          ) : null}
          <p className="sr-only" aria-live="polite">{selected.length ? `Filters: ${selected.map((id) => labels.get(id) ?? id).join(', ')}` : 'No filters'}</p>
          <div role="listbox" aria-label={`${title} options`} tabIndex={0} className="outline-none focus-visible:ring-2 focus-visible:ring-accent">
            {sections.map((section) => {
              const expanded = open.includes(section.id);
              const headerIndex = rows.findIndex((row) => row.kind === 'group' && row.groupId === section.id);
              return (
                <div key={section.id} className="border-t py-2">
                  <button
                    type="button"
                    className={cn('flex w-full items-center justify-between text-left text-sm font-medium', cursor === headerIndex && 'rounded-md bg-slate-50')}
                    aria-expanded={expanded}
                    onClick={() => setOpen(expanded ? open.filter((id) => id !== section.id) : [...open, section.id])}
                  >
                    {section.title}
                    <span className="text-xs text-slate-500">{section.options.filter((option) => selected.includes(option.id)).length || ''}</span>
                  </button>
                  {expanded ? (
                    <ul className="mt-1 space-y-1">
                      {section.options.map((option) => {
                        const optionIndex = rows.findIndex((row) => row.kind === 'option' && row.id === option.id);
                        return (
                          <li key={option.id}>
                            <label className={cn('flex items-center gap-2 rounded-md px-1 py-1 text-sm hover:bg-slate-50', cursor === optionIndex && 'bg-slate-50')}>
                              <input type="checkbox" role="checkbox" aria-checked={selected.includes(option.id)} checked={selected.includes(option.id)} onChange={() => toggle(option.id)} />
                              {option.title}
                            </label>
                          </li>
                        );
                      })}
                    </ul>
                  ) : null}
                </div>
              );
            })}
          </div>
          {hints ? <p className="mt-2 hidden text-[10px] text-slate-400 sm:block">↑ ↓ move · Enter picks · Esc closes</p> : null}
        </section>
      ) : null}
    </div>
  );
}

export default FilterMenu;
