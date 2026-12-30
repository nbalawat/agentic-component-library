import React, { useState } from 'react';
import { cn } from '../../lib/cn';
import { asItems, itemId, itemTitle } from './product';

export type ModelPickerProps = {
  models?: unknown[];
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  thinking?: boolean;
  defaultThinking?: boolean;
  onThinkingChange?: (thinking: boolean) => void;
  webSearch?: boolean;
  defaultWebSearch?: boolean;
  onWebSearchChange?: (webSearch: boolean) => void;
  effort?: string;
  defaultEffort?: string;
  onEffortChange?: (effort: string) => void;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  className?: string;
  children?: React.ReactNode;
};

export function ModelPicker({
  models,
  value,
  defaultValue,
  onChange,
  thinking,
  defaultThinking = false,
  onThinkingChange,
  webSearch,
  defaultWebSearch = false,
  onWebSearchChange,
  effort,
  defaultEffort = 'Medium',
  onEffortChange,
  open,
  defaultOpen = false,
  onOpenChange,
  className,
}: ModelPickerProps) {
  const options = asItems(models);
  const list = options.length ? options : [{ id: 'auto', name: 'Auto', detail: 'Picks per message' }, { id: 'opus', name: 'Opus', detail: 'Hardest problems' }, { id: 'sonnet', name: 'Sonnet', detail: 'Everyday work' }];
  const [internal, setInternal] = useState(defaultValue ?? String(list[0]?.id ?? 'auto'));
  const current = value ?? internal;
  const [menu, setMenu] = useState(defaultOpen);
  const shown = open ?? menu;
  const [think, setThink] = useState(defaultThinking);
  const thinkingOn = thinking ?? think;
  const [search, setSearch] = useState(defaultWebSearch);
  const webOn = webSearch ?? search;
  const [level, setLevel] = useState(defaultEffort);
  const effortLevel = effort ?? level;
  const picked = list.find((item, index) => String(item.id ?? itemId(item, index)) === current) ?? list[0];

  const setOpen = (next: boolean) => {
    if (open === undefined) setMenu(next);
    onOpenChange?.(next);
  };

  return (
    <div className={cn('relative inline-block text-sm', className)}>
      <button type="button" className="rounded-md border px-2 py-1" aria-expanded={shown} aria-haspopup="listbox" onClick={() => setOpen(!shown)}>
        {itemTitle(picked)}{thinkingOn ? ' · thinking' : ''}
      </button>
      {shown ? (
        <div className="absolute z-10 mt-1 w-80 max-w-[calc(100vw-32px)] rounded-xl border bg-white p-2 shadow-md dark:bg-slate-900" role="listbox" aria-label="Model">
          {list.map((model, index) => {
            const id = String(model.id ?? itemId(model, index));
            return (
              <button
                key={id}
                type="button"
                role="option"
                aria-selected={current === id}
                className={cn('flex w-full flex-col rounded-md px-2 py-1.5 text-left', current === id && 'bg-blue-50')}
                onClick={() => {
                  if (value === undefined) setInternal(id);
                  onChange?.(id);
                  setOpen(false);
                }}
              >
                <span className="font-medium">{itemTitle(model)}</span>
                <span className="text-xs text-slate-500">{String(model.detail ?? model.description ?? 'Speed, quality, and cost vary')}</span>
              </button>
            );
          })}
          <label className="mt-2 flex items-center gap-2 px-2 text-xs">
            <input
              type="checkbox"
              checked={thinkingOn}
              onChange={(event) => {
                if (thinking === undefined) setThink(event.target.checked);
                onThinkingChange?.(event.target.checked);
              }}
            />
            Extended thinking
          </label>
          {thinkingOn ? (
            <div className="mt-1 flex gap-1 px-2">
              {['Low', 'Medium', 'High'].map((item) => (
                <button
                  key={item}
                  type="button"
                  aria-pressed={effortLevel === item}
                  className={cn('rounded border px-2 py-0.5 text-xs', effortLevel === item && 'bg-blue-50')}
                  onClick={() => {
                    if (effort === undefined) setLevel(item);
                    onEffortChange?.(item);
                  }}
                >
                  {item}
                </button>
              ))}
            </div>
          ) : null}
          <label className="mt-2 flex items-center gap-2 px-2 text-xs">
            <input
              type="checkbox"
              checked={webOn}
              onChange={(event) => {
                if (webSearch === undefined) setSearch(event.target.checked);
                onWebSearchChange?.(event.target.checked);
              }}
            />
            Web search
          </label>
          <p className="mt-2 px-2 text-xs text-slate-500">{itemTitle(picked)}: about 2.1s to the first token</p>
        </div>
      ) : null}
    </div>
  );
}

export default ModelPicker;
