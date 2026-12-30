import React from 'react';
import { cn } from '../../lib/cn';
import { FamilyView } from './family-view';

export type AgentFindingsProps = {
  agents?: unknown[];
  findings?: unknown[];
  title?: string;
  rows?: number;
  now?: number;
  onOpen?: ((...args: any[]) => void);
  className?: string;
  children?: React.ReactNode;
};

export function AgentFindings(props: AgentFindingsProps) {
  return (
    <FamilyView
      name="Agent Findings"
      slug="agent-findings"
      family="list"
      summary="A swarm of agents checking something \u2013 one calm row per agent with its progress, and their findings sliding into a short feed as they're found"
      props={props as Record<string, unknown>}
      className={props.className}
    >
      {props.children}
    </FamilyView>
  );
}

export default AgentFindings;
