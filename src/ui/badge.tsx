import { ReactNode } from 'react';
import { cn } from '../lib/cn';

const tones = {
  neutral: 'bg-slate-100 text-slate-700',
  info: 'bg-sky-100 text-sky-800',
  success: 'bg-emerald-100 text-emerald-800',
  warning: 'bg-amber-100 text-amber-900',
  danger: 'bg-red-100 text-red-800',
} as const;

export function Badge({
  children,
  tone = 'neutral',
  live = false,
  className,
}: {
  children: ReactNode;
  tone?: keyof typeof tones;
  live?: boolean;
  className?: string;
}) {
  return (
    <span className={cn('inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium', tones[tone], className)}>
      {live ? <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-current" aria-hidden /> : null}
      {children}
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
