import { useMemo, useState } from 'react';
import { Button } from '../components/library/button';
import { CompactBreakdown } from '../components/library/compact-breakdown';
import { StatCard } from '../components/library/stat-card';
import { TrendChart } from '../components/library/trend-chart';
import { cn } from '../lib/cn';
import { useContainerWidth } from '../lib/container';
import { usePrefersReducedMotion } from '../lib/motion';

export type MetricsDay = { date: Date; revenue: number; orders: number; refunded: number };

export type MetricsDashboardProps = {
  title?: string;
  site?: string;
  range?: '7d' | '30d' | '90d';
  defaultRange?: '7d' | '30d' | '90d';
  metric?: 'revenue' | 'orders' | 'aov' | 'refunds';
  defaultMetric?: 'revenue' | 'orders' | 'aov' | 'refunds';
  onRangeChange?: (range: '7d' | '30d' | '90d') => void;
  onMetricChange?: (metric: 'revenue' | 'orders' | 'aov' | 'refunds') => void;
  onExport?: (range: string, metric: string) => void;
  data: MetricsDay[];
  products: { name: string; share: number }[];
  channels: { name: string; share: number }[];
  currency?: string;
  className?: string;
};

const RANGE_DAYS = { '7d': 7, '30d': 30, '90d': 90 } as const;

