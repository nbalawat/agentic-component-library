import React from 'react';
import { cn } from '../../lib/cn';
import { FamilyView } from './family-view';

export type AgentHandoffProps = {
  agents?: unknown[];
  handoffs?: unknown[];
  items?: unknown[];
  tasks?: unknown[];
  onAssign?: ((...args: any[]) => void);
  onRestore?: ((...args: any[]) => void);
  className?: string;
  children?: React.ReactNode;
};

export function AgentHandoff(props: AgentHandoffProps) {
  return (
    <FamilyView
      name="Agent Handoff"
      slug="agent-handoff"
      family="list"
      summary="A task passed from agent to agent like a relay \u2013 at every handoff what went along to the next one, and what got lost on the way"
      props={props as Record<string, unknown>}
      className={props.className}
    >
      {props.children}
    </FamilyView>
  );
}

export default AgentHandoff;
