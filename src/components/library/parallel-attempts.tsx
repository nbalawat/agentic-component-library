import React from 'react';
import { cn } from '../../lib/cn';
import { FamilyView } from './family-view';

export type ParallelAttemptsProps = {
  attempts?: unknown[];
  status?: string;
  progress?: number;
  step?: string;
  score?: number;
  note?: string;
  task?: string;
  picked?: unknown;
  onPick?: ((...args: any[]) => void);
  formatCost?: ((...args: any[]) => void);
  title?: string;
  className?: string;
  children?: React.ReactNode;
};

export function ParallelAttempts(props: ParallelAttemptsProps) {
  return (
    <FamilyView
      name="Parallel Attempts"
      slug="parallel-attempts"
      family="panel"
      summary="An agent tries the same task several ways at once and the best one wins \u2013 every attempt races as a row with its model and live bar, gets a score, and the best is picked"
      props={props as Record<string, unknown>}
      className={props.className}
    >
      {props.children}
    </FamilyView>
  );
}

export default ParallelAttempts;
