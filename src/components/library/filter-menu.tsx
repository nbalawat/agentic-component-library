import React, { useMemo, useState } from 'react';
import { cn } from '../../lib/cn';
import { Button } from '../../ui/button';
import { asItems, itemId, itemTitle } from './product';

export type FilterGroup = { id: string; title: string; options?: { id: string; title: string }[] };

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
      title: itemTitle(group),
      options: nested.length ? nested.map((item, optionIndex) => ({ id: itemId(item, optionIndex), title: itemTitle(item) })) : SIGNALS,
    };
  });
  const sections = parsed.length ? parsed : [{ id: 'signal', title: 'Signal', options: SIGNALS }];
  const [internal, setInternal] = useState(defaultValue);
  const selected = value ?? internal;
  const [menuOpen, setMenuOpen] = useState(false);
  const [open, setOpen] = useState<string[]>(defaultOpen ?? [sections[0]?.id ?? '']);
  const labels = useMemo(() => {
    const map = new Map<string, string>();
    sections.forEach((section) => section.options.forEach((option) => map.set(option.id, option.title)));
    return map;
  }, [sections]);

  const setSelected = (next: string[]) => {
    if (value === undefined) setInternal(next);
    onChange?.(next);
  };

  const toggle = (id: string) => setSelected(selected.includes(id) ? selected.filter((item) => item !== id) : [...selected, id]);
  const summary = selected.length ? `${title}: ${selected.map((id) => labels.get(id) ?? id).join(', ')}` : title;

  return (
    <div className={cn('relative inline-block text-sm', className)}>
      <Button size="sm" variant="secondary" aria-expanded={menuOpen} aria-haspopup="true" onClick={() => setMenuOpen((value) => !value)}>
        {summary}
      </Button>
      {menuOpen ? (
        <section className="absolute right-0 z-10 mt-1 w-72 max-w-[400px] rounded-2xl border bg-white p-3 shadow-md dark:border-slate-700 dark:bg-slate-900" aria-label={title}>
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
          {sections.map((section) => {
            const expanded = open.includes(section.id);
            return (
              <div key={section.id} className="border-t py-2">
                <button
                  type="button"
                  className="flex w-full items-center justify-between text-left text-sm font-medium"
                  aria-expanded={expanded}
                  onClick={() => setOpen(expanded ? open.filter((id) => id !== section.id) : [...open, section.id])}
                >
                  {section.title}
                  <span className="text-xs text-slate-500">{section.options.filter((option) => selected.includes(option.id)).length || ''}</span>
                </button>
                {expanded ? (
                  <ul className="mt-1 space-y-1">
                    {section.options.map((option) => (
                      <li key={option.id}>
                        <label className="flex items-center gap-2 rounded-md px-1 py-1 text-sm hover:bg-slate-50">
                          <input type="checkbox" role="checkbox" aria-checked={selected.includes(option.id)} checked={selected.includes(option.id)} onChange={() => toggle(option.id)} />
                          {option.title}
                        </label>
                      </li>
                    ))}
                  </ul>
                ) : null}
              </div>
            );
          })}
          {hints ? <p className="mt-2 text-[10px] text-slate-400">↑ ↓ move · Enter picks · Esc closes</p> : null}
        </section>
      ) : null}
    </div>
  );
}

export default FilterMenu;
