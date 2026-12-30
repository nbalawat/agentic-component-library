import React from 'react';
import { cn } from '../../lib/cn';
import { FamilyView } from './family-view';

export type FeedbackMemoryProps = {
  feedback?: unknown[];
  rules?: unknown[];
  onKeep?: ((...args: any[]) => void);
  onForget?: ((...args: any[]) => void);
  agent?: unknown;
  limit?: number;
  title?: string;
  className?: string;
  children?: React.ReactNode;
};

export function FeedbackMemory(props: FeedbackMemoryProps) {
  return (
    <FamilyView
      name="Feedback Memory"
      slug="feedback-memory"
      family="panel"
      summary="See how an agent turns your corrections into rules it keeps \u2013 every piece of feedback joins the rule it became, and new rules wait for you to keep or forget them"
      props={props as Record<string, unknown>}
      className={props.className}
    >
      {props.children}
    </FamilyView>
  );
}

export default FeedbackMemory;
