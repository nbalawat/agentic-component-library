import React from 'react';
import { cn } from '../../lib/cn';
import { FamilyView } from './family-view';

export type AgentGraphProps = {
  nodes?: unknown[];
  kind?: string;
  status?: string;
  short?: string;
  icon?: React.ReactNode;
  detail?: string;
  cost?: number;
  lead?: boolean;
  calls?: unknown[];
  edges?: unknown[];
  now?: number;
  heatWindow?: number;
  onSelect?: unknown;
  height?: number;
  formatCost?: ((...args: any[]) => void);
  title?: string;
  className?: string;
  children?: React.ReactNode;
};

export function AgentGraph(props: AgentGraphProps) {
  return (
    <FamilyView
      name="Agent Graph"
      slug="agent-graph"
      family="panel"
      summary="Agents and the tools they call as a living network \u2013 a pulse along the link for every call and its answer, and agents that turn amber when they need you"
      props={props as Record<string, unknown>}
      className={props.className}
    >
      {props.children}
    </FamilyView>
  );
}

export default AgentGraph;
