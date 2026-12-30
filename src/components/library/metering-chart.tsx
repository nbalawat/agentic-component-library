import React from 'react';
import { cn } from '../../lib/cn';
import { FamilyView } from './family-view';

export type MeteringChartProps = {
  title?: string;
  data?: unknown[];
  totals?: unknown[];
  period?: string;
  live?: boolean;
  badge?: string;
  format?: ((...args: any[]) => void);
  axisFormat?: ((...args: any[]) => void);
  colors?: unknown[];
  accent?: string;
  height?: number;
  emptyText?: string;
  breakdownLimit?: number;
  otherLabel?: string;
  className?: string;
  children?: React.ReactNode;
};

export function MeteringChart(props: MeteringChartProps) {
  return (
    <FamilyView
      name="Metering Chart"
      slug="metering-chart"
      family="chart"
      summary="Usage per day as soft gradient bars drifting from blue to lilac, with a live bar for today that keeps growing, a Real-time badge and rolling totals"
      props={props as Record<string, unknown>}
      className={props.className}
    >
      {props.children}
    </FamilyView>
  );
}

export default MeteringChart;
