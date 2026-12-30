import React, { useEffect, useState } from 'react';
import { cn } from '../../lib/cn';
import { formatValue } from './chart-data';
import { usePrefersReducedMotion } from '../../lib/motion';

export type StatCardProps = {
  label?: string;
  value?: unknown;
  format?: ((...args: any[]) => void);
  change?: number;
  changeFormat?: ((...args: any[]) => void);
  changeLabel?: string;
  lowerIsBetter?: boolean;
  icon?: React.ReactNode;
  chart?: React.ReactNode;
  layout?: string;
  footer?: React.ReactNode;
  loading?: boolean;
  href?: string;
  onClick?: ((...args: any[]) => void);
  hitProps?: unknown;
  action?: React.ReactNode;
  selected?: boolean;
  className?: string;
  style?: unknown;
  uistatskelh?: unknown;
  children?: React.ReactNode;
};

function shortNumber(value: number) {
  const abs = Math.abs(value);
  const sign = value < 0 ? '-' : '';
  if (abs >= 1_000_000_000) return `${sign}$${(abs / 1_000_000_000).toFixed(2)}B`;
  if (abs >= 1_000_000) return `${sign}$${(abs / 1_000_000).toFixed(2)}M`;
  return value.toLocaleString();
}

function RollingNumber({ value, format }: { value: number; format?: (...args: any[]) => void }) {
  const reduced = usePrefersReducedMotion();
  const [shown, setShown] = useState(reduced ? value : 0);
  useEffect(() => {
    if (reduced) {
      setShown(value);
      return;
    }
    const from = shown;
    const start = performance.now();
    let frame = 0;
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / 480);
      setShown(from + (value - from) * (1 - (1 - t) ** 3));
      if (t < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
    // shown is the roll start.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value, reduced]);
  return <>{formatValue(shown, format)}</>;
}

export function StatCard({
  label = 'Metric',
  value,
  format,
  change,
  changeFormat,
  changeLabel,
  lowerIsBetter,
  icon,
  chart,
  layout = 'stacked',
  footer,
  loading,
  href,
  onClick,
  hitProps,
  action,
  selected,
  className,
  children,
}: StatCardProps) {
  const numeric = typeof value === 'number' && Number.isFinite(value);
  const finalText = loading ? '…' : React.isValidElement(value) ? null : formatValue(value, format);
  const changeAbs = change === undefined ? null : Math.abs(change);
  const changeText = changeAbs === null ? null : formatValue(changeAbs, changeFormat ?? ((amount: number) => `${(amount * 100).toFixed(1)}%`));
  const rising = (change ?? 0) > 0;
  const good = change === undefined ? true : lowerIsBetter ? change <= 0 : change >= 0;
  const spoken = `${label}${finalText ? `, ${finalText}` : ''}${changeText ? `, ${rising ? 'up' : 'down'} ${changeText}${changeLabel ? ` ${changeLabel}` : ''}` : ''}`;
  const body = (
    <>
      <div className="flex items-start justify-between gap-2">
        <p className="truncate text-xs text-slate-500">{label}</p>
        {icon}
        {action}
      </div>
      <div className={cn(layout === 'inline' && 'flex items-end justify-between gap-3')}>
        <p className="mt-1 truncate text-2xl font-semibold tracking-tight tabular-nums" title={finalText ?? undefined} aria-hidden={loading || undefined}>
          {loading ? '…' : React.isValidElement(value) ? value : numeric ? <RollingNumber value={value} format={format ?? shortNumber} /> : finalText}
        </p>
        {chart && !loading && !onClick ? <div className={cn(layout === 'inline' ? 'w-28' : 'mt-3')}>{chart}</div> : null}
      </div>
      {changeText ? (
        <p className={cn('mt-1 truncate text-xs', good ? 'text-emerald-700' : 'text-rose-700')}>
          {rising ? 'Up' : 'Down'} {changeText}{changeLabel ? ` ${changeLabel}` : ''}
        </p>
      ) : null}
      {footer ? <div className="mt-2 text-xs text-slate-500">{footer}</div> : null}
      <span className="sr-only">{spoken}</span>
      {children}
    </>
  );
  const classes = cn(
    'rounded-xl border bg-white p-4 text-left dark:border-slate-700 dark:bg-slate-900',
    selected === false && 'opacity-50',
    selected && 'ring-2 ring-sky-500',
    loading && 'animate-pulse',
    className,
  );
  if (href) return <a href={href} aria-label={spoken} className={classes} {...(hitProps as object)}>{body}</a>;
  if (onClick) {
    return (
      <div className={classes}>
        <button type="button" aria-label={spoken} className="w-full text-left" onClick={() => onClick()} {...(hitProps as object)}>
          {body}
        </button>
        {chart && !loading ? <div className={cn(layout === 'inline' ? 'w-28' : 'mt-3')}>{chart}</div> : null}
      </div>
    );
  }
  return <article aria-busy={loading || undefined} className={classes}>{body}</article>;
}

export default StatCard;
