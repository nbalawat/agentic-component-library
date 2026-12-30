import React from 'react';
import { cn } from '../../lib/cn';
import { FamilyView } from './family-view';

export type LatencyRangeProps = {
  points?: unknown[];
  target?: number;
  title?: string;
  icon?: React.ReactNode;
  actionLabel?: ((...args: any[]) => void);
  formatMs?: ((...args: any[]) => void);
  className?: string;
  children?: React.ReactNode;
};

export function LatencyRange(props: LatencyRangeProps) {
  return (
    <FamilyView
      name="Latency Range"
      slug="latency-range"
      family="panel"
      summary="How fast an agent answers, hour by hour, like a blood-pressure chart \u2013 every hour as a bar from p50 to p95, pink above the target, the latest large and in blue"
      props={props as Record<string, unknown>}
      className={props.className}
    >
      {props.children}
    </FamilyView>
  );
}

export default LatencyRange;
