import React from 'react';
import { cn } from '../../lib/cn';
import { FamilyView } from './family-view';

export type RateLimitPlannerProps = {
  runs?: unknown[];
  defaultRuns?: unknown[];
  onRunsChange?: ((...args: any[]) => void);
  limit?: number;
  buffer?: number;
  startHour?: number;
  checkpoint?: unknown;
  now?: number;
  actual?: unknown[];
  today?: string;
  selected?: string;
  onSelectedChange?: ((...args: any[]) => void);
  title?: string;
  className?: string;
  PlannedRunrise?: number;
  PlannedRunhalfLife?: number;
  PlannedRundays?: string;
  PlannedRuncolor?: string;
  children?: React.ReactNode;
};

export function RateLimitPlanner(props: RateLimitPlannerProps) {
  return (
    <FamilyView
      name="Rate Limit Planner"
      slug="rate-limit-planner"
      family="panel"
      summary="Plan when your agents run so they stay under the API's rate limit \u2013 the day's load as a line chart, one row per run to drag; Spread out lowers the peak, overflow hatched red"
      props={props as Record<string, unknown>}
      className={props.className}
    >
      {props.children}
    </FamilyView>
  );
}

export default RateLimitPlanner;
