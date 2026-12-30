import React, { useEffect, useId, useMemo, useRef, useState } from 'react';
import { cn } from '../../lib/cn';
import { Button } from '../../ui/button';
import { asItems, itemId, itemTitle } from './product';

export type FilterOption = { id: string; title?: string; label?: string; color?: string };
export type FilterGroup = { id: string; title?: string; label?: string; options?: FilterOption[]; chipPrefix?: string };
export type FilterValue = string[] | Record<string, string[]>;

export type FilterMenuProps = {
  groups?: unknown[];
  value?: FilterValue;
  defaultValue?: FilterValue;
  onChange?: (value: FilterValue) => void;
  defaultOpen?: string[];
  title?: string;
  hints?: boolean;
  className?: string;
  children?: React.ReactNode;
};

const SAMPLE_GROUPS: FilterGroup[] = [
  {
    id: 'stage',
    label: 'Stage',
    options: [
      { id: 'lead', label: 'New lead', color: 'blue' },
      { id: 'qualified', label: 'Qualified', color: 'green' },
      { id: 'proposal', label: 'Proposal sent', color: 'amber' },
      { id: 'negotiation', label: 'Negotiation', color: 'violet' },
    ],
  },
  {
    id: 'deal',
    label: 'Deal',
    chipPrefix: 'Deal',
    options: [
      { id: '5-20', label: '$5k–20k' },
      { id: '20-50', label: '$20k–50k' },
    ],
  },
  {
    id: 'region',
    label: 'Region',
    options: [
      { id: 'dach', label: 'DACH' },
      { id: 'nordics', label: 'Nordics' },
    ],
  },
];

const SIGNALS = [
  { id: 'hiring', title: 'Hiring surge' },
  { id: 'funding', title: 'New funding' },
  { id: 'launch', title: 'Product launch' },
  { id: 'market', title: 'New market' },
  { id: 'growth', title: 'Team growth' },
  { id: 'leadership', title: 'New leadership' },
];

const DOT: Record<string, string> = {
  blue: 'bg-blue-500',
  green: 'bg-emerald-500',
  amber: 'bg-amber-500',
  violet: 'bg-violet-500',
  pink: 'bg-pink-500',
  gray: 'bg-slate-400',
};

type Row = { kind: 'group' | 'option'; groupId: string; id: string; title: string };

function isRecord(value: FilterValue | undefined): value is Record<string, string[]> {
  return Boolean(value) && !Array.isArray(value);
}

function flatten(value: FilterValue | undefined): string[] {
  if (!value) return [];
  if (Array.isArray(value)) return value;
  return Object.values(value).flat();
}

function toRecord(ids: string[], groups: { id: string; options: { id: string }[] }[]): Record<string, string[]> {
  const next: Record<string, string[]> = {};
  groups.forEach((group) => {
    const picked = group.options.filter((option) => ids.includes(option.id)).map((option) => option.id);
    if (picked.length) next[group.id] = picked;
  });
  return next;
}

