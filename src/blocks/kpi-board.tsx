import { useEffect, useRef, useState } from 'react';
import { Button } from '../components/library/button';
import { StatCard } from '../components/library/stat-card';
import { TrendChart } from '../components/library/trend-chart';
import { cn } from '../lib/cn';
import { useContainerWidth } from '../lib/container';
import { usePrefersReducedMotion } from '../lib/motion';

export type KpiBoardData = {
  stats: { id: string; label: string; value: string; change?: number; series?: number[]; lowerIsBetter?: boolean }[];
  overview: { labels: string[]; current: number[]; previous: number[]; segments?: Record<string, { current: number[]; previous: number[] }> };
  focus: { label: string; value: string; unit?: string; series?: number[] };
};

export type KpiBoardProps = {
  data: Record<string, KpiBoardData>;
  ranges: { id: string; label: string }[];
  range?: string;
  defaultRange?: string;
  onRangeChange?: (id: string) => void;
  segments?: { id: string; label: string }[];
  segment?: string;
  defaultSegment?: string;
  onSegmentChange?: (id: string) => void;
  compareLabel?: string;
  currentLabel?: string;
  previousLabel?: string;
  formatMoney?: (value: number) => string;
  icon?: string;
  title?: string;
  setup?: { label: string; onClick: () => void };
  action?: { label: string; onClick: () => void };
  className?: string;
};

