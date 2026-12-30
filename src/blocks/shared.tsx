import { ReactNode, useState } from 'react';
import { Avatar } from '../components/library/avatar';
import { Button } from '../components/library/button';
import { cn } from '../lib/cn';

export function inertProps(on: boolean): Record<string, string> {
  return on ? { inert: '' } : {};
}

export function uniqueById<T extends { id?: string }>(items: T[] | undefined): T[] {
  const seen = new Set<string>();
  const out: T[] = [];
  for (const item of items ?? []) {
    if (!item.id || seen.has(item.id)) continue;
    seen.add(item.id);
    out.push(item);
  }
  return out;
}

export function PixelMark({ color = '#2563eb', busy = false, size = 16 }: { color?: string; busy?: boolean; size?: number }) {
  return (
    <span
      aria-hidden
      className={cn('inline-grid grid-cols-3 gap-px', busy && 'pixel-twinkle')}
      style={{ width: size, height: size }}
    >
      {Array.from({ length: 9 }, (_, index) => (
        <span
          key={index}
          className="rounded-[1px]"
          style={{ background: color, opacity: index % 2 === 0 ? 1 : 0.55, animationDelay: busy ? `${(Math.floor(index / 3) + (index % 3)) * 80}ms` : undefined }}
        />
      ))}
    </span>
  );
}

export function useFold(
  collapsed: boolean | undefined,
  defaultCollapsed: boolean | undefined,
  onCollapsedChange?: (collapsed: boolean) => void,
) {
  const [inner, setInner] = useState(Boolean(defaultCollapsed));
  const folded = collapsed ?? inner;
  const setFolded = (value: boolean) => {
    if (collapsed === undefined) setInner(value);
    onCollapsedChange?.(value);
  };
  return [folded, setFolded] as const;
}

export function SearchGlyph() {
  return (
    <svg viewBox="0 0 16 16" className="h-4 w-4" aria-hidden>
      <circle cx="7" cy="7" r="4.5" fill="none" stroke="currentColor" strokeWidth="1.5" />
      <path d="M10.5 10.5 14 14" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

export function BellGlyph() {
  return (
    <svg viewBox="0 0 16 16" className="h-4 w-4" aria-hidden>
      <path d="M8 2.5a3.5 3.5 0 0 1 3.5 3.5v2.2l1 1.8H3.5l1-1.8V6A3.5 3.5 0 0 1 8 2.5Z" fill="none" stroke="currentColor" strokeWidth="1.4" />
      <path d="M6.5 12.2a1.5 1.5 0 0 0 3 0" fill="none" stroke="currentColor" strokeWidth="1.4" />
    </svg>
  );
}

export function FoldButton({ folded, onToggle, name }: { folded: boolean; onToggle: () => void; name: string }) {
  return (
    <Button variant="ghost" size="sm" className="rtl:rotate-180" aria-label={folded ? `Expand ${name}` : `Collapse ${name}`} aria-pressed={folded} onClick={onToggle}>
      {folded ? '»' : '«'}
    </Button>
  );
}

export function UserFoot({
  name,
  detail,
  avatar,
  actionLabel,
  onAction,
}: {
  name: string;
  detail?: string;
  avatar?: string;
  actionLabel?: string;
  onAction?: () => void;
}) {
  return (
    <div className="flex items-center gap-2 border-t p-3">
      <Avatar name={name} src={avatar} size={28} />
      <div className="min-w-0 flex-1">
        <div className="truncate text-sm font-medium dark:text-slate-100">{name}</div>
        {detail ? <div className="truncate text-xs text-slate-500">{detail}</div> : null}
      </div>
      {onAction ? (
        <Button variant="ghost" size="sm" aria-label={actionLabel ?? 'Settings'} onClick={onAction}>
          •••
        </Button>
      ) : null}
    </div>
  );
}

export function SidebarShell({
  name,
  folded,
  children,
  className,
}: {
  name: string;
  folded: boolean;
  children: ReactNode;
  className?: string;
}) {
  return (
    <aside
      aria-label={name}
      className={cn(
        'flex h-[640px] flex-col overflow-hidden rounded-xl border bg-white shadow-sm dark:border-slate-700 dark:bg-slate-900',
        folded ? 'w-14' : 'w-[272px]',
        className,
      )}
    >
      {children}
    </aside>
  );
}

export type MissionFilter = 'all' | 'running' | 'waiting' | 'failed';

export type MissionAgent = {
  id: string;
  name: string;
  model?: string;
  avatar?: string;
  status: 'queued' | 'running' | 'waiting' | 'done' | 'failed' | 'stopped';
  task: string;
  ask?: string;
  error?: string;
  cost?: number;
  started?: number;
  ended?: number;
  tools?: ReactNode[];
  tasks?: { id: string; title: string; status: 'done' | 'running' | 'waiting' | 'failed'; start: number; end?: number; ask?: string }[];
  children?: MissionAgent[];
};

export type MissionEvent = {
  id: string;
  agent: string;
  at: number;
  kind: 'done' | 'needs' | 'failed';
  title: string;
  detail?: string;
  count?: number;
};

export function flattenMission(agents: MissionAgent[]): MissionAgent[] {
  const out: MissionAgent[] = [];
  const walk = (agent: MissionAgent) => {
    out.push(agent);
    agent.children?.forEach(walk);
  };
  agents.forEach(walk);
  return uniqueById(out);
}

export function matchesFilter(agent: MissionAgent, filter: MissionFilter) {
  if (filter === 'all') return true;
  if (filter === 'waiting') return agent.status === 'waiting' || agent.status === 'failed';
  return agent.status === filter;
}

export function FilterRadios({
  value,
  counts,
  onChange,
}: {
  value: MissionFilter;
  counts: Record<MissionFilter, number>;
  onChange: (value: MissionFilter) => void;
}) {
  const options: { id: MissionFilter; label: string }[] = [
    { id: 'all', label: 'All' },
    { id: 'running', label: 'Running' },
    { id: 'waiting', label: 'Needs you' },
    { id: 'failed', label: 'Failed' },
  ];
  return (
    <div role="radiogroup" aria-label="Show agents" className="flex flex-wrap gap-1">
      {options.map((option, index) => (
        <button
          key={option.id}
          type="button"
          role="radio"
          aria-checked={value === option.id}
          tabIndex={value === option.id ? 0 : -1}
          className={cn('rounded-full border px-3 py-1 text-sm', value === option.id ? 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900' : 'bg-white dark:bg-slate-900 dark:text-slate-100')}
          onClick={() => onChange(option.id)}
          onKeyDown={(event) => {
            if (event.key === 'ArrowRight' || event.key === 'ArrowLeft' || event.key === 'Home' || event.key === 'End') {
              event.preventDefault();
              const next =
                event.key === 'Home' ? 0
                  : event.key === 'End' ? options.length - 1
                    : event.key === 'ArrowRight' ? (index + 1) % options.length
                      : (index - 1 + options.length) % options.length;
              onChange(options[next].id);
              const radios = event.currentTarget.parentElement?.querySelectorAll<HTMLElement>('[role="radio"]');
              radios?.[next]?.focus();
            }
          }}
        >
          {option.label} {counts[option.id]}
        </button>
      ))}
    </div>
  );
}
