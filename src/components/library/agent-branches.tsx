import React from 'react';
import { cn } from '../../lib/cn';
import { FamilyView } from './family-view';

export type AgentBranchesProps = {
  title?: string;
  agents?: unknown[];
  tasks?: unknown[];
  duration?: number;
  window?: number;
  startAt?: number;
  contextLimit?: number;
  speed?: number;
  onTime?: ((...args: any[]) => void);
  autoPlay?: boolean;
  className?: string;
  children?: React.ReactNode;
};

export function AgentBranches(props: AgentBranchesProps) {
  return (
    <FamilyView
      name="Agent Branches"
      slug="agent-branches"
      family="list"
      summary="One agent run that forks into sub-agents and joins back, drawn like a git graph \u2013 lanes curve out in their own colour, work runs in parallel, the lead waits at the join"
      props={props as Record<string, unknown>}
      className={props.className}
    >
      {props.children}
    </FamilyView>
  );
}

export default AgentBranches;
