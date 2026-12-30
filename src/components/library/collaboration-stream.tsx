import React from 'react';
import { cn } from '../../lib/cn';
import { FamilyView } from './family-view';

export type CollaborationStreamProps = {
  agents?: unknown[];
  messages?: unknown[];
  kind?: string;
  replyTo?: string;
  typing?: boolean;
  attachments?: unknown[];
  details?: unknown;
  task?: string;
  live?: boolean;
  selected?: unknown;
  onSelectedChange?: unknown;
  focusAgent?: unknown;
  onFocusAgentChange?: unknown;
  onSend?: ((...args: any[]) => void);
  placeholder?: string;
  logos?: unknown;
  maxHeight?: number;
  title?: string;
  className?: string;
  children?: React.ReactNode;
};

export function CollaborationStream(props: CollaborationStreamProps) {
  return (
    <FamilyView
      name="Collaboration Stream"
      slug="collaboration-stream"
      family="list"
      summary="What agents actually say to each other \u2013 a quiet chat showing who each message is from and for, handoffs and questions for you tagged, files as chips and a composer with @"
      props={props as Record<string, unknown>}
      className={props.className}
    >
      {props.children}
    </FamilyView>
  );
}

export default CollaborationStream;
