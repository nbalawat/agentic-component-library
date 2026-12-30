import { useEffect, useState } from 'react';
import { cn } from '../../lib/cn';
import { usePrefersReducedMotion } from '../../lib/motion';

export type ThinkingStep = {
  id?: string;
  title: string;
  sources?: { title: string; href?: string }[];
  moreSources?: { title: string; href?: string }[];
};

export function ThinkingState({
  steps,
  doneLabel = 'Finished thinking',
  stepMs = 1300,
  loop = false,
  collapseOnDone = false,
  onDone,
  className,
}: {
  steps: ThinkingStep[];
  doneLabel?: string;
  stepMs?: number;
  loop?: boolean;
  collapseOnDone?: boolean;
  onDone?: (seconds: number) => void;
  className?: string;
}) {
  const reduced = usePrefersReducedMotion();
  const [visible, setVisible] = useState(steps.length ? 1 : 0);
  const [open, setOpen] = useState(true);
  const [more, setMore] = useState<Record<string, boolean>>({});
  const [started] = useState(() => Date.now());
  const [elapsed, setElapsed] = useState(0);
  const done = steps.length > 0 && visible >= steps.length;

  useEffect(() => {
    const id = window.setInterval(() => setElapsed(Math.max(1, Math.round((Date.now() - started) / 1000))), 1000);
    return () => window.clearInterval(id);
  }, [started]);

  useEffect(() => {
    if (!steps.length) return;
    if (done) {
      onDone?.(Math.max(1, Math.round((steps.length * stepMs) / 1000)));
      if (collapseOnDone) setOpen(false);
      if (!loop) return;
      const id = window.setTimeout(() => {
        setVisible(1);
        setOpen(true);
      }, 2000);
      return () => window.clearTimeout(id);
    }
    const id = window.setTimeout(() => setVisible((count) => count + 1), reduced ? 0 : stepMs);
    return () => window.clearTimeout(id);
  }, [collapseOnDone, done, loop, onDone, reduced, stepMs, steps.length, visible]);

  return (
    <section className={cn('text-sm', className)}>
      <button type="button" aria-expanded={open} className="flex items-center gap-2 font-medium" onClick={() => setOpen((value) => !value)}>
        <span aria-hidden className={cn('inline-block h-2 w-2 rounded-sm bg-accent', !done && !reduced && 'animate-pulse')} />
        {done ? doneLabel : 'Thinking'}
        <span className="text-xs font-normal text-slate-500">{done ? `Worked for ${elapsed}s` : `${elapsed}s`}</span>
      </button>
      {open ? (
        <ol aria-live="polite" className="mt-2 space-y-2 border-l pl-3">
          {steps.slice(0, visible).map((step, index) => {
            const key = step.id ?? String(index);
            const extra = step.moreSources ?? [];
            return (
              <li key={key}>
                <p>{step.title}</p>
                {step.sources?.length ? (
                  <div className="mt-1 flex flex-wrap gap-1">
                    {step.sources.map((source) => (
                      <a
                        key={source.title}
                        href={source.href ?? '#'}
                        title={source.href ?? source.title}
                        className="rounded-full border bg-white px-2 py-0.5 text-xs dark:bg-slate-900"
                      >
                        {source.title}
                      </a>
                    ))}
                    {extra.length ? (
                      <button type="button" className="rounded-full border px-2 py-0.5 text-xs" onClick={() => setMore((current) => ({ ...current, [key]: !current[key] }))}>
                        {more[key] ? 'Show less' : `+${extra.length} more`}
                      </button>
                    ) : null}
                    {more[key] ? extra.map((source) => (
                      <a key={source.title} href={source.href ?? '#'} title={source.href ?? source.title} className="rounded-full border bg-white px-2 py-0.5 text-xs">
                        {source.title}
                      </a>
                    )) : null}
                  </div>
                ) : null}
              </li>
            );
          })}
        </ol>
      ) : null}
    </section>
  );
}
