import React from 'react';
import { cn } from '../../lib/cn';
import { FamilyView } from './family-view';

export type ReviewCenterProps = {
  items?: unknown[];
  risk?: string;
  confidence?: number;
  fields?: unknown;
  files?: unknown[];
  steps?: unknown[];
  format?: string;
  onDecide?: ((...args: any[]) => void);
  onUndo?: ((...args: any[]) => void);
  onSkip?: ((...args: any[]) => void);
  reviewed?: number;
  total?: number;
  sla?: number;
  now?: number;
  lowConfidence?: number;
  reasons?: unknown[];
  order?: string;
  filter?: string;
  onFilterChange?: ((...args: any[]) => void);
  ref?: unknown;
  title?: string;
  className?: string;
  children?: React.ReactNode;
};

export function ReviewCenter(props: ReviewCenterProps) {
  return (
    <FamilyView
      name="Review Center"
      slug="review-center"
      family="list"
      summary="A focused workspace for what your agents want to do \u2013 the queue sorted by risk, one item at a time with the shaky spans marked, and Approve, Edit, Reject and Skip on single keys"
      props={props as Record<string, unknown>}
      className={props.className}
    >
      {props.children}
    </FamilyView>
  );
}

export default ReviewCenter;
