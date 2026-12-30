import { useMemo, useState } from 'react';
import { cn } from '../../lib/cn';
import { usePrefersReducedMotion } from '../../lib/motion';

export type TrendSeries = { label: string; values: Array<number | null>; color?: string; previous?: boolean };

export type TrendChartProps = {
  labels?: string[];
  tooltipLabels?: string[];
  series?: TrendSeries[] | unknown[];
  variant?: 'line' | 'area' | 'bar' | 'sparkline';
  format?: (value: number) => string;
  axisFormat?: (value: number) => string;
  height?: number;
  axis?: boolean | 'x';
  tooltip?: boolean;
  zero?: boolean;
  index?: number | null;
  defaultIndex?: number;
  onIndexChange?: (index: number | null) => void;
  label?: string;
  emptyText?: string;
  fill?: { opacity?: number; fade?: number };
  className?: string;
};

function compact(value: number) {
  if (Math.abs(value) >= 1000) return `${(value / 1000).toFixed(1).replace(/\.0$/, '')}k`;
  return String(value);
}

function asSeries(series?: TrendChartProps['series']): TrendSeries[] {
  if (!series?.length) return [{ label: 'This period', values: [435, 390, 410, 460, 440, 480, 500] }];
  if (typeof series[0] === 'object' && series[0] && 'values' in (series[0] as TrendSeries)) return series as TrendSeries[];
  return [{ label: 'This period', values: series.map((item) => Number((item as { value?: number }).value ?? item) || 0) }];
}

export function TrendChart({
  labels = ['Mar 3', 'Mar 4', 'Mar 5', 'Mar 6', 'Mar 7', 'Mar 8', 'Mar 9'],
  tooltipLabels,
  series,
  variant = 'line',
  format = compact,
  axisFormat,
  height,
  axis = true,
  tooltip = true,
  zero = true,
  index,
  defaultIndex,
  onIndexChange,
  label = 'Chart',
  emptyText = 'No data yet',
  fill,
  className,
}: TrendChartProps) {
  const reduced = usePrefersReducedMotion();
  const rows = asSeries(series);
  const values = rows[0]?.values ?? [];
  const plotHeight = height ?? (variant === 'sparkline' ? 40 : 152);
  const [internal, setInternal] = useState<number | null>(defaultIndex ?? null);
  const [tip, setTip] = useState(true);
  const active = index === undefined ? internal : index;
  const numbers = rows.flatMap((row) => row.values.filter((value): value is number => value != null));
  const max = Math.max(...numbers, 1);
  const min = zero || variant === 'bar' ? 0 : Math.min(...numbers, 0);
  const span = Math.max(max - min, 1);
  const empty = !numbers.length || numbers.every((value) => value === 0);

  const setActive = (next: number | null) => {
    if (index === undefined) setInternal(next);
    onIndexChange?.(next);
    if (next != null) setTip(true);
  };

  const pointX = (point: number) => (values.length <= 1 ? 50 : (point / (values.length - 1)) * 100);
  const pointY = (value: number) => 100 - ((value - min) / span) * 100;

  const paths = useMemo(() => rows.map((row) => row.values.map((value, point) => (value == null ? null : `${pointX(point)},${pointY(value)}`)).filter(Boolean).join(' ')), [rows, min, span, values.length]);

  if (empty) return <p className={cn('text-sm text-slate-500', className)}>{emptyText}</p>;

  const shown = active ?? values.length - 1;
  const header = (tooltipLabels ?? labels)[shown] ?? `Point ${shown + 1}`;

  return (
    <figure className={cn('w-full', className)}>
      {variant === 'sparkline' ? null : <figcaption className="mb-2 text-sm font-semibold">{label}</figcaption>}
      <div
        className="relative outline-none focus-visible:ring-2 focus-visible:ring-accent"
        style={{ height: plotHeight }}
        role="img"
        aria-label={label}
        tabIndex={0}
        onKeyDown={(event) => {
          if (event.key === 'ArrowRight') { event.preventDefault(); setActive(Math.min(values.length - 1, (active ?? -1) + 1)); }
          if (event.key === 'ArrowLeft') { event.preventDefault(); setActive(Math.max(0, (active ?? values.length) - 1)); }
          if (event.key === 'Home') { event.preventDefault(); setActive(0); }
          if (event.key === 'End') { event.preventDefault(); setActive(values.length - 1); }
          if (event.key === 'Escape') { event.preventDefault(); setTip(false); onIndexChange?.(null); }
        }}
        onMouseLeave={() => { if (index === undefined) setInternal(null); onIndexChange?.(null); }}
      >
        {variant === 'bar' || variant === 'sparkline' ? (
          <div className="flex h-full items-end gap-1">
            {values.map((value, point) => (
              <button
                key={point}
                type="button"
                tabIndex={-1}
                className={cn('flex-1 rounded-t', rows[0]?.previous ? 'bg-slate-300' : 'bg-accent/80', point === shown && 'bg-accent', !reduced && 'transition-[height]')}
                style={{ height: `${Math.max(8, (((value ?? 0) - min) / span) * 100)}%` }}
                aria-label={`${labels[point] ?? `Point ${point + 1}`}: ${format(value ?? 0)}`}
                onMouseEnter={() => setActive(point)}
                onFocus={() => setActive(point)}
              />
            ))}
          </div>
        ) : (
          <svg viewBox="0 0 100 100" className="h-full w-full" preserveAspectRatio="none" aria-hidden>
            {rows.map((row, rowIndex) => (
              <g key={row.label}>
                {variant === 'area' ? <polygon points={`0,100 ${paths[rowIndex]} 100,100`} fill={row.color ?? '#2563eb'} opacity={fill?.opacity ?? 0.2} /> : null}
                <polyline
                  points={paths[rowIndex]}
                  fill="none"
                  stroke={row.color ?? (row.previous ? '#94a3b8' : '#2563eb')}
                  strokeWidth="2"
                  strokeDasharray={row.previous ? '4 3' : undefined}
                  className={!reduced ? 'origin-left' : undefined}
                />
              </g>
            ))}
            {active != null ? <line x1={pointX(shown)} x2={pointX(shown)} y1="0" y2="100" stroke="#94a3b8" strokeWidth="0.6" /> : null}
          </svg>
        )}
        {tooltip && tip && active != null && variant !== 'sparkline' ? (
          <p className="absolute right-0 top-0 rounded-md border bg-white px-2 py-1 text-xs shadow-sm" role="status" aria-live="polite">
            {header}
            {rows.map((row) => ` · ${row.label} ${format(row.values[shown] ?? 0)}`).join('')}
          </p>
        ) : null}
      </div>
      {axis && variant !== 'sparkline' ? (
        <div className="mt-1 flex justify-between text-[10px] text-slate-500">
          <span>{labels[0]}</span>
          <span className="hidden min-[320px]:inline">{labels[Math.floor(labels.length / 2)]}</span>
          <span>{labels[labels.length - 1]}</span>
          {axis === true ? <span className="sr-only">{(axisFormat ?? format)(max)}</span> : null}
        </div>
      ) : variant === 'sparkline' && active != null ? (
        <p className="text-xs text-slate-500">{format(values[shown] ?? 0)}</p>
      ) : null}
    </figure>
  );
}

export default TrendChart;
