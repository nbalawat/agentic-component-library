import React from 'react';
import { cn } from '../../lib/cn';
import { FamilyView } from './family-view';

export type AgentGroupProps = {
  title?: string;
  lead?: unknown;
  agents?: unknown[];
  task?: string;
  state?: string;
  logo?: unknown;
  message?: unknown;
  max?: number;
  open?: boolean;
  onOpenChange?: ((...args: any[]) => void);
  className?: string;
  children?: React.ReactNode;
};

export function AgentGroup(props: AgentGroupProps) {
  return (
    <FamilyView
      name="Agent Group"
      slug="agent-group"
      family="list"
      summary="A lead agent and its subagents as a small pill of logos that unfolds into the group \u2013 what each one was handed, who is at work and the last message between them"
      props={props as Record<string, unknown>}
      className={props.className}
    >
      {props.children}
    </FamilyView>
  );
}

export default AgentGroup;
