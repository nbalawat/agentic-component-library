import React, { useMemo, useState } from 'react';
import { cn } from '../../lib/cn';
import { usePrefersReducedMotion } from '../../lib/motion';
import { num, seriesFrom, text } from './chart-data';

export type TrendChartProps = {
  labels?: unknown[];
  tooltipLabels?: unknown[];
  series?: unknown[];
  variant?: string;
  format?: ((...args: any[]) => void);
  axisFormat?: ((...args: any[]) => void);
  height?: number;
  axis?: unknown;
  tooltip?: boolean;
  zero?: boolean;
  index?: unknown;
  onIndexChange?: unknown;
  defaultIndex?: number;
  label?: string;
  emptyText?: string;
  fill?: unknown;
  className?: string;
  keyboard?: boolean;
  children?: React.ReactNode;
};

function shown(value: number, format?: (...args: any[]) => void) {
  if (typeof format === 'function') {
    try {
      const next = format(value as never);
      if (next !== undefined && next !== null) return String(next);
    } catch {
      /* keep the raw number */
    }
  }
  return value.toLocaleString();
}

export function TrendChart({
  labels,
  tooltipLabels,
  series,
  variant = 'area',
  format,
  axisFormat,
  height = 160,
  defaultIndex,
  index: controlled,
  label = 'Trend',
  emptyText = 'No data yet',
  className,
  children,
  onIndexChange,
  tooltip = true,
  keyboard = true,
}: TrendChartProps) {
  const parsed = useMemo(() => {
    const base = seriesFrom(series);
    if (!Array.isArray(series)) return base.map((item) => ({ ...item, previous: false }));
    return base.map((item, index) => {
      const record = series[index] && typeof series[index] === 'object' ? (series[index] as Record<string, unknown>) : {};
      return { ...item, previous: Boolean(record.previous) };
    });
  }, [series]);
  const count = Math.max(0, ...parsed.map((item) => item.values.length));
  const [inner, setInner] = useState<number | null>(defaultIndex ?? (count ? count - 1 : null));
  const index = typeof controlled === 'number' ? controlled : inner ?? 0;
  const open = inner !== null || typeof controlled === 'number';
  const width = 320;
  const plot = height - 8;
  const all = parsed.flatMap((item) => item.values);
  const max = Math.max(1, ...all);
  const colors = ['#2563eb', '#94a3b8', '#0f766e'];
  const names = (labels ?? []).map((item) => String(item));
  const tips = (tooltipLabels ?? names).map((item) => String(item));
  const spark = variant === 'sparkline';
  const bars = variant === 'bar' || variant === 'bars';
  const reduced = usePrefersReducedMotion();

  const move = (next: number | null) => {
    const clamped = next === null ? null : Math.min(count - 1, Math.max(0, next));
    setInner(clamped);
    if (typeof onIndexChange === 'function') onIndexChange(clamped);
  };

  if (!count) {
    return (
      <figure className={cn('rounded-xl border bg-white p-3', className)}>
        <figcaption className="text-sm font-medium">{label}</figcaption>
        <p className="mt-6 text-sm text-slate-500">{emptyText}</p>
        {children}
      </figure>
    );
  }

  const pointText = `${tips[index] ?? names[index] ?? `Point ${index + 1}`}: ${parsed.map((item) => `${item.name} ${shown(item.values[index] ?? 0, format)}`).join(', ')}`;

  return (
    <figure data-motion={reduced ? 'still' : 'draw'} className={cn('space-y-2', className)}>
      <figcaption className={cn('text-sm font-medium', spark && 'sr-only')}>{label}</figcaption>
      <div
        role={keyboard ? 'group' : undefined}
        tabIndex={keyboard ? 0 : undefined}
        aria-label={keyboard ? `${label}. ${pointText}` : undefined}
        className="rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
        onKeyDown={(event) => {
          if (event.key === 'ArrowRight' || event.key === 'ArrowLeft' || event.key === 'Home' || event.key === 'End') {
            event.preventDefault();
            move(event.key === 'Home' ? 0 : event.key === 'End' ? count - 1 : event.key === 'ArrowRight' ? index + 1 : index - 1);
          }
          if (event.key === 'Escape') {
            event.preventDefault();
            move(null);
          }
        }}
        onPointerMove={(event) => {
          const box = event.currentTarget.getBoundingClientRect();
          const ratio = (event.clientX - box.left) / Math.max(1, box.width);
          move(Math.round(ratio * (count - 1)));
        }}
        onPointerLeave={() => move(defaultIndex ?? count - 1)}
      >
        <svg viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="none" className="w-full" style={{ height: spark ? 40 : height }} role="img" aria-hidden>
          {parsed.map((item, seriesIndex) => {
            if (bars) {
              const barW = width / count - 4;
              return item.values.map((value, point) => (
                <rect
                  key={`${item.name}-${point}`}
                  x={point * (width / count) + seriesIndex * 3}
                  y={height - (value / max) * plot}
                  width={Math.max(4, barW / parsed.length)}
                  height={(value / max) * plot}
                  fill={colors[seriesIndex % colors.length]}
                  opacity={item.previous ? 0.35 : point === index ? 1 : 0.7}
                  rx="2"
                />
              ));
            }
            const points = item.values.map((value, point) => {
              const x = count === 1 ? width / 2 : (point / (count - 1)) * width;
              const y = height - (value / max) * plot;
              return `${x},${y}`;
            });
            return (
              <g key={item.name}>
                {seriesIndex === 0 && variant !== 'line' && !item.previous ? <polygon points={`0,${height} ${points.join(' ')} ${width},${height}`} fill={colors[0]} opacity="0.12" /> : null}
                <polyline
                  points={points.join(' ')}
                  fill="none"
                  stroke={colors[seriesIndex % colors.length]}
                  strokeWidth="2.5"
                  pathLength={1}
                  strokeDasharray={item.previous ? '4 4' : reduced ? undefined : 1}
                  strokeDashoffset={item.previous || reduced ? undefined : 0}
                  className={!item.previous && !reduced ? 'line-draw' : undefined}
                  data-draw={reduced || item.previous ? 'settled' : 'in'}
                  opacity={item.previous ? 0.55 : 1}
                />
              </g>
            );
          })}
          {spark || !open ? null : <line x1={count === 1 ? width / 2 : (index / (count - 1)) * width} x2={count === 1 ? width / 2 : (index / (count - 1)) * width} y1="0" y2={height} stroke="#0f172a" strokeDasharray="3 3" opacity="0.35" />}
        </svg>
      </div>
      {spark || !tooltip || !open ? null : (
        <p className="text-xs text-slate-500" aria-live="polite">
          {pointText}
        </p>
      )}
      {!spark && names.length ? (
        <div className="flex justify-between gap-1 overflow-hidden text-[10px] text-slate-500">
          {names.filter((_, point) => names.length <= 8 || point === 0 || point === names.length - 1 || point % Math.ceil(names.length / 6) === 0).map((item) => <span key={item}>{item}</span>)}
        </div>
      ) : null}
      {!spark && parsed.length > 1 ? (
        <ul className="flex flex-wrap gap-3 text-xs text-slate-500">
          {parsed.map((item, seriesIndex) => (
            <li key={item.name} className="flex items-center gap-1">
              <span className="h-2 w-2 rounded-full" style={{ background: colors[seriesIndex % colors.length] }} />
              {text(item.name)}
              {item.previous ? ' previous' : ''}
            </li>
          ))}
        </ul>
      ) : null}
      {axisFormat ? <span className="sr-only">Axis uses {shown(max, axisFormat)}</span> : null}
      {children}
    </figure>
  );
}

export default TrendChart;
