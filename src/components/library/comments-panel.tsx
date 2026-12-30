import React from 'react';
import { cn } from '../../lib/cn';
import { FamilyView } from './family-view';

export type CommentsPanelProps = {
  comments?: unknown[];
  currentUser?: unknown;
  onRunEdit?: ((...args: any[]) => void);
  onAdd?: ((...args: any[]) => void);
  onClose?: ((...args: any[]) => void);
  title?: string;
  className?: string;
  children?: React.ReactNode;
};

export function CommentsPanel(props: CommentsPanelProps) {
  return (
    <FamilyView
      name="Comments Panel"
      slug="comments-panel"
      family="chat"
      summary="Comment feed with filters, runnable /edit commands, resolve and a composer"
      props={props as Record<string, unknown>}
      className={props.className}
    >
      {props.children}
    </FamilyView>
  );
}

export default CommentsPanel;
