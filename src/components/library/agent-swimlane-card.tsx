import React from 'react';
import { cn } from '../../lib/cn';
import { FamilyView } from './family-view';

export type AgentSwimlaneCardProps = {
  title?: string;
  icon?: React.ReactNode;
  color?: string;
  agents?: unknown[];
  steps?: unknown[];
  from?: unknown;
  time?: number;
  running?: boolean;
  progress?: number;
  span?: number;
  priority?: string;
  menu?: unknown[];
  open?: boolean;
  onOpenChange?: ((...args: any[]) => void);
  className?: string;
  children?: React.ReactNode;
};

export function AgentSwimlaneCard(props: AgentSwimlaneCardProps) {
  return (
    <FamilyView
      name="Agent Swimlane Card"
      slug="agent-swimlane-card"
      family="list"
      summary="A task several agents pass between them as a two-line card that unfolds into live swimlanes, with every handoff drawn from lane to lane and back to the orchestrator"
      props={props as Record<string, unknown>}
      className={props.className}
    >
      {props.children}
    </FamilyView>
  );
}

export default AgentSwimlaneCard;
