import React from 'react';
import { cn } from '../../lib/cn';
import { FamilyView } from './family-view';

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
  children?: React.ReactNode;
};

export function TrendChart(props: TrendChartProps) {
  return (
    <FamilyView
      name="Trend Chart"
      slug="trend-chart"
      family="chart"
      summary="The chart on its own for any card or layout \u2013 line, area, bars or a sparkline from the same data, with a tooltip and this period against the last"
      props={props as Record<string, unknown>}
      className={props.className}
    >
      {props.children}
    </FamilyView>
  );
}

export default TrendChart;
