import React from 'react';
import { cn } from '../../lib/cn';
import { FamilyView } from './family-view';

export type AgentRecapProps = {
  events?: unknown[];
  kind?: string;
  since?: unknown;
  onAction?: unknown;
  onUndo?: ((...args: any[]) => void);
  limit?: number;
  replay?: number;
  title?: string;
  locale?: string;
  className?: string;
  children?: React.ReactNode;
};

export function AgentRecap(props: AgentRecapProps) {
  return (
    <FamilyView
      name="Agent Recap"
      slug="agent-recap"
      family="list"
      summary="What the agents did while you were away \u2013 the night as a small chart with a peak per event, then a board of what needs you, what failed and what's done, acted on right on the card"
      props={props as Record<string, unknown>}
      className={props.className}
    >
      {props.children}
    </FamilyView>
  );
}

export default AgentRecap;
