import React from 'react';
import { cn } from '../../lib/cn';
import { FamilyView } from './family-view';

export type CommentThreadProps = {
  messages?: unknown[];
  currentUser?: unknown;
  assistant?: unknown;
  onReply?: ((...args: any[]) => void);
  onClose?: ((...args: any[]) => void);
  title?: string;
  className?: string;
  children?: React.ReactNode;
};

export function CommentThread(props: CommentThreadProps) {
  return (
    <FamilyView
      name="Comment Thread"
      slug="comment-thread"
      family="chat"
      summary="One comment with replies \u2013 an assistant reports what it did, folds open details and answers @mentions"
      props={props as Record<string, unknown>}
      className={props.className}
    >
      {props.children}
    </FamilyView>
  );
}

export default CommentThread;
