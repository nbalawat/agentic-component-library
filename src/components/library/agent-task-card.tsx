import React from 'react';
import { cn } from '../../lib/cn';
import { FamilyView } from './family-view';

export type AgentTaskCardProps = {
  title?: string;
  icon?: React.ReactNode;
  color?: string;
  subtasks?: unknown[];
  agent?: string;
  working?: boolean;
  progress?: number;
  activity?: unknown[];
  retry?: string;
  retries?: number;
  agents?: unknown[];
  priority?: string;
  runtime?: number;
  status?: string;
  menu?: unknown[];
  open?: boolean;
  onOpenChange?: ((...args: any[]) => void);
  className?: string;
  children?: React.ReactNode;
};

export function AgentTaskCard(props: AgentTaskCardProps) {
  return (
    <FamilyView
      name="Agent Task Card"
      slug="agent-task-card"
      family="list"
      summary="A task your agents work on as a two-line card that unfolds into live subtasks on a branching line, showing what each agent is doing and every retry"
      props={props as Record<string, unknown>}
      className={props.className}
    >
      {props.children}
    </FamilyView>
  );
}

export default AgentTaskCard;
