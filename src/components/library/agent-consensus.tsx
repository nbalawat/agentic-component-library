import React from 'react';
import { cn } from '../../lib/cn';
import { FamilyView } from './family-view';

export type AgentConsensusProps = {
  agents?: unknown[];
  options?: unknown[];
  votes?: unknown[];
  quorum?: number;
  round?: number;
  question?: string;
  title?: string;
  className?: string;
  children?: React.ReactNode;
};

export function AgentConsensus(props: AgentConsensusProps) {
  return (
    <FamilyView
      name="Agent Consensus"
      slug="agent-consensus"
      family="list"
      summary="Several agents answer the same question and you see where they agree \u2013 their lines swing over as they change their minds, and whoever still disagrees says why"
      props={props as Record<string, unknown>}
      className={props.className}
    >
      {props.children}
    </FamilyView>
  );
}

export default AgentConsensus;
