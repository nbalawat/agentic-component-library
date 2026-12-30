import React, { useMemo, useState } from 'react';
import { cn } from '../../lib/cn';
import { seriesValues } from './product';

export type TrendChartProps = {
  labels?: string[];
  tooltipLabels?: string[];
  series?: unknown[];
  variant?: 'line' | 'area' | 'bar' | 'sparkline';
  format?: (value: number) => string;
  height?: number;
  tooltip?: boolean;
  index?: number;
  defaultIndex?: number;
  onIndexChange?: (index: number) => void;
  label?: string;
  emptyText?: string;
  className?: string;
  children?: React.ReactNode;
};

export function TrendChart({
  labels,
  series,
  variant = 'bar',
  format = String,
  height = 112,
  tooltip = true,
  index,
  defaultIndex,
  onIndexChange,
  label = 'Trend',
  emptyText = 'No values yet',
  className,
  children,
}: TrendChartProps) {
  const values = seriesValues(series);
  const [internal, setInternal] = useState(defaultIndex ?? Math.max(0, values.length - 1));
  const active = index ?? internal;
  const max = Math.max(...values, 1);
  const points = useMemo(() => values.map((value, point) => {
    const x = values.length === 1 ? 50 : (point / (values.length - 1)) * 100;
    const y = 100 - (value / max) * 100;
    return `${x},${y}`;
  }).join(' '), [max, values]);

  const setActive = (next: number) => {
    if (index === undefined) setInternal(next);
    onIndexChange?.(next);
  };

  if (!values.length) {
    return <p className={cn('text-sm text-slate-500', className)}>{emptyText}</p>;
  }

  return (
    <figure className={cn('w-full', className)}>
      <figcaption className="mb-2 text-sm font-semibold">{label}</figcaption>
      <div
        className="relative"
        style={{ height }}
        role="group"
        aria-label={`${label}: ${values.map(format).join(', ')}`}
        tabIndex={0}
        onKeyDown={(event) => {
          if (event.key === 'ArrowRight') setActive(Math.min(values.length - 1, active + 1));
          if (event.key === 'ArrowLeft') setActive(Math.max(0, active - 1));
        }}
      >
        {variant === 'bar' || variant === 'sparkline' ? (
          <div className="flex h-full items-end gap-1">
            {values.map((value, point) => (
              <button
                key={point}
                type="button"
                className={cn('flex-1 rounded-t bg-accent/80', point === active && 'bg-accent')}
                style={{ height: `${Math.max(8, (value / max) * 100)}%` }}
                aria-label={`${labels?.[point] ?? `Point ${point + 1}`}: ${format(value)}`}
                onMouseEnter={() => setActive(point)}
                onFocus={() => setActive(point)}
              />
            ))}
          </div>
        ) : (
          <svg viewBox="0 0 100 100" className="h-full w-full" preserveAspectRatio="none" aria-hidden>
            {variant === 'area' ? <polygon points={`0,100 ${points} 100,100`} className="fill-accent/20" /> : null}
            <polyline points={points} fill="none" className="stroke-accent" strokeWidth="2" />
          </svg>
        )}
        {tooltip ? (
          <p className="mt-1 text-xs text-slate-500">
            {labels?.[active] ?? `Point ${active + 1}`} · This period {format(values[active] ?? 0)}
          </p>
        ) : null}
      </div>
      {children}
    </figure>
  );
}

export default TrendChart;
