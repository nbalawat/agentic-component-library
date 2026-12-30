import React from 'react';
import { cn } from '../../lib/cn';
import { FamilyView } from './family-view';

export type AgentIssueStackProps = {
  issues?: unknown[];
  variant?: string;
  autoPlay?: boolean;
  interval?: number;
  label?: string;
  onChange?: ((...args: any[]) => void);
  icon?: unknown;
  ref?: unknown;
  priority?: string;
  users?: unknown;
  owner?: unknown;
  className?: string;
  children?: React.ReactNode;
};

export function AgentIssueStack(props: AgentIssueStackProps) {
  return (
    <FamilyView
      name="Agent Issue Stack"
      slug="agent-issue-stack"
      family="panel"
      summary="Issues your agents found or are working on, one card at a time \u2013 kind, pull request, priority, users touched and the agent on it, as a stack or a cycling strip"
      props={props as Record<string, unknown>}
      className={props.className}
    >
      {props.children}
    </FamilyView>
  );
}

export default AgentIssueStack;
