import React from 'react';
import { cn } from '../../lib/cn';
import { FamilyView } from './family-view';

export type AgentCrewProps = {
  root?: unknown;
  CrewAgentstatus?: string;
  CrewAgentactivity?: string;
  CrewAgentcontext?: unknown;
  CrewAgentmodel?: unknown;
  CrewAgenttask?: unknown;
  CrewAgentlogo?: React.ReactNode;
  handoffs?: unknown[];
  title?: string;
  projects?: ((...args: any[]) => void);
  onSteer?: ((...args: any[]) => void);
  onSelect?: ((...args: any[]) => void);
  formatCost?: ((...args: any[]) => void);
  className?: string;
  children?: React.ReactNode;
};

export function AgentCrew(props: AgentCrewProps) {
  return (
    <FamilyView
      name="Agent Crew"
      slug="agent-crew"
      family="tree"
      summary="A lead and its sub-agents as one live tree of cards \u2013 each card shows what the agent does right now, its context and tools, with handoffs running along the connectors"
      props={props as Record<string, unknown>}
      className={props.className}
    >
      {props.children}
    </FamilyView>
  );
}

export default AgentCrew;
