import React from 'react';
import { cn } from '../../lib/cn';
import { FamilyView } from './family-view';

export type ProgressTrackerProps = {
  steps?: unknown[];
  title?: string;
  autoPlay?: boolean;
  interval?: number;
  onChange?: ((...args: any[]) => void);
  className?: string;
  children?: React.ReactNode;
};

export function ProgressTracker(props: ProgressTrackerProps) {
  return (
    <FamilyView
      name="Progress Tracker"
      slug="progress-tracker"
      family="list"
      summary="Onboarding checklist with an animated progress bar, ticks that draw themselves and auto play"
      props={props as Record<string, unknown>}
      className={props.className}
    >
      {props.children}
    </FamilyView>
  );
}

export default ProgressTracker;
