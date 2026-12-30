import React from 'react';
import { cn } from '../../lib/cn';
import { FamilyView } from './family-view';

export type BreakdownChartProps = {
  records?: unknown[];
  dimensions?: unknown[];
  measures?: unknown[];
  title?: string;
  defaultMeasure?: string;
  defaultSlice?: string;
  defaultSegment?: string;
  className?: string;
  children?: React.ReactNode;
};

export function BreakdownChart(props: BreakdownChartProps) {
  return (
    <FamilyView
      name="Breakdown Chart"
      slug="breakdown-chart"
      family="chart"
      summary="Stacked bar chart with measure, slice and segment pickers, a hover breakdown and a linked table"
      props={props as Record<string, unknown>}
      className={props.className}
    >
      {props.children}
    </FamilyView>
  );
}

export default BreakdownChart;
