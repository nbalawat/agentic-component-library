import React, { useMemo, useState } from 'react';
import { cn } from '../../lib/cn';
import { Button } from '../../ui/button';
import { asItems, itemId, itemTitle } from './product';
import { usePrefersReducedMotion } from '../../lib/motion';

export type Decision = {
  id: string;
  title: string;
  detail?: string;
  primary?: string;
  secondary?: string;
  collapsed?: boolean;
};

export type DecisionInboxProps = {
  decisions?: unknown[];
  onDecide?: (decision: Decision, answer: 'primary' | 'secondary') => void;
  className?: string;
  children?: React.ReactNode;
};

const SAMPLE: Decision[] = [
  { id: 'onboarding', title: 'Roll out the new onboarding to everyone?', detail: 'Test won with +8% activation · 2 weeks of data', primary: 'Roll out', secondary: 'Keep testing' },
  { id: 'figma', title: 'Renew Figma for the design team?', detail: '12 seats · $1,800 per year · renews in 5 days', primary: 'Renew', secondary: 'Change seats', collapsed: true },
];

function parse(decisions: unknown[] | undefined): Decision[] {
  const rows = asItems(decisions);
  if (!rows.length) return SAMPLE;
  return rows.map((row, index) => ({
    id: itemId(row, index),
    title: itemTitle(row),
    detail: typeof row.detail === 'string' ? row.detail : typeof row.description === 'string' ? row.description : undefined,
    primary: typeof row.primary === 'string' ? row.primary : 'Approve',
    secondary: typeof row.secondary === 'string' ? row.secondary : 'Hold',
    collapsed: Boolean(row.collapsed),
  }));
}

export function DecisionInbox({ decisions, onDecide, className }: DecisionInboxProps) {
  const rows = useMemo(() => parse(decisions), [decisions]);
  const reduced = usePrefersReducedMotion();
  const [open, setOpen] = useState<Record<string, boolean>>(() => Object.fromEntries(rows.map((row) => [row.id, !row.collapsed])));
  const [answered, setAnswered] = useState<Record<string, string>>({});
  const [folded, setFolded] = useState<Record<string, boolean>>({});
  const [status, setStatus] = useState('');
  const waiting = rows.filter((row) => !folded[row.id]);

  const decide = (decision: Decision, answer: 'primary' | 'secondary') => {
    const label = answer === 'primary' ? decision.primary : decision.secondary;
    setAnswered((current) => ({ ...current, [decision.id]: label ?? answer }));
    setStatus(`${label}: ${decision.title}`);
    onDecide?.(decision, answer);
    const finish = () => {
      setFolded((current) => ({ ...current, [decision.id]: true }));
      const next = rows.find((row) => row.id !== decision.id && !folded[row.id] && !answered[row.id]);
      if (next) setOpen((current) => ({ ...current, [next.id]: true }));
    };
    if (reduced) finish();
    else window.setTimeout(finish, 280);
  };

  return (
    <section className={cn('rounded-2xl border bg-white p-4 dark:border-slate-700 dark:bg-slate-900', className)}>
      <h2 className="text-sm font-semibold" aria-live="polite">{waiting.length ? `${waiting.length} need your input` : 'Nothing waiting on you'}</h2>
      {waiting.length ? (
        <ul className="mt-3 space-y-2">
          {rows.map((decision) => {
            if (folded[decision.id]) return null;
            const expanded = open[decision.id] ?? !decision.collapsed;
            const confirmation = answered[decision.id];
            return (
              <li key={decision.id} className="rounded-xl border px-3 py-2 text-sm">
                <button
                  type="button"
                  className="w-full text-left font-medium"
                  aria-expanded={expanded}
                  onClick={() => setOpen((current) => ({ ...current, [decision.id]: !expanded }))}
                >
                  {decision.title}
                </button>
                {expanded ? (
                  <div className="mt-2">
                    {decision.detail ? <p className="text-xs text-slate-500">{decision.detail}</p> : null}
                    {confirmation ? (
                      <p role="status" className="mt-2 rounded-md bg-emerald-50 px-2 py-1 text-emerald-800">{confirmation}</p>
                    ) : (
                      <div className="mt-2 flex gap-2">
                        <Button size="sm" onClick={() => decide(decision, 'primary')}>{decision.primary}</Button>
                        <Button size="sm" variant="secondary" onClick={() => decide(decision, 'secondary')}>{decision.secondary}</Button>
                      </div>
                    )}
                  </div>
                ) : null}
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="mt-3 text-sm text-slate-500">Nothing waiting on you – new decisions show up here.</p>
      )}
      {status ? <p className="sr-only">{status}</p> : null}
    </section>
  );
}

export default DecisionInbox;
