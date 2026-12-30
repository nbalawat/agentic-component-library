import React from 'react';
import { cn } from '../../lib/cn';
import { FamilyView } from './family-view';

export type AgentTimeSplitProps = {
  slices?: unknown[];
  live?: boolean;
  ticks?: number;
  title?: string;
  icon?: React.ReactNode;
  actionLabel?: ((...args: any[]) => void);
  formatDuration?: ((...args: any[]) => void);
  className?: string;
  children?: React.ReactNode;
};

export function AgentTimeSplit(props: AgentTimeSplitProps) {
  return (
    <FamilyView
      name="Agent Time Split"
      slug="agent-time-split"
      family="panel"
      summary="Where an agent's time went \u2013 working, tool calls, waiting on you and idle \u2013 as a strip of thin ticks under the total, with every part's time and share below"
      props={props as Record<string, unknown>}
      className={props.className}
    >
      {props.children}
    </FamilyView>
  );
}

export default AgentTimeSplit;
