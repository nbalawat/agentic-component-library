import React from 'react';
import { cn } from '../../lib/cn';
import { FamilyView } from './family-view';

export type UsageMeterProps = {
  total?: number;
  used?: unknown[];
  limits?: unknown;
  periods?: unknown[];
  period?: string;
  defaultPeriod?: string;
  onPeriodChange?: ((...args: any[]) => void);
  resetAt?: unknown;
  daily?: unknown;
  onUpgrade?: unknown;
  title?: string;
  plan?: string;
  unit?: string;
  warnAt?: number;
  upgradeLabel?: string;
  topUpLabel?: string;
  className?: string;
  children?: React.ReactNode;
};

export function UsageMeter(props: UsageMeterProps) {
  return (
    <FamilyView
      name="Usage Meter"
      slug="usage-meter"
      family="chart"
      summary="Plan usage and AI credits \u2013 a stacked credits meter by category, daily sparkline, limits and a button that speaks up near the limit"
      props={props as Record<string, unknown>}
      className={props.className}
    >
      {props.children}
    </FamilyView>
  );
}

export default UsageMeter;
