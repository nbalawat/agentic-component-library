import React from 'react';
import { cn } from '../../lib/cn';
import { FamilyView } from './family-view';

export type AgentTimingProps = {
  participants?: unknown[];
  segments?: unknown[];
  handoffs?: unknown[];
  now?: number;
  duration?: number;
  title?: string;
  className?: string;
  children?: React.ReactNode;
};

export function AgentTiming(props: AgentTimingProps) {
  return (
    <FamilyView
      name="Agent Timing"
      slug="agent-timing"
      family="panel"
      summary="An agent run as a timing diagram \u2013 a signal line per agent that steps up when it thinks or calls a tool, with hand-offs drawn straight between rows"
      props={props as Record<string, unknown>}
      className={props.className}
    >
      {props.children}
    </FamilyView>
  );
}

export default AgentTiming;
