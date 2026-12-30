import React, { useEffect, useState } from 'react';
import { cn } from '../../lib/cn';
import { usePrefersReducedMotion } from '../../lib/motion';

export type StatCardProps = {
  label?: string;
  value?: number | string;
  format?: (value: number) => string;
  change?: number;
  changeFormat?: (value: number) => string;
  changeLabel?: string;
  lowerIsBetter?: boolean;
  icon?: React.ReactNode;
  chart?: React.ReactNode;
  layout?: 'stack' | 'beside' | 'stacked' | 'inline';
  footer?: React.ReactNode;
  loading?: boolean;
  href?: string;
  onClick?: () => void;
  action?: React.ReactNode;
  selected?: boolean;
  className?: string;
  children?: React.ReactNode;
};

function defaultFormat(value: number) {
  if (Math.abs(value) >= 1_000_000_000) return `${(value / 1_000_000_000).toFixed(1)}B`;
  return value.toLocaleString();
}

export function StatCard({
  label = 'Usage',
  value = 2600,
  format = defaultFormat,
  change,
  changeFormat = (amount) => `${amount}%`,
  changeLabel,
  lowerIsBetter = false,
  icon,
  chart,
  layout = 'stacked',
  footer,
  loading,
  href,
  onClick,
  action,
  selected,
  className,
  children,
}: StatCardProps) {
  const reduced = usePrefersReducedMotion();
  const numeric = typeof value === 'number' ? value : null;
  const [shown, setShown] = useState(reduced || numeric == null ? numeric ?? 0 : 0);

  useEffect(() => {
    if (numeric == null) return;
    if (reduced) {
      setShown(numeric);
      return;
    }
    const start = shown;
    const delta = numeric - start;
    const began = performance.now();
    let frame = 0;
    const tick = (now: number) => {
      const t = Math.min(1, (now - began) / 420);
      setShown(start + delta * t);
      if (t < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [numeric, reduced]);

  if (loading) {
    return (
      <div className={cn('h-24 overflow-hidden rounded-2xl bg-slate-100', className)} aria-busy="true" aria-label={`Loading ${label}`}>
        <div className={cn('h-full w-1/2 bg-gradient-to-r from-transparent via-white/70 to-transparent', !reduced && 'animate-pulse')} />
      </div>
    );
  }

  const rising = (change ?? 0) >= 0;
  const good = lowerIsBetter ? !rising : rising;
  const display = numeric == null ? String(value) : format(Math.round(shown));
  const finalDisplay = numeric == null ? String(value) : format(numeric);
  const changeText = change == null ? '' : `${rising ? 'up' : 'down'} ${changeFormat(Math.abs(change))}${changeLabel ? ` ${changeLabel}` : ''}`;
  const beside = layout === 'beside' || layout === 'inline';
  const body = (
    <>
      <p className="flex items-center gap-2 truncate text-sm text-slate-500">{icon}{label}</p>
      <div className={cn('mt-1', beside && 'flex items-end justify-between gap-3')}>
        <p className="text-2xl font-semibold tracking-tight">
          <span aria-hidden>{display}</span>
          <span className="sr-only">{finalDisplay}{changeText ? ` ${changeText}` : ''}</span>
        </p>
        {chart}
      </div>
      {change != null ? (
        <p className={cn('mt-1 truncate text-xs', good ? 'text-emerald-700' : 'text-red-700')} aria-hidden>
          {rising ? '↑' : '↓'} {changeFormat(Math.abs(change))}
          {changeLabel ? ` ${changeLabel}` : ''}
        </p>
      ) : null}
      {footer}
      {action}
      {children}
    </>
  );
  const classes = cn('rounded-2xl border bg-white p-4 text-left dark:border-slate-700 dark:bg-slate-900', selected === false && 'opacity-60', selected && 'ring-2 ring-accent', className);
  const name = `${label} ${finalDisplay}${changeText ? ` ${changeText}` : ''}`;
  if (href) return <a href={href} className={classes} aria-label={name}>{body}</a>;
  if (onClick) return <button type="button" className={classes} aria-label={name} onClick={onClick}>{body}</button>;
  return <section className={classes}>{body}</section>;
}

export default StatCard;
