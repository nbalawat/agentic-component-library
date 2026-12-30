import React from 'react';
import { cn } from '../../lib/cn';
import { FamilyView } from './family-view';

export type AgentStateMachineProps = {
  states?: unknown[];
  kind?: string;
  tools?: unknown[];
  color?: string;
  time?: number;
  transitions?: unknown[];
  current?: string;
  agent?: unknown;
  onApprove?: ((...args: any[]) => void);
  onSelect?: unknown;
  formatTime?: ((...args: any[]) => void);
  title?: string;
  className?: string;
  children?: React.ReactNode;
};

export function AgentStateMachine(props: AgentStateMachineProps) {
  return (
    <FamilyView
      name="Agent State Machine"
      slug="agent-state-machine"
      family="panel"
      summary="One agent as a state diagram \u2013 every state a card, every transition a line with a count of how often the run took it, retries as loops and the current state glowing"
      props={props as Record<string, unknown>}
      className={props.className}
    >
      {props.children}
    </FamilyView>
  );
}

export default AgentStateMachine;
