import { useEffect, useState } from 'react';
import { cn } from '../../lib/cn';
import { usePrefersReducedMotion } from '../../lib/motion';

const DEFAULT_PHASES = ['Thinking', 'Searching the web', 'Reading sources', 'Writing response'];

export function ThinkingLoader({
  label,
  phases = DEFAULT_PHASES,
  interval = 2200,
  phase,
  loop = false,
  done = false,
  doneLabel = (seconds: number) => `Thought for ${seconds}s`,
  size = 'md',
  variant = 'pill',
  className,
}: {
  label?: string;
  phases?: string[];
  interval?: number;
  phase?: number;
  loop?: boolean;
  done?: boolean;
  doneLabel?: string | ((seconds: number) => string);
  size?: 'sm' | 'md';
  variant?: 'pill' | 'plain';
  className?: string;
}) {
  const reduced = usePrefersReducedMotion();
  const labels = label ? [label, ...phases.filter((item) => item !== label)] : phases;
  const [index, setIndex] = useState(phase ?? 0);
  const [started] = useState(() => Date.now());
  const [seconds, setSeconds] = useState(0);

  useEffect(() => {
    if (phase !== undefined) setIndex(phase);
  }, [phase]);

  useEffect(() => {
    if (done || phase !== undefined) return;
    const id = window.setInterval(() => {
      setIndex((current) => {
        if (current + 1 < labels.length) return current + 1;
        return loop ? 0 : current;
      });
    }, interval);
    return () => window.clearInterval(id);
  }, [done, interval, labels.length, loop, phase]);

  useEffect(() => {
    if (!done) return;
    setSeconds(Math.max(1, Math.round((Date.now() - started) / 1000)));
  }, [done, started]);

  const text = done ? (typeof doneLabel === 'function' ? doneLabel(seconds) : doneLabel) : (labels[index] ?? labels[0] ?? 'Thinking');

  return (
    <div
      role="status"
      aria-live="polite"
      className={cn(
        'inline-flex items-center gap-2 text-slate-600 dark:text-slate-300',
        size === 'sm' ? 'h-[26px] text-xs' : 'h-8 text-[13px]',
        variant === 'pill' && 'rounded-full border bg-white px-2 shadow-sm dark:border-slate-700 dark:bg-slate-900',
        className,
      )}
    >
      {done ? (
        <span aria-hidden className="text-accent">✓</span>
      ) : (
        <span aria-hidden className="relative inline-flex h-3.5 w-3.5">
          {Array.from({ length: 8 }, (_, ray) => (
            <span
              key={ray}
              className={cn('absolute left-1/2 top-0 h-1.5 w-px origin-bottom bg-accent', !reduced && 'animate-pulse')}
              style={{ transform: `translateX(-50%) rotate(${ray * 45}deg)`, animationDelay: `${ray * 80}ms` }}
            />
          ))}
        </span>
      )}
      <span className={cn(!done && !reduced && 'bg-gradient-to-r from-slate-500 via-slate-900 to-slate-500 bg-clip-text text-transparent')}>{text}</span>
    </div>
  );
}
