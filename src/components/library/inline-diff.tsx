import React, { useMemo, useState } from 'react';
import { cn } from '../../lib/cn';
import { Button } from '../../ui/button';

export type DiffChange = { id: string; before: string; after: string };

export type InlineDiffProps = {
  original?: string;
  suggested?: string;
  changes?: DiffChange[];
  onChange?: (changes: DiffChange[]) => void;
  onDone?: (text: string) => void;
  label?: string;
  className?: string;
  children?: React.ReactNode;
};

function diffWords(original: string, suggested: string): DiffChange[] {
  const left = original.split(/(\s+)/);
  const right = suggested.split(/(\s+)/);
  const changes: DiffChange[] = [];
  let i = 0;
  let j = 0;
  let n = 0;
  while (i < left.length || j < right.length) {
    if (left[i] === right[j]) {
      i += 1;
      j += 1;
      continue;
    }
    const before = left[i] && !/^\s+$/.test(left[i]) ? left[i] : '';
    const after = right[j] && !/^\s+$/.test(right[j]) ? right[j] : '';
    if (before || after) changes.push({ id: `c${n++}`, before, after });
    if (i < left.length) i += 1;
    if (j < right.length) j += 1;
  }
  return changes.length ? changes : [{ id: 'c0', before: original, after: suggested }];
}

export function InlineDiff({ original = 'Original text', suggested = 'Suggested text', changes, onDone, label = 'Draft', className }: InlineDiffProps) {
  const initial = useMemo(() => changes ?? diffWords(original, suggested), [changes, original, suggested]);
  const [pending, setPending] = useState(initial);
  const [history, setHistory] = useState<{ pending: DiffChange[]; text: string }[]>([]);
  const [text, setText] = useState(original);
  const [active, setActive] = useState(0);
  const [announce, setAnnounce] = useState('');
  const current = pending[active];

  const apply = (id: string, accept: boolean) => {
    const change = pending.find((item) => item.id === id);
    if (!change) return;
    setHistory((items) => [...items, { pending, text }]);
    const nextText = accept
      ? text.replace(change.before, change.after)
      : text;
    const nextPending = pending.filter((item) => item.id !== id);
    setText(accept ? (nextText.includes(change.after) || !change.before ? nextText : `${text} ${change.after}`) : text);
    setPending(nextPending);
    setActive(0);
    setAnnounce(accept ? `Accepted: Replace “${change.before}” with “${change.after}”.` : `Rejected: kept “${change.before}”.`);
    if (!nextPending.length) onDone?.(accept ? suggested : text);
  };

  return (
    <section
      aria-label={label}
      className={cn('rounded-2xl border bg-white p-4 dark:border-slate-700 dark:bg-slate-900', className)}
      onKeyDown={(event) => {
        if (!current) return;
        if (event.key === 'y' || event.key === 'Y') apply(current.id, true);
        if (event.key === 'n' || event.key === 'N') apply(current.id, false);
      }}
    >
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-sm font-semibold">{label}</h2>
        <p className="text-xs text-slate-500">{pending.length ? `${pending.length} suggestion${pending.length === 1 ? '' : 's'}` : 'All changes reviewed'}</p>
      </div>
      <p className="mt-3 text-sm leading-6">
        {pending.length ? (
          <>
            {original.split(current?.before ?? '').length > 1 && current ? (
              <>
                {original.slice(0, original.indexOf(current.before))}
                <button type="button" className="rounded bg-red-50 px-0.5 text-red-800 line-through" onClick={() => setActive(pending.findIndex((item) => item.id === current.id))}>{current.before}</button>
                <button type="button" className="rounded bg-emerald-50 px-0.5 text-emerald-800" onClick={() => setActive(pending.findIndex((item) => item.id === current.id))}>{current.after}</button>
                {original.slice(original.indexOf(current.before) + current.before.length)}
              </>
            ) : (
              <>
                <span className="text-slate-500 line-through">{original}</span>
                {' '}
                <span className="text-emerald-800">{suggested}</span>
              </>
            )}
          </>
        ) : text}
      </p>
      {current ? (
        <div className="mt-3 rounded-xl border bg-slate-50 p-2 text-sm dark:bg-slate-800" role="dialog" aria-label="Review suggestion">
          <p>Replace “{current.before}” with “{current.after}”.</p>
          <div className="mt-2 flex flex-wrap gap-2">
            <Button size="sm" onClick={() => apply(current.id, true)}>Accept</Button>
            <Button size="sm" variant="secondary" onClick={() => apply(current.id, false)}>Reject</Button>
            <Button size="sm" variant="ghost" onClick={() => setActive((index) => Math.max(0, index - 1))}>Previous</Button>
            <Button size="sm" variant="ghost" onClick={() => setActive((index) => Math.min(pending.length - 1, index + 1))}>Next</Button>
          </div>
        </div>
      ) : null}
      <div className="mt-3 flex flex-wrap gap-2">
        <Button size="sm" variant="secondary" onClick={() => pending.forEach((item) => apply(item.id, false))}>Reject all</Button>
        <Button size="sm" onClick={() => { setText(suggested); setPending([]); onDone?.(suggested); setAnnounce('Accepted all suggestions.'); }}>Accept all</Button>
        <Button
          size="sm"
          variant="ghost"
          disabled={!history.length}
          onClick={() => {
            const last = history[history.length - 1];
            if (!last) return;
            setPending(last.pending);
            setText(last.text);
            setHistory((items) => items.slice(0, -1));
          }}
        >
          Undo
        </Button>
      </div>
      <div className="sr-only" aria-live="polite">{announce}</div>
    </section>
  );
}

export default InlineDiff;
