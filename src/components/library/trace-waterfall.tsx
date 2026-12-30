import React from 'react';
import { cn } from '../../lib/cn';
import { FamilyView } from './family-view';

export type TraceWaterfallProps = {
  root?: unknown;
  kind?: string;
  status?: string;
  start?: number;
  detail?: string;
  icon?: React.ReactNode;
  cost?: number;
  input?: string;
  now?: number;
  startedAt?: number;
  collapsed?: unknown[];
  onCollapsedChange?: ((...args: any[]) => void);
  openId?: unknown;
  onOpenChange?: unknown;
  markSlowest?: boolean;
  minRange?: number;
  formatCost?: ((...args: any[]) => void);
  title?: string;
  className?: string;
  children?: React.ReactNode;
};

export function TraceWaterfall(props: TraceWaterfallProps) {
  return (
    <FamilyView
      name="Trace Waterfall"
      slug="trace-waterfall"
      family="tree"
      summary="Where the time and money of an agent run go \u2013 every LLM call, tool call and sub-agent as a bar on a live timeline, with cost per step and the slowest call marked"
      props={props as Record<string, unknown>}
      className={props.className}
    >
      {props.children}
    </FamilyView>
  );
}

export default TraceWaterfall;
