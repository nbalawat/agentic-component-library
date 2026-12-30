import React from 'react';
import { cn } from '../../lib/cn';
import { FamilyView } from './family-view';

export type AgentIncidentCardProps = {
  title?: string;
  agent?: unknown;
  status?: string;
  points?: unknown[];
  usual?: number;
  format?: ((...args: any[]) => void);
  startedAt?: number;
  changes?: unknown[];
  cause?: unknown;
  affected?: number;
  runs?: unknown[];
  action?: unknown;
  onAction?: ((...args: any[]) => void);
  onViewRuns?: ((...args: any[]) => void);
  open?: boolean;
  onOpenChange?: ((...args: any[]) => void);
  className?: string;
  children?: React.ReactNode;
};

export function AgentIncidentCard(props: AgentIncidentCardProps) {
  return (
    <FamilyView
      name="Agent Incident Card"
      slug="agent-incident-card"
      family="panel"
      summary="An agent that started failing as a two-line card whose small error line grows into a chart \u2013 with what changed right before, the failed runs and a button to roll it back"
      props={props as Record<string, unknown>}
      className={props.className}
    >
      {props.children}
    </FamilyView>
  );
}

export default AgentIncidentCard;
