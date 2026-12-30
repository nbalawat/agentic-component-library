import React from 'react';
import { cn } from '../../lib/cn';
import { FamilyView } from './family-view';

export type AgentInboxProps = {
  tasks?: unknown[];
  onApprove?: ((...args: any[]) => void);
  onReject?: ((...args: any[]) => void);
  onRetry?: ((...args: any[]) => void);
  onOpen?: ((...args: any[]) => void);
  title?: string;
  action?: ((...args: any[]) => void);
  view?: string;
  defaultView?: string;
  onViewChange?: ((...args: any[]) => void);
  className?: string;
  children?: React.ReactNode;
};

export function AgentInbox(props: AgentInboxProps) {
  return (
    <FamilyView
      name="Agent Inbox"
      slug="agent-inbox"
      family="list"
      summary="All your background agent tasks in one calm list \u2013 live status tags, filter tabs, and rows that unfold to the last steps with Approve, Reject, Retry or Open"
      props={props as Record<string, unknown>}
      className={props.className}
    >
      {props.children}
    </FamilyView>
  );
}

export default AgentInbox;