export function FilterMenu({
  groups,
  value,
  defaultValue = [],
  onChange,
  defaultOpen,
  title = 'Filters',
  hints = true,
  className,
}: FilterMenuProps) {
  const parsed = asItems(groups).map((group, index) => {
    const nested = asItems(group.options ?? group.items);
    return {
      id: itemId(group, index),
      title: String(group.label ?? itemTitle(group)),
      chipPrefix: typeof group.chipPrefix === 'string' ? group.chipPrefix : undefined,
      options: nested.length
        ? nested.map((item, optionIndex) => ({
            id: itemId(item, optionIndex),
            title: String(item.label ?? itemTitle(item)),
            color: typeof item.color === 'string' ? item.color : undefined,
          }))
        : SIGNALS.map((item) => ({ ...item, color: undefined as string | undefined })),
    };
  });
  const sections = parsed.length ? parsed : SAMPLE_GROUPS.map((group) => ({
    id: group.id,
    title: String(group.label),
    chipPrefix: group.chipPrefix,
    options: (group.options ?? []).map((option) => ({ id: option.id, title: String(option.label), color: option.color })),
  }));
  const recordMode = isRecord(value) || isRecord(defaultValue);
  const [internal, setInternal] = useState<string[]>(flatten(defaultValue));
  const selected = value === undefined ? internal : flatten(value);
  const [menuOpen, setMenuOpen] = useState(false);
  const [open, setOpen] = useState<string[]>(defaultOpen ?? [sections[0]?.id ?? '']);
  const [cursor, setCursor] = useState(0);
  const rootRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const listId = useId();
  const labels = useMemo(() => {
    const map = new Map<string, { title: string; prefix?: string }>();
    sections.forEach((section) => section.options.forEach((option) => map.set(option.id, { title: option.title, prefix: section.chipPrefix })));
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

  const emit = (ids: string[]) => {
    if (value === undefined) setInternal(ids);
    onChange?.(recordMode ? toRecord(ids, sections) : ids);
  };

  const toggle = (id: string) => emit(selected.includes(id) ? selected.filter((item) => item !== id) : [...selected, id]);
  const chipText = (id: string) => {
    const item = labels.get(id);
    if (!item) return id;
    return item.prefix ? `${item.prefix}: ${item.title}` : item.title;
  };
  const summary = selected.length ? `${title}: ${selected.map(chipText).join(', ')}` : title;
  const visibleChips = selected.slice(0, 3);
  const extra = selected.length - visibleChips.length;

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
    listRef.current?.focus();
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
    <div ref={rootRef} className={cn('relative inline-block max-w-[400px] text-sm dark:text-slate-100', className)}>
      <Button
        size="sm"
        variant="secondary"
        aria-expanded={menuOpen}
        aria-haspopup="true"
        aria-controls={menuOpen ? listId : undefined}
        onClick={() => setMenuOpen((current) => !current)}
      >
        {summary}
      </Button>
      {menuOpen ? (
        <section
          id={listId}
          className="absolute right-0 z-20 mt-1 w-[min(400px,calc(100vw-2rem))] rounded-2xl border bg-white p-3 shadow-md motion-reduce:transition-none dark:border-slate-700 dark:bg-slate-900"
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
            <h2 className="text-sm font-semibold">{title}</h2>
            <Button size="sm" variant="ghost" onClick={() => emit([])}>Clear all</Button>
          </div>
          {selected.length ? (
            <ul className="mb-2 flex flex-nowrap gap-1 overflow-hidden" aria-label="Active filters">
              {visibleChips.map((id) => (
                <li key={id}>
                  <button type="button" className="rounded-full border px-2 py-0.5 text-xs" aria-label={`Remove ${chipText(id)}`} onClick={() => toggle(id)}>
                    {chipText(id)} ×
                  </button>
                </li>
              ))}
              {extra > 0 ? <li className="text-xs text-slate-500">+{extra}</li> : null}
            </ul>
          ) : null}
          <p className="sr-only" aria-live="polite">{selected.length ? `Filters: ${selected.map(chipText).join(', ')}` : 'No filters'}</p>
          <div
            ref={listRef}
            role="group"
            aria-label={`${title} options`}
            tabIndex={0}
            className="outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            {sections.map((section) => {
              const expanded = open.includes(section.id);
              const headerIndex = rows.findIndex((row) => row.kind === 'group' && row.groupId === section.id);
              return (
                <div key={section.id} className="border-t py-2">
                  <button
                    type="button"
                    tabIndex={-1}
                    className={cn('flex w-full items-center justify-between text-left text-sm font-medium', cursor === headerIndex && 'rounded-md bg-slate-50 dark:bg-slate-800')}
                    aria-expanded={expanded}
                    onClick={() => setOpen(expanded ? open.filter((id) => id !== section.id) : [...open, section.id])}
                  >
                    <span className="flex items-center gap-2">
                      <span aria-hidden className={cn('inline-block transition-transform motion-reduce:transition-none', expanded && 'rotate-90')}>›</span>
                      {section.title}
                    </span>
                    <span className="text-xs text-slate-500">{section.options.filter((option) => selected.includes(option.id)).length || ''}</span>
                  </button>
                  {expanded ? (
                    <ul className="mt-1 space-y-1">
                      {section.options.map((option) => {
                        const optionIndex = rows.findIndex((row) => row.kind === 'option' && row.id === option.id);
                        const checked = selected.includes(option.id);
                        return (
                          <li key={option.id}>
                            <button
                              type="button"
                              role="checkbox"
                              tabIndex={-1}
                              aria-checked={checked}
                              aria-label={option.title}
                              className={cn('flex w-full items-center gap-2 rounded-md px-1 py-1 text-left text-sm hover:bg-slate-50 dark:hover:bg-slate-800', cursor === optionIndex && 'bg-slate-50 dark:bg-slate-800')}
                              onClick={() => toggle(option.id)}
                            >
                              <span aria-hidden className={cn('inline-flex h-4 w-4 items-center justify-center rounded border', checked && 'border-blue-600 bg-blue-600 text-white')}>{checked ? '✓' : ''}</span>
                              {option.color ? <span aria-hidden className={cn('h-2 w-2 rounded-full', DOT[option.color] ?? 'bg-slate-400')} /> : null}
                              {option.title}
                            </button>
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
