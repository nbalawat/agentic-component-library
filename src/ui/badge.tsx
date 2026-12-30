import { ReactNode } from 'react';
import { cn } from '../lib/cn';

const tones = {
  neutral: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200',
  info: 'bg-sky-100 text-sky-800 dark:bg-sky-950 dark:text-sky-200',
  success: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-200',
  warning: 'bg-amber-100 text-amber-900 dark:bg-amber-950 dark:text-amber-200',
  danger: 'bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-200',
} as const;

export function Badge({
  children,
  tone = 'neutral',
  live = false,
  count,
  max = 99,
  className,
  'aria-label': ariaLabel,
}: {
  children?: ReactNode;
  tone?: keyof typeof tones;
  live?: boolean;
  count?: number;
  max?: number;
  className?: string;
  'aria-label'?: string;
}) {
  const shown = count === undefined ? children : count > max ? `${max}+` : String(count);
  return (
    <span aria-label={ariaLabel} className={cn('inline-flex max-w-full items-center gap-1 truncate rounded-full px-2 py-0.5 text-xs font-medium tabular-nums', tones[tone], className)}>
      {live ? <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-current motion-reduce:animate-none" aria-hidden /> : null}
      {shown}
    </span>
  );
}

export function statusTone(status: string): keyof typeof tones {
  if (status === 'running') return 'info';
  if (status === 'waiting') return 'warning';
  if (status === 'done') return 'success';
  if (status === 'failed') return 'danger';
  return 'neutral';
}
