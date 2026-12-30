import React from 'react';
import { cn } from '../../lib/cn';
import { FamilyView } from './family-view';

export type AgentTaskQueueProps = {
  jobs?: unknown[];
  agent?: unknown;
  progress?: number;
  elapsed?: number;
  done?: number;
  open?: boolean;
  onOpenChange?: ((...args: any[]) => void);
  onJobsChange?: ((...args: any[]) => void);
  onHoldChange?: ((...args: any[]) => void);
  text?: string;
  icon?: React.ReactNode;
  eta?: unknown;
  label?: string;
  className?: string;
  children?: React.ReactNode;
};

export function AgentTaskQueue(props: AgentTaskQueueProps) {
  return (
    <FamilyView
      name="Agent Task Queue"
      slug="agent-task-queue"
      family="panel"
      summary="The jobs waiting for one agent as a stack of cards \u2013 what it is on, what comes next and how long each takes, opening into a list you can reorder"
      props={props as Record<string, unknown>}
      className={props.className}
    >
      {props.children}
    </FamilyView>
  );
}

export default AgentTaskQueue;
