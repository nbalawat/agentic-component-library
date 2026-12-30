import React from 'react';
import { cn } from '../../lib/cn';
import { FamilyView } from './family-view';

export type SelfReviewLoopProps = {
  rounds?: unknown[];
  phase?: string;
  score?: number;
  critique?: string;
  draft?: string;
  writer?: unknown;
  critic?: unknown;
  threshold?: number;
  maxRounds?: number;
  task?: string;
  title?: string;
  className?: string;
  children?: React.ReactNode;
};

export function SelfReviewLoop(props: SelfReviewLoopProps) {
  return (
    <FamilyView
      name="Self-Review Loop"
      slug="self-review-loop"
      family="panel"
      summary="An agent that critiques and rewrites its own work until it passes \u2013 every round a turn of a spiral winding in, the score rising in the middle"
      props={props as Record<string, unknown>}
      className={props.className}
    >
      {props.children}
    </FamilyView>
  );
}

export default SelfReviewLoop;
