import React from 'react';
import { cn } from '../../lib/cn';
import { StatCard } from './stat-card';
import { TrendChart } from './trend-chart';

export type KPIChartProps = {
  title?: string;
  value?: string;
  delta?: number;
  labels?: unknown[];
  tooltipLabels?: unknown[];
  series?: unknown[];
  format?: ((...args: any[]) => void);
  footer?: string;
  defaultIndex?: number;
  emptyText?: string;
  className?: string;
  children?: React.ReactNode;
};

export function KPIChart({ title = 'KPI', value, delta, labels, series, format, footer, defaultIndex, emptyText, className, children }: KPIChartProps) {
  return (
    <StatCard
      label={title}
      value={value}
      format={format}
      change={delta}
      footer={footer}
      className={cn(className)}
      chart={<TrendChart label={title} labels={labels} series={series} defaultIndex={defaultIndex} emptyText={emptyText} height={96} />}
    >
      {children}
    </StatCard>
  );
}

export default KPIChart;
