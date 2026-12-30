import React from 'react';
import { cn } from '../../lib/cn';

export type StatCardProps = {
  label?: string;
  value?: unknown;
  format?: (value: unknown) => string;
  change?: number;
  changeFormat?: (value: number) => string;
  changeLabel?: string;
  lowerIsBetter?: boolean;
  icon?: React.ReactNode;
  chart?: React.ReactNode;
  layout?: 'stack' | 'beside';
  footer?: React.ReactNode;
  loading?: boolean;
  href?: string;
  onClick?: () => void;
  action?: React.ReactNode;
  selected?: boolean;
  className?: string;
  children?: React.ReactNode;
};

export function StatCard({
  label = 'Stat',
  value,
  format,
  change,
  changeFormat,
  changeLabel,
  lowerIsBetter = false,
  icon,
  chart,
  layout = 'stack',
  footer,
  loading,
  href,
  onClick,
  action,
  selected,
  className,
  children,
}: StatCardProps) {
  if (loading) {
    return <div className={cn('h-24 animate-pulse rounded-2xl bg-slate-100', className)} aria-busy="true" aria-label={`Loading ${label}`} />;
  }
  const shown = value == null ? '–' : format ? format(value) : String(value);
  const rising = (change ?? 0) >= 0;
  const good = lowerIsBetter ? !rising : rising;
  const body = (
    <>
      <p className="flex items-center gap-2 truncate text-sm text-slate-500">{icon}{label}</p>
      <div className={cn('mt-1', layout === 'beside' && 'flex items-end justify-between gap-3')}>
        <p className="text-2xl font-semibold tracking-tight">{shown}</p>
        {chart}
      </div>
      {change != null ? (
        <p className={cn('mt-1 truncate text-xs', good ? 'text-emerald-700' : 'text-red-700')}>
          {rising ? 'up' : 'down'} {changeFormat ? changeFormat(Math.abs(change)) : `${Math.abs(change)}%`}
          {changeLabel ? ` ${changeLabel}` : ''}
        </p>
      ) : null}
      {footer}
      {action}
      {children}
    </>
  );
  const classes = cn('rounded-2xl border bg-white p-4 text-left dark:border-slate-700 dark:bg-slate-900', selected && 'ring-2 ring-accent', className);
  if (href) return <a href={href} className={classes}>{body}</a>;
  if (onClick) return <button type="button" className={classes} onClick={onClick}>{body}</button>;
  return <section className={classes}>{body}</section>;
}

export default StatCard;
