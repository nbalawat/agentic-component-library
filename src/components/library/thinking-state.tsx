import { useEffect, useState } from 'react';
import { cn } from '../../lib/cn';

export type ThinkingStep = { id?: string; title: string; sources?: { title: string; href?: string }[] };

export function ThinkingState({
  steps,
  doneLabel = 'Finished thinking',
  stepMs = 1300,
  loop = false,
  onDone,
  className,
}: {
  steps: ThinkingStep[];
  doneLabel?: string;
  stepMs?: number;
  loop?: boolean;
  onDone?: (seconds: number) => void;
  className?: string;
}) {
  const [visible, setVisible] = useState(1);
  const [open, setOpen] = useState(true);
  const done = visible >= steps.length;
  useEffect(() => {
    if (done) {
      onDone?.(Math.round((steps.length * stepMs) / 1000));
      if (!loop) return;
      const id = window.setTimeout(() => setVisible(1), 2000);
      return () => window.clearTimeout(id);
    }
    const id = window.setTimeout(() => setVisible((count) => count + 1), stepMs);
    return () => window.clearTimeout(id);
  }, [done, loop, onDone, stepMs, steps.length, visible]);
  return (
    <section className={cn('rounded-xl border p-3', className)}>
      <button type="button" aria-expanded={open} className="text-sm font-medium" onClick={() => setOpen((value) => !value)}>
        {done ? doneLabel : 'Thinking'}
      </button>
      {open ? (
        <ol aria-live="polite" className="mt-2 space-y-1 text-sm">
          {steps.slice(0, visible).map((step, index) => (
            <li key={step.id ?? index}>
              {step.title}
              {step.sources?.map((source) => (
                <a key={source.title} href={source.href} className="ml-2 text-accent">{source.title}</a>
              ))}
            </li>
          ))}
        </ol>
      ) : null}
    </section>
  );
}
