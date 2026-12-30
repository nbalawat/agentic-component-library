import React from 'react';
import { cn } from '../../lib/cn';
import { FamilyView } from './family-view';

export type AgentCheckpointsProps = {
  checkpoints?: unknown[];
  parent?: string;
  status?: string;
  head?: string;
  onRewind?: ((...args: any[]) => void);
  task?: string;
  formatTime?: ((...args: any[]) => void);
  formatCost?: ((...args: any[]) => void);
  title?: string;
  className?: string;
  children?: React.ReactNode;
};

export function AgentCheckpoints(props: AgentCheckpointsProps) {
  return (
    <FamilyView
      name="Agent Checkpoints"
      slug="agent-checkpoints"
      family="panel"
      summary="An agent's run as a line of checkpoints, like git for agents \u2013 rewind to any of them and a new attempt branches out of it, while the one it left fades back but stays"
      props={props as Record<string, unknown>}
      className={props.className}
    >
      {props.children}
    </FamilyView>
  );
}

export default AgentCheckpoints;