function Picker({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: string;
  options: { id: string; label: string }[];
  onChange: (id: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(Math.max(0, options.findIndex((item) => item.id === value)));
  const list = useRef<HTMLUListElement>(null);
  useEffect(() => {
    if (open) list.current?.focus();
  }, [open]);
  const current = options.find((item) => item.id === value)?.label ?? value;
  const pick = (id: string) => {
    onChange(id);
    setOpen(false);
  };
  return (
    <div className="relative">
      <button
        type="button"
        role="combobox"
        aria-label={label}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={`${label}-list`}
        className="h-9 rounded-md border px-2 text-sm"
        onClick={() => setOpen((value) => !value)}
        onKeyDown={(event) => {
          if (event.key === 'ArrowDown' || event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            setOpen(true);
          }
          if (event.key === 'Escape') setOpen(false);
        }}
      >
        {current}
      </button>
      {open ? (
        <ul
          ref={list}
          id={`${label}-list`}
          role="listbox"
          tabIndex={0}
          aria-label={label}
          className="absolute right-0 z-10 mt-1 min-w-36 rounded-md border bg-white p-1 shadow"
          onKeyDown={(event) => {
            if (event.key === 'ArrowDown') { event.preventDefault(); setActive((value) => Math.min(options.length - 1, value + 1)); }
            if (event.key === 'ArrowUp') { event.preventDefault(); setActive((value) => Math.max(0, value - 1)); }
            if (event.key === 'Home') { event.preventDefault(); setActive(0); }
            if (event.key === 'End') { event.preventDefault(); setActive(options.length - 1); }
            if (event.key === 'Enter') { event.preventDefault(); pick(options[active].id); }
            if (event.key === 'Escape') { event.preventDefault(); setOpen(false); }
          }}
        >
          {options.map((item, index) => (
            <li key={item.id} role="presentation">
              <button type="button" role="option" aria-selected={item.id === value} className={cn('block w-full rounded px-2 py-1 text-left text-sm', index === active && 'bg-slate-100')} onClick={() => pick(item.id)}>
                {item.label}
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}

function parseValue(value: string) {
  const match = value.match(/-?[\d,.]+/);
  if (!match) return null;
  const numeric = Number(match[0].replace(/,/g, ''));
  if (!Number.isFinite(numeric)) return null;
  return { prefix: value.slice(0, match.index), suffix: value.slice((match.index ?? 0) + match[0].length), numeric, decimals: match[0].includes('.') ? match[0].split('.')[1].length : 0, grouped: match[0].includes(',') };
}

function RollingValue({ value }: { value: string }) {
  const reduced = usePrefersReducedMotion();
  const parsed = parseValue(value);
  const [shown, setShown] = useState(parsed?.numeric ?? 0);

  useEffect(() => {
    if (!parsed) return;
    if (reduced) {
      setShown(parsed.numeric);
      return;
    }
    const from = shown;
    const to = parsed.numeric;
    const start = performance.now();
    let frame = 0;
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / 420);
      const eased = 1 - (1 - t) ** 3;
      setShown(t < 1 ? from + (to - from) * eased : to);
      if (t < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
    // shown is the start of the roll; including it would restart every frame.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value, reduced]);

  if (!parsed) return <>{value}</>;
  const formatted = parsed.grouped
    ? shown.toLocaleString(undefined, { minimumFractionDigits: parsed.decimals, maximumFractionDigits: parsed.decimals })
    : shown.toFixed(parsed.decimals);
  return <>{parsed.prefix}{formatted}{parsed.suffix}</>;
}

export function KpiBoard({
  data,
  ranges,
  range,
  defaultRange,
  onRangeChange,
  segments,
  segment,
  defaultSegment,
  onSegmentChange,
  compareLabel = 'vs. last period',
  currentLabel = 'This period',
  previousLabel = 'Last period',
  formatMoney,
  icon,
  title,
  setup,
  action,
  className,
}: KpiBoardProps) {
  const [innerRange, setInnerRange] = useState(defaultRange ?? ranges[0]?.id ?? '');
  const [innerSegment, setInnerSegment] = useState(defaultSegment ?? segments?.[0]?.id ?? '');
  const currentRange = range ?? innerRange;
  const currentSegment = segment ?? innerSegment;
  const board = data[currentRange] ?? Object.values(data)[0];
  const overview = board?.overview.segments?.[currentSegment] ?? board?.overview;
  const { ref, width } = useContainerWidth<HTMLElement>();
  const statsCols = width === 0 || width >= 820 ? 'grid-cols-3' : width >= 600 ? 'grid-cols-2' : 'grid-cols-1';
  const split = width === 0 || width >= 820;
  const reduced = usePrefersReducedMotion();

  return (
    <section ref={ref} aria-label={title ?? 'KPI board'} className={cn('space-y-3 dark:text-slate-100', className)}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        {title ? <h2 className="text-lg font-semibold">{title}</h2> : <span />}
        <Picker
          label="Date range"
          value={currentRange}
          options={ranges}
          onChange={(id) => {
            if (range === undefined) setInnerRange(id);
            onRangeChange?.(id);
          }}
        />
      </div>
      <div data-stats={statsCols} className={cn('grid gap-3', statsCols)}>
        {(board?.stats ?? []).slice(0, 3).map((stat, statIndex) => (
          <div key={stat.id} className={cn(!reduced && 'card-rise')} style={!reduced ? { animationDelay: `${statIndex * 70}ms` } : undefined} data-rise={reduced ? 'settled' : 'in'}>
          <StatCard
            label={stat.label}
            value={<RollingValue value={formatMoney && /[\d]/.test(stat.value) && !stat.value.includes('$') ? formatMoney(Number(stat.value.replace(/[^\d.-]/g, ''))) : stat.value} />}
            change={stat.change}
            changeLabel={compareLabel}
            lowerIsBetter={stat.lowerIsBetter}
            chart={stat.series?.length ? <TrendChart label={`${stat.label} trend`} series={stat.series} variant="sparkline" height={48} /> : null}
          />
          </div>
        ))}
      </div>
      <div className={cn('grid gap-3', split && 'grid-cols-[2fr_1fr]')}>
        <div className="rounded-xl border bg-white p-3 dark:border-slate-700 dark:bg-slate-900">
          {segments?.length ? (
            <Picker
              label="Overview segment"
              value={currentSegment}
              options={segments}
              onChange={(id) => {
                if (segment === undefined) setInnerSegment(id);
                onSegmentChange?.(id);
              }}
            />
          ) : null}
          <TrendChart
            label="Overview"
            labels={board?.overview.labels}
            series={[{ name: currentLabel, values: overview?.current ?? [] }, { name: previousLabel, values: overview?.previous ?? [] }]}
          />
        </div>
        <div className="rounded-xl border bg-white p-3 dark:border-slate-700 dark:bg-slate-900">
          <div className="flex items-center justify-between">
            <h3 className="font-medium">{icon ? <span aria-hidden className="mr-1">{icon}</span> : null}{board?.focus.label}</h3>
            {setup ? <Button size="sm" variant="secondary" onClick={setup.onClick}>{setup.label}</Button> : null}
          </div>
          <p className="mt-2 text-2xl font-semibold"><RollingValue value={board?.focus.value ?? ''} /></p>
          <TrendChart label={board?.focus.label ?? 'Focus'} labels={board?.overview.labels} series={[{ name: board?.focus.label ?? 'Focus', values: board?.focus.series ?? [] }]} height={120} />
          {action ? <Button className="mt-2" onClick={action.onClick}>{action.label}</Button> : null}
        </div>
      </div>
    </section>
  );
}
