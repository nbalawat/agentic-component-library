import React from 'react';
import { cn } from '../../lib/cn';
import { FamilyView } from './family-view';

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

export function KPIChart(props: KPIChartProps) {
  return (
    <FamilyView
      name="KPI Chart"
      slug="kpi-chart"
      family="chart"
      summary="Metric card with a multi-line chart and a tooltip that follows the pointer"
      props={props as Record<string, unknown>}
      className={props.className}
    >
      {props.children}
    </FamilyView>
  );
}

export default KPIChart;
