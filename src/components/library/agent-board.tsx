import React from 'react';
import { cn } from '../../lib/cn';
import { FamilyView } from './family-view';

export type AgentBoardProps = {
  agents?: unknown[];
  projects?: unknown[];
  outputs?: unknown[];
  leads?: unknown[];
  destinations?: unknown[];
  updates?: unknown[];
  onReview?: ((...args: any[]) => void);
  onOpen?: ((...args: any[]) => void);
  highlight?: unknown;
  onHighlight?: unknown;
  title?: string;
  className?: string;
  children?: React.ReactNode;
};

export function AgentBoard(props: AgentBoardProps) {
  return (
    <FamilyView
      name="Agent Board"
      slug="agent-board"
      family="list"
      summary="Every agent you run, the projects they work on and what comes out of it on one board \u2013 a line for who worked where, and sign-offs waiting for you in red"
      props={props as Record<string, unknown>}
      className={props.className}
    >
      {props.children}
    </FamilyView>
  );
}

export default AgentBoard;
