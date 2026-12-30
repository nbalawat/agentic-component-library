import React from 'react';
import { cn } from '../../lib/cn';
import { FamilyView } from './family-view';

export type AgentTaskLogProps = {
  tasks?: unknown[];
  title?: string;
  icon?: React.ReactNode;
  onAdd?: ((...args: any[]) => void);
  onChat?: ((...args: any[]) => void);
  menu?: unknown[];
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: ((...args: any[]) => void);
  className?: string;
  children?: React.ReactNode;
};

export function AgentTaskLog(props: AgentTaskLogProps) {
  return (
    <FamilyView
      name="Agent Task Log"
      slug="agent-task-log"
      family="list"
      summary="One board column of agent tasks, each card with the latest line of its log \u2013 fold the column and every agent's mark gathers in its head"
      props={props as Record<string, unknown>}
      className={props.className}
    >
      {props.children}
    </FamilyView>
  );
}

export default AgentTaskLog;
