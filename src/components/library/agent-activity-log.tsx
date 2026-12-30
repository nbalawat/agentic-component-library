import React from 'react';
import { cn } from '../../lib/cn';
import { FamilyView } from './family-view';

export type AgentActivityLogProps = {
  entries?: unknown[];
  kind?: string;
  chip?: unknown;
  thread?: string;
  merges?: unknown[];
  status?: string;
  agents?: unknown[];
  onAnswer?: unknown;
  task?: string;
  formatTime?: ((...args: any[]) => void);
  title?: string;
  empty?: string;
  className?: string;
  children?: React.ReactNode;
};

export function AgentActivityLog(props: AgentActivityLogProps) {
  return (
    <FamilyView
      name="Agent Activity Log"
      slug="agent-activity-log"
      family="list"
      summary="Everything an agent did on a run as a log you read like a story \u2013 sub-agents branch off on their own lanes and merge back in, questions wait right in the log"
      props={props as Record<string, unknown>}
      className={props.className}
    >
      {props.children}
    </FamilyView>
  );
}

export default AgentActivityLog;
