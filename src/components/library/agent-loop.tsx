import React from 'react';
import { FamilyView } from './family-view';

export type AgentLoopProps = {
  steps?: unknown[];
  logo?: React.ReactNode;
  tools?: unknown[];
  status?: string;
  progress?: number;
  agent?: unknown;
  loops?: unknown[];
  artifacts?: unknown[];
  title?: string;
  iteration?: number;
  onSelect?: unknown;
  children?: React.ReactNode;
  formatTime?: ((...args: any[]) => void);
  className?: string;
};

export function AgentLoop(props: AgentLoopProps) {
  return (
    <FamilyView
      name="Agent Loop"
      slug="agent-loop"
      family="tree"
      summary="A run of agents working in steps \u2013 Plan, Build, QA, Review, Security \u2013 as a row of cards, with every time the run went back drawn as a counted arc underneath"
      props={props as Record<string, unknown>}
      className={props.className}
    >
      {props.children}
    </FamilyView>
  );
}

export default AgentLoop;
