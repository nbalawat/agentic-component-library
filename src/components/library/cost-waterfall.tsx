import React from 'react';
import { cn } from '../../lib/cn';
import { FamilyView } from './family-view';

export type CostWaterfallProps = {
  steps?: unknown[];
  kind?: string;
  status?: string;
  cost?: number;
  duration?: number;
  input?: string;
  task?: string;
  mode?: string;
  onModeChange?: ((...args: any[]) => void);
  collapsed?: unknown[];
  onCollapsedChange?: ((...args: any[]) => void);
  openId?: unknown;
  onOpenChange?: unknown;
  maxHeight?: number;
  formatCost?: ((...args: any[]) => void);
  title?: string;
  className?: string;
  children?: React.ReactNode;
};

export function CostWaterfall(props: CostWaterfallProps) {
  return (
    <FamilyView
      name="Cost Waterfall"
      slug="cost-waterfall"
      family="list"
      summary="Where the money and tokens of an agent run go \u2013 every LLM call, tool call and sub-agent as a waterfall step, the most expensive on top, with a switch between cost and tokens"
      props={props as Record<string, unknown>}
      className={props.className}
    >
      {props.children}
    </FamilyView>
  );
}

export default CostWaterfall;
