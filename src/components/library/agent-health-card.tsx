import React from 'react';
import { cn } from '../../lib/cn';
import { FamilyView } from './family-view';

export type AgentHealthCardProps = {
  agents?: unknown[];
  agentsslots?: unknown[];
  agentsstatus?: string;
  title?: string;
  bars?: number;
  open?: boolean;
  onOpenChange?: ((...args: any[]) => void);
  className?: string;
  children?: React.ReactNode;
};

export function AgentHealthCard(props: AgentHealthCardProps) {
  return (
    <FamilyView
      name="Agent Health Card"
      slug="agent-health-card"
      family="list"
      summary="How reliably your agents run, as a two-line card with one strip of bars that splits into a strip per agent \u2013 with success rate, response time and what went wrong when"
      props={props as Record<string, unknown>}
      className={props.className}
    >
      {props.children}
    </FamilyView>
  );
}

export default AgentHealthCard;
