import React from 'react';
import { cn } from '../../lib/cn';
import { FamilyView } from './family-view';

export type AgentFleetProps = {
  agents?: unknown[];
  steps?: unknown[];
  status?: string;
  cost?: number;
  open?: unknown;
  onOpenChange?: unknown;
  ask?: string;
  onResolve?: unknown;
  onSelect?: ((...args: any[]) => void);
  now?: number;
  formatCost?: ((...args: any[]) => void);
  title?: string;
  className?: string;
  children?: React.ReactNode;
};

export function AgentFleet(props: AgentFleetProps) {
  return (
    <FamilyView
      name="Agent Fleet"
      slug="agent-fleet"
      family="list"
      summary="Several agents side by side \u2013 each card sums up its sub-agents, and a click opens its tree to the right while the last one folds back into its card"
      props={props as Record<string, unknown>}
      className={props.className}
    >
      {props.children}
    </FamilyView>
  );
}

export default AgentFleet;
