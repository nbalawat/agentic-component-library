import React from 'react';
import { cn } from '../../lib/cn';
import { FamilyView } from './family-view';

export type AgentMetroMapProps = {
  stations?: unknown[];
  labelSide?: string;
  status?: string;
  lines?: unknown[];
  at?: string;
  color?: unknown;
  onApprove?: ((...args: any[]) => void);
  onSelect?: unknown;
  title?: string;
  className?: string;
  children?: React.ReactNode;
};

export function AgentMetroMap(props: AgentMetroMapProps) {
  return (
    <FamilyView
      name="Agent Metro Map"
      slug="agent-metro-map"
      family="panel"
      summary="A multi-agent run drawn as a metro map \u2013 every agent a line, every step a station, lines meeting at an interchange where work is handed over, a train riding each one"
      props={props as Record<string, unknown>}
      className={props.className}
    >
      {props.children}
    </FamilyView>
  );
}

export default AgentMetroMap;
