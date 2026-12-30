import React from 'react';
import { cn } from '../../lib/cn';
import { FamilyView } from './family-view';

export type DecisionLoopProps = {
  events?: unknown[];
  actions?: unknown[];
  rules?: unknown[];
  model?: unknown;
  review?: unknown;
  threshold?: number;
  onThresholdChange?: ((...args: any[]) => void);
  autoPlay?: boolean;
  onRoute?: ((...args: any[]) => void);
  className?: string;
  children?: React.ReactNode;
};

export function DecisionLoop(props: DecisionLoopProps) {
  return (
    <FamilyView
      name="Decision Loop"
      slug="decision-loop"
      family="list"
      summary="How an AI decision becomes an action \u2013 the event, the model's typed choice and score, plain-code rules that tick or cross, then the action or a person, and back to learn"
      props={props as Record<string, unknown>}
      className={props.className}
    >
      {props.children}
    </FamilyView>
  );
}

export default DecisionLoop;
