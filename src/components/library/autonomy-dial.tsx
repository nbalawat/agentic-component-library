import React, { useMemo, useState } from 'react';
import { cn } from '../../lib/cn';

export type AutonomyAction = { id: string; label: string; risk?: 'safe' | 'risky'; detail?: string };
export type AutonomyLevel = 'careful' | 'balanced' | 'hands-off' | 'Always ask' | 'If risky' | 'Full auto' | string;

export type AutonomyDialProps = {
  actions?: unknown[];
  level?: AutonomyLevel;
  defaultLevel?: AutonomyLevel;
  onLevelChange?: (level: string) => void;
  pinned?: string[];
  defaultPinned?: string[];
  onPinnedChange?: (pinned: string[]) => void;
  title?: string;
  subtitle?: string;
  className?: string;
  children?: React.ReactNode;
};

const LEVELS = [
  { id: 'careful', aliases: ['Careful', 'Always ask'], label: 'Always ask', words: 'Asks before it reads or writes. Nothing runs on its own.' },
  { id: 'balanced', aliases: ['Balanced', 'If risky'], label: 'If risky', words: 'Reads on its own. Writes and anything risky still ask.' },
  { id: 'hands-off', aliases: ['Hands-off', 'Full auto'], label: 'Full auto', words: 'Everything runs, except what you locked.' },
] as const;

function normalize(level: string | undefined) {
  const found = LEVELS.find((item) => item.id === level || item.aliases.includes(level as never) || item.label === level);
  return found?.id ?? 'balanced';
}

export function AutonomyDial({
  actions,
  level,
  defaultLevel = 'balanced',
  onLevelChange,
  pinned,
  defaultPinned = [],
  onPinnedChange,
  title = 'Autonomy',
  subtitle = 'What it may do without asking you',
  className,
}: AutonomyDialProps) {
  const rows = (Array.isArray(actions) && actions.length ? actions : [
    { id: 'read', label: 'Read files and docs', risk: 'safe' },
    { id: 'draft', label: 'Draft emails', risk: 'safe' },
    { id: 'crm', label: 'Update CRM records', risk: 'safe' },
    { id: 'send', label: 'Send emails', risk: 'risky', detail: 'Leaves the workspace' },
  ]) as AutonomyAction[];
  const [internal, setInternal] = useState<'careful' | 'balanced' | 'hands-off'>(normalize(String(defaultLevel)) as 'careful' | 'balanced' | 'hands-off');
  const current = normalize(String(level ?? internal));
  const [locks, setLocks] = useState(defaultPinned);
  const locked = pinned ?? locks;
  const index = LEVELS.findIndex((item) => item.id === current);

  const asks = (action: AutonomyAction) => {
    if (locked.includes(action.id)) return true;
    if (current === 'careful') return true;
    if (current === 'balanced') return action.risk === 'risky';
    return false;
  };

  const alone = rows.filter((action) => !asks(action));
  const waiting = rows.filter((action) => asks(action));

  const setLevel = (next: string) => {
    if (level === undefined) setInternal(normalize(next) as 'careful' | 'balanced' | 'hands-off');
    onLevelChange?.(next);
  };
  const toggleLock = (id: string) => {
    const next = locked.includes(id) ? locked.filter((item) => item !== id) : [...locked, id];
    if (pinned === undefined) setLocks(next);
    onPinnedChange?.(next);
  };

  const words = useMemo(() => LEVELS.find((item) => item.id === current)?.words ?? '', [current]);

  return (
    <section className={cn('max-w-[400px] rounded-2xl border bg-white p-4 dark:border-slate-700 dark:bg-slate-900', className)}>
      <h2 className="text-sm font-semibold">{title}</h2>
      <p className="mt-1 text-sm text-slate-500">{subtitle}</p>
      <div
        className="mt-3 grid grid-cols-3 gap-1 rounded-xl bg-slate-100 p-1 dark:bg-slate-800"
        role="radiogroup"
        aria-label={title}
        onKeyDown={(event) => {
          if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
            event.preventDefault();
            setLevel(LEVELS[Math.min(LEVELS.length - 1, index + 1)].id);
          }
          if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
            event.preventDefault();
            setLevel(LEVELS[Math.max(0, index - 1)].id);
          }
        }}
      >
        {LEVELS.map((item) => (
          <button
            key={item.id}
            type="button"
            role="radio"
            aria-checked={current === item.id}
            className={cn('rounded-lg px-2 py-1.5 text-xs', current === item.id && 'bg-white shadow-sm dark:bg-slate-900')}
            onClick={() => setLevel(item.id)}
          >
            {item.label}
          </button>
        ))}
      </div>
      <p className="mt-3 text-sm">{words}</p>
      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Runs on its own · {alone.length}</p>
          <ul className="mt-1 space-y-1">
            {alone.map((action) => (
              <li key={action.id} className="flex items-center justify-between rounded-lg border px-2 py-1 text-sm">
                <span>{action.label}{action.risk === 'risky' ? ' · Risky' : ''}</span>
                <button type="button" className="text-xs" aria-pressed={locked.includes(action.id)} onClick={() => toggleLock(action.id)}>Lock</button>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Asks you first · {waiting.length}</p>
          <ul className="mt-1 space-y-1">
            {waiting.map((action) => (
              <li key={action.id} className="flex items-center justify-between rounded-lg border px-2 py-1 text-sm">
                <span>{action.label}{locked.includes(action.id) ? ' · Locked' : action.risk === 'risky' ? ' · Risky' : ''}</span>
                <button type="button" className="text-xs" aria-pressed={locked.includes(action.id)} onClick={() => toggleLock(action.id)}>{locked.includes(action.id) ? 'Unlock' : 'Lock'}</button>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

export default AutonomyDial;