export function MetricsDashboard({
  title = 'Sales',
  site = 'Northwind Store',
  range: rangeProp,
  defaultRange = '30d',
  metric: metricProp,
  defaultMetric = 'revenue',
  onRangeChange,
  onMetricChange,
  onExport,
  data,
  products,
  channels,
  currency = 'USD',
  className,
}: MetricsDashboardProps) {
  const [innerRange, setInnerRange] = useState(defaultRange);
  const [innerMetric, setInnerMetric] = useState(defaultMetric);
  const range = rangeProp ?? innerRange;
  const metric = metricProp ?? innerMetric;
  const setRange = (next: '7d' | '30d' | '90d') => {
    if (rangeProp === undefined) setInnerRange(next);
    onRangeChange?.(next);
  };
  const setMetric = (next: 'revenue' | 'orders' | 'aov' | 'refunds') => {
    if (metricProp === undefined) setInnerMetric(next);
    onMetricChange?.(next);
  };
  const [bars, setBars] = useState(false);
  const [compare, setCompare] = useState(true);
  const [exported, setExported] = useState(false);
  const days = RANGE_DAYS[range];
  const slice = data.slice(-days);
  const previous = data.slice(-days * 2, -days);
  const money = (value: number) => new Intl.NumberFormat(undefined, { style: 'currency', currency }).format(value);
  const totals = useMemo(() => {
    const sum = (rows: MetricsDay[]) => {
      const revenue = rows.reduce((acc, day) => acc + (day.revenue || 0), 0);
      const orders = rows.reduce((acc, day) => acc + (day.orders || 0), 0);
      const refunds = rows.reduce((acc, day) => acc + (day.refunded || 0), 0);
      return { revenue, orders, aov: orders ? revenue / orders : 0, refunds };
    };
    return { current: sum(slice), previous: previous.length ? sum(previous) : null };
  }, [slice, previous]);
  const seriesOf = (rows: MetricsDay[]) => rows.map((day) => (metric === 'orders' ? day.orders : metric === 'refunds' ? day.refunded : metric === 'aov' ? (day.orders ? day.revenue / day.orders : 0) : day.revenue));
  const changeOf = (key: 'revenue' | 'orders' | 'aov' | 'refunds') => {
    if (!totals.previous || !totals.previous[key]) return undefined;
    return (totals.current[key] - totals.previous[key]) / totals.previous[key];
  };
  const reduced = usePrefersReducedMotion();
  const { ref, width } = useContainerWidth<HTMLElement>();
  const phone = width > 0 && width < 460;

  return (
    <section ref={ref} aria-label={title} className={cn('@container space-y-3 rounded-xl border bg-white p-4 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100', className)}>
      <div className={cn('flex items-center justify-between gap-2', phone ? 'flex-col items-stretch' : 'flex-wrap')}>
        <div>
          <h2 className="text-lg font-semibold">{title}</h2>
          <p className="text-sm text-slate-500">{site}</p>
        </div>
        <div className={cn('flex gap-1', phone && 'w-full')} data-period={phone ? 'fill' : 'auto'}>
          {(['7d', '30d', '90d'] as const).map((id) => (
            <Button key={id} size="sm" className={phone ? 'flex-1' : undefined} variant={range === id ? 'primary' : 'secondary'} aria-pressed={range === id} onClick={() => setRange(id)}>
              {id === '7d' ? 'Week' : id === '30d' ? 'Month' : 'Quarter'}
            </Button>
          ))}
          <Button size="sm" variant="secondary" onClick={() => { onExport?.(range, metric); setExported(true); }}>{exported ? 'Exported' : 'Export'}</Button>
        </div>
      </div>
      <div
        role="tablist"
        aria-label="Metrics"
        className="grid gap-2 @min-[640px]:grid-cols-2 @min-[900px]:grid-cols-4"
        onKeyDown={(event) => {
          const ids = ['revenue', 'orders', 'aov', 'refunds'] as const;
          const index = ids.indexOf(metric);
          if (event.key === 'ArrowRight' || event.key === 'ArrowLeft' || event.key === 'ArrowDown' || event.key === 'ArrowUp' || event.key === 'Home' || event.key === 'End') {
            event.preventDefault();
            const forward = event.key === 'ArrowRight' || event.key === 'ArrowDown';
            const next = event.key === 'Home' ? 0 : event.key === 'End' ? ids.length - 1 : forward ? (index + 1) % ids.length : (index - 1 + ids.length) % ids.length;
            setMetric(ids[next]);
          }
        }}
      >
        {([
          ['revenue', 'Revenue', money(totals.current.revenue), false],
          ['orders', 'Orders', String(totals.current.orders), false],
          ['aov', 'Average order', money(totals.current.aov), false],
          ['refunds', 'Refunds', money(totals.current.refunds), true],
        ] as const).map(([id, label, value, lower]) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={metric === id}
            tabIndex={metric === id ? 0 : -1}
            className={cn('rounded-xl text-left', metric !== id && 'opacity-60')}
            onClick={() => setMetric(id)}
          >
            <StatCard label={label} value={value} change={changeOf(id)} changeLabel="vs previous" lowerIsBetter={lower} selected={metric === id} />
          </button>
        ))}
      </div>
      <div className="flex flex-wrap gap-2">
        <Button size="sm" variant={!bars ? 'primary' : 'secondary'} aria-pressed={!bars} onClick={() => setBars(false)}>Area</Button>
        <Button size="sm" variant={bars ? 'primary' : 'secondary'} aria-pressed={bars} onClick={() => setBars(true)}>Bars</Button>
        <Button size="sm" variant={compare ? 'primary' : 'secondary'} aria-pressed={compare} onClick={() => setCompare((value) => !value)}>Compare</Button>
      </div>
      <TrendChart
        label={`${metric === 'orders' ? 'Orders' : metric === 'aov' ? 'Average order' : metric === 'refunds' ? 'Refunds' : 'Revenue'} · ${range === '7d' ? 'Week' : range === '90d' ? 'Quarter' : 'Month'}`}
        labels={slice.map((day) => day.date.toISOString().slice(5, 10))}
        series={compare && previous.length ? [{ name: 'This period', values: seriesOf(slice) }, { name: 'Last period', values: seriesOf(previous) }] : [{ name: metric, values: seriesOf(slice) }]}
        variant={bars ? 'bars' : 'area'}
        height={phone ? 168 : 160}
      />
      <div className="grid gap-3 @min-[640px]:grid-cols-2">
        <CompactBreakdown title="Top products" totalLabel="of revenue" format={(value: number) => `${Math.round(value * 100)}%`} items={products.map((item) => ({ name: item.name, value: item.share }))} />
        <CompactBreakdown title="Channels" totalLabel="of revenue" format={(value: number) => `${Math.round(value * 100)}%`} items={channels.map((item) => ({ name: item.name, value: item.share }))} />
      </div>
    </section>
  );
}
