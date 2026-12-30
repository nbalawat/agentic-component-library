import React from 'react';
import { cn } from '../../lib/cn';
import { FamilyView } from './family-view';

export type CompactBreakdownProps = {
  items?: unknown[];
  title?: string;
  periods?: unknown[];
  period?: string;
  defaultPeriod?: string;
  onPeriodChange?: ((...args: any[]) => void);
  delta?: number;
  format?: ((...args: any[]) => void);
  totalLabel?: string;
  footer?: unknown;
  className?: string;
  children?: React.ReactNode;
};

export function CompactBreakdown(props: CompactBreakdownProps) {
  return (
    <FamilyView
      name="Compact Breakdown"
      slug="compact-breakdown"
      family="list"
      summary="A total split into its parts in one small card \u2013 numbers roll, the bar glides and the ranked rows trade places when the period changes"
      props={props as Record<string, unknown>}
      className={props.className}
    >
      {props.children}
    </FamilyView>
  );
}

export default CompactBreakdown;
